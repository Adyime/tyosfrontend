import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit'
import { Product } from '@/lib/api'

// Cart API base URL - Cart endpoints are directly under /api, not /api/admin
const CART_API_BASE_URL = 'http://localhost:3000/api'

export interface CartItem {
  id: string
  productId: string
  name: string
  price: number
  quantity: number
  image?: string
  slug: string
  stock: number
  maxQuantity: number
}

export interface CartState {
  items: CartItem[]
  totalItems: number
  totalAmount: number
  isLoading: boolean
  error: string | null
}

const initialState: CartState = {
  items: [],
  totalItems: 0,
  totalAmount: 0,
  isLoading: false,
  error: null,
}

// Helper function to calculate totals
const calculateTotals = (items: CartItem[]) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  return { totalItems, totalAmount }
}

// Helper function to create cart item from product
const createCartItem = (product: Product, quantity: number): CartItem => ({
  id: `${product.id}-${Date.now()}`, // Unique cart item ID
  productId: product.id,
  name: product.name,
  price: Number(product.price),
  quantity,
  image: product.images?.[0]?.imageData,
  slug: product.slug,
  stock: product.stock,
  maxQuantity: product.stock,
})

// Async thunks for backend operations
export const fetchCartFromBackend = createAsyncThunk(
  'cart/fetchFromBackend',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${CART_API_BASE_URL}/cart`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Failed to fetch cart')
      }

      const data = await response.json()
      return data
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch cart')
    }
  }
)

export const addToCartBackend = createAsyncThunk(
  'cart/addToBackend',
  async ({ product, quantity }: { product: Product; quantity: number }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${CART_API_BASE_URL}/cart`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId: product.id,
          quantity,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add to cart')
      }

      // Return the product and quantity for local state update
      return { product, quantity }
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to add to cart')
    }
  }
)

export const updateCartItemBackend = createAsyncThunk(
  'cart/updateItemBackend',
  async ({ productId, quantity }: { productId: string; quantity: number }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${CART_API_BASE_URL}/cart`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId,
          quantity,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update cart')
      }

      return { productId, quantity }
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update cart')
    }
  }
)

export const removeFromCartBackend = createAsyncThunk(
  'cart/removeFromBackend',
  async (productId: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`${CART_API_BASE_URL}/cart/${productId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to remove from cart')
      }

      return productId
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to remove from cart')
    }
  }
)

