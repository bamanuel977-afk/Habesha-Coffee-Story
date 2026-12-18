import { count, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  articles,
  categories,
  coupons,
  products,
  websiteSettings,
} from './schema.ts';

export const IMG = {
  heroCeremony: '/src/assets/images/hero_ceremony_scene_1796641345492.jpg',
  yirgacheffeBag: '/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg',
  jebenaSet: '/src/assets/images/coffee_jebena_set_1796641371225.jpg',
  sidamaBeans: '/src/assets/images/coffee_sidama_beans_1796641369895.jpg',
  interior: '/src/assets/images/coffee_house_interior_1796641370561.jpg',
  highlands: '/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg',
};

let seedPromise: Promise<void> | null = null;
let seededDone = false;

export async function ensureSeeded(): Promise<void> {
  if (seededDone) return;
  if (!seedPromise) {
    seedPromise = runInitialSeed()
      .then(() => {
        seededDone = true;
      })
      .catch((err) => {
        seedPromise = null;
        throw err;
      });
  }
  await seedPromise;
}

async function runInitialSeed(): Promise<void> {
  try {
    const [{ value: catCount }] = await db.select({ value: count() }).from(categories);
    if (catCount === 0) {
      await db
        .insert(categories)
        .values([
          {
            slug: 'yirgacheffe',
            name: 'Yirgacheffe',
            description: 'Floral, tea-like washed and natural lots from southern Ethiopia.',
            sortOrder: 1,
          },
          {
            slug: 'sidama',
            name: 'Sidama',
            description: 'Silky stone-fruit and sweet berry profiles from fertile highlands.',
            sortOrder: 2,
          },
          {
            slug: 'guji',
            name: 'Guji',
            description: 'Complex tropical fruit, honeyed sweetness, and crisp citrus clarity.',
            sortOrder: 3,
          },
          {
            slug: 'harar',
            name: 'Harar',
            description: 'Sun-dried heirloom lots celebrated for dark cocoa and wild blueberry notes.',
            sortOrder: 4,
          },
          {
            slug: 'limu',
            name: 'Limu',
            description: 'Balanced winey body with gentle spice and bright sweet citrus.',
            sortOrder: 5,
          },
          {
            slug: 'ground-coffee',
            name: 'Ground Coffee',
            description: 'Freshly ground to order for jebena, pour-over, or espresso.',
            sortOrder: 6,
          },
          {
            slug: 'jebena-finjal',
            name: 'Jebena & Finjal Sets',
            description: 'Hand-shaped Ethiopian black clay jebenas, porcelain finjals, and trays.',
            sortOrder: 7,
          },
          {
            slug: 'equipment',
            name: 'Coffee Equipment',
            description: 'Brass scoops, traditional roasting pans (mitad), and ceremony tools.',
            sortOrder: 8,
          },
          {
            slug: 'gift-packages',
            name: 'Gift Packages',
            description: 'Curated luxury Ethiopian heritage tasting collections and ceremony hampers.',
            sortOrder: 9,
          },
        ])
        .onConflictDoNothing();
    }

    const [{ value: prodCount }] = await db.select({ value: count() }).from(products);
    if (prodCount === 0) {
      const catRows = await db.select().from(categories);
      const catBySlug = new Map(catRows.map((c) => [c.slug, c.id]));

      await db
        .insert(products)
        .values([
          {
            slug: 'yirgacheffe-heirloom-washed',
            name: 'Yirgacheffe Heirloom Washed Reserve',
            categoryId: catBySlug.get('yirgacheffe') ?? null,
            categorySlug: 'yirgacheffe',
            origin: 'Ethiopia',
            region: 'Yirgacheffe',
            supplierInfo: 'Smallholder washing station cooperative lot, Gedeb zone',
            roastLevel: 'Light-Medium',
            processingMethod: 'Washed',
            flavorNotes: 'White Jasmine, Bergamot, White Peach, Honeyed Finish',
            description:
              'Delicate floral aromatics meet bright bergamot clarity in this washed Yirgacheffe heirloom roast. Crafted in small batches to showcase the unmistakable tea-like elegance of southern Ethiopia.',
            basePriceEtb: 1450,
            weightLabel: '250g',
            stockQuantity: 42,
            lowStockThreshold: 10,
            isFeatured: true,
            isPublished: true,
            imagesJson: JSON.stringify([IMG.yirgacheffeBag, IMG.highlands, IMG.sidamaBeans]),
            variantsJson: JSON.stringify([
              { label: '250g Whole Bean', priceEtb: 1450 },
              { label: '500g Whole Bean', priceEtb: 2750 },
              { label: '1kg Roaster Reserve', priceEtb: 5200 },
              { label: '250g Jebena Fine Grind', priceEtb: 1490 },
            ]),
            ratingAvg: '4.95',
            ratingCount: 18,
          },
          {
            slug: 'sidama-highland-natural',
            name: 'Sidama Highland Sun-Dried Natural',
            categoryId: catBySlug.get('sidama') ?? null,
            categorySlug: 'sidama',
            origin: 'Ethiopia',
            region: 'Sidama',
            supplierInfo: 'Traceable Sidama highland smallholder producers',
            roastLevel: 'Medium',
            processingMethod: 'Natural (Sun-Dried)',
            flavorNotes: 'Ripe Apricot, Red Berry Jam, Dark Chocolate, Velvety Body',
            description:
              'Slow-dried on raised bamboo beds under the Ethiopian highland sun, our Sidama Natural unfolds with syrupy stone fruit sweetness and a rich cocoa linger ideal for both jebena and espresso.',
            basePriceEtb: 1380,
            weightLabel: '250g',
            stockQuantity: 36,
            lowStockThreshold: 10,
            isFeatured: true,
            isPublished: true,
            imagesJson: JSON.stringify([IMG.sidamaBeans, IMG.highlands, IMG.yirgacheffeBag]),
            variantsJson: JSON.stringify([
              { label: '250g Whole Bean', priceEtb: 1380 },
              { label: '500g Whole Bean', priceEtb: 2600 },
              { label: '1kg Whole Bean', priceEtb: 4950 },
            ]),
            ratingAvg: '4.90',
            ratingCount: 14,
          },
          {
            slug: 'guji-highland-honey-reserve',
            name: 'Guji Highland Reserve',
            categoryId: catBySlug.get('guji') ?? null,
            categorySlug: 'guji',
            origin: 'Ethiopia',
            region: 'Guji',
            supplierInfo: 'Guji highland producer network, Oromia region',
            roastLevel: 'Light-Medium',
            processingMethod: 'Natural',
            flavorNotes: 'Mandarin Blossom, Tropical Mango, Cane Sugar, Crisp Cocoa',
            description:
              'Grown under native shade canopy in the lush valleys of Guji, this vibrant lot delivers sparkling citrus acidity balanced by lush tropical fruit sweetness.',
            basePriceEtb: 1520,
            weightLabel: '250g',
            stockQuantity: 28,
            lowStockThreshold: 8,
            isFeatured: true,
            isPublished: true,
            imagesJson: JSON.stringify([IMG.yirgacheffeBag, IMG.sidamaBeans]),
            variantsJson: JSON.stringify([
              { label: '250g Whole Bean', priceEtb: 1520 },
              { label: '500g Whole Bean', priceEtb: 2890 },
              { label: '1kg Whole Bean', priceEtb: 5450 },
            ]),
            ratingAvg: '4.92',
            ratingCount: 11,
          },
          {
            slug: 'harar-longberry-heritage',
            name: 'Harar Longberry Sun-Dried Heritage',
            categoryId: catBySlug.get('harar') ?? null,
            categorySlug: 'harar',
            origin: 'Ethiopia',
            region: 'Harar',
            supplierInfo: 'Eastern Ethiopian heritage smallholder lots, Harar',
            roastLevel: 'Medium-Dark',
            processingMethod: 'Natural (Dry-Processed)',
            flavorNotes: 'Wild Blueberry, Cardamom Spice, Bittersweet Cacao, Winey Finish',
            description:
              'One of the oldest celebrated coffee styles in the world. Our Harar Longberry offers intense aromatic spice, dark chocolate depth, and wild berry resonance.',
            basePriceEtb: 1490,
            weightLabel: '250g',
            stockQuantity: 19,
            lowStockThreshold: 8,
            isFeatured: true,
            isPublished: true,
            imagesJson: JSON.stringify([IMG.sidamaBeans, IMG.yirgacheffeBag]),
            variantsJson: JSON.stringify([
              { label: '250g Whole Bean', priceEtb: 1490 },
              { label: '500g Whole Bean', priceEtb: 2820 },
              { label: '250g Traditional Jebena Grind', priceEtb: 1520 },
            ]),
            ratingAvg: '4.88',
            ratingCount: 9,
          },
          {
            slug: 'limu-forest-washed',
            name: 'Limu Forest Washed Estate',
            categoryId: catBySlug.get('limu') ?? null,
            categorySlug: 'limu',
            origin: 'Ethiopia',
            region: 'Limu',
            supplierInfo: 'Western Ethiopian forest-grown cooperative lots, Limu',
            roastLevel: 'Medium',
            processingMethod: 'Washed',
            flavorNotes: 'Sweet Orange, Warm Clove, Caramelized Sugar, Silky Mouthfeel',
            description:
              'Harvested from western Ethiopia’s verdant highland forests, Limu delivers a rounded, winey sweetness with gentle baking spice and effortless balance.',
            basePriceEtb: 1320,
            weightLabel: '250g',
            stockQuantity: 31,
            lowStockThreshold: 8,
            isFeatured: false,
            isPublished: true,
            imagesJson: JSON.stringify([IMG.yirgacheffeBag, IMG.highlands]),
            variantsJson: JSON.stringify([
              { label: '250g Whole Bean', priceEtb: 1320 },
              { label: '500g Whole Bean', priceEtb: 2490 },
              { label: '1kg Whole Bean', priceEtb: 4700 },
            ]),
            ratingAvg: '4.85',
            ratingCount: 7,
          },
          {
            slug: 'addis-ceremony-ground-blend',
            name: 'Addis Buna Ceremony Ground Coffee',
            categoryId: catBySlug.get('ground-coffee') ?? null,
            categorySlug: 'ground-coffee',
            origin: 'Ethiopia',
            region: 'Sidama',
            supplierInfo: 'House-roasted blend of Sidama & Harar heirloom lots',
            roastLevel: 'Medium-Dark',
            processingMethod: 'Natural & Washed Blend',
            flavorNotes: 'Toasted Hazelnut, Dark Cocoa, Sweet Spice, Rich Crema',
            description:
              'Precision-ground specifically for traditional black clay jebena brewing, yielding a dense aromatic Abol first round and silky Tona and Baraka pours.',
            basePriceEtb: 1180,
            weightLabel: '250g',
            stockQuantity: 54,
            lowStockThreshold: 12,
            isFeatured: false,
            isPublished: true,
            imagesJson: JSON.stringify([IMG.sidamaBeans, IMG.jebenaSet]),
            variantsJson: JSON.stringify([
              { label: '250g Jebena Grind', priceEtb: 1180 },
              { label: '500g Jebena Grind', priceEtb: 2200 },
              { label: '250g Pour-Over Grind', priceEtb: 1180 },
            ]),
            ratingAvg: '4.91',
            ratingCount: 16,
          },
          {
            slug: 'artisan-black-clay-jebena-set',
            name: 'Artisan Black Clay Jebena & Four Finjal Set',
            categoryId: catBySlug.get('jebena-finjal') ?? null,
            categorySlug: 'jebena-finjal',
            origin: 'Ethiopia',
            region: 'Yirgacheffe',
            supplierInfo: 'Handcrafted by Ethiopian ceramic artisans',
            roastLevel: 'Not Applicable',
            processingMethod: 'Hand-Fired Black Clay',
            flavorNotes: 'Ceremonial Vessel, 4 Gold-Rimmed Finjals, Carved Walnut Tray',
            description:
              'An heirloom centerpiece for authentic Ethiopian hospitality. Includes a traditional burnished black clay jebena with woven collar, four porcelain gold-rimmed finjal cups, and a hand-carved walnut presentation tray.',
            basePriceEtb: 6800,
            weightLabel: 'Complete 6-Piece Set',
            stockQuantity: 12,
            lowStockThreshold: 5,
            isFeatured: true,
            isPublished: true,
            imagesJson: JSON.stringify([IMG.jebenaSet, IMG.heroCeremony]),
            variantsJson: JSON.stringify([
              { label: 'Standard 4-Cup Ceremony Set', priceEtb: 6800 },
              { label: 'Grand 6-Cup Ceremony Set + Incense Burner', priceEtb: 8900 },
            ]),
            ratingAvg: '5.00',
            ratingCount: 12,
          },
          {
            slug: 'brushed-brass-dosing-scoop',
            name: 'Brushed Brass Coffee Dosing Scoop & Canister',
            categoryId: catBySlug.get('equipment') ?? null,
            categorySlug: 'equipment',
            origin: 'Ethiopia',
            region: 'Sidama',
            supplierInfo: 'Habesha Coffee House Atelier Tools',
            roastLevel: 'Not Applicable',
            processingMethod: 'Hand-Finished Brass & Walnut',
            flavorNotes: 'Airtight Aroma Seal, Weighted Walnut Handle, 15g Measure',
            description:
              'Precision-balanced solid brass coffee scoop with turned Ethiopian walnut handle paired with our signature matte forest-green airtight bean canister.',
            basePriceEtb: 3400,
            weightLabel: 'Scoop + 500g Canister',
            stockQuantity: 15,
            lowStockThreshold: 5,
            isFeatured: false,
            isPublished: true,
            imagesJson: JSON.stringify([IMG.sidamaBeans]),
            variantsJson: JSON.stringify([
              { label: 'Scoop & Forest-Green Canister', priceEtb: 3400 },
              { label: 'Brass Scoop Only', priceEtb: 1450 },
            ]),
            ratingAvg: '4.94',
            ratingCount: 6,
          },
          {
            slug: 'ethiopian-highlands-tasting-box',
            name: 'Highlands Heritage Tasting Collection',
            categoryId: catBySlug.get('gift-packages') ?? null,
            categorySlug: 'gift-packages',
            origin: 'Ethiopia',
            region: 'Yirgacheffe',
            supplierInfo: 'Curated multi-region Ethiopian reserve box',
            roastLevel: 'Assorted (Light to Medium-Dark)',
            processingMethod: 'Washed & Natural',
            flavorNotes: 'Yirgacheffe, Sidama & Guji (3 x 250g) + Tasting Guide',
            description:
              'Presented in a linen-textured gold-embossed keepsake box, featuring three distinct single-origin Ethiopian roasts with origin tasting cards and brewing notes.',
            basePriceEtb: 4950,
            weightLabel: '750g Gift Box',
            stockQuantity: 7,
            lowStockThreshold: 8,
            isFeatured: true,
            isPublished: true,
            imagesJson: JSON.stringify([IMG.yirgacheffeBag, IMG.jebenaSet, IMG.highlands]),
            variantsJson: JSON.stringify([
              { label: '3-Origin Whole Bean Box', priceEtb: 4950 },
              { label: '3-Origin Box + 2 Gold-Rim Finjals', priceEtb: 6400 },
            ]),
            ratingAvg: '4.96',
            ratingCount: 10,
          },
        ])
        .onConflictDoNothing();
    }

    const seededArticles = [
      {
        slug: 'kaffa-and-jimma-origin-of-ethiopian-coffee',
        title: 'Keffa (Kaffa) and Jimma: The Ancient Forest Birthplace of Ethiopian Coffee',
        category: 'Coffee Origins',
        author: 'Dawit Tesfaye',
        excerpt:
          'Journey into the lush cloud forests of Keffa (Kaffa) and neighboring Jimma in southwestern Ethiopia—where wild Coffea arabica first grew and gave coffee its name.',
        content:
          'Every cup of Arabica coffee poured anywhere on Earth traces its lineage back to the misty, emerald cloud forests of southwestern Ethiopia—specifically the ancient kingdom of Keffa (Kaffa) and the fertile highlands of Jimma (Jima).\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|The lush, high-altitude cloud forests of southwestern Ethiopia where wild Coffea arabica still thrives beneath ancient canopy trees.]\n\nKeffa (Kaffa) — The Cradle of Wild Coffee: Long before coffee was ever cultivated on plantations, wild Coffea arabica trees grew naturally in the shaded forest understory of Keffa. Historians and linguists widely connect the name of the region itself—Kaffa—to the global words for coffee (qahwa, kaffee, coffee). Today, the Kaffa Biosphere Reserve preserves thousands of wild genetic heirloom varieties found nowhere else in the world, harvested gently by forest communities who treat the trees as living ancestors.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Forest-grown southwestern Ethiopian heirloom beans prized for sweet spice, floral depth, and velvety cocoa notes.]\n\nJimma (Jima) — The Historic Coffee Heartland: Bordering Keffa to the northeast, Jimma blossomed into the great agricultural, cultural, and trading heartland of southwestern Ethiopian coffee. Blessed with rich volcanic red soils, generous highland rains, and elevations between 1,400 and 2,100 meters, Jimma’s semi-forest and garden farms nurtured coffee traditions for centuries. Caravans carrying fragrant sacks of green beans from Keffa and Jimma traveled north and east across Ethiopia, eventually reaching Red Sea ports and introducing Ethiopian coffee to the wider world.\n\n[IMAGE:/src/assets/images/coffee_house_interior_1796641370561.jpg|Honoring the heritage of Keffa and Jimma in every small-batch roast and ceremonial pour.]\n\nIn the Cup: Coffees from Keffa and Jimma are celebrated for warm complexity—layered notes of wild forest honey, sweet citrus, delicate floral blossom, warm spice, and smooth dark chocolate—carrying the living taste of Ethiopia’s oldest coffee forests.',
        coverImage: IMG.highlands,
        readingMinutes: 7,
        isPublished: true,
      },
      {
        slug: 'kaldi-and-the-dancing-goats-how-coffee-was-discovered',
        title: 'Kaldi and the Dancing Goats: How a Young Boy Discovered Coffee in Keffa',
        category: 'Ethiopian Coffee Culture',
        author: 'Selamawit Bekele',
        excerpt:
          'Discover the timeless Ethiopian legend of Kaldi, the young goat herder in the hills of Keffa whose dancing herd revealed the secret of coffee to the world.',
        content:
          'Centuries ago in the green, mist-draped highlands of Keffa (Kaffa), a young Ethiopian goat herder named Kaldi led his flock each morning along quiet forest trails. One afternoon, Kaldi noticed something extraordinary: his usually calm goats had wandered toward a wild evergreen shrub covered in glossy dark leaves and bright crimson berries—and after nibbling the red cherries, the entire herd began leaping, prancing, and dancing across the hillside with joyful energy.\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|Misty hills of Keffa where the young herder Kaldi guided his flock beneath wild forest coffee trees.]\n\nCuriosity Awakens a Discovery: Amazed by his lively goats, Kaldi plucked a handful of the bright red berries and tasted them himself. Almost immediately, weariness lifted from his shoulders and a bright, clear alertness filled his mind. Excited by what he had found, Kaldi gathered a pouch of the red cherries from the forest and hurried down the trail to share them with the elders at a nearby highland monastery.\n\nFrom Fire to Fragrance: At first, the elders were cautious of the unfamiliar forest fruit and tossed the berries into the hearth fire. Moments later, a miracle drifted through the stone hall—an intoxicating, warm, sweet aroma rose from the glowing embers as the hidden seeds inside the cherries roasted. Drawn by the unforgettable scent, they raked the roasted beans from the coals, crushed them carefully, and steeped them in steaming water.\n\n[IMAGE:/src/assets/images/hero_ceremony_scene_1796641345492.jpg|Roasting green beans over glowing embers and steeping them into aromatic buna honors Kaldi’s ancient discovery.]\n\nThe First Cup of Buna: Sipping the dark, fragrant infusion kept the monks awake and serene through long evening prayers. Word of the awakening drink traveled swiftly from the forests of Keffa through neighboring Jimma and across the Ethiopian highlands, blossoming into the sacred Buna ceremony—Abol, Tona, and Baraka—before traveling across the Red Sea to inspire coffee houses in every corner of the world.\n\n[IMAGE:/src/assets/images/coffee_jebena_set_1796641371225.jpg|From a young boy’s curiosity in Keffa to the handcrafted black clay jebena shared around tables today.]',
        coverImage: IMG.heroCeremony,
        readingMinutes: 6,
        isPublished: true,
      },
      {
        slug: 'abol-tona-baraka-three-rounds',
        title: 'Abol, Tona, and Baraka: The Sacred Rhythm of the Ethiopian Coffee Ceremony',
        category: 'Ethiopian Coffee Culture',
        author: 'Selamawit Bekele',
        excerpt:
          'Why Ethiopian hospitality unfolds slowly across three distinct pours, woven with frankincense, fresh green grass, and unhurried conversation.',
        content:
          'In Ethiopia, coffee is never a hurried transaction. When guests gather around freshly scattered green grass (ketema) and the gentle curl of frankincense (etan), the host washes green coffee beans by hand before roasting them slowly over glowing embers.\n\n[IMAGE:/src/assets/images/hero_ceremony_scene_1796641345492.jpg|Fresh green ketema grass, smoldering frankincense, and glowing embers open the Ethiopian coffee ceremony.]\n\nOnce the beans crackle and release their deep aromatics, the host carries the smoking pan around the room so every guest shares the first fragrance. After grinding with mortar and pestle, the dark grounds are steeped inside a black clay jebena.\n\n[IMAGE:/src/assets/images/coffee_jebena_set_1796641371225.jpg|Hand-burnished black clay jebena and porcelain finjal cups arranged for Abol, Tona, and Baraka.]\n\nThe ceremony moves through three honored rounds: Abol, the boldest and richest first extraction; Tona, softer and more nuanced as fresh water rejoins the grounds; and Baraka—literally meaning "to be blessed"—which seals the gathering in warmth and goodwill.',
        coverImage: IMG.heroCeremony,
        readingMinutes: 5,
        isPublished: true,
      },
      {
        slug: 'yirgacheffe-vs-sidama-terroir-guide',
        title: 'Yirgacheffe, Sidama, and Guji: Reading Ethiopia’s Highland Terroir',
        category: 'Coffee Origins',
        author: 'Dawit Tesfaye',
        excerpt:
          'Explore how elevation, heirloom biodiversity, and washed versus sun-dried processing create radically different aromatics across neighboring Ethiopian regions.',
        content:
          'Ethiopia is the botanical birthplace of Coffea arabica, home to thousands of indigenous heirloom varieties thriving under forest shade and smallholder gardens.\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|High-altitude Ethiopian forests where heirloom Coffea arabica cherries ripen slowly in cool mountain air.]\n\nYirgacheffe coffees—particularly washed lots—are prized worldwide for crystalline florals, jasmine blossom, and Meyer lemon clarity. Just north and east, Sidama lots frequently display velvety body and juicy stone fruit, especially when sun-dried naturally on raised beds.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Sun-dried Sidama beans retaining rich stone-fruit and dark cocoa sweetness.]\n\nNeighboring Guji bridges both worlds with vibrant tropical fruit and honeyed sweetness, while Harar in the east preserves centuries-old dry-processed traditions rich with dark cocoa and wild blueberry spice.',
        coverImage: IMG.highlands,
        readingMinutes: 6,
        isPublished: true,
      },
      {
        slug: 'brewing-with-a-clay-jebena-at-home',
        title: 'Seasoning and Brewing with a Handcrafted Black Clay Jebena',
        category: 'Coffee Preparation',
        author: 'Mekdes Hailu',
        excerpt:
          'A step-by-step care guide for seasoning your traditional clay jebena, dialing in grind size, and achieving a crystal-clean pour into your finjal.',
        content:
          'A traditional Ethiopian jebena is made from porous hand-burnished black clay that retains gentle radiant heat long after leaving the flame.\n\n[IMAGE:/src/assets/images/coffee_jebena_set_1796641371225.jpg|A seasoned black clay jebena resting beside gold-rimmed finjal cups on a carved walnut tray.]\n\nBefore your first ceremony, rinse the vessel with warm water—never soap, as clay absorbs detergents—and brew a seasoning pot using a handful of coffee grounds.\n\nFor the cleanest cup, use a medium-fine grind, bring fresh spring water to a quiet simmer in the jebena, remove from heat briefly to fold in the coffee, and allow the grounds to settle calmly on a woven matot ring before tilting high to pour smoothly into each finjal.',
        coverImage: IMG.jebenaSet,
        readingMinutes: 4,
        isPublished: true,
      },
      {
        slug: 'art-of-small-batch-highland-roasting',
        title: 'Roasting Ethiopian Heirlooms: Preserving Floral Aromatics Without Scorching',
        category: 'Coffee Roasting',
        author: 'Yohannes Girma',
        excerpt:
          'Inside our roasting room approach to balancing delicate jasmine aromatics in washed lots with caramelized sweetness in natural-process coffees.',
        content:
          'High-elevation Ethiopian beans are remarkably dense. Roasting them well requires patient heat transfer through the drying phase so internal sugars develop evenly before first crack.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Freshly roasted Ethiopian heirloom beans developing an even sheen and aromatic complexity.]\n\nFor washed Yirgacheffe and Limu lots, we favor gentle airflow and a clean light-medium drop that keeps bergamot and jasmine aromatics sparkling in the cup. For sun-dried Harar and Sidama lots, slightly extended caramelization unlocks deep cocoa and jammy berry resonance.\n\n[IMAGE:/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg|Small-batch Yirgacheffe lots rested and sealed immediately to lock in highland aromatics.]',
        coverImage: IMG.sidamaBeans,
        readingMinutes: 5,
        isPublished: true,
      },
      {
        slug: 'from-highland-cherry-to-real-coffee-complete-journey',
        title: 'From Highland Cherry to Real Coffee: How Ethiopian Coffee Is Made and Prepared',
        category: 'Coffee Education',
        author: 'Selamawit Bekele',
        excerpt:
          'Follow the complete illustrated journey of Ethiopian coffee—from hand-picked red cherries in highland forests to washing, sun-drying, roasting, grinding, jebena brewing, and the final aromatic cup.',
        content:
          'Stage 1 — Highland Cultivation & Selective Hand-Harvesting: Real Ethiopian coffee begins between 1,800 and 2,200 meters above sea level in shade-grown highland gardens. Farmers walk the same trees multiple times during harvest season, picking only deep crimson, peak-ripe coffee cherries by hand so unripe bitterness never enters the lot.\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|Stage 1: Misty Ethiopian highland slopes where heirloom Coffea arabica matures slowly under native shade canopy.]\n\nStage 2 — Processing (Washed vs. Sun-Dried Natural): Within hours of harvest, cherries are either pulped and fermented in clean mountain spring water (washed process) for tea-like jasmine clarity, or spread whole on raised bamboo drying beds under the highland sun (natural process) and turned regularly by hand for two to three weeks to lock in sweet stone-fruit and berry flavors.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Stage 2 & 3: Sorted heirloom beans transformed through careful drying and precision heat.]\n\nStage 3 — Washing Green Beans & Roasting Over Flame: Whether roasted in small artisan batches or pan-roasted over glowing charcoal on a traditional mitad, green coffee transforms from pale herbal seed to glossy mahogany bean. During roasting, Maillard browning and caramelization unlock over 800 aromatic compounds—releasing the unmistakable fragrance wafted to guests before brewing.\n\n[IMAGE:/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg|Stage 3: Rested single-origin Ethiopian roasts packed at peak aromatic maturity.]\n\nStage 4 — Grinding & Brewing Inside the Black Clay Jebena: Freshly roasted beans are pounded in a wooden mukecha mortar or precision-ground to a fine, even texture. Pure water simmers inside the hand-fired black clay jebena; the grounds are folded in off the flame, steeped gently, and settled on a woven matot ring so sediment sinks cleanly to the base.\n\n[IMAGE:/src/assets/images/coffee_jebena_set_1796641371225.jpg|Stage 4: Traditional black clay jebena and finjal cups ready for the continuous elevated pour.]\n\nStage 5 — Becoming Real Coffee: The Ceremony & First Sip: Lifted high above porcelain finjals, the jebena pours a steady dark ribbon in one unbroken arc. Accompanied by roasted barley (kolo), frankincense, and warm conversation across Abol, Tona, and Baraka, raw highland seeds complete their transformation into real Ethiopian coffee.\n\n[IMAGE:/src/assets/images/coffee_house_interior_1796641370561.jpg|Stage 5: Enjoying freshly brewed Ethiopian specialty coffee inside our Addis Ababa coffee house.]',
        coverImage: IMG.highlands,
        readingMinutes: 8,
        isPublished: true,
      },
      {
        slug: 'how-to-prepare-authentic-ethiopian-coffee-step-by-step',
        title: 'How to Prepare Authentic Ethiopian Coffee: From Raw Green Bean to Finjal',
        category: 'Coffee Preparation',
        author: 'Mekdes Hailu',
        excerpt:
          'A practical illustrated walkthrough of washing raw beans, roasting to the right crack, dialing in your grind, water ratios, and pouring a velvety Abol cup.',
        content:
          'Preparing authentic Ethiopian coffee is a sensory craft where sight, sound, and aroma guide every movement.\n\n1. Inspect and Wash the Green Beans: Rinse raw green highland beans thoroughly in clean water to remove chaff and dust, then drain before placing them onto a pre-warmed roasting pan (mitad).\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|Every exceptional cup starts with clean, traceable highland heirloom beans.]\n\n2. Roast Slowly and Evenly: Stir continuously over steady heat. Listen for the crisp popping sound of first crack as the beans shift from green to golden tan, then warm chestnut brown. Remove from heat the moment a light aromatic sheen appears—never burn the oils.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Even chestnut-to-mahogany roast development preserves natural sweetness and floral lift.]\n\n3. Grind Fresh Immediately Before Brewing: Use a wooden mortar and pestle (mukecha and zenezena) or a burr grinder set to medium-fine. Measure roughly 10–12 grams of coffee per 100 ml of fresh filtered water.\n\n4. Steep in the Jebena Without Boiling Over: Bring water to a gentle simmer in the jebena, pull it briefly from heat, add the grounds, and return until foam rises gently up the neck. Rest on the matot for 2 to 3 minutes so the grounds settle completely.\n\n[IMAGE:/src/assets/images/hero_ceremony_scene_1796641345492.jpg|Pouring smoothly from height aerates the brew and leaves settled grounds undisturbed inside the jebena.]\n\n5. Pour High in One Continuous Sweep: Tilt the jebena steadily about 20–30 cm above the lined finjal cups so each guest receives an equally rich, fragrant first round (Abol), then top up with fresh hot water for Tona and Baraka.',
        coverImage: IMG.heroCeremony,
        readingMinutes: 6,
        isPublished: true,
      },
    ];

    for (const art of seededArticles) {
      const existingArt = await db
        .select({ id: articles.id, content: articles.content })
        .from(articles)
        .where(eq(articles.slug, art.slug))
        .limit(1);

      if (existingArt.length === 0) {
        await db.insert(articles).values(art).onConflictDoNothing();
      } else if (!existingArt[0].content.includes('[IMAGE:')) {
        // Upgrade previously seeded plain-text articles with illustrated inline pictures
        await db
          .update(articles)
          .set({ content: art.content, coverImage: art.coverImage })
          .where(eq(articles.id, existingArt[0].id));
      }
    }

    const [{ value: couponCount }] = await db.select({ value: count() }).from(coupons);
    if (couponCount === 0) {
      await db
        .insert(coupons)
        .values([
          {
            code: 'HABESHA10',
            description: '10% welcome privilege on orders over 2,000 ETB',
            discountType: 'percent',
            discountValue: 10,
            minOrderEtb: 2000,
            maxUses: 500,
            isActive: true,
          },
          {
            code: 'BARAKA500',
            description: '500 ETB off gift packages and ceremony sets over 4,500 ETB',
            discountType: 'fixed',
            discountValue: 500,
            minOrderEtb: 4500,
            maxUses: 200,
            isActive: true,
          },
        ])
        .onConflictDoNothing();
    }

    const existingSiteContent = await db
      .select({ id: websiteSettings.id })
      .from(websiteSettings)
      .where(eq(websiteSettings.key, 'site_content'))
      .limit(1);
    if (existingSiteContent.length === 0) {
      await db
        .insert(websiteSettings)
        .values([
          {
            key: 'site_content',
            valueJson: JSON.stringify({
              heroHeadline: 'More Than Coffee. A Taste of Ethiopia.',
              heroSubheadline:
                'Experience the warmth, heritage, and exceptional taste of Ethiopian coffee.',
              promoBanner:
                'Complimentary Addis Ababa courier delivery on orders above 3,500 ETB · Use code HABESHA10',
              promoBannerEnabled: true,
              storyMission:
                'To honor Ethiopia as the birthplace of coffee by connecting discerning coffee lovers directly with traceable highland lots and authentic ceremonial hospitality.',
              storyVision:
                'A global specialty coffee house where Ethiopian craft, farmers, and cultural ceremony stand proudly at the summit of luxury hospitality.',
              address: 'Bole Medhanialem Road, Cameroon Street, Addis Ababa, Ethiopia',
              phone: '+251 11 600 4820',
              email: 'concierge@habeshacoffeehouse.et',
              whatsappNumber: '251116004820',
              openingHours: 'Daily 07:00 AM – 09:30 PM (Traditional Ceremony Hours: 10:00 AM, 02:30 PM, 06:00 PM)',
              deliveryFeeEtb: 250,
              freeDeliveryThresholdEtb: 3500,
              codEnabled: true,
            }),
          },
        ])
        .onConflictDoNothing();
    }
  } catch (error) {
    console.error('Error seeding initial Habesha Coffee House data:', error);
    throw new Error('Failed to initialize catalog data.', { cause: error });
  }
}
