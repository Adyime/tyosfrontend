'use client';
import Image from 'next/image'
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { productsApi, Product } from '@/lib/api'

const NewArrivals = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchNewArrivals = async () => {
      try {
        // Fetch newest products (sorted by creation date)
        const { data, error } = await productsApi.getAll({ 
          limit: 6, 
          isActive: true,
          // API already sorts by createdAt desc by default for new arrivals
        })
        if (data) {
          setProducts(data.products)
        } else {
          console.error("Error fetching new arrivals:", error)
        }
      } catch (error) {
        console.error("Error fetching new arrivals:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchNewArrivals()
  }, [])

  const handleProductClick = (productSlug: string) => {
    router.push(`/products/${productSlug}`)
  }

  const handleShopNowClick = () => {
    router.push('/products')
  }
  return (
    <div className="flex flex-col items-center py-4 gap-8 md:gap-16">
      {/* Headings */}
      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-[36px] md:text-[52px] xl:text-[64px] font-general-sans font-medium text-black tracking-[-1.44px] md:tracking-[-2.08px] xl:tracking-[-2.56px] leading-[99.95%]">
          New Arrivals
        </h2>
        <p className="text-[12px] md:text-[16px] xl:text-[20px] font-general-sans font-medium text-black/70 tracking-[-0.48px] md:tracking-[-0.64px] xl:tracking-[-0.8px] leading-[99.95%] w-[225px] md:w-[354px]">
          Sports Gear, Footwear & Accessories
        </p>
      </div>

      {/* Horizontal Scroll Section */}
      <div className="w-[90vw] md:w-[81.875vw] py-6 overflow-x-auto scrollbar-hide">
        {loading ? (
          // Loading skeleton
          <div className="flex gap-[16px] justify-center items-center min-w-max">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg bg-gray-200 animate-pulse"
              />
            ))}
          </div>
        ) : products.length > 0 ? (
          // Real product images
          <div className="flex gap-[16px] justify-center items-center min-w-max">
            {products.slice(0, 6).map((product) => {
              // Get the first image or use a fallback
              const primaryImage = product.images?.[0]?.imageData || '/images/placeholder.svg'
              const altText = product.images?.[0]?.altText || `${product.name} - Product Image`
              
              return (
                <div 
                  key={product.id} 
                  className="relative shrink-0 cursor-pointer"
                  onClick={() => handleProductClick(product.slug)}
                >
                  <Image 
                    src={primaryImage}
                    alt={altText}
                    width={300} 
                    height={420} 
                    className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover hover:scale-105 transition-transform duration-300" 
                    onError={(e) => {
                      // Fallback to placeholder if image fails to load
                      const target = e.target as HTMLImageElement
                      target.src = '/images/placeholder.svg'
                    }}
                  />
                  {/* Optional: Product name overlay */}
                  <div className="absolute bottom-2 left-2 right-2 bg-black/60 text-white text-xs p-1 rounded opacity-0 hover:opacity-100 transition-opacity duration-300">
                    {product.name}
                  </div>
                  {/* New arrival badge */}
                  <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                    New
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          // Fallback to static images if no products found
          <div className="flex gap-[16px] justify-center items-center min-w-max">
            {Array.from({ length: 6 }).map((_, index) => (
              <Image 
                key={index}
                src={`/images/${index + 1}.jpg`} 
                alt={`New arrival product ${index + 1}`} 
                width={300} 
                height={420} 
                className="w-[132px] h-44 md:w-[200px] md:h-[280px] xl:w-[300px] xl:h-[420px] shrink-0 rounded-lg shadow-[0px_8px_8px_0px_rgba(0,0,0,0.16)] object-cover" 
              />
            ))}
          </div>
        )}
      </div>

             {/* Shop Now Button */}
             <div 
               className="flex cursor-pointer justify-center items-center gap-4 pl-6 py-1 px-1 rounded-full border border-white bg-[#363636] shadow-[0_4px_4px_0_rgba(0,0,0,0.25)] backdrop-blur-[5px] hover:bg-[#4a4a4a] transition-colors duration-300"
               onClick={handleShopNowClick}
             >
              <p className="text-white font-general-sans text-base md:text-lg xl:text-xl not-italic font-medium leading-[1.5rem] tracking-[-0.04rem]">
       Shop Now
              </p>
              <div className=" w-10 h-10 p-5 relative gap-[0.625rem] rounded-full bg-white">
                <Image
                  src="/arrow.svg"  
                  alt="arrow"
                  width={24}
                  height={24}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                />
              </div>
            </div>
    </div>
  )
}

export default NewArrivals