"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"
import { toast } from "sonner"
import { 
  CheckCircleIcon,
  TruckIcon,
  PackageIcon,
  HomeIcon,
  MailIcon,
  PhoneIcon,
  CreditCardIcon,
  CalendarIcon,
  ArrowLeftIcon
} from "lucide-react"
import OrderTracking from "@/components/OrderTracking"
import RefundRequestDialog from "@/components/RefundRequestDialog"

interface OrderDetails {
  id: string
  orderNumber: string
  status: string
  total: number
  subtotal: number
  taxAmount: number
  shippingCost: number
  discountAmount: number
  currency: string
  paymentMethod: string
  paymentId: string
  createdAt: string
  shippingName: string
  shippingEmail: string
  shippingPhone: string
  shippingAddress: string
  shippingCity: string
  shippingState: string
  shippingCountry: string
  shippingZip: string
  trackingNumber?: string
  shippingMethod?: string
  items: Array<{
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
  }>
}

export default function OrderSuccessPage() {
  const params = useParams()
  const router = useRouter()
  const orderId = params.id as string
  
  const [order, setOrder] = useState<OrderDetails | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOrderDetails()
  }, [orderId]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchOrderDetails = async () => {
    try {
      const { data: session } = await authClient.getSession()
      
      if (!session) {
        toast.error("Please login to view order details")
        router.push("/auth/sign-in")
        return
      }

      const response = await fetch(`http://localhost:3000/api/orders/${orderId}`, {
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include"
      })

      if (response.ok) {
        const data = await response.json()
        setOrder(data.order)
      } else {
        toast.error("Order not found")
        router.push("/")
      }
    } catch (error) {
      console.error("Error fetching order:", error)
      toast.error("Failed to load order details")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen mt-20">
        <div className="flex flex-col mt-16 xl:mt-20 items-center py-8 gap-8 self-stretch">
          <div className="w-[90vw] md:w-[81.875vw] max-w-4xl">
            <Skeleton className="h-8 w-48 mb-6" />
            <Skeleton className="h-32 w-full mb-6" />
            <Skeleton className="h-64 w-full mb-6" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen mt-20">
        <div className="flex flex-col mt-16 xl:mt-20 items-center py-8 gap-8 self-stretch">
          <div className="w-[90vw] md:w-[81.875vw] max-w-4xl">
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <PackageIcon className="h-24 w-24 text-gray-400 mb-6" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Order Not Found</h1>
              <p className="text-gray-600 mb-8">The order you&apos;re looking for doesn&apos;t exist or you don&apos;t have access to it.</p>
              <Link href="/">
                <Button size="lg" className="bg-black text-white hover:bg-gray-800">Return to Home</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen mt-20">
      <div className="flex flex-col mt-16 xl:mt-20 items-center py-8 gap-8 self-stretch">
        <div className="w-[90vw] md:w-[81.875vw] max-w-4xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Link href="/orders">
                <Button variant="outline" size="sm" className="border-black text-black hover:bg-black hover:text-white">
                  <ArrowLeftIcon className="h-4 w-4 mr-2" />
                  Back to Orders
                </Button>
              </Link>
              <h1 className="text-2xl xl:text-3xl font-bold text-gray-900">
                Order #{order.orderNumber}
              </h1>
            </div>
          </div>
        {/* Success Message */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
          <div className="flex items-start">
            <CheckCircleIcon className="h-8 w-8 text-green-600 mr-4 flex-shrink-0" />
            <div>
              <h1 className="text-2xl font-bold text-green-900 mb-2">
                Order Placed Successfully!
              </h1>
              <p className="text-green-700">
                Thank you for your order. We&apos;ve sent a confirmation email to {order.shippingEmail}.
              </p>
              <p className="text-green-700 mt-2">
                Order Number: <span className="font-semibold">{order.orderNumber}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PackageIcon className="h-5 w-5" />
                  Order Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex gap-4 pb-4 border-b last:border-0 last:pb-0">
                      <div className="relative w-20 h-20 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                        {item.product.images?.[0] ? (
                          <img
                            src={item.product.images[0].imageData}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <PackageIcon className="h-8 w-8" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{item.product.name}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Quantity: {item.quantity} × ₹{Number(item.price).toFixed(2)}
                        </p>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          ₹{Number(item.total).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Delivery Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TruckIcon className="h-5 w-5" />
                  Delivery Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Shipping Address</h3>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p className="font-medium text-gray-900">{order.shippingName}</p>
                      <p>{order.shippingAddress}</p>
                      <p>{order.shippingCity}, {order.shippingState} - {order.shippingZip}</p>
                      <p>{order.shippingCountry}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                    <div className="flex items-center gap-2 text-sm">
                      <PhoneIcon className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">{order.shippingPhone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MailIcon className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">{order.shippingEmail}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>₹{Number(order.subtotal).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span>
                      {order.shippingCost === 0 ? (
                        <span className="text-green-600">FREE</span>
                      ) : (
                        `₹${Number(order.shippingCost).toFixed(2)}`
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax (GST)</span>
                    <span>₹{Number(order.taxAmount).toFixed(2)}</span>
                  </div>
                  {order.discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount</span>
                      <span>-₹{Number(order.discountAmount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t pt-3">
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>₹{Number(order.total).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <CreditCardIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      Paid via {order.paymentMethod}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                  </div>
                  {order.paymentId && (
                    <div className="text-xs text-gray-500">
                      Transaction ID: {order.paymentId}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              <RefundRequestDialog order={order} />
              <Link href="/products" className="block">
                <Button className="w-full bg-black text-white hover:bg-gray-800">
                  Continue Shopping
                </Button>
              </Link>
              <Link href="/orders" className="block">
                <Button variant="outline" className="w-full border-black text-black hover:bg-black hover:text-white">
                  View All Orders
                </Button>
              </Link>
            </div>
          </div>
        </div>

          {/* Order Tracking - Shiprocket Integration */}
          <div className="mt-6">
            <OrderTracking 
              orderId={order.id}
              orderNumber={order.orderNumber}
              status={order.status}
              trackingNumber={order.trackingNumber}
              shippingMethod={order.shippingMethod}
            />
          </div>

          {/* Promo Banner */}
          <div className="mt-12">
            <div className="flex w-full py-4 flex-col justify-center items-center gap-2 rounded bg-black">
              <p className="text-white py-2 text-center font-general-sans text-sm md:text-base not-italic font-medium leading-relaxed uppercase">
                Use coupon &quot;SPORTS30&quot; and Get 15% Off on purchases above ₹2500 & Get 30% Off on purchases above ₹5000
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 