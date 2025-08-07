"use client"

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useCart } from "@/lib/hooks/useCart"
import { Product, productsApi } from "@/lib/api"
import { MinusIcon, PlusIcon, TrashIcon, ShoppingBagIcon, ArrowLeftIcon } from "lucide-react"
import ProductCard from "@/components/ProductCard"

const CartPage = () => {
  const { 
    items, 
    totalItems, 
    isLoading, 
    isEmpty, 
    removeFromCart, 
    increaseQuantity, 
    decreaseQuantity,
    getFormattedTotal,
    loadCart
  } = useCart()

  const [recommendations, setRecommendations] = useState<Product[]>([])
  const [loadingRecommendations, setLoadingRecommendations] = useState(false)

  useEffect(() => {
    loadCart()
  }, [loadCart])

  const fetchRecommendations = React.useCallback(async () => {
    setLoadingRecommendations(true)
    try {
      // For getting better recommendations, we'll fetch featured products first
      // Then we can potentially filter by categories in a future enhancement
      const response = await productsApi.getFeatured(12)
      
      if (response.data?.products) {
        // Filter out products already in cart
        const cartProductIds = items.map(item => item.productId)
        const filtered = response.data.products.filter((product: Product) => 
          !cartProductIds.includes(product.id)
        )
        
        // Randomize the recommendations for variety
        const shuffled = filtered.sort(() => 0.5 - Math.random())
        setRecommendations(shuffled.slice(0, 6))
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error)
      // Fallback: try to fetch any products
      try {
        const fallbackResponse = await productsApi.getAll({ limit: 8 })
        if (fallbackResponse.data?.products) {
          const cartProductIds = items.map(item => item.productId)
          const filtered = fallbackResponse.data.products.filter((product: Product) => 
            !cartProductIds.includes(product.id)
          )
          setRecommendations(filtered.slice(0, 6))
        }
      } catch (fallbackError) {
        console.error('Error fetching fallback recommendations:', fallbackError)
      }
    } finally {
      setLoadingRecommendations(false)
    }
  }, [items])

  useEffect(() => {
    if (items.length > 0) {
      fetchRecommendations()
    }
  }, [items, fetchRecommendations])



  // if (isLoading) {
  //   return (
  //     <div className="min-h-screen mt-20 ">
  //       <div className="flex flex-col mt-16 xl:mt-20 items-center py-8 gap-8 self-stretch">
  //         <div className="w-[90vw] md:w-[81.875vw] max-w-6xl">
  //           <Skeleton className="h-8 w-32 mb-6" />
  //           <div className="grid gap-6">
  //             {[1, 2, 3].map((i) => (
  //               <Skeleton key={i} className="h-32 w-full" />
  //             ))}
  //           </div>
  //         </div>
  //       </div>
  //     </div>
  //   )
  // }

  if (isEmpty) {
    return (
      <div className="min-h-screen mt-20 ">
        <div className="flex flex-col mt-16 xl:mt-20 items-center py-8 gap-8 self-stretch">
          <div className="w-[90vw] md:w-[81.875vw] max-w-6xl">
            <div className="flex items-center gap-4 mb-6">
              <Link href="/products">
                <Button variant="outline" size="sm" className="border-black text-black hover:bg-black hover:text-white">
                  <ArrowLeftIcon className="h-4 w-4 mr-2" />
                  Continue Shopping
                </Button>
              </Link>
            </div>
            
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingBagIcon className="h-24 w-24 text-gray-400 mb-6" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
              <p className="text-gray-600 mb-8">Looks like you haven&apos;t added anything to your cart yet.</p>
              <Link href="/products">
                <Button size="lg" className="bg-black text-white hover:bg-gray-800">
                  Start Shopping
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen mt-20 ">
      <div className="flex flex-col mt-16 xl:mt-20 items-center py-8 gap-8 self-stretch">
        <div className="w-[90vw] md:w-[81.875vw] max-w-6xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Link href="/products">
                <Button variant="outline" size="sm" className="border-black text-black hover:bg-black hover:text-white">
                  <ArrowLeftIcon className="h-4 w-4 mr-2" />
                  Continue Shopping
                </Button>
              </Link>
              <h1 className="text-2xl xl:text-3xl font-bold text-gray-900">
                Shopping Cart ({totalItems} items)
              </h1>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <Card key={item.id} className="overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      {/* Product Image */}
                      <div className="relative w-24 h-24 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                        <Image
                          src={item.image || '/placeholder-product.jpg'}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-2">
                          <Link href={`/products/${item.slug}`}>
                            <h3 className="font-medium text-gray-900 hover:text-gray-600 transition-colors line-clamp-2">
                              {item.name}
                            </h3>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromCart(item.productId, item.name)}
                            className="text-gray-400 hover:text-red-600 -mr-2"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            {/* Quantity Controls */}
                            <div className="flex items-center border border-gray-300 rounded-lg">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => decreaseQuantity(item.productId)}
                                className="h-8 w-8 p-0 hover:bg-gray-100"
                              >
                                <MinusIcon className="h-3 w-3" />
                              </Button>
                              <span className="px-3 py-1 text-sm font-medium min-w-[2rem] text-center">
                                {item.quantity}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => increaseQuantity(item.productId)}
                                disabled={item.quantity >= item.maxQuantity}
                                className="h-8 w-8 p-0 hover:bg-gray-100"
                              >
                                <PlusIcon className="h-3 w-3" />
                              </Button>
                            </div>

                            {/* Stock Info */}
                            {item.stock <= 5 && (
                              <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-300">
                                Only {item.stock} left
                              </Badge>
                            )}
                          </div>

                          {/* Price */}
                          <div className="text-right">
                            <div className="text-lg font-bold text-gray-900">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </div>
                            <div className="text-sm text-gray-500">
                              ₹{item.price.toFixed(2)} each
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-8">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal ({totalItems} items)</span>
                      <span className="font-medium">₹{getFormattedTotal()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Shipping</span>
                      <span className="font-medium text-green-600">Free</span>
                    </div>
                    <hr className="border-gray-200" />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span>₹{getFormattedTotal()}</span>
                    </div>
                  </div>

                  <Link href="/checkout">
                    <Button className="w-full bg-black text-white hover:bg-gray-800" size="lg">
                      Proceed to Checkout
                    </Button>
                  </Link>

                  <div className="mt-4 text-sm text-gray-500 text-center">
                    <p>Free shipping on orders above ₹500</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Recommendations Section */}
          {recommendations.length > 0 && (
            <div className="mt-16">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">You might also like</h2>
                <Link href="/products">
                  <Button variant="outline" className="border-black text-black hover:bg-black hover:text-white">
                    View All Products
                  </Button>
                </Link>
              </div>

              {loadingRecommendations ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <Skeleton key={i} className="h-96 w-full" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recommendations.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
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

export default CartPage