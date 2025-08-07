"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { categoriesApi, Category } from "@/lib/api"
import { SearchIcon, FilterIcon, XIcon, RotateCcwIcon } from "lucide-react"

export interface ProductFilters {
  search: string
  categoryId: string
  minPrice: number
  maxPrice: number
  inStock: boolean
  featured: boolean
  sortBy: 'newest' | 'oldest' | 'price-low' | 'price-high' | 'name' | 'popular'
  tags: string[]
}

interface ProductFiltersProps {
  filters: ProductFilters
  onFiltersChange: (filters: ProductFilters) => void
  isLoading?: boolean
}

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'name', label: 'Name: A to Z' },
  { value: 'popular', label: 'Most Popular' },
]

const popularTags = [
  'electronics', 'clothing', 'books', 'home', 'sports', 'beauty', 
  'toys', 'automotive', 'jewelry', 'health', 'outdoor', 'kitchen'
]

export default function ProductFilters({ filters, onFiltersChange, isLoading }: ProductFiltersProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [priceRange, setPriceRange] = useState([filters.minPrice, filters.maxPrice])
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    setPriceRange([filters.minPrice, filters.maxPrice])
  }, [filters.minPrice, filters.maxPrice])

  const fetchCategories = async () => {
    try {
      const { data, error } = await categoriesApi.getAll({ limit: 50 })
      if (data) {
        setCategories(data.categories)
      } else {
        console.error("Error fetching categories:", error)
      }
    } catch (error) {
      console.error("Error fetching categories:", error)
    }
  }

  const updateFilters = (updates: Partial<ProductFilters>) => {
    onFiltersChange({ ...filters, ...updates })
  }

  const handlePriceRangeChange = (value: number[]) => {
    setPriceRange(value)
    updateFilters({ minPrice: value[0], maxPrice: value[1] })
  }

  const toggleTag = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter(t => t !== tag)
      : [...filters.tags, tag]
    updateFilters({ tags: newTags })
  }

  const resetFilters = () => {
    const defaultFilters: ProductFilters = {
      search: '',
      categoryId: '',
      minPrice: 0,
      maxPrice: 1000,
      inStock: false,
      featured: false,
      sortBy: 'newest',
      tags: []
    }
    onFiltersChange(defaultFilters)
  }

  const getActiveFiltersCount = () => {
    let count = 0
    if (filters.search) count++
    if (filters.categoryId) count++
    if (filters.minPrice > 0 || filters.maxPrice < 1000) count++
    if (filters.inStock) count++
    if (filters.featured) count++
    if (filters.tags.length > 0) count += filters.tags.length
    return count
  }

  return (
    <div className="space-y-6">
      {/* Mobile Filter Toggle */}
      <div className="lg:hidden">
        <Button
          variant="outline"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full justify-between"
        >
          <span className="flex items-center gap-2">
            <FilterIcon className="h-4 w-4" />
            Filters
            {getActiveFiltersCount() > 0 && (
              <Badge variant="secondary" className="ml-2">
                {getActiveFiltersCount()}
              </Badge>
            )}
          </span>
          <XIcon className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
        </Button>
      </div>

      {/* Filters Content */}
      <div className={`space-y-6 ${!isExpanded && 'hidden lg:block'}`}>
        {/* Search */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Search</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={filters.search}
                onChange={(e) => updateFilters({ search: e.target.value })}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Sort */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Sort By</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={filters.sortBy} onValueChange={(value) => updateFilters({ sortBy: value as ProductFilters['sortBy'] })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select sorting option" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Category Filter */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Category</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={filters.categoryId || "all"} onValueChange={(value) => updateFilters({ categoryId: value === "all" ? "" : value })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name} ({category._count.products})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Price Range */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Price Range</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="px-2">
              <Slider
                value={priceRange}
                onValueChange={handlePriceRangeChange}
                max={1000}
                min={0}
                step={10}
                className="w-full"
              />
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>₹{priceRange[0]}</span>
              <span>₹{priceRange[1]}+</span>
            </div>
          </CardContent>
        </Card>

        {/* Quick Filters */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Quick Filters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="inStock"
                checked={filters.inStock}
                onCheckedChange={(checked) => updateFilters({ inStock: checked as boolean })}
              />
              <Label htmlFor="inStock" className="text-sm font-medium">
                In Stock Only
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="featured"
                checked={filters.featured}
                onCheckedChange={(checked) => updateFilters({ featured: checked as boolean })}
              />
              <Label htmlFor="featured" className="text-sm font-medium">
                Featured Products
              </Label>
            </div>
          </CardContent>
        </Card>

        {/* Tags Filter */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Tags</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {popularTags.map((tag) => (
                <Badge
                  key={tag}
                  variant={filters.tags.includes(tag) ? "default" : "outline"}
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                  {filters.tags.includes(tag) && (
                    <XIcon className="ml-1 h-3 w-3" />
                  )}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Active Filters & Reset */}
        {getActiveFiltersCount() > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Active Filters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {filters.search && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    Search: {filters.search}
                    <XIcon 
                      className="h-3 w-3 cursor-pointer hover:text-destructive" 
                      onClick={() => updateFilters({ search: '' })}
                    />
                  </Badge>
                )}
                {filters.categoryId && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    Category: {categories.find(c => c.id === filters.categoryId)?.name}
                    <XIcon 
                      className="h-3 w-3 cursor-pointer hover:text-destructive" 
                      onClick={() => updateFilters({ categoryId: '' })}
                    />
                  </Badge>
                )}
                {(filters.minPrice > 0 || filters.maxPrice < 1000) && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    Price: ₹{filters.minPrice}-₹{filters.maxPrice}
                    <XIcon 
                      className="h-3 w-3 cursor-pointer hover:text-destructive" 
                      onClick={() => updateFilters({ minPrice: 0, maxPrice: 1000 })}
                    />
                  </Badge>
                )}
                {filters.inStock && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    In Stock
                    <XIcon 
                      className="h-3 w-3 cursor-pointer hover:text-destructive" 
                      onClick={() => updateFilters({ inStock: false })}
                    />
                  </Badge>
                )}
                {filters.featured && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    Featured
                    <XIcon 
                      className="h-3 w-3 cursor-pointer hover:text-destructive" 
                      onClick={() => updateFilters({ featured: false })}
                    />
                  </Badge>
                )}
                {filters.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                    {tag}
                    <XIcon 
                      className="h-3 w-3 cursor-pointer hover:text-destructive" 
                      onClick={() => toggleTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="w-full"
              >
                <RotateCcwIcon className="h-4 w-4 mr-2" />
                Reset All Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
} 