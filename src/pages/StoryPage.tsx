import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const StoryPage: React.FC = () => {
  const { siteContent } = useApp();

  return (
    <div className="bg-[#F4EFE5] pt-24 text-[#21170F]">
      {/* Full-Width Editorial Highlands Banner */}
      <section className="relative h-[58vh] min-h-[420px] w-full overflow-hidden bg-[#21170F]">
        <img
          src="/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg"
          alt="Misty Ethiopian coffee highlands at sunrise"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#21170F] via-[#21170F]/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-6 pb-14 lg:px-10">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D7B98A]">
            Our Story & Highland Heritage
          </p>
          <h1 className="mt-2 max-w-3xl font-serif text-4xl font-semibold text-[#F4EFE5] sm:text-6xl">
            Born in the Highlands Where Coffee Began
          </h1>
        </div>
      </section>

      {/* Editorial Narrative */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs tracking-[0.18em] uppercase text-[#593C29]">
              01. Ethiopian Coffee History
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
              Centuries of Living Forest Biodiversity
            </h2>
          </div>
          <div className="space-y-5 text-base leading-relaxed text-[#3D281B] lg:col-span-7">
            <p>
              Long before specialty coffee bars existed in Europe or North America, wild Coffea
              arabica flourished under Ethiopia’s misty highland forests. Passed down through
              generations of smallholder families in Keffa, Jimma, Yirgacheffe, Sidama, Guji, Harar, and Limu,
              Ethiopian heirloom varieties remain unmatched in aromatic diversity.
            </p>
            <p>
              Habesha Coffee House was established to unite that living cultural heritage with
              contemporary precision roasting — ensuring Ethiopian coffee is celebrated not as a
              raw commodity, but as a premier luxury craft on its own soil and abroad.
            </p>
          </div>
        </div>

        <div className="tibeb-border-subtle my-16" />

        {/* 02. Keffa (Kaffa) & Jimma — The Cradle of Ethiopian Coffee */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="overflow-hidden border border-[#E3D8C7] bg-[#21170F] lg:col-span-5">
            <img
              src="/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg"
              alt="Wild coffee forests of Keffa and Jimma in southwestern Ethiopia"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full max-h-[380px] w-full object-cover"
            />
          </div>
          <div className="space-y-4 lg:col-span-7">
            <p className="text-xs tracking-[0.18em] uppercase text-[#593C29]">
              02. Keffa (Kaffa) &amp; Jimma — Where Coffee Was Born
            </p>
            <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
              The Ancient Forests of Keffa &amp; Heartland of Jimma
            </h2>
            <p className="text-base leading-relaxed text-[#3D281B]">
              In the mist-covered mountains of southwestern Ethiopia lies{' '}
              <strong>Keffa (Kaffa)</strong>, the ancestral home of wild <em>Coffea arabica</em>{' '}
              and the historic kingdom widely credited with giving coffee its name. Beneath ancient
              forest canopies, wild heirloom coffee trees still grow naturally as they have for
              millennia.
            </p>
            <p className="text-base leading-relaxed text-[#3D281B]">
              Right beside Keffa stretches <strong>Jimma (Jima)</strong>—the fertile highland
              heartland and historic trading crossroads where generations of Ethiopian farmers
              nurtured forest and garden coffee in deep volcanic soil. From Keffa and Jimma, fragrant
              highland harvests traveled across Ethiopia and eventually reached every corner of the
              globe.
            </p>
            <div className="pt-2">
              <Link
                to="/journal/kaffa-and-jimma-origin-of-ethiopian-coffee"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#21170F] underline underline-offset-4 hover:text-[#593C29]"
              >
                Read the Full Keffa &amp; Jimma Story
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* 03. How the Boy Found Coffee — The Legend of Kaldi */}
        <div className="mt-16 grid gap-10 border border-[#E3D8C7] bg-[#21170F] p-8 text-[#F4EFE5] sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <p className="text-xs tracking-[0.18em] uppercase text-[#D7B98A]">
              03. The Discovery Legend · How the Boy Found Coffee
            </p>
            <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
              Kaldi and the Dancing Goats of Keffa
            </h2>
            <p className="text-sm leading-relaxed text-[#E3D8C7] sm:text-base">
              According to Ethiopia’s most cherished legend, coffee was discovered centuries ago in
              the green hills of Keffa by a young goat-herder boy named <strong>Kaldi</strong>. One
              afternoon, Kaldi watched in wonder as his goats grazed on the bright red berries of an
              unfamiliar forest tree—and immediately began leaping and dancing with tireless joy.
            </p>
            <p className="text-sm leading-relaxed text-[#E3D8C7] sm:text-base">
              Curious, the boy tasted the crimson cherries himself and felt a sudden wave of warmth
              and clear alertness. He gathered a handful and hurried to the local elders, where
              roasting the berries over glowing hearth embers released an irresistible fragrance.
              Crushed and steeped in hot water, those wild seeds from Keffa became the world’s very
              first cup of coffee.
            </p>
            <div className="pt-2">
              <Link
                to="/journal/kaldi-and-the-dancing-goats-how-coffee-was-discovered"
                className="inline-flex items-center gap-2 bg-[#D7B98A] px-5 py-2.5 text-xs font-semibold text-[#21170F] hover:bg-[#E5CBA1]"
              >
                Read Kaldi’s Full Illustrated Story
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
          <div className="overflow-hidden border border-[#D7B98A]/25 lg:col-span-5">
            <img
              src="/src/assets/images/hero_ceremony_scene_1796641345492.jpg"
              alt="Traditional Ethiopian coffee roasting and ceremony inspired by Kaldi's discovery"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full max-h-[340px] w-full object-cover"
            />
          </div>
        </div>

        <div className="tibeb-border-subtle my-16" />

        {/* Mission & Vision (Managed dynamically via Admin CMS) */}
        <div className="grid gap-10 md:grid-cols-2">
          <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-8">
            <p className="text-xs tracking-[0.18em] uppercase text-[#593C29]">04. Brand Mission</p>
            <h3 className="mt-2 font-serif text-3xl font-semibold">Crafted With Reverence</h3>
            <p className="mt-4 text-sm leading-relaxed text-[#3D281B]">
              {siteContent.storyMission}
            </p>
          </div>

          <div className="border border-[#E3D8C7] bg-[#21170F] p-8 text-[#F4EFE5]">
            <p className="text-xs tracking-[0.18em] uppercase text-[#D7B98A]">05. Brand Vision</p>
            <h3 className="mt-2 font-serif text-3xl font-semibold">Ethiopian Luxury Hospitality</h3>
            <p className="mt-4 text-sm leading-relaxed text-[#E3D8C7]">
              {siteContent.storyVision}
            </p>
          </div>
        </div>

        {/* Quality Commitment Pillars */}
        <div className="mt-20">
          <p className="text-xs tracking-[0.18em] uppercase text-[#593C29]">
            06. Quality Commitment
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Why Discerning Guests Choose Habesha Coffee House
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              {
                title: 'Traceable Regional Lots',
                body: 'Every bag clearly discloses its Ethiopian coffee-producing region, processing style, and honest sensory notes without fabricated claims.',
              },
              {
                title: 'Small-Batch Roasting',
                body: 'Roast profiles are tailored separately for washed florals and sun-dried naturals so every pour retains brightness and balance.',
              },
              {
                title: 'Living Ceremony Stewardship',
                body: 'From hand-fired black clay jebenas to daily Abol, Tona, and Baraka service, we preserve Ethiopian hospitality authentically.',
              },
            ].map((pillar) => (
              <div key={pillar.title} className="border border-[#E3D8C7] bg-[#FAF7F2] p-7">
                <h3 className="font-serif text-2xl font-semibold">{pillar.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#593C29]">{pillar.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-wrap gap-4">
          <Link
            to="/coffee"
            className="inline-flex items-center gap-2 bg-[#21170F] px-7 py-3.5 text-xs font-semibold text-[#F4EFE5] hover:bg-[#3D281B]"
          >
            Explore Single-Origin Roasts
            <ArrowRight className="h-4 w-4 text-[#D7B98A]" />
          </Link>
          <Link
            to="/locations"
            className="inline-flex items-center gap-2 border border-[#21170F]/30 px-7 py-3.5 text-xs font-semibold text-[#21170F] hover:border-[#21170F]"
          >
            Visit Addis Ababa Flagship
          </Link>
          <Link
            to="/journal"
            className="inline-flex items-center gap-2 border border-[#21170F]/30 px-7 py-3.5 text-xs font-semibold text-[#21170F] hover:border-[#21170F]"
          >
            Read the Illustrated Coffee Journey
          </Link>
        </div>
      </section>
    </div>
  );
};
