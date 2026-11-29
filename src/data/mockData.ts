import { Category, Product, CustomerReview, StoreSettings } from '../types';

export const PAKISTAN_CITIES = [
  'Islamabad',
  'Rawalpindi',
  'Lahore',
  'Karachi',
  'Peshawar',
  'Quetta',
  'Faisalabad',
  'Multan',
  'Gujranwala',
  'Sialkot',
  'Gilgit',
  'Skardu',
  'Hunza',
  'Abbottabad',
  'Swat',
  'Bahawalpur',
  'Sargodha',
  'Sukkur',
  'Hyderabad',
  'Mardan',
  'Muzaffarabad',
  'Mirpur (AJK)',
  'Dera Ghazi Khan',
  'Jhelum',
  'Gujrat',
  'Other City'
];

export const PRODUCT_IMAGE_PRESETS = [
  { label: 'Apricot Double (Sun-Dried Market Sacks)', url: '/images/products/apricot_double.jpg' },
  { label: 'Double Orga Ap (Unsulfured Organic)', url: '/images/products/double_orga_ap.jpg' },
  { label: 'Single Org Ap (Natural Sun-Dried)', url: '/images/products/single_org_ap.jpg' },
  { label: 'Sulfi Smg Api (Golden Dried Apricots)', url: '/images/products/sulfi_smg_api.jpg' },
  { label: 'Mountain Apricots Sun-Drying', url: '/images/products/apricots_sun_drying.jpg' },
  { label: 'Apricot Kernels (Geree)', url: '/images/products/apricot_geree.jpg' },
  { label: 'Cold-Pressed Apricot Oil', url: '/images/products/apricot_oil.jpg' },
  { label: 'Local Mountain Walnuts', url: '/images/products/walnut_local.jpg' },
  { label: 'Green Walnuts on Branch', url: '/images/products/green_walnut.jpg' },
  { label: 'Dried Figs (Injeer 1st)', url: '/images/products/injeer_1st.jpg' },
  { label: 'Sun-Dried Cherries', url: '/images/products/dry_cherry.jpg' },
  { label: 'Shehtoot (White Mulberries)', url: '/images/products/shehtoot.jpg' },
  { label: 'Black Dried Mulberries', url: '/images/products/mulberry.jpg' },
  { label: 'Tumbuk (Mountain Thyme Herb)', url: '/images/products/tumbuk.jpg' },
  { label: 'Zerishik (Wild Barberries)', url: '/images/products/zerishik.jpg' },
  { label: 'Pure Shilajit Mineral Resin', url: '/images/products/shilajit.jpg' },
  { label: 'Homemade Apricot Jams', url: '/images/products/jams.jpg' },
  { label: 'Natural Fruit & Nut Candy', url: '/images/products/candy.jpg' },
  { label: 'Kilow Black (Walnut Syrup Confection)', url: '/images/products/kilow_black.jpg' },
  { label: 'Wild Seabuckthorn Berries', url: '/images/products/seabuckthorn.jpg' },
  { label: 'Authentic Photo Pending Placeholder', url: '/images/products/photo_pending.svg' },
];

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'dried-apricots',
    name: 'Dried Apricots & Kernels',
    urduName: 'خشک خوبانی اور گری',
    slug: 'dried-apricots',
    image: '/images/products/apricot_double.jpg',
    description: 'Sun-dried Hunza and Baltistan apricots, organic grades, and sweet apricot kernels.',
  },
  {
    id: 'walnuts-kilow',
    name: 'Walnuts & Kilow',
    urduName: 'اخروٹ اور کلو',
    slug: 'walnuts-kilow',
    image: '/images/products/walnut_local.jpg',
    description: 'Local mountain walnuts, fresh green walnuts, and traditional White & Black Kilow.',
  },
  {
    id: 'berries-figs',
    name: 'Figs, Cherries & Berries',
    urduName: 'انجیر، شہتوت اور بیریاں',
    slug: 'berries-figs',
    image: '/images/products/zerishik.jpg',
    description: 'Grade-1 Injeer, dry cherries, Shehtoot mulberries, Zerishik, and Seabuckthorn.',
  },
  {
    id: 'mountain-herbs',
    name: 'Shilajit & Mountain Herbs',
    urduName: 'سلاجیت اور پہاڑی جڑی بوٹیاں',
    slug: 'mountain-herbs',
    image: '/images/products/shilajit.jpg',
    description: 'Pure Karakoram Shilajit resin and rare alpine botanicals including Tumbuk, Shamdun, and Jospolo.',
  },
  {
    id: 'oils-jams-sweets',
    name: 'Apricot Oil, Jams & Candy',
    urduName: 'خوبانی تیل، جیم اور کینڈی',
    slug: 'oils-jams-sweets',
    image: '/images/products/apricot_oil.jpg',
    description: 'Cold-pressed apricot kernel oil, artisanal mountain fruit jams, Seabuckthorn jam, and natural candy.',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-apricot-double',
    name: 'Apricot Double',
    urduName: 'ڈبل خوبانی',
    slug: 'apricot-double',
    categories: ['dried-apricots'],
    description: 'Plump, large-grade double sun-dried mountain apricots from Gilgit-Baltistan orchards. Naturally sweet, soft-textured, and rich in dietary fiber and potassium.',
    origin: 'Hunza & Skardu, Gilgit-Baltistan',
    harvestSeason: 'Summer Harvest',
    shelfLife: '12 Months',
    storageInfo: 'Store in an airtight container in a cool, dry place away from direct sunlight.',
    images: [
      '/images/products/apricot_double.jpg',
      '/images/products/apricots_sun_drying.jpg'
    ],
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 800, stock: 45, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 1500, stock: 30, inStock: true },
    ],
    rating: 4.9,
    reviewCount: 48,
    isBestSeller: true,
    isFeatured: false,
    tasteProfile: 'Rich Honeyed Sweetness, Plump & Tender'
  },
  {
    id: 'prod-double-orga-ap',
    name: 'Double Orga Ap',
    urduName: 'ڈبل آرگینک خوبانی',
    slug: 'double-orga-ap',
    categories: ['dried-apricots'],
    description: 'Certified-natural double-grade organic apricots grown in glacier-fed mountain terraces without chemical sprays or sulfur treatment. Sun-cured on clean stone slabs.',
    origin: 'Hunza Valley, Gilgit-Baltistan',
    harvestSeason: 'Summer Harvest',
    shelfLife: '12 Months',
    storageInfo: 'Keep sealed in a cool pantry or refrigerate in warm weather.',
    images: [
      '/images/products/double_orga_ap.jpg',
      '/images/products/apricots_sun_drying.jpg'
    ],
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 900, stock: 40, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 1700, stock: 25, inStock: true },
    ],
    rating: 4.95,
    reviewCount: 54,
    isBestSeller: true,
    isFeatured: true,
    isOrganic: true,
    tasteProfile: 'Pure Natural Apricot, Deep Caramel Notes'
  },
  {
    id: 'prod-single-org-ap',
    name: 'Single Org Ap',
    urduName: 'سنگل آرگینک خوبانی',
    slug: 'single-org-ap',
    categories: ['dried-apricots'],
    description: 'Traditional single-grade organic sun-dried mountain apricots with authentic tart-sweet flavor. Ideal for everyday snacking, soaking overnight, and mountain recipes.',
    origin: 'Nagar & Hunza, Gilgit-Baltistan',
    harvestSeason: 'Summer Harvest',
    shelfLife: '12 Months',
    storageInfo: 'Store in a tightly sealed jar or resealable pouch away from moisture.',
    images: [
      '/images/products/single_org_ap.jpg',
      '/images/products/apricots_sun_drying.jpg'
    ],
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 600, stock: 50, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 1100, stock: 35, inStock: true },
    ],
    rating: 4.8,
    reviewCount: 36,
    isBestSeller: false,
    isFeatured: false,
    isOrganic: true,
    tasteProfile: 'Balanced Tart & Sweet, Traditional Texture'
  },
  {
    id: 'prod-walnut-local',
    name: 'Walnut Local',
    urduName: 'مقامی پہاڑی اخروٹ',
    slug: 'walnut-local',
    categories: ['walnuts-kilow'],
    description: 'Authentic local mountain walnuts harvested from Skardu and Gilgit valleys. Naturally rich in plant Omega-3 fatty acids with crisp, non-bitter golden kernels.',
    origin: 'Skardu & Shigar, Baltistan',
    harvestSeason: 'Autumn Harvest',
    shelfLife: '12 Months',
    storageInfo: 'Store in a cool, dry place in an airtight container.',
    images: [
      '/images/products/walnut_local.jpg',
      '/images/products/walnut_cracked.jpg'
    ],
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 600, stock: 55, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 1000, stock: 40, inStock: true },
    ],
    rating: 4.85,
    reviewCount: 44,
    isBestSeller: true,
    isFeatured: false,
    tasteProfile: 'Earthy, Crisp & Naturally Nutty'
  },
  {
    id: 'prod-green-walnut',
    name: 'Green Walnut',
    urduName: 'تازہ ہرا اخروٹ',
    slug: 'green-walnut',
    categories: ['walnuts-kilow'],
    description: 'Freshly harvested premium green-husk mountain walnuts prized for their milky-sweet, delicate kernels and rich seasonal freshness straight from high-altitude orchards.',
    origin: 'Baltistan & Ghizer Valleys',
    harvestSeason: 'Early Autumn Harvest',
    shelfLife: '6 Months',
    storageInfo: 'Refrigerate or keep in a cool shaded area to maintain moisture and crispness.',
    images: [
      '/images/products/green_walnut.jpg',
      '/images/products/green_walnut_branch.jpg'
    ],
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 1400, stock: 25, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 2600, stock: 18, inStock: true },
    ],
    rating: 4.9,
    reviewCount: 31,
    isBestSeller: false,
    isFeatured: true,
    tasteProfile: 'Milky, Fresh & Creamy Kernel'
  },
  {
    id: 'prod-injeer-1st',
    name: 'Injeer 1st',
    urduName: 'اول درجہ پہاڑی انجیر',
    slug: 'injeer-1st',
    categories: ['berries-figs'],
    description: 'First-grade sun-ripened golden dried figs (Injeer). Soft outer skin with crunchy natural seeds inside, carefully graded for uniform size, purity, and honeyed flavor.',
    origin: 'Mountain Foothills, Northern Pakistan',
    harvestSeason: 'Late Summer Harvest',
    shelfLife: '10 Months',
    storageInfo: 'Store in a sealed container in a cool pantry or refrigerator.',
    images: [
      '/images/products/injeer_1st.jpg'
    ],
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 1600, stock: 30, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 3000, stock: 20, inStock: true },
    ],
    rating: 4.9,
    reviewCount: 39,
    isBestSeller: true,
    isFeatured: true,
    isOrganic: true,
    tasteProfile: 'Honey-Sweet with Natural Seed Crunch'
  },
  {
    id: 'prod-dry-cherry',
    name: 'Dry Cherry',
    urduName: 'خشک چیری',
    slug: 'dry-cherry',
    categories: ['berries-figs'],
    description: 'Sun-dried ruby mountain cherries from Gilgit & Hunza orchards. Naturally tangy-sweet, rich in antioxidants, and great for snacking, trail mixes, or desserts.',
    origin: 'Hunza & Nagar Orchards',
    harvestSeason: 'Summer Harvest',
    shelfLife: '12 Months',
    storageInfo: 'Keep in an airtight pouch away from heat and humidity.',
    images: [
      '/images/products/dry_cherry.jpg'
    ],
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 600, stock: 40, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 1100, stock: 25, inStock: true },
    ],
    rating: 4.85,
    reviewCount: 27,
    isBestSeller: false,
    isFeatured: false,
    tasteProfile: 'Tangy, Fruity & Naturally Chewy'
  },
  {
    id: 'prod-shehtoot',
    name: 'Shehtoot',
    urduName: 'خشک پہاڑی شہتوت',
    slug: 'shehtoot',
    categories: ['berries-figs'],
    description: 'Naturally sweet sun-dried mountain white mulberries (Shehtoot) from Gilgit-Baltistan. Lightly crisp, caramel-sweet, and a wholesome natural energy snack.',
    origin: 'Gilgit-Baltistan Valleys',
    harvestSeason: 'Summer Harvest',
    shelfLife: '12 Months',
    storageInfo: 'Store in a moisture-proof container at cool room temperature.',
    images: [
      '/images/products/shehtoot.jpg'
    ],
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 500, stock: 60, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 800, stock: 40, inStock: true },
    ],
    rating: 4.8,
    reviewCount: 33,
    isBestSeller: true,
    isFeatured: false,
    tasteProfile: 'Crisp, Honeyed & Mildly Floral'
  },
  {
    id: 'prod-white-kilow',
    name: 'White Kilow',
    urduName: 'سفید کلو (روایتی سوغات)',
    slug: 'white-kilow',
    categories: ['walnuts-kilow'],
    description: 'Traditional Gilgit-Baltistan White Kilow crafted with finely crushed walnuts, natural apricot/berry reduction, and wholesome mountain ingredients. A cherished winter delicacy.',
    origin: 'Baltistan & Hunza Heritage',
    harvestSeason: 'Freshly Prepared Batch',
    shelfLife: '6 Months',
    storageInfo: 'Store in an airtight box in a cool, dry place.',
    images: [
      '/images/products/photo_pending.svg'
    ],
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 1100, stock: 28, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 2000, stock: 16, inStock: true },
    ],
    rating: 4.95,
    reviewCount: 29,
    isBestSeller: true,
    isFeatured: true,
    tasteProfile: 'Rich Walnut Sweetness, Velvety & Energy-Dense'
  },
  {
    id: 'prod-tumbuk',
    name: 'Tumbuk',
    urduName: 'تمبک (پہاڑی جڑی بوٹی)',
    slug: 'tumbuk',
    categories: ['mountain-herbs'],
    description: 'Wild-harvested traditional Karakoram mountain botanical (Tumbuk), carefully shade-dried and cleaned to preserve its aromatic alpine oils and natural herbal character.',
    origin: 'High-Altitude Karakoram Slopes',
    harvestSeason: 'Wild Mountain Harvest',
    shelfLife: '18 Months',
    storageInfo: 'Store in a sealed glass jar away from sunlight and dampness.',
    images: [
      '/images/products/tumbuk.jpg',
      '/images/products/tumbuk_flower.jpg'
    ],
    variants: [
      { weight: '50g', label: '50 g Pack', price: 200, stock: 50, inStock: true },
      { weight: '100g', label: '100 g Pack', price: 300, stock: 40, inStock: true },
      { weight: '200g', label: '200 g Pack', price: 400, stock: 30, inStock: true },
    ],
    rating: 4.85,
    reviewCount: 18,
    isBestSeller: false,
    isFeatured: false,
    tasteProfile: 'Aromatic Alpine Herb, Earthy Notes'
  },
  {
    id: 'prod-shamdun',
    name: 'Shamdun',
    urduName: 'شمدون (پہاڑی سوغات)',
    slug: 'shamdun',
    categories: ['mountain-herbs'],
    description: 'Authentic high-mountain Shamdun sourced directly from northern community collectors. Hand-cleaned and sealed in aroma-lock pouches in 50g, 100g, and 200g packs.',
    origin: 'Northern Mountain Valleys',
    harvestSeason: 'Wild Mountain Harvest',
    shelfLife: '18 Months',
    storageInfo: 'Keep sealed in a cool, dark cupboard.',
    images: [
      '/images/products/photo_pending.svg'
    ],
    variants: [
      { weight: '50g', label: '50 g Pack', price: 250, stock: 45, inStock: true },
      { weight: '100g', label: '100 g Pack', price: 350, stock: 35, inStock: true },
      { weight: '200g', label: '200 g Pack', price: 450, stock: 25, inStock: true },
    ],
    rating: 4.8,
    reviewCount: 15,
    isBestSeller: false,
    isFeatured: false,
    tasteProfile: 'Distinctive Wild Botanical Aroma'
  },
  {
    id: 'prod-apricot-geree',
    name: 'Apricot Geree',
    urduName: 'خوبانی کی میٹھی گری',
    slug: 'apricot-geree',
    categories: ['dried-apricots', 'walnuts-kilow'],
    description: 'Hand-shelled sweet apricot kernels (Geree) from native Hunza and Skardu apricot stones. Crisp, almond-like bite rich in natural oils and mountain nutrition.',
    origin: 'Hunza & Skardu, Gilgit-Baltistan',
    harvestSeason: 'Autumn Harvest',
    shelfLife: '12 Months',
    storageInfo: 'Store in an airtight container away from heat.',
    images: [
      '/images/products/apricot_geree.jpg'
    ],
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 1000, stock: 42, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 1800, stock: 28, inStock: true },
    ],
    rating: 4.9,
    reviewCount: 41,
    isBestSeller: true,
    isFeatured: false,
    tasteProfile: 'Crisp, Almond-Like Sweet Kernel'
  },
  {
    id: 'prod-sulfi-smg-api',
    name: 'Sulfi Smg Api',
    urduName: 'سلفی خوبانی',
    slug: 'sulfi-smg-api',
    categories: ['dried-apricots'],
    description: 'Bright golden mountain apricots gently cured to preserve vibrant natural color, tender chew, and sweet-tangy mountain orchard flavor.',
    origin: 'Gilgit-Baltistan',
    harvestSeason: 'Summer Harvest',
    shelfLife: '12 Months',
    storageInfo: 'Store in an airtight container in a cool, dry place.',
    images: [
      '/images/products/sulfi_smg_api.jpg'
    ],
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 600, stock: 35, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 1000, stock: 22, inStock: true },
    ],
    rating: 4.75,
    reviewCount: 19,
    isBestSeller: false,
    isFeatured: false,
    adminNote: 'Verify second price (Rs. 1,000) before publishing.',
    tasteProfile: 'Bright, Sweet & Soft Texture'
  },
  {
    id: 'prod-apricot-oil',
    name: 'Apricot Oil',
    urduName: 'خالص خوبانی کا تیل',
    slug: 'apricot-oil',
    categories: ['oils-jams-sweets', 'dried-apricots'],
    description: '100% pure cold-pressed Hunza apricot kernel oil (Khobani Oil). Unrefined, golden, and rich in natural Vitamin E and oleic acid — suitable for culinary use, skin nourishment, and hair care.',
    origin: 'Hunza Valley, Gilgit-Baltistan',
    harvestSeason: 'Fresh Cold-Pressed Batch',
    shelfLife: '18 Months',
    storageInfo: 'Keep bottle tightly capped away from direct sunlight.',
    images: [
      '/images/products/apricot_oil.jpg'
    ],
    variants: [
      { weight: '100g', label: '100 g Bottle', price: 500, stock: 50, inStock: true },
      { weight: 'Half kg', label: 'Half kg Bottle', price: 2200, stock: 25, inStock: true },
      { weight: '1 kg', label: '1 kg Bottle', price: 4000, stock: 15, inStock: true },
    ],
    rating: 4.95,
    reviewCount: 61,
    isBestSeller: true,
    isFeatured: true,
    isOrganic: true,
    tasteProfile: 'Silky, Light Nutty Aroma, Cold-Pressed Pure'
  },
  {
    id: 'prod-zerishik',
    name: 'Zerishik',
    urduName: 'زرشک (پہاڑی بیریاں)',
    slug: 'zerishik',
    categories: ['berries-figs', 'mountain-herbs'],
    description: 'Ruby-red wild sun-dried mountain barberries (Zerishik). Prized in Pakistani & Central Asian kitchens for pulao, herbal teas, and refreshing tangy natural antioxidants.',
    origin: 'Chitral & Gilgit Valleys',
    harvestSeason: 'Autumn Harvest',
    shelfLife: '12 Months',
    storageInfo: 'Store in a sealed jar or freezer bag to retain bright ruby color.',
    images: [
      '/images/products/zerishik.jpg',
      '/images/products/zerishik_branch.jpg'
    ],
    variants: [
      { weight: '250g', label: '250 g Pouch', price: 600, stock: 45, inStock: true },
      { weight: '500g', label: '500 g Pack', price: 1100, stock: 30, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 2000, stock: 20, inStock: true },
    ],
    rating: 4.9,
    reviewCount: 34,
    isBestSeller: false,
    isFeatured: false,
    tasteProfile: 'Crisp Tartness, Vibrant Berry Tang'
  },
  {
    id: 'prod-jospolo',
    name: 'Jospolo',
    urduName: 'جوسپولو (پہاڑی بوٹی)',
    slug: 'jospolo',
    categories: ['mountain-herbs'],
    description: 'Traditional northern mountain botanical (Jospolo) collected from pristine alpine meadows and carefully dried in mountain shade to retain natural purity.',
    origin: 'Karakoram High Valleys',
    harvestSeason: 'Summer Wild Harvest',
    shelfLife: '18 Months',
    storageInfo: 'Keep in a dry, airtight glass or tin container.',
    images: [
      '/images/products/photo_pending.svg'
    ],
    variants: [
      { weight: '250g', label: '250 g Pouch', price: 350, stock: 40, inStock: true },
      { weight: '500g', label: '500 g Pack', price: 600, stock: 25, inStock: true },
    ],
    rating: 4.8,
    reviewCount: 16,
    isBestSeller: false,
    isFeatured: false,
    tasteProfile: 'Natural Alpine Botanical Character'
  },
  {
    id: 'prod-shilajit',
    name: 'Shilajit',
    urduName: 'خالص پہاڑی سلاجیت',
    slug: 'shilajit',
    categories: ['mountain-herbs'],
    description: 'Authentic high-altitude Karakoram & Himalayan Shilajit mineral resin, traditionally purified with pure mountain spring water and sun-evaporated. Rich in natural fulvic acid and trace minerals.',
    origin: 'Skardu & Gilgit High Peaks',
    harvestSeason: 'Purified Mountain Reserve',
    shelfLife: '36 Months',
    storageInfo: 'Keep jar tightly sealed at room temperature away from direct heat.',
    images: [
      '/images/products/shilajit.jpg'
    ],
    variants: [
      { weight: '5g', label: '5 g Jar', price: 400, stock: 60, inStock: true },
      { weight: '10g', label: '10 g Jar', price: 800, stock: 50, inStock: true },
      { weight: '20g', label: '20 g Jar', price: 1000, stock: 40, inStock: true },
      { weight: '30g', label: '30 g Jar', price: 1500, stock: 30, inStock: true },
    ],
    rating: 4.95,
    reviewCount: 78,
    isBestSeller: true,
    isFeatured: true,
    isOrganic: true,
    tasteProfile: 'Pure Mineral Resin, Earthy & Authentic'
  },
  {
    id: 'prod-jams',
    name: 'Jams',
    urduName: 'پہاڑی پھلوں کا جیم',
    slug: 'jams',
    categories: ['oils-jams-sweets'],
    description: 'Artisanal small-batch mountain orchard fruit jam slow-cooked in Hunza & Skardu using sun-ripened whole fruits without artificial flavors.',
    origin: 'Hunza & Skardu Orchards',
    harvestSeason: 'Fresh Batch',
    shelfLife: '12 Months',
    storageInfo: 'Refrigerate after opening and use a dry clean spoon.',
    images: [
      '/images/products/jams.jpg'
    ],
    variants: [
      { weight: 'Standard Jar', label: 'Standard Jar', price: 800, stock: 40, inStock: true },
    ],
    rating: 4.85,
    reviewCount: 25,
    isBestSeller: false,
    isFeatured: false,
    tasteProfile: 'Rich Orchard Fruit, Homemade Sweetness'
  },
  {
    id: 'prod-candy',
    name: 'Candy',
    urduName: 'قدرتی ڈرائی فروٹ کینڈی',
    slug: 'candy',
    categories: ['oils-jams-sweets'],
    description: 'Wholesome natural mountain fruit candy & apricot-nut bites prepared from sun-ripened Hunza fruit pulp and crushed nuts. A flavorful, natural treat for kids and adults.',
    origin: 'Hunza Valley, Gilgit-Baltistan',
    harvestSeason: 'Fresh Batch',
    shelfLife: '9 Months',
    storageInfo: 'Store in a sealed jar in a cool, dry place.',
    images: [
      '/images/products/candy.jpg'
    ],
    variants: [
      { weight: 'Standard Pack', label: 'Standard Pack', price: 1000, stock: 35, inStock: true },
    ],
    rating: 4.85,
    reviewCount: 22,
    isBestSeller: false,
    isFeatured: false,
    tasteProfile: 'Chewy Fruity Sweetness with Nut Crunch'
  },
  {
    id: 'prod-kilow-black',
    name: 'Kilow Black',
    urduName: 'کالا کلو (بلتستانی سوغات)',
    slug: 'kilow-black',
    categories: ['walnuts-kilow'],
    description: 'Rich dark heritage Kilow prepared in Baltistan from slow-reduced mountain fruit concentrate blended with crunchy crushed local walnut kernels.',
    origin: 'Skardu, Baltistan',
    harvestSeason: 'Artisan Batch',
    shelfLife: '6 Months',
    storageInfo: 'Keep in an airtight container in a cool, dry room.',
    images: [
      '/images/products/kilow_black.jpg'
    ],
    variants: [
      { weight: '1 kg', label: '1 kg Pack', price: 3000, stock: 20, inStock: true },
    ],
    rating: 4.95,
    reviewCount: 24,
    isBestSeller: false,
    isFeatured: true,
    tasteProfile: 'Deep Caramelized Fruit & Toasted Walnut'
  },
  {
    id: 'prod-seabuckthorn-jam',
    name: 'Seabuckthorn Jam',
    urduName: 'سی بکتھورن جیم',
    slug: 'seabuckthorn-jam',
    categories: ['oils-jams-sweets'],
    description: 'Vibrant tangy-sweet artisanal jam crafted from wild Karakoram Seabuckthorn berries, naturally rich in Vitamin C and mountain berry brightness.',
    origin: 'Skardu & Shigar Valleys',
    harvestSeason: 'Fresh Batch',
    shelfLife: '12 Months',
    storageInfo: 'Refrigerate after opening.',
    images: [
      '/images/products/photo_pending.svg'
    ],
    variants: [
      { weight: 'Standard Jar', label: 'Standard Jar', price: 900, stock: 32, inStock: true },
    ],
    rating: 4.9,
    reviewCount: 28,
    isBestSeller: false,
    isFeatured: false,
    tasteProfile: 'Zesty Citrus-Berry Tang & Smooth Spread'
  },
  {
    id: 'prod-mulberry',
    name: 'Mulberry',
    urduName: 'خشک توت / شہتوت',
    slug: 'mulberry',
    categories: ['berries-figs'],
    description: 'Selected sun-dried mountain mulberries packed fresh from northern orchard harvests. Soft, naturally sweet, and free from added sugars or preservatives.',
    origin: 'Gilgit-Baltistan',
    harvestSeason: 'Summer Harvest',
    shelfLife: '12 Months',
    storageInfo: 'Store in an airtight jar away from humidity.',
    images: [
      '/images/products/mulberry.jpg'
    ],
    variants: [
      { weight: 'Standard Pack', label: 'Standard Pack', price: 900, stock: 38, inStock: true },
    ],
    rating: 4.85,
    reviewCount: 21,
    isBestSeller: false,
    isFeatured: false,
    tasteProfile: 'Natural Honey Sweetness, Soft Bite'
  },
  {
    id: 'prod-seabuckthorn',
    name: 'Seabuckthorn',
    urduName: 'پہاڑی سی بکتھورن',
    slug: 'seabuckthorn',
    categories: ['berries-figs', 'mountain-herbs'],
    description: 'Wild-foraged Karakoram Seabuckthorn berries — celebrated across Gilgit-Baltistan as the Himalayan superfruit packed with Omega-7, Vitamin C, and vibrant tangy nutrition.',
    origin: 'Skardu & Hunza Riverbanks',
    harvestSeason: 'Autumn Wild Harvest',
    shelfLife: '12 Months',
    storageInfo: 'Store in a cool, dry place or refrigerate.',
    images: [
      '/images/products/seabuckthorn.jpg'
    ],
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 1500, stock: 24, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 3000, stock: 16, inStock: true },
    ],
    rating: 4.95,
    reviewCount: 37,
    isBestSeller: false,
    isFeatured: true,
    isOrganic: true,
    tasteProfile: 'Bright, Tangy Superfruit Burst'
  }
];

