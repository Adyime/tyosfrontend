"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"
import { toast } from "sonner"
import { 
  PackageIcon,
  CalendarIcon,
  CreditCardIcon,
  EyeIcon,
  ShoppingBagIcon
} from "lucide-react"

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
  currency: string
  paymentMethod: string
  createdAt: string
  items: OrderItem[]
}

export default function OrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchOrders()
  }, [page]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchOrders = async () => {
    try {
      setLoading(true)
      
      const { data: session } = await authClient.getSession()
      
      if (!session) {
        toast.error("Please login to view your orders")
        router.push("/auth/sign-in")
        return
      }

      const response = await fetch(`http://localhost:3000/api/orders?page=${page}&limit=10`, {
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include"
      })

      if (response.ok) {
        const data = await response.json()
        setOrders(data.orders || [])
        setTotalPages(data.pagination?.pages || 1)
      } else {
        toast.error("Failed to fetch orders")
      }
    } catch (error) {
      console.error("Error fetching orders:", error)
      toast.error("Failed to load orders")
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'default'
      case 'shipped':
        return 'default'
      case 'delivered':
        return 'default'
      case 'cancelled':
        return 'destructive'
      case 'pending':
        return 'outline'
      default:
        return 'outline'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen mt-20">
        <div className="flex flex-col mt-16 xl:mt-20 items-center py-8 gap-8 self-stretch">
          <div className="w-[90vw] md:w-[81.875vw] max-w-6xl">
            <Skeleton className="h-8 w-48 mb-6" />
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen mt-20">
      <div className="flex flex-col mt-16 xl:mt-20 items-center py-8 gap-8 self-stretch">
        <div className="w-[90vw] md:w-[81.875vw] max-w-6xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Link href="/products">
                <Button variant="outline" size="sm" className="border-black text-black hover:bg-black hover:text-white">
                  <ShoppingBagIcon className="h-4 w-4 mr-2" />
                  Continue Shopping
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl xl:text-3xl font-bold text-gray-900">My Orders</h1>
                <p className="text-gray-600 mt-1">View and track all your orders</p>
              </div>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <PackageIcon className="h-24 w-24 text-gray-400 mb-6" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">No orders yet</h2>
              <p className="text-gray-600 mb-8">You haven&apos;t placed any orders yet. Start shopping to see your orders here.</p>
              <Link href="/products">
                <Button size="lg" className="bg-black text-white hover:bg-gray-800">
                  Start Shopping
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
            {orders.map((order) => (
              <Card key={order.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Order #{order.orderNumber}</CardTitle>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <CalendarIcon className="h-4 w-4" />
                          {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <CreditCardIcon className="h-4 w-4" />
                          {order.paymentMethod}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={getStatusColor(order.status)} className="mb-2">
                        {order.status}
                      </Badge>
                      <div className="text-lg font-semibold">₹{Number(order.total).toFixed(2)}</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Order Items Preview */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Items ({order.items.length})</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {order.items.slice(0, 3).map((item) => (
                          <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <div className="relative w-12 h-12 bg-white rounded overflow-hidden flex-shrink-0">
                              {item.product.images?.[0] ? (
                                <Image
                                  src={item.product.images[0].imageData}
                                  alt={item.product.name}
                                  fill
                                  className="object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                  <PackageIcon className="h-6 w-6" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {item.product.name}
                              </p>
                              <p className="text-xs text-gray-600">
                                Qty: {item.quantity} × ₹{Number(item.price).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        ))}
                        {order.items.length > 3 && (
                          <div className="flex items-center justify-center p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
                            +{order.items.length - 3} more items
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="text-sm text-gray-600">
                        {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/orders/${order.id}`}>
                          <Button variant="outline" size="sm" className="border-black text-black hover:bg-black hover:text-white">
                            <EyeIcon className="h-4 w-4 mr-1" />
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="border-black text-black hover:bg-black hover:text-white"
                  >
                    Previous
                  </Button>
                  <span className="px-4 py-2 text-sm text-gray-600">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="border-black text-black hover:bg-black hover:text-white"
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          )}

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