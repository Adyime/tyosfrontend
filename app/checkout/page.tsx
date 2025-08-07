"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useCart } from "@/lib/hooks/useCart"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import Image from "next/image"
import { toast } from "sonner"
import { 
  MapPinIcon, 
  CreditCardIcon,
  TagIcon,
  ChevronRightIcon,
  PhoneIcon,
  MailIcon,
  PlusIcon,
  CheckIcon
} from "lucide-react"

interface Address {
  id: string
  userId: string
  name: string
  phone: string
  email: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  country: string
  postalCode: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

interface Session {
  user: {
    id: string
    email: string
    name?: string
  }
}

export default function CheckoutPage() {
  const router = useRouter()
  const { items, totalAmount, isEmpty, clearCart, loadCart } = useCart()
  
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<Session | null>(null)
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<string>("")
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [couponCode, setCouponCode] = useState("")
  const [appliedCoupon, setAppliedCoupon] = useState<{
    id: string
    code: string
    name: string
    description?: string
    discountType: string
    discountValue: number
    discountAmount: number
  } | null>(null)
  const [discount, setDiscount] = useState(0)
  const [processing, setProcessing] = useState(false)

  // New address form state
  const [newAddress, setNewAddress] = useState({
    name: "",
    phone: "",
    email: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    country: "India",
    postalCode: "",
    isDefault: false
  })

  useEffect(() => {
    checkAuthAndLoadData()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Check if cart is empty after loading
  useEffect(() => {
    if (!loading && isEmpty) {
      toast.error("Your cart is empty")
      router.push("/products")
    }
  }, [loading, isEmpty, router])

  const checkAuthAndLoadData = async () => {
    try {
      setLoading(true)
      
      // Check if user is authenticated
      const { data: sessionData, error } = await authClient.getSession()
      
      if (!sessionData || error) {
        // Redirect to login with return URL
        toast.error("Please login to continue with checkout")
        router.push(`/auth/sign-in?redirect=/checkout`)
        return
      }

      setSession(sessionData)
      
      // Load cart from backend
      await loadCart()
      
      // Load user addresses
      await fetchAddresses()
      
    } catch (error) {
      console.error("Error loading checkout data:", error)
      toast.error("Error loading checkout data")
    } finally {
      setLoading(false)
    }
  }

  const fetchAddresses = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/addresses", {
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include"
      })

      if (response.ok) {
        const data = await response.json()
        setAddresses(data.addresses || [])
        
        // Auto-select default address
        const defaultAddress = data.addresses?.find((addr: Address) => addr.isDefault)
        if (defaultAddress) {
          setSelectedAddressId(defaultAddress.id)
        }
        
        // Show address form if no addresses exist
        if (!data.addresses || data.addresses.length === 0) {
          setShowAddressForm(true)
        }
      }
    } catch (error) {
      console.error("Error fetching addresses:", error)
    }
  }

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setProcessing(true)
      
      const response = await fetch("http://localhost:3000/api/addresses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(newAddress)
      })

      if (response.ok) {
        const data = await response.json()
        toast.success("Address added successfully")
        
        // Refresh addresses
        await fetchAddresses()
        
        // Reset form and hide it
        setNewAddress({
          name: "",
          phone: "",
          email: "",
          addressLine1: "",
          addressLine2: "",
          city: "",
          state: "",
          country: "India",
          postalCode: "",
          isDefault: false
        })
        setShowAddressForm(false)
        
        // Select the new address
        setSelectedAddressId(data.address.id)
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to add address")
      }
    } catch (error) {
      console.error("Error adding address:", error)
      toast.error("Failed to add address")
    } finally {
      setProcessing(false)
    }
  }

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code")
      return
    }

    try {
      const response = await fetch(`http://localhost:3000/api/coupons/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({ 
          code: couponCode,
          orderAmount: totalAmount 
        })
      })

      if (response.ok) {
        const data = await response.json()
        setAppliedCoupon(data.coupon)
        
        // Calculate discount
        if (data.coupon.discountType === "PERCENTAGE") {
          setDiscount((totalAmount * data.coupon.discountValue) / 100)
        } else {
          setDiscount(data.coupon.discountValue)
        }
        
        toast.success(`Coupon applied! You saved ₹${discount.toFixed(2)}`)
      } else {
        const error = await response.json()
        toast.error(error.message || "Invalid coupon code")
      }
    } catch (error) {
      console.error("Error applying coupon:", error)
      toast.error("Failed to apply coupon")
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode("")
    setDiscount(0)
    toast.success("Coupon removed")
  }

  const calculateFinalAmount = () => {
    const subtotal = totalAmount
    const shipping = 0 // Free shipping
    const tax = subtotal * 0.18 // 18% GST
    const finalAmount = subtotal + shipping + tax - discount
    
    return {
      subtotal,
      shipping,
      tax,
      discount,
      finalAmount
    }
  }

  const handleProceedToPayment = async () => {
    console.log("🔄 Starting payment process...")
    
    if (!selectedAddressId) {
      toast.error("Please select a delivery address")
      return
    }

    try {
      setProcessing(true)
      
      const { finalAmount } = calculateFinalAmount()
      console.log("💰 Final amount:", finalAmount)
      
      // Create order and initiate payment
      console.log("📡 Creating order...")
      const response = await fetch("http://localhost:3000/api/orders/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          items: items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price
          })),
          addressId: selectedAddressId,
          couponId: appliedCoupon?.id,
          totalAmount: finalAmount
        })
      })

      console.log("📡 Order API response status:", response.status)

      if (response.ok) {
        const data = await response.json()
        console.log("✅ Order created successfully:", data)
        console.log("🔑 Razorpay Key ID:", data.razorpayKeyId ? "✅ Present" : "❌ Missing")
        console.log("🆔 Razorpay Order ID:", data.razorpayOrderId ? "✅ Present" : "❌ Missing")
        
        // Initialize Razorpay payment
        try {
          console.log("🚀 Initializing Razorpay payment...")
          await initializeRazorpayPayment(data.order, data.razorpayOrderId, data.razorpayKeyId)
          console.log("✅ Razorpay initialization completed")
        } catch (error) {
          console.error("❌ Payment initialization failed:", error)
          toast.error("Payment initialization failed. Please try again.")
        }
      } else {
        const error = await response.json()
        console.error("❌ Order creation failed:", error)
        toast.error(error.message || "Failed to create order")
      }
    } catch (error) {
      console.error("❌ Error creating order:", error)
      toast.error("Failed to process order")
    } finally {
      setProcessing(false)
    }
  }

  const initializeRazorpayPayment = async (order: { id: string; totalAmount: number; orderNumber: string }, razorpayOrderId: string, razorpayKeyId: string) => {
    console.log("🎯 Initializing Razorpay with params:", {
      orderId: order.id,
      amount: order.totalAmount,
      razorpayOrderId,
      keyPresent: !!razorpayKeyId
    })

    if (!razorpayKeyId) {
      console.error("❌ Razorpay Key ID is missing!")
      toast.error("Payment configuration error. Please try again.")
      throw new Error("Razorpay Key ID is missing")
    }

    return new Promise<void>((resolve, reject) => {
      console.log("📜 Loading Razorpay script...")
      
      // Check if Razorpay is already loaded
      if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
        console.log("✅ Razorpay already loaded, opening payment modal...")
        openRazorpay()
        return
      }

      // Load Razorpay script
      const script = document.createElement("script")
      script.src = "https://checkout.razorpay.com/v1/checkout.js"
      script.async = true
      document.body.appendChild(script)

      script.onload = () => {
        console.log("✅ Razorpay script loaded successfully")
        openRazorpay()
      }

      script.onerror = () => {
        console.error("❌ Failed to load Razorpay script")
        toast.error("Failed to load payment gateway. Please check your internet connection.")
        reject(new Error("Failed to load Razorpay script"))
      }

      function openRazorpay() {
        try {
          const options = {
            key: razorpayKeyId,
            amount: order.totalAmount * 100, // Amount in paise
            currency: "INR",
            name: "TYOS Store",
            description: `Order #${order.orderNumber}`,
            order_id: razorpayOrderId,
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              try {
                console.log("✅ Payment successful, verifying...")
                // Verify payment on backend
                await verifyPayment(order.id, response)
                resolve()
              } catch (error) {
                console.error("❌ Payment verification failed:", error)
                toast.error("Payment verification failed. Please contact support.")
                reject(error)
              }
            },
            modal: {
              ondismiss: () => {
                console.log("⚠️ Payment modal dismissed by user")
                toast.error("Payment cancelled. Your order is still pending.")
                reject(new Error("Payment cancelled by user"))
              }
            },
            prefill: {
              name: session?.user.name || "",
              email: session?.user.email || "",
              contact: addresses.find(a => a.id === selectedAddressId)?.phone || ""
            },
            theme: {
              color: "#000000"
            }
          }

          console.log("🚀 Opening Razorpay modal with options:", {
            key: razorpayKeyId?.substring(0, 10) + "...",
            amount: options.amount,
            currency: options.currency,
            order_id: razorpayOrderId
          })

          const razorpay = new (window as unknown as { Razorpay: new (options: unknown) => { open: () => void } }).Razorpay(options)
          razorpay.open()
          console.log("🎉 Razorpay modal opened successfully")
        } catch (error) {
          console.error("❌ Error initializing Razorpay:", error)
          toast.error("Failed to initialize payment. Please try again.")
          reject(error)
        }
      }
    })
  }

  const verifyPayment = async (orderId: string, paymentResponse: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => {
    try {
      const response = await fetch("http://localhost:3000/api/orders/verify-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          orderId,
          razorpayOrderId: paymentResponse.razorpay_order_id,
          razorpayPaymentId: paymentResponse.razorpay_payment_id,
          razorpaySignature: paymentResponse.razorpay_signature
        })
      })

      if (response.ok) {
        const result = await response.json()
        console.log("✅ Payment verification response:", result)
        
        // Check Shiprocket status from backend response
        if (result.shiprocket) {
          console.log("🚀 [SHIPROCKET STATUS]:", result.shiprocket)
          if (result.shiprocketStatus === 'success') {
            console.log("🎉 Order automatically sent to Shiprocket for delivery!")
          } else {
            console.warn("⚠️ Shiprocket integration failed, but payment was successful")
          }
        }
        
        toast.success("Payment successful! Order confirmed.")
        clearCart()
        router.push(`/orders/${orderId}`)
      } else {
        const errorData = await response.json()
        console.error("Payment verification failed:", errorData)
        toast.error(errorData.error || "Payment verification failed. Please contact support.")
        throw new Error(errorData.error || "Payment verification failed")
      }
    } catch (error) {
      console.error("Error verifying payment:", error)
      toast.error("Payment verification failed. Please contact support.")
      throw error
    }
  }

  // if (loading) {
  //   return (
  //     <div className="min-h-screen mt-20">
  //       <div className="flex flex-col mt-16 xl:mt-20 items-center py-8 gap-8 self-stretch">
  //         <div className="w-[90vw] md:w-[81.875vw] max-w-6xl">
  //           <Skeleton className="h-8 w-32 mb-6" />
  //           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
  //             <div className="lg:col-span-2 space-y-6">
  //               <Skeleton className="h-48 w-full" />
  //               <Skeleton className="h-48 w-full" />
  //               <Skeleton className="h-32 w-full" />
  //             </div>
  //             <div className="space-y-6">
  //               <Skeleton className="h-96 w-full" />
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //     </div>
  //   )
  // }

  const { subtotal, shipping, tax, finalAmount } = calculateFinalAmount()

  return (
    <div className="min-h-screen mt-20">
      <div className="flex flex-col mt-16 xl:mt-20 items-center py-8 gap-8 self-stretch">
        <div className="w-[90vw] md:w-[81.875vw] max-w-6xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" className="border-black text-black hover:bg-black hover:text-white" onClick={() => router.back()}>
                <ChevronRightIcon className="h-4 w-4 mr-2 rotate-180" />
                Back
              </Button>
              <h1 className="text-2xl xl:text-3xl font-bold text-gray-900">
                Secure Checkout
              </h1>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Address & Payment */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPinIcon className="h-5 w-5" />
                  Delivery Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {addresses.length > 0 && !showAddressForm ? (
                  <>
                    <div className="space-y-3">
                      {addresses.map((address) => (
                        <div
                          key={address.id}
                          className={`p-4 border rounded-lg cursor-pointer transition-all ${
                            selectedAddressId === address.id
                              ? "border-black bg-gray-50"
                              : "border-gray-200 hover:border-gray-400"
                          }`}
                          onClick={() => setSelectedAddressId(address.id)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-medium">{address.name}</h3>
                                {address.isDefault && (
                                  <Badge variant="outline" className="text-xs">
                                    Default
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">
                                {address.addressLine1}
                                {address.addressLine2 && `, ${address.addressLine2}`}
                              </p>
                              <p className="text-sm text-gray-600">
                                {address.city}, {address.state} - {address.postalCode}
                              </p>
                              <p className="text-sm text-gray-600">
                                {address.country}
                              </p>
                              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                <span className="flex items-center gap-1">
                                  <PhoneIcon className="h-3 w-3" />
                                  {address.phone}
                                </span>
                                <span className="flex items-center gap-1">
                                  <MailIcon className="h-3 w-3" />
                                  {address.email}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4">
                              {selectedAddressId === address.id && (
                                <CheckIcon className="h-5 w-5 text-green-600" />
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <Button
                      variant="outline"
                      onClick={() => setShowAddressForm(true)}
                      className="w-full"
                    >
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Add New Address
                    </Button>
                  </>
                ) : (
                  <form onSubmit={handleAddAddress} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          value={newAddress.name}
                          onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={newAddress.phone}
                          onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={newAddress.email}
                        onChange={(e) => setNewAddress({ ...newAddress, email: e.target.value })}
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="addressLine1">Address Line 1</Label>
                      <Input
                        id="addressLine1"
                        value={newAddress.addressLine1}
                        onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="addressLine2">Address Line 2 (Optional)</Label>
                      <Input
                        id="addressLine2"
                        value={newAddress.addressLine2}
                        onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          value={newAddress.city}
                          onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="state">State</Label>
                        <Input
                          id="state"
                          value={newAddress.state}
                          onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="postalCode">Postal Code</Label>
                        <Input
                          id="postalCode"
                          value={newAddress.postalCode}
                          onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="country">Country</Label>
                        <Input
                          id="country"
                          value={newAddress.country}
                          onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="isDefault"
                        checked={newAddress.isDefault}
                        onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
                        className="rounded"
                      />
                      <Label htmlFor="isDefault" className="text-sm font-normal">
                        Set as default address
                      </Label>
                    </div>
                    
                    <div className="flex gap-3">
                      <Button
                        type="submit"
                        disabled={processing}
                        className="flex-1"
                      >
                        {processing ? "Saving..." : "Save Address"}
                      </Button>
                      {addresses.length > 0 && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowAddressForm(false)}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>

            {/* Coupon Code */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TagIcon className="h-5 w-5" />
                  Apply Coupon
                </CardTitle>
              </CardHeader>
              <CardContent>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div>
                      <p className="font-medium text-green-800">
                        {appliedCoupon.code}
                      </p>
                      <p className="text-sm text-green-600">
                        {appliedCoupon.discountType === "PERCENTAGE"
                          ? `${appliedCoupon.discountValue}% off`
                          : `₹${appliedCoupon.discountValue} off`}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveCoupon}
                      className="text-red-600 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleApplyCoupon}
                      variant="outline"
                    >
                      Apply
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCardIcon className="h-5 w-5" />
                  Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div 
                  className={`p-4 border rounded-lg transition-colors ${
                    !selectedAddressId || processing
                      ? "border-gray-300 bg-gray-100 cursor-not-allowed opacity-50"
                      : "border-black bg-gray-50 cursor-pointer hover:bg-gray-100"
                  }`}
                  onClick={!selectedAddressId || processing ? undefined : handleProceedToPayment}
                >
                                      <div className="flex items-center gap-3">
                      <div className="relative">
                        <Image
                          src="/razorpay-icon.svg"
                          alt="Razorpay"
                          width={40}
                          height={40}
                          className="rounded"
                        />
                        {processing && (
                          <div className="absolute inset-0 flex items-center justify-center bg-gray-200 bg-opacity-75 rounded">
                            <div className="animate-spin h-4 w-4 border-2 border-gray-600 border-t-transparent rounded-full"></div>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Pay with Razorpay</h3>
                        <p className="text-sm text-gray-600">
                          Cards, UPI, Net Banking, Wallets
                        </p>
                      </div>
                      <div className="text-sm text-gray-500">
                        {processing 
                          ? "Processing..." 
                          : !selectedAddressId 
                            ? "Select address first" 
                            : "Click to pay →"
                        }
                      </div>
                    </div>
                </div>
              </CardContent>
            </Card>
          </div>

                      {/* Right Column - Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Cart Items */}
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="relative w-16 h-16 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <div className="text-xs">No Image</div>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium truncate">{item.name}</h4>
                        <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                        <p className="text-sm font-medium">₹{(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span className="text-green-600">{shipping === 0 ? "FREE" : `₹${shipping.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax (GST 18%)</span>
                    <span>₹{tax.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount</span>
                      <span>-₹{discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>₹{finalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleProceedToPayment}
                  disabled={!selectedAddressId || processing}
                  className="w-full bg-black text-white hover:bg-gray-800"
                  size="lg"
                >
                  {processing ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      Pay Now with Razorpay
                      <ChevronRightIcon className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>

                <div className="text-xs text-center text-gray-500">
                  By placing this order, you agree to our Terms & Conditions
                </div>
              </CardContent>
              </Card>
            </div>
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