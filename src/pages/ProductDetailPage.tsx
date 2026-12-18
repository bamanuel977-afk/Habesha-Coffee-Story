import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronRight, Heart, Minus, Plus, Star } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useApp } from '../contexts/AppContext';
import { apiFetch, formatMoney } from '../lib/api';
import type { Product, ReviewRecord } from '../types';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart, currency, isAuthenticated, favoriteIds, toggleFavorite, notify } =
    useApp();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeImage, setActiveImage] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [variantIdx, setVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError('');
    setActiveImage(0);
    setVariantIdx(0);
    setQuantity(1);

    apiFetch<{ product: Product; reviews: ReviewRecord[]; related: Product[] }>(
      `/api/products/${encodeURIComponent(slug)}`
    )
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setReviews(res.reviews || []);
        setRelated(res.related || []);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Product not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 pt-32 pb-20">
        <div className="h-[520px] animate-pulse bg-[#E3D8C7]/50" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-6 pt-36 pb-24 text-center">
        <h1 className="font-serif text-3xl font-semibold">Harvest Not Found</h1>
        <p className="mt-3 text-sm text-[#593C29]">{error || 'This product is unavailable.'}</p>
        <Link
          to="/coffee"
          className="mt-6 inline-block bg-[#21170F] px-6 py-3 text-xs font-semibold text-[#F4EFE5]"
        >
          Return to Our Coffee
        </Link>
      </div>
    );
  }

  const selectedVariant = product.variants[variantIdx] || {
    label: product.weightLabel,
    priceEtb: product.basePriceEtb,
  };
  const isFav = favoriteIds.includes(product.id);
  const outOfStock = product.stockQuantity <= 0;

  const handleAddToBag = (goToCheckout = false) => {
    addToCart({
      productId: product.id,
      itemTitle: product.name,
      itemImage: product.images[0] || '',
      variantLabel: selectedVariant.label,
      unitPriceEtb: selectedVariant.priceEtb,
      quantity,
    });
    if (goToCheckout) navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate(`/signin?redirect=${encodeURIComponent(`/coffee/${product?.slug || ''}`)}`);
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await apiFetch<{ message: string }>(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      notify(res.message, 'success');
      setReviewComment('');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Unable to submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="bg-[#F4EFE5] pt-24 pb-20 text-[#21170F]">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 py-6 text-xs text-[#593C29]">
          <Link to="/" className="hover:text-[#21170F]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/coffee" className="hover:text-[#21170F]">
            Our Coffee
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-[#21170F] font-medium">{product.name}</span>
        </nav>

        {/* Contiguous Gallery + Purchase Module */}
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left: Gallery with Zoom */}
          <div className="lg:col-span-7">
            <div
              onClick={() => setZoomed((z) => !z)}
              className="relative aspect-[4/3] w-full overflow-hidden border border-[#E3D8C7] bg-[#E3D8C7] cursor-zoom-in"
              title={zoomed ? 'Click to reset zoom' : 'Click to zoom'}
            >
              <img
                src={product.images[activeImage] || product.images[0]}
                alt={product.name}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover transition-transform duration-500 ${
                  zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
              />
            </div>

            {product.images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {product.images.map((src, idx) => (
                  <button
                    key={src + idx}
                    type="button"
                    onClick={() => {
                      setActiveImage(idx);
                      setZoomed(false);
                    }}
                    className={`aspect-[4/3] overflow-hidden border cursor-pointer ${
                      idx === activeImage ? 'border-[#21170F] ring-1 ring-[#21170F]' : 'border-[#E3D8C7]'
                    }`}
                  >
                    <img
                      src={src}
                      alt={`${product.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Purchase Controls & Origin Specs */}
          <div className="lg:col-span-5">
            <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-7">
              <div className="flex items-center justify-between text-xs text-[#593C29]">
                <span>
                  {product.origin} · {product.region}
                </span>
                <span className="font-mono tabular-nums">
                  {product.ratingAvg.toFixed(1)} ★ ({product.ratingCount} reviews)
                </span>
              </div>

              <h1 className="mt-2 font-serif text-3xl font-semibold text-[#21170F] sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-4 font-mono text-2xl font-semibold tabular-nums text-[#21170F]">
                {formatMoney(selectedVariant.priceEtb, currency)}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#593C29]">{product.description}</p>

              {/* Variant / Weight Selection */}
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#21170F]">
                  Weight / Grind
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v.label}
                      type="button"
                      onClick={() => setVariantIdx(idx)}
                      className={`border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                        idx === variantIdx
                          ? 'border-[#21170F] bg-[#21170F] text-[#F4EFE5]'
                          : 'border-[#CFC0A8] bg-[#F4EFE5] text-[#21170F] hover:border-[#21170F]'
                      }`}
                    >
                      <span className="block font-medium">{v.label}</span>
                      <span className="font-mono text-[11px] opacity-80">
                        {formatMoney(v.priceEtb, currency)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity & Stock */}
              <div className="mt-6 flex items-center justify-between">
                <div className="inline-flex items-center border border-[#CFC0A8] bg-[#F4EFE5]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3.5 py-2.5 hover:bg-[#E3D8C7] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, product.stockQuantity), q + 1))
                    }
                    aria-label="Increase quantity"
                    className="px-3.5 py-2.5 hover:bg-[#E3D8C7] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="text-xs text-[#334536] font-medium">
                  {outOfStock
                    ? 'Currently out of stock'
                    : `${product.stockQuantity} units ready for roasting & dispatch`}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-col gap-3">
                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={() => handleAddToBag(false)}
                    className="flex-1 bg-[#21170F] py-3.5 text-sm font-semibold text-[#F4EFE5] transition-colors hover:bg-[#3D281B] disabled:opacity-40 cursor-pointer"
                  >
                    Add to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(product)}
                    aria-label="Toggle favorite"
                    className="border border-[#CFC0A8] px-4 text-[#21170F] hover:border-[#21170F] cursor-pointer"
                  >
                    <Heart className={`h-4 w-4 ${isFav ? 'fill-[#C4A06B] text-[#C4A06B]' : ''}`} />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => handleAddToBag(true)}
                  className="w-full border border-[#21170F] py-3 text-sm font-semibold text-[#21170F] transition-colors hover:bg-[#21170F] hover:text-[#F4EFE5] disabled:opacity-40 cursor-pointer"
                >
                  Buy Now
                </button>
              </div>

              {/* Specifications */}
              <dl className="mt-7 divide-y divide-[#E3D8C7] border-t border-[#E3D8C7] text-xs">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#593C29]">Flavor Profile</dt>
                  <dd className="text-right font-medium text-[#21170F]">{product.flavorNotes}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#593C29]">Roast Level</dt>
                  <dd className="font-medium text-[#21170F]">{product.roastLevel}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#593C29]">Processing Method</dt>
                  <dd className="font-medium text-[#21170F]">{product.processingMethod}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#593C29]">Sourcing</dt>
                  <dd className="text-right font-medium text-[#21170F]">{product.supplierInfo}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#593C29]">Delivery</dt>
                  <dd className="text-right text-[#21170F]">
                    Same-day Addis Ababa courier · Flagship pickup available
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Customer Reviews & Submission */}
        <section className="mt-20 border-t border-[#E3D8C7] pt-14">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-serif text-3xl font-semibold">Tasting Notes & Reviews</h2>
              {reviews.length === 0 ? (
                <p className="mt-4 text-sm text-[#593C29]">
                  No approved reviews yet for this harvest. Share your tasting impression after
                  brewing.
                </p>
              ) : (
                <div className="mt-6 space-y-5">
                  {reviews.map((rev) => (
                    <article key={rev.id} className="border border-[#E3D8C7] bg-[#FAF7F2] p-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-[#21170F]">{rev.authorName}</span>
                          {rev.isVerifiedPurchase && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#334536]">Verified Purchase</span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-0.5 text-[#C4A06B]">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-[#C4A06B]" />
                          ))}
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#3D281B]">{rev.comment}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <form
                onSubmit={handleReviewSubmit}
                className="border border-[#E3D8C7] bg-[#FAF7F2] p-6"
              >
                <h3 className="font-serif text-2xl font-semibold">Write a Review</h3>
                <p className="mt-1 text-xs text-[#593C29]">
                  Reviews are moderated by our roastery team before publication.
                </p>

                <div className="mt-4">
                  <label className="block text-xs font-medium text-[#21170F]">Rating</label>
                  <div className="mt-1.5 flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-1 cursor-pointer"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= reviewRating
                              ? 'fill-[#C4A06B] text-[#C4A06B]'
                              : 'text-[#CFC0A8]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="review-comment" className="block text-xs font-medium text-[#21170F]">
                    Your Tasting Experience
                  </label>
                  <textarea
                    id="review-comment"
                    required
                    minLength={6}
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="How did you brew this lot (jebena, V60, espresso) and what flavor notes stood out?"
                    className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] p-3 text-sm text-[#21170F]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="mt-4 w-full bg-[#21170F] py-3 text-xs font-semibold text-[#F4EFE5] hover:bg-[#3D281B] disabled:opacity-50 cursor-pointer"
                >
                  {isAuthenticated
                    ? submittingReview
                      ? 'Submitting...'
                      : 'Submit Review'
                    : 'Sign In to Review'}
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-[#E3D8C7] pt-14">
            <h2 className="font-serif text-3xl font-semibold">Complementary Harvests & Vessels</h2>
            <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
