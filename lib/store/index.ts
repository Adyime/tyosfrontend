import { configureStore } from '@reduxjs/toolkit'
import cartReducer, {
  addToCart,
  removeFromCart,
  updateQuantity,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  clearError,
  setLoading,
  updateItemStock,
  fetchCartFromBackend,
  addToCartBackend,
  updateCartItemBackend,
  removeFromCartBackend,
  clearCartBackend,
} from './cartSlice'

export const store = configureStore({
  reducer: {
    cart: cartReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

// Re-export cart actions
export {
  addToCart,
  removeFromCart,
  updateQuantity,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  clearError,
  setLoading,
  updateItemStock,
  fetchCartFromBackend,
  addToCartBackend,
  updateCartItemBackend,
  removeFromCartBackend,
  clearCartBackend,
}

// Selector functions for easy access to cart state
export const selectCartItems = (state: RootState) => state.cart.items
export const selectCartTotalItems = (state: RootState) => state.cart.totalItems
export const selectCartTotalAmount = (state: RootState) => state.cart.totalAmount
export const selectCartIsLoading = (state: RootState) => state.cart.isLoading
export const selectCartError = (state: RootState) => state.cart.error
export const selectCartItemByProductId = (productId: string) => (state: RootState) =>
  state.cart.items.find(item => item.productId === productId)
export const selectCartItemQuantity = (productId: string) => (state: RootState) =>
  state.cart.items.find(item => item.productId === productId)?.quantity || 0 