"use client"

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { 
  ShoppingCartIcon, 
  MinusIcon, 
  PlusIcon, 
  TrashIcon, 
  XIcon 
} from 'lucide-react'
import { useCart } from '@/lib/hooks/useCart'

interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { 
    items, 
    totalItems, 
    totalAmount, 
    isEmpty, 
    getFormattedTotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    loadCart
  } = useCart()

  // Load cart when drawer opens
  React.useEffect(() => {
    if (isOpen) {
      loadCart()
    }
  }, [isOpen, loadCart])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-lg z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <ShoppingCartIcon className="h-5 w-5" />
            <h2 className="text-lg font-semibold">
              Shopping Cart ({totalItems})
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <XIcon className="h-4 w-4" />
          </Button>
        </div>

        {/* Cart Content */}
        <div className="flex-1 overflow-y-auto">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <ShoppingCartIcon className="h-16 w-16 mb-4" />
              <h3 className="text-lg font-medium mb-2">Your cart is empty</h3>
              <p className="text-sm text-center mb-4">
                Add some products to get started!
              </p>
              <Button onClick={onClose} variant="outline">
                Continue Shopping
              </Button>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {items.map((item) => (
                <Card key={item.id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      {/* Product Image */}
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

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <Link 
                          href={`/products/${item.slug}`}
                          className="block"
                          onClick={onClose}
                        >
                          <h3 className="font-medium text-sm text-gray-900 truncate hover:text-gray-600">
                            {item.name}
                          </h3>
                        </Link>
                        
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-sm font-semibold text-gray-900">
                            ₹{item.price.toFixed(2)}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {item.stock} available
                          </Badge>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-gray-300 rounded">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => decreaseQuantity(item.productId)}
                              className="h-8 w-8 p-0"
                            >
                              <MinusIcon className="h-3 w-3" />
                            </Button>
                            <span className="px-3 py-1 text-sm min-w-[40px] text-center">
                              {item.quantity}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => increaseQuantity(item.productId)}
                              disabled={item.quantity >= item.maxQuantity}
                              className="h-8 w-8 p-0"
                            >
                              <PlusIcon className="h-3 w-3" />
                            </Button>
                          </div>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromCart(item.productId, item.name)}
                            className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <TrashIcon className="h-3 w-3" />
                          </Button>
                        </div>

                        {/* Subtotal */}
                        <div className="text-xs text-gray-500 mt-1">
                          Subtotal: ₹{(item.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Clear Cart Button */}
              {!isEmpty && (
                <Button
                  variant="outline"
                  onClick={clearCart}
                  className="w-full text-red-500 hover:text-red-700 hover:bg-red-50"
                  size="sm"
                >
                  <TrashIcon className="h-4 w-4 mr-2" />
                  Clear Cart
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Footer with Total and Checkout */}
        {!isEmpty && (
          <div className="border-t p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">Total:</span>
              <span className="text-xl font-bold">₹{getFormattedTotal()}</span>
            </div>
            
            <div className="space-y-2">
              <Button 
                className="w-full bg-black text-white hover:bg-gray-800"
                size="lg"
              >
                Proceed to Checkout
              </Button>
              <Button 
                variant="outline" 
                onClick={onClose}
                className="w-full"
              >
                Continue Shopping
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  )
} 