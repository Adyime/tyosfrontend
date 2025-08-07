import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Truck, Package, MapPin, Clock } from 'lucide-react'

interface TrackingInfo {
  track_status: number
  shipment_status: string
  shipment_track: Array<{
    date: string
    status: string
    activity: string
    location: string
  }>
  awb_code: string
  courier_name: string
}

interface OrderTrackingProps {
  orderId: string
  orderNumber: string
  status: string
  trackingNumber?: string
  shippingMethod?: string
}

export default function OrderTracking({ 
  orderId, 
  orderNumber, 
  status, 
  trackingNumber, 
  shippingMethod 
}: OrderTrackingProps) {
  const [tracking, setTracking] = useState<TrackingInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTracking = async () => {
    if (!trackingNumber) {
      console.log("❌ No tracking number available yet")
      return
    }

    setLoading(true)
    setError(null)

    try {
      console.log(`🔍 Fetching tracking for order ${orderNumber}...`)
      
      const response = await fetch(`http://localhost:3000/api/orders/${orderId}/tracking`, {
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        console.log("✅ Tracking data received:", data)
        
        if (data.tracking) {
          setTracking(data.tracking)
          console.log("📦 Shipment status:", data.tracking.shipment_status)
        } else {
          setError(data.message || "Tracking not available")
        }
      } else {
        const errorData = await response.json()
        setError(errorData.error || "Failed to fetch tracking")
        console.error("❌ Tracking fetch failed:", errorData)
      }
    } catch (err) {
      console.error("❌ Tracking error:", err)
      setError("Failed to fetch tracking information")
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'confirmed':
        return 'bg-blue-100 text-blue-800'
      case 'processing':
        return 'bg-orange-100 text-orange-800'
      case 'shipped':
        return 'bg-purple-100 text-purple-800'
      case 'delivered':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Package className="h-5 w-5" />
            Order {orderNumber}
          </h3>
          <p className="text-sm text-gray-600">Track your shipment</p>
        </div>
        <Badge className={getStatusColor(status)}>
          {status}
        </Badge>
      </div>

      {/* Basic Order Info */}
      <div className="space-y-2 mb-4">
        {trackingNumber && (
          <div className="flex items-center gap-2 text-sm">
            <Truck className="h-4 w-4" />
            <span className="font-medium">Tracking Number:</span>
            <span className="font-mono">{trackingNumber}</span>
          </div>
        )}
        {shippingMethod && (
          <div className="flex items-center gap-2 text-sm">
            <Package className="h-4 w-4" />
            <span className="font-medium">Courier:</span>
            <span>{shippingMethod}</span>
          </div>
        )}
      </div>

      {/* Tracking Button */}
      {trackingNumber ? (
        <Button 
          onClick={fetchTracking} 
          disabled={loading}
          className="w-full mb-4"
        >
          {loading ? "Fetching..." : "Track Package"}
        </Button>
      ) : (
        <div className="text-center py-4 text-gray-500">
          <Clock className="h-8 w-8 mx-auto mb-2" />
          <p>Tracking information will be available once your order is shipped</p>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Tracking Information */}
      {tracking && (
        <div className="space-y-4">
          <div className="border-t pt-4">
            <h4 className="font-medium mb-2">Shipment Status: {tracking.shipment_status}</h4>
            <div className="space-y-3">
              {tracking.shipment_track.map((track, index) => (
                <div key={index} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                  <MapPin className="h-4 w-4 mt-0.5 text-gray-400" />
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-sm">{track.activity}</p>
                        <p className="text-xs text-gray-600">{track.location}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">{track.date}</p>
                        <p className="text-xs font-medium">{track.status}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Debug Info */}
      <div className="mt-4 text-xs text-gray-400">
        <p>🚀 Shiprocket Integration Active</p>
        <p>Order ID: {orderId}</p>
      </div>
    </Card>
  )
} 