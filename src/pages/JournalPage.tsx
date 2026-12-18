import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Search, Share2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { apiFetch } from '../lib/api';
import type { Article } from '../types';

const JOURNAL_CATEGORIES = [
  'All',
  'Ethiopian Coffee Culture',
  'Coffee Origins',
  'Coffee Preparation',
  'Coffee Roasting',
  'Coffee Education',
];

const COFFEE_JOURNEY_STAGES = [
  {
    step: '01',
    stage: 'Highland Harvest',
    title: 'Hand-Picked Red Cherries',
    description:
      'Shade-grown heirloom Coffea arabica cherries ripen slowly between 1,800m and 2,200m and are hand-selected only at peak crimson sweetness.',
    image: '/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg',
    slug: 'from-highland-cherry-to-real-coffee-complete-journey',
  },
  {
    step: '02',
    stage: 'Processing & Drying',
    title: 'Washed & Sun-Dried Beds',
    description:
      'Mountain spring washing reveals floral jasmine clarity, while raised-bed sun drying concentrates ripe stone-fruit and wild berry sweetness.',
    image: '/src/assets/images/coffee_sidama_beans_1796641369895.jpg',
    slug: 'yirgacheffe-vs-sidama-terroir-guide',
  },
  {
    step: '03',
    stage: 'Artisan Roasting',
    title: 'Unlocking 800+ Aromatics',
    description:
      'Small-batch roasting and traditional mitad pan-roasting caramelize internal sugars evenly so bright aromatics shine without scorching.',
    image: '/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg',
    slug: 'art-of-small-batch-highland-roasting',
  },
  {
    step: '04',
    stage: 'Traditional Preparation',
    title: 'Grinding & Jebena Steeping',
    description:
      'Freshly ground beans steep calmly in a hand-burnished black clay jebena before settling on a woven matot ring for a clean elevated pour.',
    image: '/src/assets/images/coffee_jebena_set_1796641371225.jpg',
    slug: 'how-to-prepare-authentic-ethiopian-coffee-step-by-step',
  },
  {
    step: '05',
    stage: 'Becoming Real Coffee',
    title: 'Abol, Tona & Baraka',
    description:
      'Poured in a continuous arc into porcelain finjals alongside frankincense and kolo, transforming raw seeds into living Ethiopian hospitality.',
    image: '/src/assets/images/hero_ceremony_scene_1796641345492.jpg',
    slug: 'abol-tona-baraka-three-rounds',
  },
];

