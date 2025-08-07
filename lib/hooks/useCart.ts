import { useDispatch, useSelector } from 'react-redux'
import { useEffect, useCallback } from 'react'
import { toast } from 'sonner'
import { AppDispatch, RootState } from '@/lib/store'
import {
  addToCart as addToCartAction,
  removeFromCart as removeFromCartAction,
  updateQuantity as updateQuantityAction,
  increaseQuantity as increaseQuantityAction,
  decreaseQuantity as decreaseQuantityAction,
  clearCart as clearCartAction,
  clearError,
  setLoading,
  updateItemStock as updateItemStockAction,
  fetchCartFromBackend,
  addToCartBackend,
  updateCartItemBackend,
  removeFromCartBackend,
  clearCartBackend,
  selectCartItems,
  selectCartTotalItems,
  selectCartTotalAmount,
  selectCartIsLoading,
  selectCartError,
  selectCartItemByProductId,
  selectCartItemQuantity,
} from '@/lib/store'
import { Product } from '@/lib/api'

export const useCart = () => {
  const dispatch = useDispatch<AppDispatch>()
  
  // Selectors
  const items = useSelector(selectCartItems)
  const totalItems = useSelector(selectCartTotalItems)
  const totalAmount = useSelector(selectCartTotalAmount)
  const isLoading = useSelector(selectCartIsLoading)
  const error = useSelector(selectCartError)

  // Handle errors with toast notifications
  useEffect(() => {
    if (error) {
      toast.error(error)
      // Clear error after showing toast
      dispatch(clearError())
    }
  }, [error, dispatch])

  // Load cart from backend on mount
  const loadCart = useCallback(() => {
    dispatch(fetchCartFromBackend())
  }, [dispatch])

  // Cart operations with toast notifications and backend sync
  const addToCart = async (product: Product, quantity: number = 1) => {
    try {
      const result = await dispatch(addToCartBackend({ product, quantity }))
      
      if (addToCartBackend.fulfilled.match(result)) {
        toast.success(`🛒 ${product.name} added to cart!`)
      } else {
        throw new Error(result.payload as string)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add item to cart')
    }
  }

  const removeFromCart = async (productId: string, productName?: string) => {
    try {
      const result = await dispatch(removeFromCartBackend(productId))
      
      if (removeFromCartBackend.fulfilled.match(result)) {
        toast.success(`🗑️ ${productName || 'Item'} removed from cart`)
      } else {
        throw new Error(result.payload as string)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to remove item from cart')
    }
  }

  const updateQuantity = async (productId: string, quantity: number, productName?: string) => {
    try {
      const result = await dispatch(updateCartItemBackend({ productId, quantity }))
      
      if (updateCartItemBackend.fulfilled.match(result)) {
        if (quantity === 0) {
          toast.success(`🗑️ ${productName || 'Item'} removed from cart`)
        } else {
                  toast.success(`✅ Quantity updated to ${quantity}`)
        }
      } else {
        throw new Error(result.payload as string)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update quantity')
    }
  }

  const increaseQuantity = async (productId: string) => {
    const currentItem = items.find(item => item.productId === productId)
    if (!currentItem) return
    
    try {
      const newQuantity = currentItem.quantity + 1
      const result = await dispatch(updateCartItemBackend({ productId, quantity: newQuantity }))
      
      if (updateCartItemBackend.fulfilled.match(result)) {
        toast.success('➕ Quantity increased')
      } else {
        throw new Error(result.payload as string)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to increase quantity')
    }
  }

  const decreaseQuantity = async (productId: string) => {
    const currentItem = items.find(item => item.productId === productId)
    if (!currentItem) return
    
    try {
      const newQuantity = currentItem.quantity - 1
      const result = await dispatch(updateCartItemBackend({ productId, quantity: newQuantity }))
      
      if (updateCartItemBackend.fulfilled.match(result)) {
        toast.success(newQuantity === 0 ? '🗑️ Item removed from cart' : '➖ Quantity decreased')
      } else {
        throw new Error(result.payload as string)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to decrease quantity')
    }
  }

  const clearCart = async () => {
    try {
      const result = await dispatch(clearCartBackend())
      
      if (clearCartBackend.fulfilled.match(result)) {
        toast.success('🧹 Cart cleared')
      } else {
        throw new Error(result.payload as string)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to clear cart')
    }
  }

  const updateItemStock = (productId: string, newStock: number) => {
    try {
      dispatch(updateItemStockAction({ productId, newStock }))
    } catch (err) {
      console.error('Failed to update item stock:', err)
    }
  }

  // Utility functions
  const getItemQuantity = (productId: string) => {
    return items.find(item => item.productId === productId)?.quantity || 0
  }

  const getCartItem = (productId: string) => {
    return items.find(item => item.productId === productId)
  }

  const isInCart = (productId: string) => {
    return items.some(item => item.productId === productId)
  }

  const getFormattedTotal = () => {
    return totalAmount.toFixed(2)
  }

  const isEmpty = items.length === 0

  return {
    // State
    items,
    totalItems,
    totalAmount,
    isLoading,
    error,
    isEmpty,
    
    // Actions
    addToCart,
    removeFromCart,
    updateQuantity,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    updateItemStock,
    loadCart,
    
    // Utilities
    getItemQuantity,
    getCartItem,
    isInCart,
    getFormattedTotal,
  }
}

// Hook for getting cart item by product ID
export const useCartItem = (productId: string) => {
  return useSelector(selectCartItemByProductId(productId))
}

// Hook for getting cart item quantity by product ID
export const useCartItemQuantity = (productId: string) => {
  return useSelector(selectCartItemQuantity(productId))
} 