export const clearCartBackend = createAsyncThunk(
  'cart/clearBackend',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${CART_API_BASE_URL}/cart`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to clear cart')
      }

      return true
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to clear cart')
    }
  }
)

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Add item to cart
    addToCart: (state, action: PayloadAction<{ product: Product; quantity: number }>) => {
      const { product, quantity } = action.payload
      
      // Validation
      if (quantity <= 0) {
        state.error = 'Quantity must be greater than 0'
        return
      }
      
      if (quantity > product.stock) {
        state.error = `Only ${product.stock} items available in stock`
        return
      }
      
      if (product.stock === 0) {
        state.error = 'Product is out of stock'
        return
      }

      // Check if product already exists in cart
      const existingItemIndex = state.items.findIndex(item => item.productId === product.id)
      
      if (existingItemIndex >= 0) {
        const existingItem = state.items[existingItemIndex]
        const newQuantity = existingItem.quantity + quantity
        
        if (newQuantity > product.stock) {
          state.error = `Cannot add more items. Maximum ${product.stock} available`
          return
        }
        
        // Update existing item quantity
        state.items[existingItemIndex].quantity = newQuantity
      } else {
        // Add new item to cart
        const newItem = createCartItem(product, quantity)
        state.items.push(newItem)
      }
      
      // Update totals
      const totals = calculateTotals(state.items)
      state.totalItems = totals.totalItems
      state.totalAmount = totals.totalAmount
      state.error = null
    },

    // Remove item from cart completely
    removeFromCart: (state, action: PayloadAction<string>) => {
      const productId = action.payload
      state.items = state.items.filter(item => item.productId !== productId)
      
      // Update totals
      const totals = calculateTotals(state.items)
      state.totalItems = totals.totalItems
      state.totalAmount = totals.totalAmount
      state.error = null
    },

    // Update item quantity
    updateQuantity: (state, action: PayloadAction<{ productId: string; quantity: number }>) => {
      const { productId, quantity } = action.payload
      
      // Validation
      if (quantity < 0) {
        state.error = 'Quantity cannot be negative'
        return
      }
      
      const itemIndex = state.items.findIndex(item => item.productId === productId)
      
      if (itemIndex === -1) {
        state.error = 'Item not found in cart'
        return
      }
      
      const item = state.items[itemIndex]
      
      if (quantity === 0) {
        // Remove item if quantity is 0
        state.items.splice(itemIndex, 1)
      } else {
        if (quantity > item.maxQuantity) {
          state.error = `Maximum ${item.maxQuantity} items available`
          return
        }
        
        // Update quantity
        state.items[itemIndex].quantity = quantity
      }
      
      // Update totals
      const totals = calculateTotals(state.items)
      state.totalItems = totals.totalItems
      state.totalAmount = totals.totalAmount
      state.error = null
    },

    // Increase item quantity by 1
    increaseQuantity: (state, action: PayloadAction<string>) => {
      const productId = action.payload
      const itemIndex = state.items.findIndex(item => item.productId === productId)
      
      if (itemIndex === -1) {
        state.error = 'Item not found in cart'
        return
      }
      
      const item = state.items[itemIndex]
      
      if (item.quantity >= item.maxQuantity) {
        state.error = `Maximum ${item.maxQuantity} items available`
        return
      }
      
      state.items[itemIndex].quantity += 1
      
      // Update totals
      const totals = calculateTotals(state.items)
      state.totalItems = totals.totalItems
      state.totalAmount = totals.totalAmount
      state.error = null
    },

    // Decrease item quantity by 1
    decreaseQuantity: (state, action: PayloadAction<string>) => {
      const productId = action.payload
      const itemIndex = state.items.findIndex(item => item.productId === productId)
      
      if (itemIndex === -1) {
        state.error = 'Item not found in cart'
        return
      }
      
      const item = state.items[itemIndex]
      
      if (item.quantity <= 1) {
        // Remove item if quantity would become 0
        state.items.splice(itemIndex, 1)
      } else {
        state.items[itemIndex].quantity -= 1
      }
      
      // Update totals
      const totals = calculateTotals(state.items)
      state.totalItems = totals.totalItems
      state.totalAmount = totals.totalAmount
      state.error = null
    },

    // Clear entire cart
    clearCart: (state) => {
      state.items = []
      state.totalItems = 0
      state.totalAmount = 0
      state.error = null
    },

    // Clear error
    clearError: (state) => {
      state.error = null
    },

    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },

    // Update cart item stock (when product stock changes)
    updateItemStock: (state, action: PayloadAction<{ productId: string; newStock: number }>) => {
      const { productId, newStock } = action.payload
      const itemIndex = state.items.findIndex(item => item.productId === productId)
      
      if (itemIndex !== -1) {
        const item = state.items[itemIndex]
        state.items[itemIndex].stock = newStock
        state.items[itemIndex].maxQuantity = newStock
        
        // If current quantity exceeds new stock, adjust it
        if (item.quantity > newStock) {
          if (newStock === 0) {
            // Remove item if out of stock
            state.items.splice(itemIndex, 1)
          } else {
            state.items[itemIndex].quantity = newStock
          }
          
          // Update totals
          const totals = calculateTotals(state.items)
          state.totalItems = totals.totalItems
          state.totalAmount = totals.totalAmount
        }
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch cart from backend
    builder
      .addCase(fetchCartFromBackend.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchCartFromBackend.fulfilled, (state, action) => {
        state.isLoading = false
        state.items = action.payload.items || []
        state.totalItems = action.payload.totalItems || 0
        state.totalAmount = action.payload.totalAmount || 0
        state.error = null
      })
      .addCase(fetchCartFromBackend.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    // Add to cart backend
    builder
      .addCase(addToCartBackend.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(addToCartBackend.fulfilled, (state, action) => {
        state.isLoading = false
        const { product, quantity } = action.payload
        
        // Check if product already exists in cart
        const existingItemIndex = state.items.findIndex(item => item.productId === product.id)
        
        if (existingItemIndex >= 0) {
          // Update existing item quantity
          state.items[existingItemIndex].quantity += quantity
        } else {
          // Add new item to cart
          const newItem = createCartItem(product, quantity)
          state.items.push(newItem)
        }
        
        // Update totals
        const totals = calculateTotals(state.items)
        state.totalItems = totals.totalItems
        state.totalAmount = totals.totalAmount
        state.error = null
      })
      .addCase(addToCartBackend.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    // Update cart item backend
    builder
      .addCase(updateCartItemBackend.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updateCartItemBackend.fulfilled, (state, action) => {
        state.isLoading = false
        const { productId, quantity } = action.payload
        
        if (quantity === 0) {
          // Remove item
          state.items = state.items.filter(item => item.productId !== productId)
        } else {
          // Update quantity
          const itemIndex = state.items.findIndex(item => item.productId === productId)
          if (itemIndex !== -1) {
            state.items[itemIndex].quantity = quantity
          }
        }
        
        // Update totals
        const totals = calculateTotals(state.items)
        state.totalItems = totals.totalItems
        state.totalAmount = totals.totalAmount
        state.error = null
      })
      .addCase(updateCartItemBackend.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    // Remove from cart backend
    builder
      .addCase(removeFromCartBackend.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(removeFromCartBackend.fulfilled, (state, action) => {
        state.isLoading = false
        const productId = action.payload
        state.items = state.items.filter(item => item.productId !== productId)
        
        // Update totals
        const totals = calculateTotals(state.items)
        state.totalItems = totals.totalItems
        state.totalAmount = totals.totalAmount
        state.error = null
      })
      .addCase(removeFromCartBackend.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    // Clear cart backend
    builder
      .addCase(clearCartBackend.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(clearCartBackend.fulfilled, (state) => {
        state.isLoading = false
        state.items = []
        state.totalItems = 0
        state.totalAmount = 0
        state.error = null
      })
      .addCase(clearCartBackend.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
  },
})

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  clearError,
  setLoading,
  updateItemStock,
} = cartSlice.actions

export default cartSlice.reducer 