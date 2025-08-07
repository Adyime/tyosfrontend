const API_BASE_URL = process.env.NEXT_PUBLIC_ADMIN_API_URL || 'http://localhost:3000/api/admin'

interface ApiResponse<T> {
  data?: T
  error?: string
}

interface PaginationParams {
  page?: number
  limit?: number
  search?: string
}

interface ProductFilters extends PaginationParams {
  categoryId?: string
  isActive?: boolean
  isFeatured?: boolean
  lowStock?: boolean
}

interface CategoryFilters extends PaginationParams {
  parentId?: string
}

export interface Product {
  id: string
  name: string
  description: string
  sku: string
  price: string | number
  comparePrice?: string | number
  costPrice?: string | number
  stock: number
  lowStock: number
  slug: string
  isActive: boolean
  isFeatured: boolean
  weight?: number
  dimensions?: Record<string, unknown>
  tags: string[]
  metaTitle?: string
  metaDesc?: string
  categoryId: string
  createdAt: string
  updatedAt: string
  category: {
    id: string
    name: string
  }
  images: Array<{
    id: string
    imageData: string
    altText?: string
    sortOrder: number
  }>
  _count: {
    orderItems: number
    wishlistItems: number
  }
}

export interface Category {
  id: string
  name: string
  description?: string
  image?: string
  slug: string
  isActive: boolean
  sortOrder: number
  parentId?: string
  createdAt: string
  updatedAt: string
  parent?: {
    id: string
    name: string
  }
  children?: Array<{
    id: string
    name: string
  }>
  _count: {
    products: number
  }
}

export interface ProductsResponse {
  products: Product[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface CategoriesResponse {
  categories: Category[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

// Products API
export const productsApi = {
  async getAll(filters: ProductFilters = {}): Promise<ApiResponse<ProductsResponse>> {
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString())
        }
      })

      const response = await fetch(`${API_BASE_URL}/products?${params}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        return { error: errorData.error || 'Failed to fetch products' }
      }

      const data = await response.json()
      return { data }
    } catch (error) {
      console.error('Error fetching products:', error)
      return { error: 'Network error while fetching products' }
    }
  },

  async getById(id: string): Promise<ApiResponse<Product>> {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        return { error: errorData.error || 'Failed to fetch product' }
      }

      const data = await response.json()
      return { data }
    } catch (error) {
      console.error('Error fetching product:', error)
      return { error: 'Network error while fetching product' }
    }
  },

  async getFeatured(limit: number = 8): Promise<ApiResponse<ProductsResponse>> {
    return this.getAll({ isFeatured: true, limit, isActive: true })
  },

  async getByCategory(categoryId: string, filters: ProductFilters = {}): Promise<ApiResponse<ProductsResponse>> {
    return this.getAll({ ...filters, categoryId, isActive: true })
  }
}

// Categories API
export const categoriesApi = {
  async getAll(filters: CategoryFilters = {}): Promise<ApiResponse<CategoriesResponse>> {
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString())
        }
      })

      const response = await fetch(`${API_BASE_URL}/categories?${params}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        return { error: errorData.error || 'Failed to fetch categories' }
      }

      const data = await response.json()
      return { data }
    } catch (error) {
      console.error('Error fetching categories:', error)
      return { error: 'Network error while fetching categories' }
    }
  },

  async getById(id: string): Promise<ApiResponse<Category>> {
    try {
      const response = await fetch(`${API_BASE_URL}/categories/${id}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        return { error: errorData.error || 'Failed to fetch category' }
      }

      const data = await response.json()
      return { data }
    } catch (error) {
      console.error('Error fetching category:', error)
      return { error: 'Network error while fetching category' }
    }
  },

  async getMainCategories(limit: number = 12): Promise<ApiResponse<CategoriesResponse>> {
    return this.getAll({ parentId: '', limit })
  }
}

// Search API
export const searchApi = {
  async search(query: string, filters: { type?: 'products' | 'categories' | 'all' } = {}): Promise<ApiResponse<{ products: Product[], categories: Category[], orders: unknown[], users: unknown[] }>> {
    try {
      const params = new URLSearchParams()
      params.append('q', query)
      if (filters.type) {
        params.append('type', filters.type)
      }

      const response = await fetch(`${API_BASE_URL}/search?${params}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        return { error: errorData.error || 'Failed to search' }
      }

      const data = await response.json()
      return { data }
    } catch (error) {
      console.error('Error searching:', error)
      return { error: 'Network error while searching' }
    }
  }
} 