const FALLBACK_ARTICLES: Article[] = [
  {
    id: 99,
    slug: 'kaffa-and-jimma-origin-of-ethiopian-coffee',
    title: 'Keffa (Kaffa) and Jimma: The Ancient Forest Birthplace of Ethiopian Coffee',
    category: 'Coffee Origins',
    author: 'Dawit Tesfaye',
    excerpt:
      'Journey into the lush cloud forests of Keffa (Kaffa) and neighboring Jimma in southwestern Ethiopia—where wild Coffea arabica first grew and gave coffee its name.',
    content:
      'Every cup of Arabica coffee poured anywhere on Earth traces its lineage back to the misty, emerald cloud forests of southwestern Ethiopia—specifically the ancient kingdom of Keffa (Kaffa) and the fertile highlands of Jimma (Jima).\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|The lush, high-altitude cloud forests of southwestern Ethiopia where wild Coffea arabica still thrives beneath ancient canopy trees.]\n\nKeffa (Kaffa) — The Cradle of Wild Coffee: Long before coffee was ever cultivated on plantations, wild Coffea arabica trees grew naturally in the shaded forest understory of Keffa. Historians and linguists widely connect the name of the region itself—Kaffa—to the global words for coffee (qahwa, kaffee, coffee). Today, the Kaffa Biosphere Reserve preserves thousands of wild genetic heirloom varieties found nowhere else in the world, harvested gently by forest communities who treat the trees as living ancestors.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Forest-grown southwestern Ethiopian heirloom beans prized for sweet spice, floral depth, and velvety cocoa notes.]\n\nJimma (Jima) — The Historic Coffee Heartland: Bordering Keffa to the northeast, Jimma blossomed into the great agricultural, cultural, and trading heartland of southwestern Ethiopian coffee. Blessed with rich volcanic red soils, generous highland rains, and elevations between 1,400 and 2,100 meters, Jimma’s semi-forest and garden farms nurtured coffee traditions for centuries. Caravans carrying fragrant sacks of green beans from Keffa and Jimma traveled north and east across Ethiopia, eventually reaching Red Sea ports and introducing Ethiopian coffee to the wider world.\n\n[IMAGE:/src/assets/images/coffee_house_interior_1796641370561.jpg|Honoring the heritage of Keffa and Jimma in every small-batch roast and ceremonial pour.]\n\nIn the Cup: Coffees from Keffa and Jimma are celebrated for warm complexity—layered notes of wild forest honey, sweet citrus, delicate floral blossom, warm spice, and smooth dark chocolate—carrying the living taste of Ethiopia’s oldest coffee forests.',
    coverImage: '/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg',
    readingMinutes: 7,
    isPublished: true,
    publishedAt: new Date().toISOString(),
  },
  {
    id: 100,
    slug: 'kaldi-and-the-dancing-goats-how-coffee-was-discovered',
    title: 'Kaldi and the Dancing Goats: How a Young Boy Discovered Coffee in Keffa',
    category: 'Ethiopian Coffee Culture',
    author: 'Selamawit Bekele',
    excerpt:
      'Discover the timeless Ethiopian legend of Kaldi, the young goat herder in the hills of Keffa whose dancing herd revealed the secret of coffee to the world.',
    content:
      'Centuries ago in the green, mist-draped highlands of Keffa (Kaffa), a young Ethiopian goat herder named Kaldi led his flock each morning along quiet forest trails. One afternoon, Kaldi noticed something extraordinary: his usually calm goats had wandered toward a wild evergreen shrub covered in glossy dark leaves and bright crimson berries—and after nibbling the red cherries, the entire herd began leaping, prancing, and dancing across the hillside with joyful energy.\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|Misty hills of Keffa where the young herder Kaldi guided his flock beneath wild forest coffee trees.]\n\nCuriosity Awakens a Discovery: Amazed by his lively goats, Kaldi plucked a handful of the bright red berries and tasted them himself. Almost immediately, weariness lifted from his shoulders and a bright, clear alertness filled his mind. Excited by what he had found, Kaldi gathered a pouch of the red cherries from the forest and hurried down the trail to share them with the elders at a nearby highland monastery.\n\nFrom Fire to Fragrance: At first, the elders were cautious of the unfamiliar forest fruit and tossed the berries into the hearth fire. Moments later, a miracle drifted through the stone hall—an intoxicating, warm, sweet aroma rose from the glowing embers as the hidden seeds inside the cherries roasted. Drawn by the unforgettable scent, they raked the roasted beans from the coals, crushed them carefully, and steeped them in steaming water.\n\n[IMAGE:/src/assets/images/hero_ceremony_scene_1796641345492.jpg|Roasting green beans over glowing embers and steeping them into aromatic buna honors Kaldi’s ancient discovery.]\n\nThe First Cup of Buna: Sipping the dark, fragrant infusion kept the monks awake and serene through long evening prayers. Word of the awakening drink traveled swiftly from the forests of Keffa through neighboring Jimma and across the Ethiopian highlands, blossoming into the sacred Buna ceremony—Abol, Tona, and Baraka—before traveling across the Red Sea to inspire coffee houses in every corner of the world.\n\n[IMAGE:/src/assets/images/coffee_jebena_set_1796641371225.jpg|From a young boy’s curiosity in Keffa to the handcrafted black clay jebena shared around tables today.]',
    coverImage: '/src/assets/images/hero_ceremony_scene_1796641345492.jpg',
    readingMinutes: 6,
    isPublished: true,
    publishedAt: new Date().toISOString(),
  },
  {
    id: 101,
    slug: 'from-highland-cherry-to-real-coffee-complete-journey',
    title: 'From Highland Cherry to Real Coffee: How Ethiopian Coffee Is Made and Prepared',
    category: 'Coffee Education',
    author: 'Selamawit Bekele',
    excerpt:
      'Follow the complete illustrated journey of Ethiopian coffee—from hand-picked red cherries in highland forests to washing, sun-drying, roasting, grinding, jebena brewing, and the final aromatic cup.',
    content:
      'Stage 1 — Highland Cultivation & Selective Hand-Harvesting: Real Ethiopian coffee begins between 1,800 and 2,200 meters above sea level in shade-grown highland gardens. Farmers walk the same trees multiple times during harvest season, picking only deep crimson, peak-ripe coffee cherries by hand so unripe bitterness never enters the lot.\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|Stage 1: Misty Ethiopian highland slopes where heirloom Coffea arabica matures slowly under native shade canopy.]\n\nStage 2 — Processing (Washed vs. Sun-Dried Natural): Within hours of harvest, cherries are either pulped and fermented in clean mountain spring water (washed process) for tea-like jasmine clarity, or spread whole on raised bamboo drying beds under the highland sun (natural process) and turned regularly by hand for two to three weeks to lock in sweet stone-fruit and berry flavors.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Stage 2 & 3: Sorted heirloom beans transformed through careful drying and precision heat.]\n\nStage 3 — Washing Green Beans & Roasting Over Flame: Whether roasted in small artisan batches or pan-roasted over glowing charcoal on a traditional mitad, green coffee transforms from pale herbal seed to glossy mahogany bean. During roasting, Maillard browning and caramelization unlock over 800 aromatic compounds—releasing the unmistakable fragrance wafted to guests before brewing.\n\n[IMAGE:/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg|Stage 3: Rested single-origin Ethiopian roasts packed at peak aromatic maturity.]\n\nStage 4 — Grinding & Brewing Inside the Black Clay Jebena: Freshly roasted beans are pounded in a wooden mukecha mortar or precision-ground to a fine, even texture. Pure water simmers inside the hand-fired black clay jebena; the grounds are folded in off the flame, steeped gently, and settled on a woven matot ring so sediment sinks cleanly to the base.\n\n[IMAGE:/src/assets/images/coffee_jebena_set_1796641371225.jpg|Stage 4: Traditional black clay jebena and finjal cups ready for the continuous elevated pour.]\n\nStage 5 — Becoming Real Coffee: The Ceremony & First Sip: Lifted high above porcelain finjals, the jebena pours a steady dark ribbon in one unbroken arc. Accompanied by roasted barley (kolo), frankincense, and warm conversation across Abol, Tona, and Baraka, raw highland seeds complete their transformation into real Ethiopian coffee.\n\n[IMAGE:/src/assets/images/coffee_house_interior_1796641370561.jpg|Stage 5: Enjoying freshly brewed Ethiopian specialty coffee inside our Addis Ababa coffee house.]',
    coverImage: '/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg',
    readingMinutes: 8,
    isPublished: true,
    publishedAt: new Date().toISOString(),
  },
  {
    id: 102,
    slug: 'how-to-prepare-authentic-ethiopian-coffee-step-by-step',
    title: 'How to Prepare Authentic Ethiopian Coffee: From Raw Green Bean to Finjal',
    category: 'Coffee Preparation',
    author: 'Mekdes Hailu',
    excerpt:
      'A practical illustrated walkthrough of washing raw beans, roasting to the right crack, dialing in your grind, water ratios, and pouring a velvety Abol cup.',
    content:
      'Preparing authentic Ethiopian coffee is a sensory craft where sight, sound, and aroma guide every movement.\n\n1. Inspect and Wash the Green Beans: Rinse raw green highland beans thoroughly in clean water to remove chaff and dust, then drain before placing them onto a pre-warmed roasting pan (mitad).\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|Every exceptional cup starts with clean, traceable highland heirloom beans.]\n\n2. Roast Slowly and Evenly: Stir continuously over steady heat. Listen for the crisp popping sound of first crack as the beans shift from green to golden tan, then warm chestnut brown. Remove from heat the moment a light aromatic sheen appears—never burn the oils.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Even chestnut-to-mahogany roast development preserves natural sweetness and floral lift.]\n\n3. Grind Fresh Immediately Before Brewing: Use a wooden mortar and pestle (mukecha and zenezena) or a burr grinder set to medium-fine. Measure roughly 10–12 grams of coffee per 100 ml of fresh filtered water.\n\n4. Steep in the Jebena Without Boiling Over: Bring water to a gentle simmer in the jebena, pull it briefly from heat, add the grounds, and return until foam rises gently up the neck. Rest on the matot for 2 to 3 minutes so the grounds settle completely.\n\n[IMAGE:/src/assets/images/hero_ceremony_scene_1796641345492.jpg|Pouring smoothly from height aerates the brew and leaves settled grounds undisturbed inside the jebena.]\n\n5. Pour High in One Continuous Sweep: Tilt the jebena steadily about 20–30 cm above the lined finjal cups so each guest receives an equally rich, fragrant first round (Abol), then top up with fresh hot water for Tona and Baraka.',
    coverImage: '/src/assets/images/hero_ceremony_scene_1796641345492.jpg',
    readingMinutes: 6,
    isPublished: true,
    publishedAt: new Date().toISOString(),
  },
  {
    id: 103,
    slug: 'abol-tona-baraka-three-rounds',
    title: 'Abol, Tona, and Baraka: The Sacred Rhythm of the Ethiopian Coffee Ceremony',
    category: 'Ethiopian Coffee Culture',
    author: 'Selamawit Bekele',
    excerpt:
      'Why Ethiopian hospitality unfolds slowly across three distinct pours, woven with frankincense, fresh green grass, and unhurried conversation.',
    content:
      'In Ethiopia, coffee is never a hurried transaction. When guests gather around freshly scattered green grass (ketema) and the gentle curl of frankincense (etan), the host washes green coffee beans by hand before roasting them slowly over glowing embers.\n\n[IMAGE:/src/assets/images/hero_ceremony_scene_1796641345492.jpg|Fresh green ketema grass, smoldering frankincense, and glowing embers open the Ethiopian coffee ceremony.]\n\nOnce the beans crackle and release their deep aromatics, the host carries the smoking pan around the room so every guest shares the first fragrance. After grinding with mortar and pestle, the dark grounds are steeped inside a black clay jebena.\n\n[IMAGE:/src/assets/images/coffee_jebena_set_1796641371225.jpg|Hand-burnished black clay jebena and porcelain finjal cups arranged for Abol, Tona, and Baraka.]\n\nThe ceremony moves through three honored rounds: Abol, the boldest and richest first extraction; Tona, softer and more nuanced as fresh water rejoins the grounds; and Baraka—literally meaning "to be blessed"—which seals the gathering in warmth and goodwill.',
    coverImage: '/src/assets/images/hero_ceremony_scene_1796641345492.jpg',
    readingMinutes: 5,
    isPublished: true,
    publishedAt: new Date().toISOString(),
  },
  {
    id: 104,
    slug: 'yirgacheffe-vs-sidama-terroir-guide',
    title: 'Yirgacheffe, Sidama, and Guji: Reading Ethiopia’s Highland Terroir',
    category: 'Coffee Origins',
    author: 'Dawit Tesfaye',
    excerpt:
      'Explore how elevation, heirloom biodiversity, and washed versus sun-dried processing create radically different aromatics across neighboring Ethiopian regions.',
    content:
      'Ethiopia is the botanical birthplace of Coffea arabica, home to thousands of indigenous heirloom varieties thriving under forest shade and smallholder gardens.\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|High-altitude Ethiopian forests where heirloom Coffea arabica cherries ripen slowly in cool mountain air.]\n\nYirgacheffe coffees—particularly washed lots—are prized worldwide for crystalline florals, jasmine blossom, and Meyer lemon clarity. Just north and east, Sidama lots frequently display velvety body and juicy stone fruit, especially when sun-dried naturally on raised beds.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Sun-dried Sidama beans retaining rich stone-fruit and dark cocoa sweetness.]\n\nNeighboring Guji bridges both worlds with vibrant tropical fruit and honeyed sweetness, while Harar in the east preserves centuries-old dry-processed traditions rich with dark cocoa and wild blueberry spice.',
    coverImage: '/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg',
    readingMinutes: 6,
    isPublished: true,
    publishedAt: new Date().toISOString(),
  },
  {
    id: 105,
    slug: 'brewing-with-a-clay-jebena-at-home',
    title: 'Seasoning and Brewing with a Handcrafted Black Clay Jebena',
    category: 'Coffee Preparation',
    author: 'Mekdes Hailu',
    excerpt:
      'A step-by-step care guide for seasoning your traditional clay jebena, dialing in grind size, and achieving a crystal-clean pour into your finjal.',
    content:
      'A traditional Ethiopian jebena is made from porous hand-burnished black clay that retains gentle radiant heat long after leaving the flame.\n\n[IMAGE:/src/assets/images/coffee_jebena_set_1796641371225.jpg|A seasoned black clay jebena resting beside gold-rimmed finjal cups on a carved walnut tray.]\n\nBefore your first ceremony, rinse the vessel with warm water—never soap, as clay absorbs detergents—and brew a seasoning pot using a handful of coffee grounds.\n\nFor the cleanest cup, use a medium-fine grind, bring fresh spring water to a quiet simmer in the jebena, remove from heat briefly to fold in the coffee, and allow the grounds to settle calmly on a woven matot ring before tilting high to pour smoothly into each finjal.',
    coverImage: '/src/assets/images/coffee_jebena_set_1796641371225.jpg',
    readingMinutes: 4,
    isPublished: true,
    publishedAt: new Date().toISOString(),
  },
  {
    id: 106,
    slug: 'art-of-small-batch-highland-roasting',
    title: 'Roasting Ethiopian Heirlooms: Preserving Floral Aromatics Without Scorching',
    category: 'Coffee Roasting',
    author: 'Yohannes Girma',
    excerpt:
      'Inside our roasting room approach to balancing delicate jasmine aromatics in washed lots with caramelized sweetness in natural-process coffees.',
    content:
      'High-elevation Ethiopian beans are remarkably dense. Roasting them well requires patient heat transfer through the drying phase so internal sugars develop evenly before first crack.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Freshly roasted Ethiopian heirloom beans developing an even sheen and aromatic complexity.]\n\nFor washed Yirgacheffe and Limu lots, we favor gentle airflow and a clean light-medium drop that keeps bergamot and jasmine aromatics sparkling in the cup. For sun-dried Harar and Sidama lots, slightly extended caramelization unlocks deep cocoa and jammy berry resonance.\n\n[IMAGE:/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg|Small-batch Yirgacheffe lots rested and sealed immediately to lock in highland aromatics.]',
    coverImage: '/src/assets/images/coffee_sidama_beans_1796641369895.jpg',
    readingMinutes: 5,
    isPublished: true,
    publishedAt: new Date().toISOString(),
  },
];

