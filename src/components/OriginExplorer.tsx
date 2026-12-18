import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Product } from '../types';
import { formatMoney } from '../lib/api';
import { useApp } from '../contexts/AppContext';

interface RegionMeta {
  name: string;
  location: string;
  processing: string;
  flavorProfile: string;
  characteristics: string;
  verifiedNote: string;
  cx: number;
  cy: number;
}

const ETHIOPIAN_REGIONS: RegionMeta[] = [
  {
    name: 'Keffa',
    location: 'Southwestern Ethiopia · Kaffa Biosphere Highlands',
    processing: 'Wild Forest Natural & Washed',
    flavorProfile: 'Wild Forest Honey, Sweet Spice, Dark Cocoa, Delicate Floral',
    characteristics:
      'The ancestral birthplace of wild Coffea arabica and the legendary home of Kaldi’s discovery. Forest communities harvest biodiverse heirloom cherries shaded by ancient mountain canopy.',
    verifiedNote: 'UNESCO-recognized birthplace of wild Coffea arabica in southwestern Ethiopia.',
    cx: 122,
    cy: 254,
  },
  {
    name: 'Jimma',
    location: 'Southwestern Oromia · Jimma Highland Zone',
    processing: 'Sun-Dried Natural & Semi-Forest Washed',
    flavorProfile: 'Caramelized Sugar, Sweet Citrus, Warm Baking Spice, Smooth Chocolate',
    characteristics:
      'Bordering Keffa, Jimma is the historic agricultural and trading heartland of southwestern Ethiopian coffee, celebrated for rich volcanic soils and balanced full-bodied roasts.',
    verifiedNote: 'Historic southwestern Ethiopian highland coffee heartland neighboring Keffa.',
    cx: 158,
    cy: 228,
  },
  {
    name: 'Yirgacheffe',
    location: 'Southern Ethiopia · Gedeb & Gedeo Zone',
    processing: 'Washed & Sun-Dried Natural',
    flavorProfile: 'White Jasmine, Bergamot, Peach, Honeyed Tea-Like Clarity',
    characteristics:
      'Celebrated worldwide for aromatic floral precision, delicate body, and sparkling citrus acidity cultivated by smallholder growers.',
    verifiedNote: 'Recognized geographical coffee-growing region of southern Ethiopia.',
    cx: 215,
    cy: 268,
  },
  {
    name: 'Sidama',
    location: 'South-Central Highlands · Sidama Region',
    processing: 'Natural (Raised Beds) & Washed',
    flavorProfile: 'Ripe Stone Fruit, Red Berry Sweetness, Velvety Cocoa',
    characteristics:
      'Lush fertile volcanic soils produce balanced, silky cups with expressive berry sweetness and lingering chocolate depth.',
    verifiedNote: 'Historic smallholder highland coffee region of south-central Ethiopia.',
    cx: 230,
    cy: 232,
  },
  {
    name: 'Guji',
    location: 'Southern Oromia · Guji Highland Zone',
    processing: 'Natural & Washed',
    flavorProfile: 'Mandarin Blossom, Tropical Mango, Cane Sugar, Crisp Finish',
    characteristics:
      'High-elevation forest-shaded lots combining vibrant fruit complexity with crisp sweetness and lingering aromatics.',
    verifiedNote: 'Distinct specialty coffee zone bordering Sidama and Yirgacheffe.',
    cx: 256,
    cy: 266,
  },
  {
    name: 'Harar',
    location: 'Eastern Ethiopian Highlands · Hararghe',
    processing: 'Traditional Dry-Processed (Sun-Dried)',
    flavorProfile: 'Wild Blueberry, Cardamom Spice, Dark Cacao, Winey Body',
    characteristics:
      'One of Ethiopia’s oldest renowned coffee origins, dry-processed under warm eastern skies for bold spice and mocha character.',
    verifiedNote: 'Heritage eastern Ethiopian dry-processed coffee origin.',
    cx: 318,
    cy: 175,
  },
  {
    name: 'Limu',
    location: 'Western Ethiopian Highlands · Jimma / Oromia',
    processing: 'Predominantly Washed',
    flavorProfile: 'Sweet Orange, Warm Clove, Caramel, Rounded Winey Body',
    characteristics:
      'Grown beneath native western forest canopy, Limu coffees balance gentle spice with mellow citrus brightness and smooth mouthfeel.',
    verifiedNote: 'Established western Ethiopian washed coffee region.',
    cx: 138,
    cy: 204,
  },
];

interface Props {
  products: Product[];
}

