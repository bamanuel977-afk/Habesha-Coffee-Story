import React, { useEffect, useState } from 'react';
import { Gift } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { apiFetch, formatMoney } from '../lib/api';
import type { Product } from '../types';

const CUP_OPTIONS = [
  { id: 'none', label: 'Coffee Harvest Only', priceEtb: 0 },
  { id: 'two_finjals', label: 'Two Gold-Rimmed Porcelain Finjals', priceEtb: 1450 },
  { id: 'four_finjals', label: 'Four Gold-Rimmed Porcelain Finjals', priceEtb: 2750 },
  { id: 'jebena_and_finjals', label: 'Handcrafted Clay Jebena + Four Finjals', priceEtb: 6800 },
];

const PACKAGING_OPTIONS = [
  { id: 'linen', label: 'Gold-Embossed Linen Keepsake Box', priceEtb: 450 },
  { id: 'walnut_box', label: 'Carved Ethiopian Walnut Presentation Box', priceEtb: 1600 },
  { id: 'woven_mesob', label: 'Handwoven Traditional Mesob Gift Basket', priceEtb: 2200 },
];

export const GiftBuilderPage: React.FC = () => {
  const { addToCart, currency } = useApp();
  const [beans, setBeans] = useState<Product[]>([]);
  const [selectedBeanId, setSelectedBeanId] = useState<number>(0);
  const [weight, setWeight] = useState<'250g' | '500g' | '1kg'>('500g');
  const [cupOption, setCupOption] = useState('two_finjals');
  const [packagingOption, setPackagingOption] = useState('linen');
  const [recipientName, setRecipientName] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    apiFetch<{ products: Product[] }>('/api/products')
      .then((res) => {
        const coffeeOnly = (res.products || []).filter((p) =>
          ['yirgacheffe', 'sidama', 'guji', 'harar', 'limu', 'ground-coffee'].includes(
            p.categorySlug
          )
        );
        setBeans(coffeeOnly);
        if (coffeeOnly.length > 0) setSelectedBeanId(coffeeOnly[0].id);
      })
      .catch(() => {});
  }, []);

  const selectedBean = beans.find((b) => b.id === selectedBeanId) || beans[0];
  const weightMultiplier = weight === '1kg' ? 3.5 : weight === '500g' ? 1.85 : 1;
  const beanPriceEtb = selectedBean
    ? Math.round(selectedBean.basePriceEtb * weightMultiplier)
    : 1450;
  const cupObj = CUP_OPTIONS.find((c) => c.id === cupOption) || CUP_OPTIONS[0];
  const packObj =
    PACKAGING_OPTIONS.find((p) => p.id === packagingOption) || PACKAGING_OPTIONS[0];
  const unitTotalEtb = beanPriceEtb + cupObj.priceEtb + packObj.priceEtb;

  const handleAddGift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBean) return;
    addToCart({
      productId: null,
      itemTitle: `Custom Gift: ${selectedBean.name}`,
      itemImage: selectedBean.images[0] || '/src/assets/images/coffee_jebena_set_1796641371225.jpg',
      variantLabel: `${weight} · ${cupObj.label} · ${packObj.label}`,
      unitPriceEtb: unitTotalEtb,
      quantity,
      customMetadata: {
        isCustomGift: true,
        beanProductId: selectedBean.id,
        beanWeight: weight,
        cupOption,
        packagingOption,
        recipientName: recipientName.trim(),
        giftMessage: giftMessage.trim(),
      },
    });
  };

  return (
    <div className="bg-[#F4EFE5] pt-24 pb-20 text-[#21170F]">
      <section className="bg-[#21170F] py-16 text-[#F4EFE5]">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D7B98A]">
            Bespoke Ethiopian Gifting Atelier
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
            Coffee Gift Package Builder
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#E3D8C7]">
            Compose a personalized Ethiopian coffee ceremony gift pairing single-origin highland
            beans, porcelain finjal cups, artisan presentation boxes, and a hand-calligraphed note.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <form onSubmit={handleAddGift} className="grid gap-12 lg:grid-cols-12">
          {/* Configuration Steps */}
          <div className="space-y-9 lg:col-span-7">
            {/* Step 1: Coffee Beans */}
            <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-7">
              <h2 className="font-serif text-2xl font-semibold">01. Choose Ethiopian Harvest</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {beans.map((bean) => (
                  <button
                    key={bean.id}
                    type="button"
                    onClick={() => setSelectedBeanId(bean.id)}
                    className={`flex items-center gap-3 border p-3 text-left transition-colors cursor-pointer ${
                      bean.id === selectedBeanId
                        ? 'border-[#21170F] bg-[#21170F] text-[#F4EFE5]'
                        : 'border-[#CFC0A8] bg-[#F4EFE5] text-[#21170F]'
                    }`}
                  >
                    <img
                      src={bean.images[0]}
                      alt={bean.name}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 shrink-0 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">{bean.name}</p>
                      <p className="text-[11px] opacity-75">
                        {bean.region} · {bean.roastLevel}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#593C29]">
                  Bean Weight
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2.5">
                  {(['250g', '500g', '1kg'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWeight(w)}
                      className={`border py-2.5 font-mono text-xs cursor-pointer ${
                        weight === w
                          ? 'border-[#21170F] bg-[#21170F] text-[#D7B98A]'
                          : 'border-[#CFC0A8] bg-[#F4EFE5]'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 2: Traditional Cups & Vessels */}
            <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-7">
              <h2 className="font-serif text-2xl font-semibold">02. Traditional Finjal & Jebena</h2>
              <div className="mt-4 space-y-2.5">
                {CUP_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCupOption(opt.id)}
                    className={`flex w-full items-center justify-between border px-4 py-3 text-left text-sm cursor-pointer ${
                      cupOption === opt.id
                        ? 'border-[#21170F] bg-[#21170F] text-[#F4EFE5]'
                        : 'border-[#CFC0A8] bg-[#F4EFE5] text-[#21170F]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="font-mono text-xs tabular-nums">
                      {opt.priceEtb === 0 ? 'Included' : `+ ${formatMoney(opt.priceEtb, currency)}`}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Luxury Packaging */}
            <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-7">
              <h2 className="font-serif text-2xl font-semibold">03. Presentation Packaging</h2>
              <div className="mt-4 space-y-2.5">
                {PACKAGING_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPackagingOption(opt.id)}
                    className={`flex w-full items-center justify-between border px-4 py-3 text-left text-sm cursor-pointer ${
                      packagingOption === opt.id
                        ? 'border-[#21170F] bg-[#21170F] text-[#F4EFE5]'
                        : 'border-[#CFC0A8] bg-[#F4EFE5] text-[#21170F]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="font-mono text-xs tabular-nums">
                      + {formatMoney(opt.priceEtb, currency)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Personalized Note */}
            <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-7">
              <h2 className="font-serif text-2xl font-semibold">04. Personalized Greeting Card</h2>
              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="gift-recipient" className="block text-xs font-medium">
                    Recipient Name (Optional)
                  </label>
                  <input
                    id="gift-recipient"
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="e.g. For Selamawit & Family"
                    className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="gift-msg" className="block text-xs font-medium">
                    Card Message
                  </label>
                  <textarea
                    id="gift-msg"
                    rows={3}
                    maxLength={280}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="May every pour bring warmth and Baraka..."
                    className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] p-3 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Live Gift Preview & Server-Aligned Pricing Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 border border-[#E3D8C7] bg-[#21170F] p-8 text-[#F4EFE5]">
              <div className="flex items-center gap-2 text-xs text-[#D7B98A]">
                <Gift className="h-4 w-4" />
                <span>Live Curated Gift Preview</span>
              </div>
              <h2 className="mt-2 font-serif text-3xl font-semibold">Your Bespoke Hamper</h2>

              <div className="mt-6 overflow-hidden border border-[#D7B98A]/25">
                <img
                  src={
                    cupOption === 'jebena_and_finjals'
                      ? '/src/assets/images/coffee_jebena_set_1796641371225.jpg'
                      : selectedBean?.images[0] ||
                        '/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg'
                  }
                  alt="Custom coffee gift preview"
                  referrerPolicy="no-referrer"
                  className="h-52 w-full object-cover"
                />
              </div>

              <dl className="mt-6 divide-y divide-[#D7B98A]/18 text-xs">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#E3D8C7]/75">
                    {selectedBean?.name || 'Harvest'} ({weight})
                  </dt>
                  <dd className="font-mono tabular-nums">{formatMoney(beanPriceEtb, currency)}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#E3D8C7]/75">{cupObj.label}</dt>
                  <dd className="font-mono tabular-nums">{formatMoney(cupObj.priceEtb, currency)}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#E3D8C7]/75">{packObj.label}</dt>
                  <dd className="font-mono tabular-nums">{formatMoney(packObj.priceEtb, currency)}</dd>
                </div>
              </dl>

              {giftMessage.trim() && (
                <div className="mt-5 border border-[#D7B98A]/25 bg-[#2D1F15] p-4">
                  <p className="text-[11px] uppercase tracking-widest text-[#D7B98A]">
                    Calligraphy Card Preview
                  </p>
                  {recipientName && (
                    <p className="mt-1 font-serif text-base text-[#F4EFE5]">{recipientName},</p>
                  )}
                  <p className="mt-1 font-serif italic text-sm text-[#E3D8C7]">“{giftMessage}”</p>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between border-t border-[#D7B98A]/25 pt-5">
                <label className="flex items-center gap-2 text-xs text-[#E3D8C7]">
                  <span>Qty:</span>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                    className="w-16 border border-[#D7B98A]/40 bg-[#2D1F15] px-2 py-1 text-center font-mono text-sm text-[#F4EFE5]"
                  />
                </label>
                <div className="text-right">
                  <p className="text-xs text-[#E3D8C7]/75">Total Package Price</p>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-[#D7B98A]">
                    {formatMoney(unitTotalEtb * quantity, currency)}
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={!selectedBean}
                className="mt-6 w-full bg-[#D7B98A] py-3.5 text-sm font-semibold text-[#21170F] transition-colors hover:bg-[#E5CBA1] cursor-pointer"
              >
                Add Gift Package to Bag
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