export const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Brigadier (R) Tariq Mahmood',
    city: 'Islamabad (F-7)',
    productName: 'Walnut Local & Apricot Geree',
    rating: 5,
    date: '28 October 2026',
    comment: 'The freshness of Walnut Local and Apricot Geree reminds me of my postings in Gilgit-Baltistan. Clean kernels, zero bitterness, and delivered to Islamabad in 24 hours.',
    verifiedPurchase: true
  },
  {
    id: 'rev-2',
    author: 'Dr. Ayesha Siddiqui',
    city: 'Karachi (DHA Phase 6)',
    productName: 'Double Orga Ap & Apricot Oil',
    rating: 5,
    date: '02 November 2026',
    comment: 'Most city shops sell apricots treated with harsh chemicals. KARAKAROM MART sent pure sun-dried Double Orga Ap and authentic cold-pressed Apricot Oil. My family is delighted.',
    verifiedPurchase: true
  },
  {
    id: 'rev-3',
    author: 'Hamza Farooq',
    city: 'Lahore (Gulberg III)',
    productName: 'Shilajit & White Kilow',
    rating: 5,
    date: '10 November 2026',
    comment: 'Ordered 30g Shilajit along with White Kilow for elders in our family. Authentic mountain quality, sealed cleanly, and cash on delivery worked smoothly.',
    verifiedPurchase: true
  },
  {
    id: 'rev-4',
    author: 'Maryam Bilal',
    city: 'Peshawar (University Town)',
    productName: 'Injeer 1st & Seabuckthorn Jam',
    rating: 5,
    date: '18 November 2026',
    comment: 'Injeer 1st was soft and sweet, and the Seabuckthorn Jam has an amazing tangy flavor we had only tasted in Skardu before. Highly recommended!',
    verifiedPurchase: true
  }
];

