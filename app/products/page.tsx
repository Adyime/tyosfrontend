"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";

import ProductCard from "@/components/ProductCard";
import ProductFilters, {
  ProductFilters as ProductFiltersType,
} from "@/components/ProductFilters";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { productsApi, Product } from "@/lib/api";
import {
  GridIcon,
  ListIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import Navbar from "@/components/Home/Navbar";

const ITEMS_PER_PAGE = 12;

export default function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: ITEMS_PER_PAGE,
    total: 0,
    pages: 0,
  });

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Initialize filters from URL params
  const [filters, setFilters] = useState<ProductFiltersType>({
    search: searchParams.get("search") || "",
    categoryId: searchParams.get("category") || "",
    minPrice: parseInt(searchParams.get("minPrice") || "0"),
    maxPrice: parseInt(searchParams.get("maxPrice") || "1000"),
    inStock: searchParams.get("inStock") === "true",
    featured: searchParams.get("featured") === "true",
    sortBy:
      (searchParams.get("sortBy") as ProductFiltersType["sortBy"]) || "newest",
    tags: searchParams.get("tags")?.split(",").filter(Boolean) || [],
  });

  // Convert filters to API parameters
  const apiFilters = useMemo(() => {
    const params: Record<string, string | number | boolean> = {
      page: pagination.page,
      limit: pagination.limit,
      isActive: true, // Only show active products
    };

    if (filters.search) params.search = filters.search;
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.featured) params.isFeatured = true;
    if (filters.inStock) params.lowStock = false; // Show products that are not low stock
    if (filters.tags.length > 0) params.tags = filters.tags.join(",");

    return params;
  }, [filters, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchProducts();
  }, [apiFilters]);

  useEffect(() => {
    // Update URL params when filters change
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.categoryId) params.set("category", filters.categoryId);
    if (filters.minPrice > 0)
      params.set("minPrice", filters.minPrice.toString());
    if (filters.maxPrice < 1000)
      params.set("maxPrice", filters.maxPrice.toString());
    if (filters.inStock) params.set("inStock", "true");
    if (filters.featured) params.set("featured", "true");
    if (filters.sortBy !== "newest") params.set("sortBy", filters.sortBy);
    if (filters.tags.length > 0) params.set("tags", filters.tags.join(","));

    const newUrl = params.toString() ? `?${params.toString()}` : "";
    router.replace(`/products${newUrl}`, { scroll: false });
  }, [filters, router]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await productsApi.getAll(apiFilters);

      if (data) {
        // Apply client-side filtering for price range and sorting
        let filteredProducts = data.products;

        // Filter by price range
        if (filters.minPrice > 0 || filters.maxPrice < 1000) {
          filteredProducts = filteredProducts.filter((product) => {
            const price = Number(product.price);
            return price >= filters.minPrice && price <= filters.maxPrice;
          });
        }

        // Sort products
        filteredProducts = sortProducts(filteredProducts, filters.sortBy);

        setProducts(filteredProducts);
        setPagination(data.pagination);
      } else {
        console.error("Error fetching products:", error);
        setProducts([]);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const sortProducts = (
    products: Product[],
    sortBy: ProductFiltersType["sortBy"]
  ) => {
    const sorted = [...products];

    switch (sortBy) {
      case "newest":
        return sorted.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case "oldest":
        return sorted.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      case "price-low":
        return sorted.sort((a, b) => Number(a.price) - Number(b.price));
      case "price-high":
        return sorted.sort((a, b) => Number(b.price) - Number(a.price));
      case "name":
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case "popular":
        return sorted.sort((a, b) => b._count.orderItems - a._count.orderItems);
      default:
        return sorted;
    }
  };

  const handleFiltersChange = (newFilters: ProductFiltersType) => {
    setFilters(newFilters);
    setPagination((prev) => ({ ...prev, page: 1 })); // Reset to first page when filters change
  };

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddToCart = (productId: string) => {
    // TODO: Implement add to cart functionality
    console.log("Add to cart:", productId);
  };

  const handleAddToWishlist = (productId: string) => {
    // TODO: Implement add to wishlist functionality
    console.log("Add to wishlist:", productId);
  };

  const getResultsText = () => {
    const total = products.length;
    const start = (pagination.page - 1) * pagination.limit + 1;
    const end = Math.min(pagination.page * pagination.limit, total);

    if (total === 0) return "No products found";
    if (total === 1) return "1 product found";
    return `Showing ${start}-${end} of ${total} products`;
  };

  return (
    <div className="min-h-screen mt-20 ">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="lg:w-80 flex-shrink-0">
            <ProductFilters
              filters={filters}
              onFiltersChange={handleFiltersChange}
              isLoading={loading}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Products</h1>
                <p className="text-gray-600 mt-1">{getResultsText()}</p>
              </div>

              {/* View Toggle */}
              <Tabs
                value={viewMode}
                onValueChange={(value) => setViewMode(value as "grid" | "list")}
              >
                <TabsList>
                  <TabsTrigger value="grid" className="flex items-center gap-2">
                    <GridIcon className="h-4 w-4" />
                    Grid
                  </TabsTrigger>
                  <TabsTrigger value="list" className="flex items-center gap-2">
                    <ListIcon className="h-4 w-4" />
                    List
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* Active Filters Summary */}
            {(filters.search ||
              filters.categoryId ||
              filters.featured ||
              filters.inStock ||
              filters.tags.length > 0) && (
              <div className="bg-white rounded-lg border p-4 mb-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">
                    Active filters:
                  </span>
                  {filters.search && (
                    <Badge variant="secondary">Search: {filters.search}</Badge>
                  )}
                  {filters.featured && (
                    <Badge variant="secondary">Featured</Badge>
                  )}
                  {filters.inStock && (
                    <Badge variant="secondary">In Stock</Badge>
                  )}
                  {filters.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Products Grid/List */}
            <Tabs value={viewMode}>
              <TabsContent value="grid">
                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {Array.from({ length: 12 }).map((_, index) => (
                      <div key={index} className="space-y-4">
                        <Skeleton className="aspect-square rounded-lg" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-full" />
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-6 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : products.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAddToWishlist={handleAddToWishlist}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-gray-500 text-lg mb-2">
                      No products found
                    </div>
                    <p className="text-gray-400">
                      Try adjusting your filters to see more results
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="list">
                {loading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 8 }).map((_, index) => (
                      <div
                        key={index}
                        className="bg-white rounded-lg border p-4"
                      >
                        <div className="flex gap-4">
                          <Skeleton className="w-24 h-24 rounded-lg" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-5 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-6 w-1/4" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : products.length > 0 ? (
                  <div className="space-y-4">
                    {products.map((product) => (
                      <div
                        key={product.id}
                        className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex gap-4">
                          <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                            {product.images[0] && (
                              <img
                                src={product.images[0].imageData}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-gray-900 mb-1 line-clamp-1">
                              {product.name}
                            </h3>
                            <p className="text-sm text-gray-500 mb-2">
                              {product.category.name}
                            </p>
                            <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                              {product.description}
                            </p>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-lg font-bold text-gray-900">
                                  ₹{Number(product.price).toFixed(2)}
                                </span>
                                {product.comparePrice && (
                                  <span className="text-sm text-gray-500 line-through">
                                    ₹{Number(product.comparePrice).toFixed(2)}
                                  </span>
                                )}
                              </div>
                              <Button
                                size="sm"
                                onClick={() => handleAddToCart(product.id)}
                                disabled={product.stock === 0}
                                className="bg-black text-white hover:bg-gray-800"
                              >
                                {product.stock === 0
                                  ? "Out of Stock"
                                  : "Add to Cart"}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-gray-500 text-lg mb-2">
                      No products found
                    </div>
                    <p className="text-gray-400">
                      Try adjusting your filters to see more results
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>

            {/* Pagination */}
            {!loading && products.length > 0 && pagination.pages > 1 && (
              <div className="flex items-center justify-center mt-12 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                  Previous
                </Button>

                <div className="flex items-center gap-2">
                  {Array.from(
                    { length: Math.min(5, pagination.pages) },
                    (_, i) => {
                      const pageNum = i + 1;
                      return (
                        <Button
                          key={pageNum}
                          variant={
                            pagination.page === pageNum ? "default" : "outline"
                          }
                          size="sm"
                          onClick={() => handlePageChange(pageNum)}
                          className="w-10"
                        >
                          {pageNum}
                        </Button>
                      );
                    }
                  )}

                  {pagination.pages > 5 && (
                    <>
                      <span className="text-gray-400">...</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(pagination.pages)}
                        className="w-10"
                      >
                        {pagination.pages}
                      </Button>
                    </>
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.pages}
                >
                  Next
                  <ChevronRightIcon className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