function renderArticleBlock(block: string, idx: number, articleTitle: string) {
  const imageMatch = block.trim().match(/^\[IMAGE:([^|\]]+)(?:\|([^\]]*))?\]$/);
  if (imageMatch) {
    const src = imageMatch[1].trim();
    const caption = (imageMatch[2] || articleTitle).trim();
    return (
      <figure key={idx} className="my-8 overflow-hidden border border-[#E3D8C7] bg-[#FAF7F2]">
        <img
          src={src}
          alt={caption}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="max-h-[420px] w-full object-cover"
        />
        {caption && (
          <figcaption className="border-t border-[#E3D8C7] px-5 py-3 text-xs italic text-[#593C29]">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }
  return <p key={idx}>{block}</p>;
}

export const JournalPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { notify } = useApp();

  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    if (slug) {
      apiFetch<{ article: Article; related: Article[] }>(
        `/api/articles/${encodeURIComponent(slug)}`
      )
        .then((res) => {
          if (!active) return;
          setSelectedArticle(res.article);
          setRelated(res.related || []);
        })
        .catch(() => {
          if (!active) return;
          const fallback = FALLBACK_ARTICLES.find((a) => a.slug === slug) || null;
          setSelectedArticle(fallback);
          setRelated(FALLBACK_ARTICLES.filter((a) => a.slug !== slug).slice(0, 3));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      setSelectedArticle(null);
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category);
      if (search.trim()) params.set('search', search.trim());

      apiFetch<{ articles: Article[] }>(`/api/articles?${params.toString()}`)
        .then((res) => {
          if (!active) return;
          const serverArticles = res.articles || [];
          if (serverArticles.length > 0) {
            setArticles(serverArticles);
          } else if (category === 'All' && !search.trim()) {
            setArticles(FALLBACK_ARTICLES);
          } else {
            setArticles([]);
          }
        })
        .catch(() => {
          if (!active) return;
          const q = search.trim().toLowerCase();
          const filtered = FALLBACK_ARTICLES.filter((a) => {
            const catMatch = category === 'All' || a.category === category;
            const searchMatch =
              !q ||
              a.title.toLowerCase().includes(q) ||
              a.excerpt.toLowerCase().includes(q) ||
              a.content.toLowerCase().includes(q);
            return catMatch && searchMatch;
          });
          setArticles(filtered);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [slug, category, search]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('Article link copied to clipboard.', 'success');
    } catch {
      notify('Copy the page URL from your browser address bar to share.', 'info');
    }
  };

  if (slug) {
    if (loading) {
      return (
        <div className="mx-auto max-w-4xl px-6 pt-32 pb-20">
          <div className="h-96 animate-pulse bg-[#E3D8C7]/50" />
        </div>
      );
    }
    if (!selectedArticle) {
      return (
        <div className="mx-auto max-w-3xl px-6 pt-36 pb-20 text-center">
          <h1 className="font-serif text-3xl font-semibold">Article Not Found</h1>
          <Link to="/journal" className="mt-6 inline-block bg-[#21170F] px-6 py-3 text-xs text-[#F4EFE5]">
            Back to Journal
          </Link>
        </div>
      );
    }

    return (
      <article className="bg-[#F4EFE5] pt-28 pb-20 text-[#21170F]">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <Link
            to="/journal"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#593C29] hover:text-[#21170F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Journal Stories
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-[#593C29]">
            <span>{selectedArticle.category}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedArticle.author}</span>
            <span aria-hidden="true">·</span>
            <span>{new Date(selectedArticle.publishedAt).toLocaleDateString()}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedArticle.readingMinutes} min read</span>
          </div>

          <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            {selectedArticle.title}
          </h1>

          <div className="mt-6 flex items-center justify-between border-y border-[#E3D8C7] py-3">
            <p className="text-xs text-[#593C29]">{selectedArticle.excerpt}</p>
            <button
              type="button"
              onClick={handleShare}
              className="ml-4 inline-flex items-center gap-1.5 border border-[#CFC0A8] px-3 py-1.5 text-xs text-[#21170F] hover:border-[#21170F] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </button>
          </div>

          <div className="mt-8 overflow-hidden border border-[#E3D8C7]">
            <img
              src={selectedArticle.coverImage}
              alt={selectedArticle.title}
              referrerPolicy="no-referrer"
              className="max-h-[460px] w-full object-cover"
            />
          </div>

          <div className="mt-10 space-y-6 text-base leading-relaxed text-[#3D281B]">
            {selectedArticle.content
              .split('\n\n')
              .map((block, idx) => renderArticleBlock(block, idx, selectedArticle.title))}
          </div>

          {related.length > 0 && (
            <section className="mt-16 border-t border-[#E3D8C7] pt-12">
              <h2 className="font-serif text-2xl font-semibold">Further Reading</h2>
              <div className="mt-6 grid gap-6 md:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    to={`/journal/${item.slug}`}
                    className="flex flex-col overflow-hidden border border-[#E3D8C7] bg-[#FAF7F2] hover:border-[#21170F] transition-colors"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#21170F]">
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] text-[#593C29]">
                        {item.category} · {item.readingMinutes} min
                      </p>
                      <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    );
  }

  return (
    <div className="bg-[#F4EFE5] pt-24 pb-20 text-[#21170F]">
      <section className="bg-[#21170F] py-16 text-[#F4EFE5]">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D7B98A]">
            The Buna Journal · Education & Culture
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
            Stories from the Ethiopian Highlands
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#E3D8C7]">
            Discover how Ethiopian heirloom coffee is cultivated, processed, roasted, ground, and
            ceremonially prepared until it becomes real coffee in your finjal.
          </p>
        </div>
      </section>

      {/* Featured Heritage Stories: Keffa & Jimma Origin + Kaldi Discovery Legend */}
      <section className="border-b border-[#E3D8C7] bg-[#F4EFE5] py-14">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs tracking-[0.18em] uppercase text-[#593C29]">
            Where Coffee Began · Southwestern Ethiopia
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Keffa, Jimma &amp; The Boy Who Found Coffee
          </h2>

          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <Link
              to="/journal/kaffa-and-jimma-origin-of-ethiopian-coffee"
              className="group flex flex-col overflow-hidden border border-[#E3D8C7] bg-[#FAF7F2] hover:border-[#21170F] transition-colors"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#21170F]">
                <img
                  src="/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg"
                  alt="Ancient wild coffee forests of Keffa and Jimma in southwestern Ethiopia"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-7">
                <div>
                  <p className="font-mono text-[11px] uppercase text-[#593C29]">
                    Origin Heritage · Keffa (Kaffa) &amp; Jimma (Jima)
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-[#21170F]">
                    Keffa &amp; Jimma: The Ancient Forest Birthplace of Ethiopian Coffee
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#593C29]">
                    Explore the cloud forests of Keffa where wild Coffea arabica first grew and gave
                    coffee its name, alongside neighboring Jimma—the fertile highland heartland that
                    carried Ethiopian coffee to the world.
                  </p>
                </div>
                <span className="mt-5 inline-block text-xs font-semibold text-[#21170F] underline underline-offset-4 group-hover:text-[#593C29]">
                  Read the Keffa &amp; Jimma Story
                </span>
              </div>
            </Link>

            <Link
              to="/journal/kaldi-and-the-dancing-goats-how-coffee-was-discovered"
              className="group flex flex-col overflow-hidden border border-[#E3D8C7] bg-[#21170F] text-[#F4EFE5] hover:border-[#D7B98A] transition-colors"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#18110B]">
                <img
                  src="/src/assets/images/hero_ceremony_scene_1796641345492.jpg"
                  alt="Ethiopian coffee ceremony honoring Kaldi and the discovery of coffee in Keffa"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-7">
                <div>
                  <p className="font-mono text-[11px] uppercase text-[#D7B98A]">
                    The Discovery Legend · Kaldi the Goat Herder
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-[#F4EFE5]">
                    How a Young Boy Found Coffee: Kaldi &amp; the Dancing Goats
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#E3D8C7]">
                    Follow the beloved Ethiopian story of Kaldi in the hills of Keffa—watching his
                    goats dance after eating bright red forest cherries, tasting them himself, and
                    sparking the first fragrant roasted brew.
                  </p>
                </div>
                <span className="mt-5 inline-block text-xs font-semibold text-[#D7B98A] underline underline-offset-4 group-hover:text-[#F4EFE5]">
                  Read Kaldi’s Discovery Story
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Illustrated 5-Stage Seed-to-Cup Coffee Journey */}
      <section className="border-b border-[#E3D8C7] bg-[#FAF7F2] py-14">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs tracking-[0.18em] uppercase text-[#593C29]">
            Illustrated Coffee Journey · Seed to Real Coffee
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            How Ethiopian Coffee Is Made, Prepared & Poured
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {COFFEE_JOURNEY_STAGES.map((item) => (
              <Link
                key={item.step}
                to={`/journal/${item.slug}`}
                className="group flex flex-col border border-[#E3D8C7] bg-[#F4EFE5] hover:border-[#21170F] transition-colors"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#21170F]">
                  <img
                    src={item.image}
                    alt={`${item.stage}: ${item.title}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="font-mono text-[11px] uppercase text-[#593C29]">
                    {item.step} · {item.stage}
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-semibold leading-snug text-[#21170F]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#593C29]">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E3D8C7] pb-6 md:flex-row md:items-center">
          <div className="flex flex-wrap gap-2">
            {JOURNAL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-[#21170F] text-[#F4EFE5]'
                    : 'border border-[#CFC0A8] bg-[#FAF7F2] text-[#3D281B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#593C29]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="w-full border border-[#CFC0A8] bg-[#FAF7F2] py-2 pr-3 pl-9 text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="h-80 animate-pulse bg-[#E3D8C7]/50" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <p className="mt-12 text-center text-sm text-[#593C29]">
            No articles match your current filter.
          </p>
        ) : (
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {articles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col border border-[#E3D8C7] bg-[#FAF7F2]"
              >
                <Link to={`/journal/${article.slug}`} className="aspect-[16/10] overflow-hidden bg-[#21170F]">
                  <img
                    src={article.coverImage}
                    alt={article.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between p-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#593C29]">
                      <span>{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readingMinutes} min read</span>
                    </div>
                    <h2 className="mt-2 font-serif text-2xl font-semibold leading-snug">
                      <Link to={`/journal/${article.slug}`} className="hover:text-[#593C29]">
                        {article.title}
                      </Link>
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#593C29]">
                      {article.excerpt}
                    </p>
                  </div>
                  <Link
                    to={`/journal/${article.slug}`}
                    className="mt-5 inline-block text-xs font-semibold text-[#21170F] underline underline-offset-4 hover:text-[#593C29]"
                  >
                    Read Article
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
