import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { CinematicCeremonyHero } from '../components/CinematicCeremonyHero';
import { OriginExplorer } from '../components/OriginExplorer';
import { ProductCard } from '../components/ProductCard';
import { useApp } from '../contexts/AppContext';
import { apiFetch } from '../lib/api';
import type { Product } from '../types';

const INTERIOR_IMG = '/src/assets/images/coffee_house_interior_1796641370561.jpg';
const JEBENA_IMG = '/src/assets/images/coffee_jebena_set_1796641371225.jpg';

interface TestimonialItem {
  id: number;
  authorName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  productName: string;
}

export const HomePage: React.FC = () => {
  const { siteContent } = useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<{ products: Product[] }>('/api/products'),
      apiFetch<{ testimonials: TestimonialItem[] }>('/api/testimonials').catch(() => ({
        testimonials: [],
      })),
    ])
      .then(([prodRes, testRes]) => {
        if (!active) return;
        setProducts(prodRes.products || []);
        setTestimonials(testRes.testimonials || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 3);
  const displayFeatured = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 3);

  return (
    <div className="bg-[#F4EFE5] text-[#21170F]">
      {/* 1. Editorial Ethiopian Coffee Ceremony Hero */}
      <CinematicCeremonyHero
        headline={siteContent.heroHeadline}
        subheadline={siteContent.heroSubheadline}
      />

      {/* 2. Featured Single-Origin Collection */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
        <div className="flex flex-col justify-between gap-6 border-b border-[#E3D8C7] pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#593C29]">
              Small-Batch Highland Roasts
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#21170F] sm:text-4xl">
              Featured Ethiopian Harvests
            </h2>
          </div>
          <Link
            to="/coffee"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#21170F] transition-colors hover:text-[#593C29] whitespace-nowrap shrink-0"
          >
            View Complete Collection
            <ArrowRight className="h-4 w-4 text-[#C4A06B]" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-96 animate-pulse border border-[#E3D8C7] bg-[#E3D8C7]/45" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {displayFeatured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 3. Interactive Ethiopian Coffee Origin Explorer */}
      <OriginExplorer products={products} />

      {/* 4. Traditional Ceremony & Addis Ababa Coffee House Split Showcase */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-stretch">
          {/* Ceremony Heritage Card */}
          <div className="flex flex-col justify-between border border-[#E3D8C7] bg-[#FAF7F2]">
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#21170F]">
              <img
                src={JEBENA_IMG}
                alt="Traditional black clay jebena pouring Ethiopian coffee into finjal cups"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-8">
              <div>
                <p className="text-xs tracking-[0.18em] uppercase text-[#593C29]">
                  Abol · Tona · Baraka
                </p>
                <h3 className="mt-2 font-serif text-3xl font-semibold text-[#21170F]">
                  The Ethiopian Coffee Ceremony
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#593C29]">
                  Inspect our handcrafted black clay jebena and finjal cups in an interactive 3D
                  studio, explore the three sacred rounds of Ethiopian hospitality, or reserve a
                  private ceremony table.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap gap-4">
                <Link
                  to="/experience"
                  className="inline-flex items-center gap-2 bg-[#21170F] px-6 py-3 text-xs font-semibold text-[#F4EFE5] hover:bg-[#3D281B]"
                >
                  Enter 3D Experience
                  <ArrowRight className="h-3.5 w-3.5 text-[#D7B98A]" />
                </Link>
                <Link
                  to="/gifts"
                  className="inline-flex items-center gap-2 border border-[#21170F]/30 px-6 py-3 text-xs font-semibold text-[#21170F] hover:border-[#21170F]"
                >
                  Build a Ceremony Gift
                </Link>
              </div>
            </div>
          </div>

          {/* Addis Ababa Coffee House Lounge Card */}
          <div className="flex flex-col justify-between border border-[#E3D8C7] bg-[#FAF7F2]">
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#21170F]">
              <img
                src={INTERIOR_IMG}
                alt="Habesha Coffee House flagship architectural lounge in Addis Ababa"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-8">
              <div>
                <p className="text-xs tracking-[0.18em] uppercase text-[#593C29]">
                  Bole Medhanialem · Addis Ababa
                </p>
                <h3 className="mt-2 font-serif text-3xl font-semibold text-[#21170F]">
                  Visit Our Flagship Coffee House
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#593C29]">
                  Sculpted Ethiopian walnut, travertine espresso bar, and a serene traditional
                  ketema ceremony corner. Reserve a tasting table, private ceremony, or subscribe
                  to weekly highland deliveries.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap gap-4">
                <Link
                  to="/locations"
                  className="inline-flex items-center gap-2 bg-[#334536] px-6 py-3 text-xs font-semibold text-[#F4EFE5] hover:bg-[#263529]"
                >
                  Reserve a Table or Ceremony
                  <ArrowRight className="h-3.5 w-3.5 text-[#D7B98A]" />
                </Link>
                <Link
                  to="/subscriptions"
                  className="inline-flex items-center gap-2 border border-[#21170F]/30 px-6 py-3 text-xs font-semibold text-[#21170F] hover:border-[#21170F]"
                >
                  Weekly Subscriptions
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Approved Customer Reviews (rendered only when verified/approved reviews exist in DB) */}
      {testimonials.length > 0 && (
        <section className="border-t border-[#E3D8C7] bg-[#FAF7F2] py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <p className="text-xs tracking-[0.2em] uppercase text-[#593C29]">Guest Reflections</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#21170F]">
              Verified Customer Reviews
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between border border-[#E3D8C7] bg-[#F4EFE5] p-6"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#C4A06B]" aria-label={`${t.rating} out of 5 stars`}>
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-[#C4A06B]" />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-[#21170F]">“{t.comment}”</p>
                  </div>
                  <footer className="mt-6 border-t border-[#E3D8C7] pt-3 text-xs text-[#593C29]">
                    <span className="font-semibold text-[#21170F]">{t.authorName}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{t.productName}</span>
                    {t.isVerifiedPurchase && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#334536]">Verified Purchase</span>
                      </>
                    )}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
