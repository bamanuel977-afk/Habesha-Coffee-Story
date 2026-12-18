import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { formatMoney } from '../lib/api';
import type { Product } from '../types';

interface Props {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<Props> = ({ product, onQuickView }) => {
  const { addToCart, currency, favoriteIds, toggleFavorite } = useApp();
  const [imgFailed, setImgFailed] = useState(false);

  const isFav = favoriteIds.includes(product.id);
  const primaryImage = product.images[0] || '';
  const defaultVariant = product.variants[0] || {
    label: product.weightLabel,
    priceEtb: product.basePriceEtb,
  };
  const outOfStock = product.stockQuantity <= 0;

  return (
    <article className="group flex flex-col bg-[#FAF7F2] border border-[#E3D8C7] transition-transform duration-200 hover:-translate-y-0.5">
      {/* Uniform 4:3 Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E3D8C7]">
        <Link to={`/coffee/${product.slug}`} className="block h-full w-full">
          {!imgFailed && primaryImage ? (
            <img
              src={primaryImage}
              alt={product.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#3D281B] to-[#21170F] p-6 text-center text-[#D7B98A]">
              <span className="font-serif text-xl">{product.region}</span>
              <span className="mt-1 text-xs text-[#E3D8C7]/80">{product.name}</span>
            </div>
          )}
        </Link>

        {/* Quiet Corner Action Controls */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(product)}
            aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
            className="flex h-9 w-9 items-center justify-center bg-[#FAF7F2]/92 text-[#21170F] transition-colors hover:bg-[#21170F] hover:text-[#D7B98A] cursor-pointer"
          >
            <Heart className={`h-4 w-4 ${isFav ? 'fill-[#C4A06B] text-[#C4A06B]' : ''}`} />
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              className="flex h-9 w-9 items-center justify-center bg-[#FAF7F2]/92 text-[#21170F] transition-colors hover:bg-[#21170F] hover:text-[#D7B98A] cursor-pointer"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Editorial Metadata (Zero-Pill Discipline) */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#593C29]">
            <span>{product.region}</span>
            <span aria-hidden="true">·</span>
            <span>{product.processingMethod}</span>
            {outOfStock && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#8C2F1B]">Sold Out</span>
              </>
            )}
          </div>

          <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-[#21170F]">
            <Link to={`/coffee/${product.slug}`} className="hover:text-[#593C29] transition-colors">
              {product.name}
            </Link>
          </h3>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#593C29]">
            {product.flavorNotes}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E3D8C7] pt-4">
          <div>
            <p className="font-mono text-base font-semibold tabular-nums text-[#21170F]">
              {formatMoney(defaultVariant.priceEtb, currency)}
            </p>
            <p className="text-[11px] text-[#593C29]">{defaultVariant.label}</p>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() =>
              addToCart({
                productId: product.id,
                itemTitle: product.name,
                itemImage: primaryImage,
                variantLabel: defaultVariant.label,
                unitPriceEtb: defaultVariant.priceEtb,
                quantity: 1,
              })
            }
            className="inline-flex items-center gap-1.5 bg-[#21170F] px-4 py-2.5 text-xs font-semibold text-[#F4EFE5] transition-colors hover:bg-[#3D281B] disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#D7B98A]" />
            {outOfStock ? 'Unavailable' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </article>
  );
};
