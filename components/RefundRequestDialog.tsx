"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { RotateCcwIcon, XCircleIcon } from "lucide-react"

const refundRequestSchema = z.object({
  type: z.enum(["REFUND", "CANCELLATION"]),
  reason: z.string().min(10, "Reason must be at least 10 characters"),
  description: z.string().optional(),
  requestedAmount: z.string().min(1, "Amount is required"),
  refundMethod: z.string().optional(),
  isPartialRefund: z.boolean().default(false),
  items: z.array(z.object({
    orderItemId: z.string(),
    quantity: z.number().min(1),
    refundAmount: z.number().min(0),
  })).optional(),
})

type RefundRequestForm = z.infer<typeof refundRequestSchema>

interface OrderItem {
  id: string
  quantity: number
  price: number
  total: number
  product: {
    id: string
    name: string
    slug: string
    images: Array<{
      id: string
      imageData: string
    }>
  }
}

interface Order {
  id: string
  orderNumber: string
  status: string
  total: number
  items: OrderItem[]
}

interface RefundRequestDialogProps {
  order: Order
  onSuccess?: () => void
}

const refundReasons = [
  "Product is defective/damaged",
  "Wrong item received",
  "Item not as described",
  "No longer needed",
  "Found better price elsewhere",
  "Delivery delay",
  "Change of mind",
  "Product quality issues",
  "Size/fit issues",
  "Other"
]

const refundMethods = [
  { value: "original_payment", label: "Original Payment Method" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "store_credit", label: "Store Credit" },
]

