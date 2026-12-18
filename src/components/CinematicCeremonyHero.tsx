import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface HeroSlide {
  index: string;
  label: string;
  headline: string;
  subcopy: string;
  image: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    index: '01',
    label: 'The Gathering · Ketema & Etan',
    headline: 'More Than Coffee. A Taste of Ethiopia.',
    subcopy:
      'Experience the warmth, heritage, and exceptional taste of Ethiopian coffee — from highland harvests to unhurried hospitality.',
    image: '/src/assets/images/hero_ceremony_scene_1796641345492.jpg',
    alt: 'Traditional Ethiopian coffee ceremony gathering',
  },
  {
    index: '02',
    label: 'Highland Terroir · Single-Origin',
    headline: 'Born in the Misty Ethiopian Highlands.',
    subcopy:
      'Hand-picked heirloom cherries from Yirgacheffe, Sidama, Guji, Harar, and Limu — traceable to smallholder highland farms.',
    image: '/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg',
    alt: 'Misty Ethiopian coffee highlands at sunrise',
  },
  {
    index: '03',
    label: 'Small-Batch Artisan Roasting',
    headline: 'Silky, Aromatic, Unhurried Craft.',
    subcopy:
      'Tailored roast profiles preserve crystalline jasmine florals in washed lots and rich stone-fruit sweetness in sun-dried naturals.',
    image: '/src/assets/images/coffee_sidama_beans_1796641369895.jpg',
    alt: 'Freshly roasted Ethiopian heirloom coffee beans',
  },
  {
    index: '04',
    label: 'Bole Medhanialem · Addis Ababa',
    headline: 'From Addis Ababa to Your Table.',
    subcopy:
      'Explore single-origin harvests, curated ceremony gift collections, or reserve a private buna table at our flagship coffee house.',
    image: '/src/assets/images/coffee_house_interior_1796641370561.jpg',
    alt: 'Habesha Coffee House flagship architectural lounge in Addis Ababa',
  },
];

interface Props {
  headline: string;
  subheadline: string;
}

export const CinematicCeremonyHero: React.FC<Props> = ({ headline, subheadline }) => {
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[activeSlideIdx];
  const displayHeadline = activeSlideIdx === 0 && headline ? headline : slide.headline;
  const displaySubcopy = activeSlideIdx === 0 && subheadline ? subheadline : slide.subcopy;

  return (
    <section
      aria-label="Habesha Coffee House Heritage Hero"
      className="relative min-h-[88vh] w-full overflow-hidden bg-[#18110B] text-[#F4EFE5]"
    >
      {/* Background Photography with Smooth Crossfade */}
      {HERO_SLIDES.map((item, idx) => (
        <img
          key={item.index}
          src={item.image}
          alt={item.alt}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            idx === activeSlideIdx ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
          }`}
        />
      ))}

      {/* Editorial Warm Dark Readability Gradient */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#18110B]/92 via-[#21170F]/72 to-[#18110B]/35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#18110B]/90 via-transparent to-[#18110B]/45"
      />

      {/* Foreground Copy & Primary Actions */}
      <div className="relative z-10 mx-auto flex min-h-[88vh] max-w-7xl flex-col justify-between px-6 pt-32 pb-12 lg:px-12">
        <div className="my-auto max-w-2xl py-10">
          <p className="mb-4 text-xs font-medium tracking-[0.22em] uppercase text-[#D7B98A]">
            {slide.index}. {slide.label}
          </p>
          <h1
            className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#F4EFE5] sm:text-5xl lg:text-6xl"
            style={{ textWrap: 'balance' }}
          >
            {displayHeadline}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#E3D8C7] sm:text-lg">
            {displaySubcopy}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to="/coffee"
              className="inline-flex items-center gap-2.5 bg-[#D7B98A] px-7 py-3.5 text-sm font-semibold text-[#21170F] transition-colors hover:bg-[#E5CBA1] whitespace-nowrap shrink-0"
            >
              Explore Our Coffee
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/story"
              className="inline-flex items-center gap-2 border border-[#D7B98A]/60 bg-[#21170F]/70 px-7 py-3.5 text-sm font-medium text-[#F4EFE5] transition-colors hover:border-[#D7B98A] hover:bg-[#3D281B]/80 whitespace-nowrap shrink-0"
            >
              Discover Our Story
            </Link>
          </div>
        </div>

        {/* Bottom Editorial Chapter Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D7B98A]/20 pt-5">
          <div className="flex flex-wrap items-center gap-5 text-xs text-[#E3D8C7]/90">
            {HERO_SLIDES.map((item, idx) => (
              <button
                key={item.index}
                type="button"
                onClick={() => setActiveSlideIdx(idx)}
                className={`text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  idx === activeSlideIdx
                    ? 'font-semibold text-[#D7B98A]'
                    : 'text-[#E3D8C7]/65 hover:text-[#F4EFE5]'
                }`}
              >
                {item.index}. {item.label.split(' · ')[0]}
              </button>
            ))}
          </div>

          <Link
            to="/journal"
            className="text-xs font-medium text-[#D7B98A] underline underline-offset-4 hover:text-[#F4EFE5] whitespace-nowrap shrink-0"
          >
            Read the Illustrated Coffee Journey
          </Link>
        </div>
      </div>
    </section>
  );
};
