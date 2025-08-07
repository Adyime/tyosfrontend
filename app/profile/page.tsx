"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"

import { 
  UserIcon,
  MapPinIcon,
  ShoppingBagIcon,
  LockIcon,
  PlusIcon,
  EditIcon,
  TrashIcon,
  EyeIcon,
  CalendarIcon,
  MailIcon,
  PhoneIcon
} from "lucide-react"
import { toast } from "sonner"

interface User {
  id: string
  name: string
  email: string
  phone?: string
  image?: string
  createdAt: string
  _count: {
    orders: number
    addresses: number
  }
}

interface Address {
  id: string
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
}

interface Order {
  id: string
  orderNumber: string
  status: string
  total: number
  createdAt: string
  items: Array<{
    id: string
    quantity: number
    product: {
      id: string
      name: string
      images: Array<{
        imageData: string
      }>
    }
  }>
}

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [addresses, setAddresses] = useState<Address[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("account")
  
  // Forms state
  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: ""
  })
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  })
  const [addressForm, setAddressForm] = useState({
    name: "",
    phone: "",
    email: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    country: "",
    postalCode: "",
    isDefault: false
  })
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  const checkAuthAndLoadData = useCallback(async () => {
    try {
      setLoading(true)
      
      const { data: session } = await authClient.getSession()
      
      if (!session) {
        toast.error("Please login to view your profile")
        router.push("/auth/sign-in")
        return
      }

      await Promise.all([
        fetchProfile(),
        fetchAddresses(),
        fetchRecentOrders()
      ])
      
    } catch (error) {
      console.error("Error loading profile data:", error)
      toast.error("Error loading profile data")
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    checkAuthAndLoadData()
  }, [checkAuthAndLoadData])

  const fetchProfile = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/profile", {
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include"
      })

      if (response.ok) {
        const data = await response.json()
        setUser(data)
        setProfileForm({
          name: data.name || "",
          phone: data.phone || ""
        })
        setAddressForm(prev => ({
          ...prev,
          name: data.name || "",
          email: data.email || ""
        }))
      }
    } catch (error) {
      console.error("Error fetching profile:", error)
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
      }
    } catch (error) {
      console.error("Error fetching addresses:", error)
    }
  }

  const fetchRecentOrders = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/orders?limit=5", {
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include"
      })

      if (response.ok) {
        const data = await response.json()
        setOrders(data.orders || [])
      }
    } catch (error) {
      console.error("Error fetching orders:", error)
    }
  }

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdating(true)

    try {
      const response = await fetch("http://localhost:3000/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(profileForm)
      })

      if (response.ok) {
        const updatedUser = await response.json()
        setUser(prev => prev ? { ...prev, ...updatedUser } : null)
        toast.success("Profile updated successfully")
      } else {
        const error = await response.json()
        toast.error(error.error || "Failed to update profile")
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      toast.error("Failed to update profile")
    } finally {
      setUpdating(false)
    }
  }

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdating(true)

    try {
      const response = await fetch("http://localhost:3000/api/profile/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(passwordForm)
      })

      if (response.ok) {
        toast.success("Password changed successfully")
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        })
      } else {
        const error = await response.json()
        toast.error(error.error || "Failed to change password")
      }
    } catch (error) {
      console.error("Error changing password:", error)
      toast.error("Failed to change password")
    } finally {
      setUpdating(false)
    }
  }

  const saveAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdating(true)

    try {
      const url = editingAddressId 
        ? `http://localhost:3000/api/addresses/${editingAddressId}`
        : "http://localhost:3000/api/addresses"
      
      const method = editingAddressId ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(addressForm)
      })

      if (response.ok) {
        toast.success(editingAddressId ? "Address updated successfully" : "Address added successfully")
        setShowAddressForm(false)
        setEditingAddressId(null)
        setAddressForm({
          name: user?.name || "",
          phone: "",
          email: user?.email || "",
          addressLine1: "",
          addressLine2: "",
          city: "",
          state: "",
          country: "",
          postalCode: "",
          isDefault: false
        })
        await fetchAddresses()
      } else {
        const error = await response.json()
        toast.error(error.error || "Failed to save address")
      }
    } catch (error) {
      console.error("Error saving address:", error)
      toast.error("Failed to save address")
    } finally {
      setUpdating(false)
    }
  }

  const deleteAddress = async (addressId: string) => {
    if (!confirm("Are you sure you want to delete this address?")) return

    try {
      const response = await fetch(`http://localhost:3000/api/addresses/${addressId}`, {
        method: "DELETE",
        credentials: "include"
      })

      if (response.ok) {
        toast.success("Address deleted successfully")
        await fetchAddresses()
      } else {
        toast.error("Failed to delete address")
      }
    } catch (error) {
      console.error("Error deleting address:", error)
      toast.error("Failed to delete address")
    }
  }

  const editAddress = (address: Address) => {
    setAddressForm({
      ...address,
      addressLine2: address.addressLine2 || ""
    })
    setEditingAddressId(address.id)
    setShowAddressForm(true)
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
      case 'shipped':
      case 'delivered':
        return 'default'
      case 'cancelled':
        return 'destructive'
      default:
        return 'outline'
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col  items-center py-4 gap-4 self-stretch min-h-screen justify-center">
        <div className="w-[90vw] md:w-[81.875vw]">
          <Skeleton className="h-8 w-48 mb-6" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex flex-col mt-20 items-center py-4 gap-4 self-stretch min-h-screen justify-center">
        <div className="w-[90vw] md:w-[81.875vw] text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Profile Not Found</h1>
          <Link href="/">
            <Button>Return to Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col mt-15  items-center py-4 gap-4 self-stretch min-h-screen">
      <div className="w-[90vw] md:w-[81.875vw] py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Account</h1>
          <p className="text-gray-600 mt-2">Manage your account settings and preferences</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)] rounded-lg">
            <TabsTrigger value="account" className="flex items-center gap-2">
              <UserIcon className="h-4 w-4" />
              Account
            </TabsTrigger>
            <TabsTrigger value="addresses" className="flex items-center gap-2">
              <MapPinIcon className="h-4 w-4" />
              Addresses
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <ShoppingBagIcon className="h-4 w-4" />
              Orders
            </TabsTrigger>
          </TabsList>

          {/* Account Tab */}
          <TabsContent value="account" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Profile Information */}
              <Card className="shadow-[0px_4px_8px_0px_rgba(0,0,0,0.08)] border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserIcon className="h-5 w-5" />
                    Profile Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={updateProfile} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Your full name"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        value={user.email}
                        disabled
                        className="bg-gray-50"
                      />
                      <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="Your phone number"
                      />
                    </div>
                    <Button type="submit" disabled={updating} className="w-full">
                      {updating ? "Updating..." : "Update Profile"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Change Password */}
              <Card className="shadow-[0px_4px_8px_0px_rgba(0,0,0,0.08)] border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <LockIcon className="h-5 w-5" />
                    Change Password
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={changePassword} className="space-y-4">
                    <div>
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input
                        id="currentPassword"
                        type="password"
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                        placeholder="Enter current password"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                        placeholder="Enter new password"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        placeholder="Confirm new password"
                        required
                      />
                    </div>
                    <Button type="submit" disabled={updating} className="w-full">
                      {updating ? "Changing..." : "Change Password"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Account Stats */}
            <Card className="shadow-[0px_4px_8px_0px_rgba(0,0,0,0.08)] border-0">
              <CardHeader>
                <CardTitle>Account Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <ShoppingBagIcon className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-900">{user._count.orders}</div>
                    <div className="text-sm text-blue-600">Total Orders</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <MapPinIcon className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-900">{user._count.addresses}</div>
                    <div className="text-sm text-green-600">Saved Addresses</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <CalendarIcon className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-purple-900">
                      {new Date(user.createdAt).getFullYear()}
                    </div>
                    <div className="text-sm text-purple-600">Member Since</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Addresses Tab */}
          <TabsContent value="addresses" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Delivery Addresses</h2>
              <Button 
                onClick={() => {
                  setEditingAddressId(null)
                  setAddressForm({
                    name: user?.name || "",
                    phone: "",
                    email: user?.email || "",
                    addressLine1: "",
                    addressLine2: "",
                    city: "",
                    state: "",
                    country: "",
                    postalCode: "",
                    isDefault: false
                  })
                  setShowAddressForm(true)
                }}
                className="bg-black text-white hover:bg-gray-800"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Add New Address
              </Button>
            </div>

            {showAddressForm && (
              <Card className="shadow-[0px_4px_8px_0px_rgba(0,0,0,0.08)] border-0">
                <CardHeader>
                  <CardTitle>
                    {editingAddressId ? "Edit Address" : "Add New Address"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={saveAddress} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="addressName">Full Name</Label>
                        <Input
                          id="addressName"
                          value={addressForm.name}
                          onChange={(e) => setAddressForm(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Full name"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="addressPhone">Phone Number</Label>
                        <Input
                          id="addressPhone"
                          value={addressForm.phone}
                          onChange={(e) => setAddressForm(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="Phone number"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="addressEmail">Email Address</Label>
                      <Input
                        id="addressEmail"
                        type="email"
                        value={addressForm.email}
                        onChange={(e) => setAddressForm(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="Email address"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="addressLine1">Address Line 1</Label>
                      <Input
                        id="addressLine1"
                        value={addressForm.addressLine1}
                        onChange={(e) => setAddressForm(prev => ({ ...prev, addressLine1: e.target.value }))}
                        placeholder="Street address"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="addressLine2">Address Line 2 (Optional)</Label>
                      <Input
                        id="addressLine2"
                        value={addressForm.addressLine2}
                        onChange={(e) => setAddressForm(prev => ({ ...prev, addressLine2: e.target.value }))}
                        placeholder="Apartment, suite, etc."
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          value={addressForm.city}
                          onChange={(e) => setAddressForm(prev => ({ ...prev, city: e.target.value }))}
                          placeholder="City"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="state">State</Label>
                        <Input
                          id="state"
                          value={addressForm.state}
                          onChange={(e) => setAddressForm(prev => ({ ...prev, state: e.target.value }))}
                          placeholder="State"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="postalCode">Postal Code</Label>
                        <Input
                          id="postalCode"
                          value={addressForm.postalCode}
                          onChange={(e) => setAddressForm(prev => ({ ...prev, postalCode: e.target.value }))}
                          placeholder="Postal code"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        value={addressForm.country}
                        onChange={(e) => setAddressForm(prev => ({ ...prev, country: e.target.value }))}
                        placeholder="Country"
                        required
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="isDefault"
                        checked={addressForm.isDefault}
                        onChange={(e) => setAddressForm(prev => ({ ...prev, isDefault: e.target.checked }))}
                        className="rounded"
                      />
                      <Label htmlFor="isDefault" className="text-sm">
                        Set as default address
                      </Label>
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" disabled={updating}>
                        {updating ? "Saving..." : (editingAddressId ? "Update Address" : "Add Address")}
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => {
                          setShowAddressForm(false)
                          setEditingAddressId(null)
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((address) => (
                <Card key={address.id} className="relative shadow-[0px_4px_8px_0px_rgba(0,0,0,0.08)] border-0">
                  {address.isDefault && (
                    <Badge className="absolute top-2 right-2 bg-green-100 text-green-800">
                      Default
                    </Badge>
                  )}
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{address.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p>{address.addressLine1}</p>
                      {address.addressLine2 && <p>{address.addressLine2}</p>}
                      <p>{address.city}, {address.state} - {address.postalCode}</p>
                      <p>{address.country}</p>
                      <div className="flex items-center gap-4 pt-2 border-t">
                        <div className="flex items-center gap-1">
                          <PhoneIcon className="h-3 w-3" />
                          <span className="text-xs">{address.phone}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MailIcon className="h-3 w-3" />
                          <span className="text-xs">{address.email}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => editAddress(address)}
                      >
                        <EditIcon className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => deleteAddress(address.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <TrashIcon className="h-3 w-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {addresses.length === 0 && !showAddressForm && (
              <Card className="text-center py-12 shadow-[0px_4px_8px_0px_rgba(0,0,0,0.08)] border-0">
                <CardContent>
                  <MapPinIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No addresses yet</h3>
                  <p className="text-gray-600 mb-6">Add your first delivery address to get started.</p>
                  <Button 
                    onClick={() => setShowAddressForm(true)}
                    className="bg-black text-white hover:bg-gray-800"
                  >
                    Add Your First Address
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Recent Orders</h2>
              <Link href="/orders">
                <Button variant="outline">View All Orders</Button>
              </Link>
            </div>

            {orders.length === 0 ? (
              <Card className="text-center py-12 shadow-[0px_4px_8px_0px_rgba(0,0,0,0.08)] border-0">
                <CardContent>
                  <ShoppingBagIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders yet</h3>
                  <p className="text-gray-600 mb-6">You haven&apos;t placed any orders yet. Start shopping to see your orders here.</p>
                  <Link href="/products">
                    <Button className="bg-black text-white hover:bg-gray-800">
                      Start Shopping
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <Card key={order.id} className="shadow-[0px_4px_8px_0px_rgba(0,0,0,0.08)] border-0">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-semibold">Order #{order.orderNumber}</h3>
                          <p className="text-sm text-gray-600">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge variant={getStatusColor(order.status)} className="mb-2">
                            {order.status}
                          </Badge>
                          <div className="font-semibold">₹{Number(order.total).toFixed(2)}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">
                            {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                        <Link href={`/orders/${order.id}`}>
                          <Button size="sm" variant="outline">
                            <EyeIcon className="h-4 w-4 mr-1" />
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
} 