export const OriginExplorer: React.FC<Props> = ({ products }) => {
  const { currency } = useApp();
  const [selectedName, setSelectedName] = useState<string>('Yirgacheffe');

  const activeRegion =
    ETHIOPIAN_REGIONS.find((r) => r.name === selectedName) || ETHIOPIAN_REGIONS[0];

  const matchingProducts = useMemo(
    () =>
      products.filter(
        (p) => p.region.toLowerCase() === activeRegion.name.toLowerCase()
      ),
    [products, activeRegion.name]
  );

  return (
    <section className="bg-[#21170F] py-20 text-[#F4EFE5]">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[#D7B98A]/20 pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#D7B98A]">
              Ethiopian Coffee Origin Explorer
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
              Seven Historic Highland Origins
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Coffee producing regions">
            {ETHIOPIAN_REGIONS.map((region) => (
              <button
                key={region.name}
                type="button"
                role="tab"
                aria-selected={region.name === activeRegion.name}
                onClick={() => setSelectedName(region.name)}
                className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  region.name === activeRegion.name
                    ? 'bg-[#D7B98A] text-[#21170F] font-semibold'
                    : 'border border-[#D7B98A]/30 text-[#E3D8C7] hover:border-[#D7B98A]'
                }`}
              >
                {region.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-center">
          {/* Interactive Stylized Cartographic SVG Map of Ethiopia */}
          <div className="lg:col-span-6">
            <div className="relative border border-[#D7B98A]/20 bg-[#2A1D13] p-6">
              <svg
                viewBox="0 0 460 360"
                className="h-auto w-full"
                role="img"
                aria-label="Interactive map of Ethiopian coffee regions"
              >
                {/* Subtle latitude/longitude grid */}
                <g stroke="rgba(215,185,138,0.08)" strokeWidth="1">
                  <line x1="40" y1="90" x2="420" y2="90" />
                  <line x1="40" y1="180" x2="420" y2="180" />
                  <line x1="40" y1="270" x2="420" y2="270" />
                  <line x1="150" y1="30" x2="150" y2="330" />
                  <line x1="250" y1="30" x2="250" y2="330" />
                  <line x1="350" y1="30" x2="350" y2="330" />
                </g>

                {/* Stylized Ethiopian Territory Contour */}
                <path
                  d="M148 48 L224 44 L276 74 L322 108 L368 128 L412 178 L374 226 L342 252 L310 294 L256 306 L194 316 L142 288 L98 258 L76 212 L88 164 L112 122 L126 78 Z"
                  fill="#334536"
                  fillOpacity="0.48"
                  stroke="#D7B98A"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />

                {/* Great Rift Valley subtle topographical line */}
                <path
                  d="M276 92 C252 146 226 202 204 300"
                  fill="none"
                  stroke="#D7B98A"
                  strokeOpacity="0.24"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                />

                {/* Addis Ababa capital marker */}
                <g transform="translate(222, 166)">
                  <rect x="-3.5" y="-3.5" width="7" height="7" fill="#F4EFE5" transform="rotate(45)" />
                  <text
                    x="10"
                    y="4"
                    fill="#E3D8C7"
                    fontSize="10"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    Addis Ababa (Flagship)
                  </text>
                </g>

                {/* Interactive Region Nodes */}
                {ETHIOPIAN_REGIONS.map((region) => {
                  const selected = region.name === activeRegion.name;
                  return (
                    <g
                      key={region.name}
                      transform={`translate(${region.cx}, ${region.cy})`}
                      onClick={() => setSelectedName(region.name)}
                      className="cursor-pointer"
                    >
                      {selected && (
                        <circle
                          r="18"
                          fill="rgba(215, 185, 138, 0.18)"
                          stroke="#D7B98A"
                          strokeWidth="1.2"
                        />
                      )}
                      <circle
                        r={selected ? 7 : 5}
                        fill={selected ? '#D7B98A' : '#FAF7F2'}
                        stroke="#21170F"
                        strokeWidth="2"
                      />
                      <text
                        x={region.name === 'Limu' || region.name === 'Keffa' ? -44 : 12}
                        y={
                          region.name === 'Yirgacheffe'
                            ? 16
                            : region.name === 'Jimma'
                              ? 14
                              : 4
                        }
                        fill={selected ? '#D7B98A' : '#E3D8C7'}
                        fontSize={selected ? '12.5' : '11'}
                        fontWeight={selected ? '600' : '400'}
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {region.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <p className="mt-3 text-xs text-[#E3D8C7]/65">
                Select any highland region on the map to inspect its sensory profile and available harvests.
              </p>
            </div>
          </div>

          {/* Selected Region Details & Live Matching Products */}
          <div className="lg:col-span-6">
            <p className="text-xs text-[#D7B98A]">{activeRegion.location}</p>
            <h3 className="mt-1 font-serif text-3xl font-semibold text-[#F4EFE5]">
              {activeRegion.name}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#E3D8C7]">
              {activeRegion.characteristics}
            </p>

            <dl className="mt-6 grid gap-4 border-y border-[#D7B98A]/20 py-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-[#D7B98A]">Primary Processing</dt>
                <dd className="mt-1 text-sm text-[#F4EFE5]">{activeRegion.processing}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#D7B98A]">Signature Flavor Profile</dt>
                <dd className="mt-1 text-sm text-[#F4EFE5]">{activeRegion.flavorProfile}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-[#E3D8C7]/65">{activeRegion.verifiedNote}</p>

            {/* Available Products from Selected Region */}
            <div className="mt-7">
              <div className="flex items-center justify-between">
                <h4 className="font-serif text-lg text-[#F4EFE5]">
                  Available from {activeRegion.name}
                </h4>
                <Link
                  to={`/coffee?region=${encodeURIComponent(activeRegion.name)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D7B98A] hover:underline"
                >
                  Filter in store
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {matchingProducts.length === 0 ? (
                <div className="mt-3 space-y-2.5">
                  <p className="text-sm text-[#E3D8C7]/75">
                    Seasonal harvests from {activeRegion.name} are roasting soon.
                  </p>
                  {(activeRegion.name === 'Keffa' || activeRegion.name === 'Jimma') && (
                    <Link
                      to="/journal/kaffa-and-jimma-origin-of-ethiopian-coffee"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D7B98A] underline underline-offset-4 hover:text-[#F4EFE5]"
                    >
                      Read the Keffa, Jimma &amp; Kaldi Origin Story
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {matchingProducts.slice(0, 2).map((item) => (
                    <Link
                      key={item.id}
                      to={`/coffee/${item.slug}`}
                      className="flex items-center gap-3.5 border border-[#D7B98A]/20 bg-[#2D1F15] p-3 transition-colors hover:border-[#D7B98A]"
                    >
                      <img
                        src={item.images[0]}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 shrink-0 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F4EFE5]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 font-mono text-xs tabular-nums text-[#D7B98A]">
                          {formatMoney(item.basePriceEtb, currency)} · {item.roastLevel}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
