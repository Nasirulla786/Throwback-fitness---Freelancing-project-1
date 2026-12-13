import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { ProductCard } from "@/components/shared/ProductCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { EmptyState, ErrorState, InfoBanner, LoadingState } from "@/components/shared/StateViews";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { publicService } from "@/services/publicService";
import { addToCart } from "@/store/slices/cartSlice";
import { selectPublicSiteSettings } from "@/store/slices/siteSettingsSlice";
import type { SupplementProduct } from "@/types/domain";
import { cn } from "@/utils/cn";

type SortOption = "featured" | "price-asc" | "price-desc";

export function SupplementsPage() {
  const dispatch = useAppDispatch();
  const settings = useAppSelector(selectPublicSiteSettings);

  const [products, setProducts] = useState<SupplementProduct[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = () => {
    setLoading(true);
    setError(null);
    publicService
      .getProducts()
      .then(setProducts)
      .catch(() => setError("Unable to load supplement catalog"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ["All", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.SKU.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    if (sortBy === "price-asc") {
      return [...matched].sort(
        (a, b) =>
          (a.discountPrice && a.discountPrice > 0 ? a.discountPrice : a.price) -
          (b.discountPrice && b.discountPrice > 0 ? b.discountPrice : b.price),
      );
    }
    if (sortBy === "price-desc") {
      return [...matched].sort(
        (a, b) =>
          (b.discountPrice && b.discountPrice > 0 ? b.discountPrice : b.price) -
          (a.discountPrice && a.discountPrice > 0 ? a.discountPrice : a.price),
      );
    }
    return matched;
  }, [products, searchQuery, selectedCategory, sortBy]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSortBy("featured");
  };

  const shippingNote = settings?.shippingConfig
    ? `Shipping fee: ₹${settings.shippingConfig.flatShippingFee} (Free above ₹${settings.shippingConfig.freeShippingThreshold}).${
        settings.shippingConfig.pickupAvailable ? " Counter pickup available." : ""
      }`
    : "Shipping charges and pickup options are configured by administration and calculated server-side at checkout.";

  return (
    <div className="py-16 md:py-24">
      <Container className="space-y-10">
        <SectionHeading
          as="h1"
          eyebrow="Supplements Store"
          title="Fuel Training & Recovery"
          description="Search, filter by category, inspect product details, and add items directly to your cart."
          display
        />

        {error && (
          <ErrorState
            description={error}
            action={<Button type="button" size="sm" onClick={loadProducts}>Retry</Button>}
          />
        )}

        <div className="space-y-4 rounded-md border border-[#292929] bg-[#111111] p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="relative md:col-span-8">
              <label htmlFor="supplement-search" className="sr-only">
                Search supplements
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
                aria-hidden="true"
              />
              <Input
                id="supplement-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by product name, category, or SKU..."
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-2 md:col-span-4">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#B6FF00]" aria-hidden="true" />
              <label htmlFor="supplement-sort" className="sr-only">
                Sort supplements
              </label>
              <select
                id="supplement-sort"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortOption)}
                className="flex min-h-[48px] w-full rounded border border-[#292929] bg-[#181818] px-4 py-2 text-base text-white focus-visible:border-[#B6FF00] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B6FF00]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter supplements by category"
          >
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[38px] rounded-full border px-4 py-1.5 font-heading text-xs font-semibold uppercase tracking-wider transition-colors",
                    active
                      ? "border-[#B6FF00] bg-[#B6FF00] text-[#080808]"
                      : "border-[#292929] bg-[#181818] text-[#A1A1AA] hover:border-[#B6FF00]/60 hover:text-white",
                  )}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading supplements..." />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products available"
            description="No supplement products have been published yet. Add products via the Admin Panel."
          />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            title="No supplements matched your search"
            description="Try clearing your search term or switching back to all supplement categories."
            action={
              <Button type="button" onClick={resetFilters}>
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={(item) => void dispatch(addToCart({ product: item }))}
              />
            ))}
          </div>
        )}

        <InfoBanner>{shippingNote}</InfoBanner>
      </Container>
    </div>
  );
}