export default function RefundRequestDialog({ order, onSuccess }: RefundRequestDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedItems, setSelectedItems] = useState<Record<string, { quantity: number; amount: number }>>({})

  const form = useForm<RefundRequestForm>({
    resolver: zodResolver(refundRequestSchema),
    defaultValues: {
      type: "REFUND",
      reason: "",
      description: "",
      requestedAmount: order.total.toString(),
      refundMethod: "original_payment",
      isPartialRefund: false,
      items: [],
    },
  })

  const watchType = form.watch("type")
  const watchIsPartialRefund = form.watch("isPartialRefund")

  // Check if order allows refund requests
  const canRequestRefund = ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"].includes(order.status)
  const canRequestCancellation = ["CONFIRMED", "PROCESSING"].includes(order.status)

  if (!canRequestRefund && !canRequestCancellation) {
    return null
  }

  const handleItemSelection = (itemId: string, quantity: number, amount: number) => {
    const numericAmount = Number(amount)
    setSelectedItems(prev => ({
      ...prev,
      [itemId]: { quantity, amount: numericAmount }
    }))

    // Update requested amount based on selected items
    const totalAmount = Object.values({
      ...selectedItems,
      [itemId]: { quantity, amount: numericAmount }
    }).reduce((sum, item) => sum + Number(item.amount), 0)
    
    form.setValue("requestedAmount", totalAmount.toString())
  }

  const removeItemSelection = (itemId: string) => {
    const newSelectedItems = { ...selectedItems }
    delete newSelectedItems[itemId]
    setSelectedItems(newSelectedItems)

    // Update requested amount
    const totalAmount = Object.values(newSelectedItems).reduce((sum, item) => sum + Number(item.amount), 0)
    form.setValue("requestedAmount", totalAmount.toString())
  }

  const onSubmit = async (data: RefundRequestForm) => {
    setLoading(true)
    try {
      const requestBody = {
        orderId: order.id,
        type: data.type,
        reason: data.reason,
        description: data.description,
        requestedAmount: parseFloat(data.requestedAmount),
        refundMethod: data.refundMethod,
        items: data.isPartialRefund 
          ? Object.entries(selectedItems).map(([orderItemId, details]) => ({
              orderItemId,
              quantity: details.quantity,
              refundAmount: details.amount,
            }))
          : undefined,
      }

      const response = await fetch("http://localhost:3000/api/refund-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(requestBody),
      })

      if (response.ok) {
        toast.success(`${data.type.toLowerCase()} request submitted successfully`)
        form.reset()
        setSelectedItems({})
        setOpen(false)
        onSuccess?.()
      } else {
        const errorData = await response.json()
        console.error("Refund request error:", errorData)
        toast.error(errorData.details || errorData.error || `Failed to submit ${data.type.toLowerCase()} request`)
      }
    } catch (error) {
      console.error("Error submitting refund request:", error)
      toast.error("Failed to submit request")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="space-y-2">
          {canRequestRefund && (
            <Button 
              variant="outline" 
              className="w-full border-blue-600 text-blue-600 hover:bg-blue-50"
              onClick={() => {
                form.setValue("type", "REFUND")
                setOpen(true)
              }}
            >
              <RotateCcwIcon className="h-4 w-4 mr-2" />
              Request Refund
            </Button>
          )}
          {canRequestCancellation && (
            <Button 
              variant="outline" 
              className="w-full border-red-600 text-red-600 hover:bg-red-50"
              onClick={() => {
                form.setValue("type", "CANCELLATION")
                setOpen(true)
              }}
            >
              <XCircleIcon className="h-4 w-4 mr-2" />
              Request Cancellation
            </Button>
          )}
        </div>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            Request {watchType === "REFUND" ? "Refund" : "Cancellation"}
          </DialogTitle>
          <DialogDescription>
            Submit a {watchType.toLowerCase()} request for order #{order.orderNumber}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason for {watchType.toLowerCase()}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a reason" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {refundReasons.map((reason) => (
                        <SelectItem key={reason} value={reason}>
                          {reason}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Details (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Provide any additional details about your request..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {watchType === "REFUND" && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isPartialRefund"
                    checked={watchIsPartialRefund}
                    onChange={(e) => form.setValue("isPartialRefund", e.target.checked)}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                  />
                  <label htmlFor="isPartialRefund" className="text-sm font-medium">
                    Partial refund (select specific items)
                  </label>
                </div>

                {watchIsPartialRefund && (
                  <div className="space-y-3">
                    <h4 className="font-medium">Select items to refund:</h4>
                    {order.items.map((item) => (
                      <Card key={item.id} className="p-4">
                        <div className="flex items-center space-x-4">
                          <div className="w-16 h-16 bg-gray-100 rounded flex-shrink-0">
                            {item.product.images?.[0] ? (
                              <img
                                src={item.product.images[0].imageData}
                                alt={item.product.name}
                                className="w-full h-full object-cover rounded"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-400">
                                <span className="text-xs">No Image</span>
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <h5 className="font-medium">{item.product.name}</h5>
                            <p className="text-sm text-gray-600">
                              Ordered: {item.quantity} × ₹{Number(item.price).toFixed(2)}
                            </p>
                            <p className="text-sm font-semibold">
                              Total: ₹{Number(item.total).toFixed(2)}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            {selectedItems[item.id] ? (
                              <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                  <Input
                                    type="number"
                                    min="1"
                                    max={item.quantity}
                                    value={selectedItems[item.id].quantity}
                                    onChange={(e) => {
                                      const quantity = parseInt(e.target.value) || 1
                                      const amount = (quantity / item.quantity) * Number(item.total)
                                      handleItemSelection(item.id, quantity, amount)
                                    }}
                                    className="w-20"
                                  />
                                  <span className="text-sm">of {item.quantity}</span>
                                </div>
                                <div className="text-sm text-gray-600">
                                  Amount: ₹{Number(selectedItems[item.id].amount).toFixed(2)}
                                </div>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => removeItemSelection(item.id)}
                                >
                                  Remove
                                </Button>
                              </div>
                            ) : (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => handleItemSelection(item.id, item.quantity, Number(item.total))}
                              >
                                Select
                              </Button>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            <FormField
              control={form.control}
              name="requestedAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {watchType === "REFUND" ? "Refund Amount" : "Order Amount"}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      max={order.total}
                      {...field}
                      disabled={watchIsPartialRefund || watchType === "CANCELLATION"}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {watchType === "REFUND" && (
              <FormField
                control={form.control}
                name="refundMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preferred Refund Method</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select refund method" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {refundMethods.map((method) => (
                          <SelectItem key={method.value} value={method.value}>
                            {method.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="flex space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Submitting..." : `Submit ${watchType.toLowerCase()} Request`}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}