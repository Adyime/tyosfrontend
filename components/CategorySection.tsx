"use client"

import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface Category {
  id: string
  name: string
  description?: string
  slug: string
  image?: string
  isActive: boolean
  sortOrder: number
  _count: {
    products: number
  }
}

interface CategorySectionProps {
  categories: Category[]
  title?: string
}

export default function CategorySection({ categories, title = "Categories" }: CategorySectionProps) {
  if (categories.length === 0) {
    return null
  }

  return (
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{title}</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover our wide range of product categories
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 lg:gap-6">
          {categories.map((category) => (
            <Link key={category.id} href={`/categories/${category.slug}`}>
              <Card className="group hover:shadow-lg transition-all duration-300 border-gray-200 h-full">
                <CardContent className="p-4 text-center">
                  {/* Category Image */}
                  <div className="relative w-16 h-16 mx-auto mb-3 rounded-full overflow-hidden bg-gray-100">
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                        <span className="text-2xl font-bold text-gray-400">
                          {category.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Category Name */}
                  <h3 className="font-medium text-gray-900 group-hover:text-gray-600 transition-colors mb-1 text-sm line-clamp-2">
                    {category.name}
                  </h3>

                  {/* Product Count */}
                  <Badge variant="outline" className="text-xs">
                    {category._count.products} products
                  </Badge>

                  {/* Description (for larger cards) */}
                  {category.description && (
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2 hidden lg:block">
                      {category.description}
                    </p>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* View All Categories Link */}
        <div className="text-center mt-8">
          <Link
            href="/categories"
            className="inline-flex items-center px-6 py-3 border border-black text-black hover:bg-black hover:text-white transition-colors font-medium rounded-md"
          >
            View All Categories
            <svg className="ml-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  )
} 