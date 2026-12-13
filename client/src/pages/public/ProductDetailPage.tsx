import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { ProductCard } from "@/components/shared/ProductCard";
import { EmptyState, ErrorState, InfoBanner, LoadingState } from "@/components/shared/StateViews";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BRAND_CONFIG } from "@/config/brandAssets";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { publicService } from "@/services/publicService";
import { addToCart } from "@/store/slices/cartSlice";
import { selectPublicSiteSettings } from "@/store/slices/siteSettingsSlice";
import type { SupplementProduct } from "@/types/domain";

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const dispatch = useAppDispatch();
  const settings = useAppSelector(selectPublicSiteSettings);

  const [product, setProduct] = useState<SupplementProduct | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<SupplementProduct[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    setQuantity(1);

    Promise.all([
      publicService.getProductBySlug(slug),
      publicService.getProducts().catch(() => []),
    ])
      .then(([prod, all]) => {
        setProduct(prod);
        setRelatedProducts(all.filter((p) => p._id !== prod._id).slice(0, 3));
      })
      .catch(() => setError("Supplement not found"))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="py-20">
        <Container>
          <LoadingState label="Loading supplement details..." />
        </Container>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="py-20">
        <Container className="space-y-4">
          {error && <ErrorState description={error} />}
          <EmptyState
            title="Supplement not found"
            description="The requested product could not be located in the active catalog."
            action={
              <Button asChild>
                <Link to="/supplements">Back to Supplements Store</Link>
              </Button>
            }
          />
        </Container>
      </div>
    );
  }

  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const effectivePrice = hasDiscount ? product.discountPrice! : product.price;
  const inStock = product.stock > 0;
  const imageUrl = product.images[0]?.url || BRAND_CONFIG.defaultProductImage;

  const shippingNote = settings?.shippingConfig
    ? `Shipping fee: ₹${settings.shippingConfig.flatShippingFee} (Free above ₹${settings.shippingConfig.freeShippingThreshold}).`
    : "Shipping charges and final total are calculated server-side at checkout.";

  return (
    <div className="py-12 md:py-20">
      <Container className="space-y-16">
        <div>
          <Link
            to="/supplements"
            className="inline-flex min-h-[44px] items-center gap-2 font-heading text-xs font-bold uppercase tracking-wider text-[#A1A1AA] hover:text-[#B6FF00]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Supplements
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-md border border-[#292929] bg-[#111111]">
              <img src={imageUrl} alt={product.name} className="aspect-square w-full object-cover" />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="lime">{product.category}</Badge>
              <Badge variant="neutral">SKU: {product.SKU}</Badge>
              {inStock ? (
                <Badge variant="success">{product.stock} In Stock</Badge>
              ) : (
                <Badge variant="error">Out of Stock</Badge>
              )}
            </div>

            <div>
              <p className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-[#A1A1AA]">
                {product.brand}
              </p>
              <h1 className="mt-1 font-heading text-3xl font-bold text-white sm:text-4xl">
                {product.name}
              </h1>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-heading text-3xl font-bold text-[#B6FF00]">
                ₹{effectivePrice.toLocaleString("en-IN")}
              </span>
              {hasDiscount && (
                <span className="text-base text-[#A1A1AA] line-through">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-[#E4E4E7] sm:text-base">
              {product.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 border-t border-[#292929] pt-6">
              <div className="inline-flex items-center rounded border border-[#292929] bg-[#111111]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={!inStock || quantity <= 1}
                  className="flex h-12 w-12 items-center justify-center text-[#A1A1AA] hover:text-white disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-heading text-base font-bold">
                  {inStock ? quantity : 0}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={!inStock || quantity >= product.stock}
                  className="flex h-12 w-12 items-center justify-center text-[#A1A1AA] hover:text-white disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                type="button"
                size="lg"
                className="flex-1 sm:min-w-[220px] sm:flex-none"
                disabled={!inStock}
                onClick={() => void dispatch(addToCart({ product, quantity }))}
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                {inStock ? "Add to Cart" : "Currently Out of Stock"}
              </Button>
            </div>

            <InfoBanner>{shippingNote}</InfoBanner>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="space-y-8 border-t border-[#292929] pt-14">
            <h2 className="font-heading text-2xl font-bold text-white">More From the Store</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item._id}
                  product={item}
                  onAddToCart={(chosen) => void dispatch(addToCart({ product: chosen }))}
                />
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}
