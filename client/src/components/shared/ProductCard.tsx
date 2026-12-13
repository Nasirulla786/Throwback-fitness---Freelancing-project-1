import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BRAND_CONFIG } from "@/config/brandAssets";
import type { SupplementProduct } from "@/types/domain";

interface ProductCardProps {
  product: SupplementProduct;
  onAddToCart: (product: SupplementProduct) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const effectivePrice = hasDiscount ? product.discountPrice! : product.price;
  const inStock = product.stock > 0;
  const imageUrl = product.images[0]?.url || BRAND_CONFIG.defaultProductImage;

  return (
    <Card interactive className="group flex h-full flex-col overflow-hidden">
      <Link
        to={`/supplements/${product.slug}`}
        className="relative block aspect-square overflow-hidden border-b border-[#292929] bg-[#111111]"
      >
        <img
          src={imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 ease-athletic group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <Badge variant="neutral" className="bg-[#080808]/90 text-white">
            {product.category}
          </Badge>
          {hasDiscount && inStock && (
            <Badge variant="solidLime">Save ₹{product.price - effectivePrice}</Badge>
          )}
          {!inStock && <Badge variant="error">Out of Stock</Badge>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2">
          <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A1A1AA]">
            {product.brand} · SKU {product.SKU}
          </p>
          <Link
            to={`/supplements/${product.slug}`}
            className="block font-heading text-lg font-semibold leading-snug text-white transition-colors hover:text-[#B6FF00]"
          >
            {product.name}
          </Link>
          <p className="line-clamp-2 text-sm text-[#A1A1AA]">{product.description}</p>
        </div>

        <div className="mt-5 space-y-4 border-t border-[#292929] pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-xl font-bold text-[#B6FF00]">
                ₹{effectivePrice.toLocaleString("en-IN")}
              </span>
              {hasDiscount && (
                <span className="text-xs text-[#A1A1AA] line-through">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
              )}
            </div>
            <span className="text-xs text-[#A1A1AA]">
              {inStock ? `${product.stock} in stock` : "Restocking"}
            </span>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              className="flex-1"
              disabled={!inStock}
              onClick={() => onAddToCart(product)}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {inStock ? "Add to Cart" : "Unavailable"}
            </Button>
            <Button asChild variant="outline" size="default">
              <Link to={`/supplements/${product.slug}`}>Details</Link>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
