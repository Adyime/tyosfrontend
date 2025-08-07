"use client"

import Image from "next/image"
import Link from "next/link"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ShoppingCartIcon, HeartIcon, EyeIcon, CheckIcon } from "lucide-react"
import { useCart, useCartItemQuantity } from "@/lib/hooks/useCart"
import { Product } from "@/lib/api"

interface ProductCardProps {
  product: Product
  onAddToWishlist?: (productId: string) => void
}

export default function ProductCard({ product, onAddToWishlist }: ProductCardProps) {
  const { addToCart, isLoading } = useCart()
  const cartQuantity = useCartItemQuantity(product.id)
  
  const discountPercentage = product.comparePrice 
    ? Math.round(((Number(product.comparePrice) - Number(product.price)) / Number(product.comparePrice)) * 100)
    : 0

  const mainImage = product.images[0]?.imageData || '/placeholder-product.jpg'
  
  const handleAddToCart = () => {
    addToCart(product, 1)
  }

  return (
    <Card className="group h-full flex flex-col overflow-hidden border-gray-200 hover:shadow-lg transition-shadow duration-300">
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <Link href={`/products/${product.slug}`}>
          <Image
            src={mainImage}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isFeatured && (
            <Badge variant="default" className="bg-black text-white">
              Featured
            </Badge>
          )}
          {discountPercentage > 0 && (
            <Badge variant="destructive" className="bg-red-600 text-white">
              -{discountPercentage}%
            </Badge>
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

        {/* Action Buttons */}
        <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Button
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0 bg-white/90 hover:bg-white"
            onClick={() => onAddToWishlist?.(product.id)}
          >
            <HeartIcon className="h-4 w-4" />
          </Button>
          <Link href={`/products/${product.slug}`}>
            <Button
              size="sm"
              variant="outline"
              className="h-8 w-8 p-0 bg-white/90 hover:bg-white"
            >
              <EyeIcon className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Product Info */}
      <CardContent className="flex-1 p-4">
        <Link href={`/products/${product.slug}`} className="group">
          <h3 className="font-medium text-gray-900 group-hover:text-gray-600 transition-colors mb-1 line-clamp-2">
            {product.name}
          </h3>
        </Link>
        
        <p className="text-sm text-gray-500 mb-2">{product.category.name}</p>
        
        <p className="text-sm text-gray-600 line-clamp-2 mb-3">
          {product.description}
        </p>

        {/* Tags */}
        {product.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {product.tags.slice(0, 3).map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
            {product.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{product.tags.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg font-bold text-gray-900">
            ₹{Number(product.price).toFixed(2)}
          </span>
          {product.comparePrice && (
            <span className="text-sm text-gray-500 line-through">
              ₹{Number(product.comparePrice).toFixed(2)}
            </span>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span>{product._count.orderItems} sold</span>
          <span>{product._count.wishlistItems} wishlist</span>
          <span>{product.stock} in stock</span>
        </div>
      </CardContent>

      {/* Card Footer */}
      <CardFooter className="p-4 pt-0">
        <Button
          className="w-full bg-black text-white hover:bg-gray-800"
          onClick={handleAddToCart}
          disabled={product.stock === 0 || isLoading}
        >
          {cartQuantity > 0 ? (
            <>
              <CheckIcon className="h-4 w-4 mr-2" />
              In Cart ({cartQuantity})
            </>
          ) : (
            <>
              <ShoppingCartIcon className="h-4 w-4 mr-2" />
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  )
} 