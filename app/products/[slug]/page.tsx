"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import ProductCard from "@/components/ProductCard"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { productsApi, Product } from "@/lib/api"
import { useCart, useCartItemQuantity } from "@/lib/hooks/useCart"
import { 
  ShoppingCartIcon, 
  HeartIcon, 
  ShareIcon, 
  TruckIcon, 
  ShieldCheckIcon, 
  RotateCcwIcon,
  StarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MinusIcon,
  PlusIcon
} from "lucide-react"

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string

  const [product, setProduct] = useState<Product | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [relatedLoading, setRelatedLoading] = useState(true)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)

  // Redux cart hooks
  const { addToCart, isLoading: cartLoading } = useCart()
  const cartQuantity = useCartItemQuantity(product?.id || '')

  useEffect(() => {
    if (slug) {
      console.log("Fetching product with slug:", slug)
      fetchProduct()
    }
  }, [slug])

  useEffect(() => {
    if (product) {
      console.log("Product loaded:", product.name)
      console.log("Number of images:", product.images?.length || 0)
      setSelectedImageIndex(0) // Reset to first image when product changes
    }
  }, [product])

  useEffect(() => {
    if (product) {
      fetchRelatedProducts()
    }
  }, [product])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      
      // First try to get all products and find by slug (now with all images)
      const { data, error } = await productsApi.getAll({ limit: 100, isActive: true })
      
      if (data && data.products.length > 0) {
        const foundProduct = data.products.find(p => p.slug === slug)
        if (foundProduct) {
          setProduct(foundProduct)
          console.log("Product found:", foundProduct)
          console.log("Product images:", foundProduct.images)
        } else {
          console.error("Product not found with slug:", slug)
          // Try searching by name as fallback
          const nameSearch = await productsApi.getAll({ search: slug, limit: 50, isActive: true })
          if (nameSearch.data && nameSearch.data.products.length > 0) {
            const fallbackProduct = nameSearch.data.products[0]
            setProduct(fallbackProduct)
            console.log("Fallback product found:", fallbackProduct)
          } else {
            router.push('/products')
          }
        }
      } else {
        console.error("No products found:", error)
        router.push('/products')
      }
    } catch (error) {
      console.error("Error fetching product:", error)
      router.push('/products')
    } finally {
      setLoading(false)
    }
  }

  const fetchRelatedProducts = async () => {
    if (!product) return
    
    try {
      setRelatedLoading(true)
      const { data, error } = await productsApi.getByCategory(product.categoryId, { 
        limit: 8,
        isActive: true 
      })
      
      if (data) {
        // Filter out the current product and limit to 4 related products
        const filtered = data.products
          .filter(p => p.id !== product.id)
          .slice(0, 4)
        setRelatedProducts(filtered)
      } else {
        console.error("Error fetching related products:", error)
      }
    } catch (error) {
      console.error("Error fetching related products:", error)
    } finally {
      setRelatedLoading(false)
    }
  }

  const handleAddToCart = () => {
    if (!product) return
    addToCart(product, quantity)
  }

  const handleAddToWishlist = () => {
    if (!product) return
    console.log("Add to wishlist:", product.id)
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product?.name,
          text: product?.description,
          url: window.location.href,
        })
      } catch (error) {
        console.log('Error sharing:', error)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      // You could show a toast notification here
    }
  }

  const discountPercentage = product?.comparePrice 
    ? Math.round(((Number(product.comparePrice) - Number(product.price)) / Number(product.comparePrice)) * 100)
    : 0

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="flex flex-col items-center py-4 gap-8 md:gap-16">
          <div className="w-[90vw] md:w-[81.875vw]">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-16">
              {/* Image Skeleton */}
              <div className="space-y-4">
                <Skeleton className="aspect-square rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)]" />
                <div className="grid grid-cols-4 gap-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="aspect-square rounded-lg" />
                  ))}
                </div>
              </div>
              
              {/* Content Skeleton */}
              <div className="space-y-6">
                <Skeleton className="h-12 w-3/4" />
                <Skeleton className="h-8 w-1/2" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full rounded-full" />
                  <Skeleton className="h-12 w-full rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white">
        <div className="flex flex-col items-center py-4 gap-8 md:gap-16">
          <div className="w-[90vw] md:w-[81.875vw]">
            <div className="text-center py-16">
              <h1 className="text-[36px] md:text-[52px] xl:text-[64px] font-general-sans font-medium text-black tracking-[-1.44px] md:tracking-[-2.08px] xl:tracking-[-2.56px] leading-[99.95%] mb-4">
                Product Not Found
              </h1>
              <p className="text-[12px] md:text-[16px] xl:text-[20px] font-general-sans font-medium text-black/70 tracking-[-0.48px] md:tracking-[-0.64px] xl:tracking-[-0.8px] leading-[99.95%] mb-8">
                The product you&apos;re looking for doesn&apos;t exist.
              </p>
              <Link href="/products">
                <div className="flex cursor-pointer justify-center items-center gap-4 pl-6 py-1 px-1 rounded-full border border-white bg-[#363636] shadow-[0_4px_4px_0_rgba(0,0,0,0.25)] backdrop-blur-[5px] hover:bg-[#4a4a4a] transition-colors duration-300 inline-flex">
                  <p className="text-white font-general-sans text-base md:text-lg xl:text-xl not-italic font-medium leading-[1.5rem] tracking-[-0.04rem]">
                    Back to Products
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen mt-30 bg-white">
      <div className="flex flex-col items-center py-4 gap-8 md:gap-16">
        <div className="w-[90vw] md:w-[81.875vw]">
          {/* Breadcrumb */}
          <nav className="flex items-center space-x-2 text-[12px] md:text-[14px] xl:text-[16px] font-general-sans font-medium text-black/70 mb-8">
            <Link href="/" className="hover:text-black transition-colors">Home</Link>
            <ChevronRightIcon className="h-3 w-3 md:h-4 md:w-4" />
            <Link href="/products" className="hover:text-black transition-colors">Products</Link>
            <ChevronRightIcon className="h-3 w-3 md:h-4 md:w-4" />
            <Link href={`/categories/${product.category.id}`} className="hover:text-black transition-colors">
              {product.category.name}
            </Link>
          
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-16">
            {/* Product Images */}
            <div className="space-y-4">
              {/* Main Image */}
              <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden group shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)]">
              {product.images && product.images.length > 0 && product.images[selectedImageIndex] ? (
                <Image
                  src={product.images[selectedImageIndex].imageData}
                  alt={product.name}
                  fill
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 flex-col">
                  <div className="text-6xl mb-2">📷</div>
                  <div>No Image Available</div>
                  {product.images && (
                    <div className="text-xs mt-1">
                      Images found: {product.images.length}
                    </div>
                  )}
                </div>
              )}
              
              {/* Navigation Arrows */}
              {product.images && product.images.length > 1 && (
                <>
                  <button
                    onClick={() => setSelectedImageIndex(selectedImageIndex > 0 ? selectedImageIndex - 1 : product.images.length - 1)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Previous image"
                  >
                    <ChevronLeftIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setSelectedImageIndex(selectedImageIndex < product.images.length - 1 ? selectedImageIndex + 1 : 0)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Next image"
                  >
                    <ChevronRightIcon className="h-4 w-4" />
                  </button>
                </>
              )}
              
              {/* Image Counter */}
              {product.images && product.images.length > 1 && (
                <div className="absolute bottom-4 right-4 bg-black/70 text-white text-xs px-2 py-1 rounded">
                  {selectedImageIndex + 1} / {product.images.length}
                </div>
              )}
              
              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.isFeatured && (
                  <Badge className="bg-black text-white">Featured</Badge>
                )}
                {discountPercentage > 0 && (
                  <Badge variant="destructive">-{discountPercentage}%</Badge>
                )}
                {product.stock <= 5 && product.stock > 0 && (
                  <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-300">
                    Low Stock
                  </Badge>
                )}
                {product.stock === 0 && (
                  <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">
                    Out of Stock
                  </Badge>
                )}
              </div>
            </div>

            {/* Image Gallery Info */}
            {product.images && product.images.length > 0 && (
              <div>
                <h3 className="text-[12px] md:text-[14px] xl:text-[16px] font-general-sans font-medium text-black mb-2">
                  Product Images ({product.images.length})
                  {product.images.length === 1 && (
                    <span className="text-[10px] md:text-[12px] xl:text-[14px] text-black/70 ml-2">• Single image view</span>
                  )}
                </h3>
                
                {/* Show thumbnails only when there are multiple images */}
                {product.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {product.images.map((image, index) => (
                      <button
                        key={image.id}
                        onClick={() => setSelectedImageIndex(index)}
                        className={`relative aspect-square bg-gray-100 rounded-lg overflow-hidden border-2 transition-all duration-300 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)] ${
                          selectedImageIndex === index 
                            ? 'border-black ring-2 ring-black ring-offset-2 shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)]' 
                            : 'border-gray-200 hover:border-black hover:scale-105 hover:shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)]'
                        }`}
                        title={`View image ${index + 1}`}
                      >
                        <Image
                          src={image.imageData}
                          alt={`${product.name} - Image ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                        {/* Image Number Indicator */}
                        <div className="absolute top-1 right-1 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">
                          {index + 1}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            </div>

            {/* Product Details */}
            <div className="space-y-6 xl:space-y-8">
            {/* Title and Rating */}
            <div>
              <h1 className="text-[24px] md:text-[32px] xl:text-[40px] font-general-sans font-medium text-black tracking-[-0.96px] md:tracking-[-1.28px] xl:tracking-[-1.6px] leading-[99.95%] mb-4">
                {product.name}
              </h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <StarIcon key={i} className="h-4 w-4 md:h-5 md:w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                  <span className="text-[12px] md:text-[14px] xl:text-[16px] font-general-sans font-medium text-black/70 ml-2">(4.8) • 124 reviews</span>
                </div>
                <div className="px-3 py-1 bg-black/10 rounded-full">
                  <span className="text-[10px] md:text-[12px] xl:text-[14px] font-general-sans font-medium text-black">{product.sku}</span>
                </div>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-[28px] md:text-[36px] xl:text-[44px] font-general-sans font-medium text-black tracking-[-1.12px] md:tracking-[-1.44px] xl:tracking-[-1.76px] leading-[99.95%]">
                ₹{Number(product.price).toFixed(2)}
              </span>
              {product.comparePrice && (
                <span className="text-[20px] md:text-[24px] xl:text-[28px] font-general-sans font-medium text-black/50 line-through">
                  ₹{Number(product.comparePrice).toFixed(2)}
                </span>
              )}
              {discountPercentage > 0 && (
                <div className="px-3 py-1 bg-red-500 text-white rounded-full">
                  <span className="text-[10px] md:text-[12px] xl:text-[14px] font-general-sans font-medium">
                    Save {discountPercentage}%
                  </span>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <p className="text-[12px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black/70 tracking-[-0.48px] md:tracking-[-0.64px] xl:tracking-[-0.72px] leading-[1.4]">
                {product.description}
              </p>
            </div>

            {/* Tags */}
            {product.tags.length > 0 && (
              <div>
                <h3 className="text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag, index) => (
                    <div key={index} className="px-3 py-1 bg-black/10 rounded-full">
                      <span className="text-[10px] md:text-[12px] xl:text-[14px] font-general-sans font-medium text-black">
                        {tag}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity and Add to Cart */}
            <div className="space-y-6">
              <div>
                <label className="block text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black mb-3">
                  Quantity
                </label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-black/20 rounded-full shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)]">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      className="h-12 w-12 flex items-center justify-center text-black hover:bg-black/10 disabled:opacity-50 disabled:cursor-not-allowed rounded-l-full transition-colors duration-300"
                    >
                      <MinusIcon className="h-4 w-4" />
                    </button>
                    <span className="px-6 py-3 text-center min-w-[80px] text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      disabled={quantity >= product.stock}
                      className="h-12 w-12 flex items-center justify-center text-black hover:bg-black/10 disabled:opacity-50 disabled:cursor-not-allowed rounded-r-full transition-colors duration-300"
                    >
                      <PlusIcon className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="text-[12px] md:text-[14px] xl:text-[16px] font-general-sans font-medium text-black/70">
                    {product.stock} available
                  </span>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0 || cartLoading}
                  className="flex-1 flex items-center justify-center gap-3 pl-6 py-4 px-6 rounded-full border border-white bg-[#363636] shadow-[0_4px_4px_0_rgba(0,0,0,0.25)] backdrop-blur-[5px] hover:bg-[#4a4a4a] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-300"
                >
                  <ShoppingCartIcon className="h-5 w-5 text-white" />
                  <span className="text-white font-general-sans text-[14px] md:text-[16px] xl:text-[18px] font-medium">
                    {product.stock === 0 
                      ? 'Out of Stock' 
                      : cartLoading 
                        ? 'Adding...' 
                        : cartQuantity > 0 
                          ? `Add ${quantity} More`
                          : `Add ${quantity} to Cart`
                    }
                  </span>
                </button>
                <button
                  onClick={handleAddToWishlist}
                  className="h-14 w-14 flex items-center justify-center rounded-full border border-black/20 bg-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)] hover:bg-black/5 hover:shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] transition-all duration-300"
                >
                  <HeartIcon className="h-5 w-5 text-black" />
                </button>
                <button
                  onClick={handleShare}
                  className="h-14 w-14 flex items-center justify-center rounded-full border border-black/20 bg-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)] hover:bg-black/5 hover:shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] transition-all duration-300"
                >
                  <ShareIcon className="h-5 w-5 text-black" />
                </button>
              </div>
            </div>

            {/* Shipping & Returns */}
            <div className="border border-black/20 rounded-lg p-6 space-y-4 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)]">
              <div className="flex items-center gap-4">
                <TruckIcon className="h-6 w-6 text-black" />
                <div>
                  <div className="text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black">Free Shipping</div>
                  <div className="text-[12px] md:text-[14px] xl:text-[16px] font-general-sans font-medium text-black/70">On orders over ₹2500</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <RotateCcwIcon className="h-6 w-6 text-black" />
                <div>
                  <div className="text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black">30-Day Returns</div>
                  <div className="text-[12px] md:text-[14px] xl:text-[16px] font-general-sans font-medium text-black/70">Hassle-free returns</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <ShieldCheckIcon className="h-6 w-6 text-black" />
                <div>
                  <div className="text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black">Secure Payment</div>
                  <div className="text-[12px] md:text-[14px] xl:text-[16px] font-general-sans font-medium text-black/70">Your payment is protected</div>
                </div>
              </div>
            </div>
          </div>
            </div>
          </div>

        {/* Product Details Tabs */}
        <div className="mt-16">
          <Tabs defaultValue="details" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-white border border-black/20 rounded-full shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)] p-1">
              <TabsTrigger 
                value="details" 
                className="data-[state=active]:bg-[#363636] data-[state=active]:text-white rounded-full font-general-sans font-medium transition-all duration-300"
              >
                Product Details
              </TabsTrigger>
              <TabsTrigger 
                value="specifications" 
                className="data-[state=active]:bg-[#363636] data-[state=active]:text-white rounded-full font-general-sans font-medium transition-all duration-300"
              >
                Specifications
              </TabsTrigger>
              <TabsTrigger 
                value="reviews" 
                className="data-[state=active]:bg-[#363636] data-[state=active]:text-white rounded-full font-general-sans font-medium transition-all duration-300"
              >
                Reviews (124)
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="details" className="mt-8">
              <div className="border border-black/20 rounded-lg p-6 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)]">
                <h3 className="text-[20px] md:text-[24px] xl:text-[28px] font-general-sans font-medium text-black tracking-[-0.8px] md:tracking-[-0.96px] xl:tracking-[-1.12px] leading-[99.95%] mb-6">
                  Product Details
                </h3>
                <div className="space-y-4">
                  <p className="text-[12px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black/70 tracking-[-0.48px] md:tracking-[-0.64px] xl:tracking-[-0.72px] leading-[1.4]">
                    {product.description}
                  </p>
                  {product.tags.length > 0 && (
                    <div className="mt-6">
                      <h4 className="text-[16px] md:text-[18px] xl:text-[20px] font-general-sans font-medium text-black mb-4">Features:</h4>
                      <ul className="space-y-2">
                        {product.tags.map((tag, index) => (
                          <li key={index} className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-black rounded-full"></div>
                            <span className="text-[12px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black/70">
                              {tag}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="specifications" className="mt-8">
              <div className="border border-black/20 rounded-lg p-6 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)]">
                <h3 className="text-[20px] md:text-[24px] xl:text-[28px] font-general-sans font-medium text-black tracking-[-0.8px] md:tracking-[-0.96px] xl:tracking-[-1.12px] leading-[99.95%] mb-6">
                  Specifications
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center py-3 border-b border-black/10">
                      <span className="text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black">SKU:</span>
                      <span className="text-[12px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black/70">{product.sku}</span>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-black/10">
                      <span className="text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black">Category:</span>
                      <span className="text-[12px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black/70">{product.category.name}</span>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-black/10">
                      <span className="text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black">Stock:</span>
                      <span className="text-[12px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black/70">{product.stock} units</span>
                    </div>
                    {product.weight && (
                      <div className="flex justify-between items-center py-3 border-b border-black/10">
                        <span className="text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black">Weight:</span>
                        <span className="text-[12px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black/70">{product.weight} kg</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-4">
                    {product.dimensions && (
                      <div className="flex justify-between items-center py-3 border-b border-black/10">
                        <span className="text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black">Dimensions:</span>
                        <span className="text-[12px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black/70">
                          {JSON.stringify(product.dimensions)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between items-center py-3 border-b border-black/10">
                      <span className="text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black">Status:</span>
                      <span className="text-[12px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black/70">
                        {product.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="reviews" className="mt-8">
              <div className="border border-black/20 rounded-lg p-6 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)]">
                <h3 className="text-[20px] md:text-[24px] xl:text-[28px] font-general-sans font-medium text-black tracking-[-0.8px] md:tracking-[-0.96px] xl:tracking-[-1.12px] leading-[99.95%] mb-6">
                  Customer Reviews
                </h3>
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">⭐</div>
                  <p className="text-[14px] md:text-[16px] xl:text-[18px] font-general-sans font-medium text-black/70">
                    Reviews feature coming soon!
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <div className="text-center mb-12">
              <h2 className="text-[28px] md:text-[36px] xl:text-[44px] font-general-sans font-medium text-black tracking-[-1.12px] md:tracking-[-1.44px] xl:tracking-[-1.76px] leading-[99.95%] mb-4">
                Related Products
              </h2>
              <p className="text-[12px] md:text-[16px] xl:text-[20px] font-general-sans font-medium text-black/70 tracking-[-0.48px] md:tracking-[-0.64px] xl:tracking-[-0.8px] leading-[99.95%]">
                You might also like these products
              </p>
            </div>
            {relatedLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="space-y-4">
                    <Skeleton className="aspect-square rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)]" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-6 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((relatedProduct) => (
                  <ProductCard
                    key={relatedProduct.id}
                    product={relatedProduct}
                    onAddToWishlist={() => console.log("Add to wishlist:", relatedProduct.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
} 