export const INITIAL_SETTINGS: StoreSettings = {
  announcementText: '🏔️ Direct Mountain Harvest: Free delivery across Pakistan on orders over Rs. 3,500 | Cash on Delivery available nationwide!',
  announcementActive: true,
  standardDeliveryFee: 250,
  freeDeliveryThreshold: 3500,
  specialOffer: {
    active: true,
    bannerTitle: 'Mountain Harvest Festival 2026',
    bannerSubtitle: 'Enjoy 10% instant off on authentic Gilgit-Baltistan dry fruits, Shilajit & mountain oils with code KARAKORAM10',
    couponCode: 'KARAKORAM10',
    discountPercent: 10,
  },
  contact: {
    phone: '+92 315 5449778',
    whatsapp: '+92 315 5449778',
    email: 'skardubhai1@gmail.com',
    workingHours: 'Open 24 Hours',
  }
};

export const FAQ_ITEMS = [
  {
    question: 'How do you guarantee freshness and mountain authenticity?',
    answer: 'We harvest and procure our dry fruits, Shilajit, oils, and mountain botanicals directly from trusted orchards and collectors in Hunza, Gilgit, Skardu, and Chitral. Every item is packed in food-grade airtight jars or sealed pouches to preserve natural aroma and quality.'
  },
  {
    question: 'What are the delivery charges and delivery times across Pakistan?',
    answer: 'We ship nationwide using trusted courier partners (TCS, Leopards Courier, and Trax). Delivery is Rs. 250 flat across Pakistan, or completely FREE on orders over Rs. 3,500. Major cities receive deliveries in 2 to 3 working days, and remote areas in 3 to 5 business days.'
  },
  {
    question: 'Do you offer Cash on Delivery (COD)?',
    answer: 'Yes! Cash on Delivery is available across Pakistan. You pay only when your sealed package arrives at your doorstep. We also support WhatsApp ordering and bank transfer upon request.'
  },
  {
    question: 'Can I select different weight options for a product?',
    answer: 'Yes! Each product offers tailored package weights — such as 5g–30g jars for Shilajit, 50g–200g packs for Tumbuk and Shamdun, 100g–1kg for Apricot Oil, 250g–1kg for Zerishik, and Half kg / 1 kg packs for dry fruits. Prices update automatically in PKR when you switch weights.'
  },
  {
    question: 'What is your return and satisfaction policy?',
    answer: 'We provide a 7-day fresh quality guarantee. If any product does not meet your expectations for freshness or packaging integrity, contact our support team on WhatsApp (+92 315 5449778) for a replacement or refund.'
  },
  {
    question: 'Can I order directly on WhatsApp?',
    answer: 'Yes! Every product card, product details view, and your shopping cart includes a green "Order on WhatsApp" / "Checkout via WhatsApp" button that formats your exact items, weights, quantities, and delivery details directly for our team.'
  }
];
