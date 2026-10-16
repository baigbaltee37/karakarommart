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

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'almonds',
    name: 'Almonds',
    urduName: 'بادام (Badam)',
    slug: 'almonds',
    image: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=700&q=80',
    description: 'Crisp Kagzi mountain almonds and royal sweet Giri from Gilgit-Baltistan orchards.',
  },
  {
    id: 'pistachios',
    name: 'Pistachios',
    urduName: 'پستہ (Pista)',
    slug: 'pistachios',
    image: 'https://images.unsplash.com/photo-1525904097878-94fb15835963?auto=format&fit=crop&w=700&q=80',
    description: 'Naturally smiling pistachios, roasted with Himalayan pink salt or raw emerald kernels.',
  },
  {
    id: 'cashews',
    name: 'Cashews',
    urduName: 'کاجو (Kaju)',
    slug: 'cashews',
    image: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=700&q=80',
    description: 'Jumbo W180 and W240 buttery cashews, gently roasted for exquisite crunch.',
  },
  {
    id: 'walnuts',
    name: 'Walnuts',
    urduName: 'اخروٹ (Akhrot)',
    slug: 'walnuts',
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=700&q=80',
    description: 'Soft-shell Skardu walnuts and pure snow-white two-half kernels packed with Omega-3.',
  },
  {
    id: 'dates',
    name: 'Dates',
    urduName: 'کھجور (Khajoor)',
    slug: 'dates',
    image: 'https://images.unsplash.com/photo-1596797882870-8c33deeac224?auto=format&fit=crop&w=700&q=80',
    description: 'Luscious Sindh Aseel dates and holy Madinah Ajwa dates rich in natural energy.',
  },
  {
    id: 'raisins',
    name: 'Raisins',
    urduName: 'کشمش (Kishmish)',
    slug: 'raisins',
    image: 'https://images.unsplash.com/photo-1589135233689-d49914b181b5?auto=format&fit=crop&w=700&q=80',
    description: 'Golden Sundarkhani and Balochistan black sun-dried seedless raisins.',
  },
  {
    id: 'figs',
    name: 'Figs',
    urduName: 'انجیر (Injeer)',
    slug: 'figs',
    image: 'https://images.unsplash.com/photo-1599818804918-0902c1f96408?auto=format&fit=crop&w=700&q=80',
    description: 'Sun-ripened soft dried garland figs full of sweet crunch and beneficial iron.',
  },
  {
    id: 'dried-apricots',
    name: 'Dried Apricots',
    urduName: 'خشک خوبانی (Khubani)',
    slug: 'dried-apricots',
    image: 'https://images.unsplash.com/photo-1628174542289-5f212fb9c3b1?auto=format&fit=crop&w=700&q=80',
    description: 'World-renowned Hunza organic apricots sun-dried in clean Karakoram mountain air.',
  },
  {
    id: 'mixed-dry-fruits',
    name: 'Mixed Dry Fruits',
    urduName: 'مکس ڈرائی فروٹس',
    slug: 'mixed-dry-fruits',
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=700&q=80',
    description: 'Signature mountain trail mixes, superfood nut assortments, and Chilgoza blends.',
  },
  {
    id: 'premium-gift-boxes',
    name: 'Premium Gift Boxes',
    urduName: 'پریمیم گفٹ باکسز',
    slug: 'premium-gift-boxes',
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=700&q=80',
    description: 'Royal velvet cases, walnut wood chests, and festive hampers for weddings & corporate gifting.',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-hunza-apricots',
    name: 'Hunza Organic Sun-Dried Apricots',
    urduName: 'ہنزہ کی دیسی خوبانی',
    slug: 'hunza-organic-dried-apricots',
    categories: ['dried-apricots', 'mixed-dry-fruits'],
    description: 'Harvested from century-old family orchards in Karimabad & Nagar Valley, watered by pristine Karakoram glaciers. Sun-dried naturally on stone terraces without chemical sulfites. Tender, deeply flavorful, with a pleasant natural sweetness.',
    origin: 'Hunza Valley, Gilgit-Baltistan',
    harvestSeason: 'Late Summer 2026',
    shelfLife: '12 Months',
    storageInfo: 'Store in an airtight container in a cool, dry place away from direct sunlight.',
    images: [
      'https://images.unsplash.com/photo-1628174542289-5f212fb9c3b1?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1596797882870-8c33deeac224?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Pouch', price: 650, stock: 45, inStock: true },
      { weight: '500g', label: '500 g Fresh Box', price: 1200, stock: 32, inStock: true },
      { weight: '1kg', label: '1 kg Saver Pack', price: 2300, stock: 20, inStock: true },
    ],
    rating: 4.9,
    reviewCount: 84,
    isBestSeller: true,
    isFeatured: true,
    isOrganic: true,
    tasteProfile: 'Naturally Sweet & Tart, Soft Texture'
  },
  {
    id: 'prod-kagzi-almonds',
    name: 'Gilgit Kagzi Soft-Shell Mountain Almonds',
    urduName: 'گلگت کاغذی بادام',
    slug: 'gilgit-kagzi-soft-shell-almonds',
    categories: ['almonds'],
    description: 'Thin-shell mountain almonds you can easily crack with your bare hands. Renowned across Pakistan for their abundant natural almond oil content, sweet aroma, and brain-nourishing nutrients.',
    origin: 'Gilgit & Ghizer District',
    harvestSeason: 'Autumn 2026',
    shelfLife: '12 Months',
    storageInfo: 'Keep in a tightly sealed container in ambient temperature.',
    images: [
      'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Eco Bag', price: 750, stock: 55, inStock: true },
      { weight: '500g', label: '500 g Tub', price: 1450, stock: 40, inStock: true },
      { weight: '1kg', label: '1 kg Value Pack', price: 2800, stock: 28, inStock: true },
    ],
    rating: 4.85,
    reviewCount: 62,
    isBestSeller: true,
    isFeatured: true,
    isOrganic: true,
    tasteProfile: 'Crisp, Buttery, Rich Natural Oil'
  },
  {
    id: 'prod-chilgoza-pinenuts',
    name: 'Imperial Roasted Chilgoza Pine Nuts',
    urduName: 'شاہی جلغوزہ فرائیڈ',
    slug: 'imperial-roasted-chilgoza-pine-nuts',
    categories: ['mixed-dry-fruits', 'almonds'],
    description: 'Wild-harvested pine nuts from the high elevation evergreen forests of northern Pakistan and the Suleiman range. Lightly wood-fire roasted in their outer parchment. Exceptional creaminess, buttery finish, and rare mountain richness.',
    origin: 'Waziristan / Koh-e-Suleiman',
    harvestSeason: 'Winter 2026',
    shelfLife: '9 Months',
    storageInfo: 'Store in airtight glass or refrigerate in warm weather to protect delicate oils.',
    images: [
      'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Royal Pouch', price: 2800, stock: 20, inStock: true },
      { weight: '500g', label: '500 g Gift Box', price: 5400, stock: 15, inStock: true },
      { weight: '1kg', label: '1 kg Master Pack', price: 10500, stock: 8, inStock: true },
    ],
    rating: 5.0,
    reviewCount: 41,
    isBestSeller: true,
    isFeatured: true,
    specialOfferDiscount: 5,
    tasteProfile: 'Velvety, Toasted Pine, Decadent Creaminess'
  },
  {
    id: 'prod-skardu-walnut-kernels',
    name: 'Skardu Snow-White Walnut Halves (Akhrot Giri)',
    urduName: 'سکردو اخروٹ گری',
    slug: 'skardu-snow-white-walnut-kernels',
    categories: ['walnuts'],
    description: 'Hand-cracked two-half kernels of pristine mountain walnuts from Baltistan. Zero bitterness, pure creamy texture, naturally loaded with brain-boosting plant Omega-3 DHA acids.',
    origin: 'Shigar & Skardu, Baltistan',
    harvestSeason: 'Autumn 2026',
    shelfLife: '10 Months',
    storageInfo: 'Store in airtight jars in a cool pantry or refrigerator after opening.',
    images: [
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Pouch', price: 850, stock: 35, inStock: true },
      { weight: '500g', label: '500 g Container', price: 1650, stock: 30, inStock: true },
      { weight: '1kg', label: '1 kg Box', price: 3150, stock: 18, inStock: true },
    ],
    rating: 4.9,
    reviewCount: 57,
    isBestSeller: true,
    isFeatured: true,
    isOrganic: true,
    tasteProfile: 'Nutty, Sweet, Non-bitter'
  },
  {
    id: 'prod-roasted-pistachio',
    name: 'Peshawar Salted Mountain Pistachios',
    urduName: 'نمکین پستہ',
    slug: 'peshawar-salted-mountain-pistachios',
    categories: ['pistachios'],
    description: 'Grade-A jumbo open pistachios gently roasted with fine Himalayan pink crystal salt. Crackling shell, vibrant green kernel, and deeply satisfying savory crunch.',
    origin: 'Balochistan / KPK Border Orchards',
    harvestSeason: 'Autumn 2026',
    shelfLife: '12 Months',
    storageInfo: 'Airtight packaging preserves optimum crispness.',
    images: [
      'https://images.unsplash.com/photo-1525904097878-94fb15835963?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Jar', price: 1150, stock: 40, inStock: true },
      { weight: '500g', label: '500 g Resealable Pack', price: 2200, stock: 28, inStock: true },
      { weight: '1kg', label: '1 kg Family Pack', price: 4200, stock: 19, inStock: true },
    ],
    rating: 4.8,
    reviewCount: 49,
    isBestSeller: false,
    isFeatured: true,
    tasteProfile: 'Savory, Pink Salted, Crisp'
  },
  {
    id: 'prod-king-cashews',
    name: 'Jumbo King Cashews W180 (Lightly Roasted)',
    urduName: 'جمبو شاہی کاجو',
    slug: 'jumbo-king-cashews-w180',
    categories: ['cashews'],
    description: 'The largest commercial cashew grading available: unbroken, golden-roasted kernels with delicate crunch and naturally sweet milky richness. Free of artificial colors and preservatives.',
    origin: 'Selected Tropical Harvest',
    harvestSeason: 'All Year Fresh',
    shelfLife: '10 Months',
    storageInfo: 'Store in airtight jar in cool cabinet.',
    images: [
      'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Box', price: 950, stock: 50, inStock: true },
      { weight: '500g', label: '500 g Tub', price: 1850, stock: 35, inStock: true },
      { weight: '1kg', label: '1 kg Bulk Pouch', price: 3500, stock: 22, inStock: true },
    ],
    rating: 4.95,
    reviewCount: 73,
    isBestSeller: true,
    isFeatured: true,
    tasteProfile: 'Buttery, Sweet, Mild Crunch'
  },
  {
    id: 'prod-sukkur-aseel-dates',
    name: 'Sindh Royal Aseel Dates (Selected Grade)',
    urduName: 'سندھ کی اصیل کھجور',
    slug: 'sindh-royal-aseel-dates',
    categories: ['dates'],
    description: 'Pakistan’s crown date variety grown in the historic date palms of Khairpur Mirs and Sukkur. Naturally caramel-like, soft, chewy, and rich in dietary potassium.',
    origin: 'Khairpur Mirs, Sindh',
    harvestSeason: 'Summer 2026',
    shelfLife: '12 Months',
    storageInfo: 'Room temperature or refrigerator for extended freshness.',
    images: [
      'https://images.unsplash.com/photo-1596797882870-8c33deeac224?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1628174542289-5f212fb9c3b1?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Box', price: 450, stock: 80, inStock: true },
      { weight: '500g', label: '500 g Vacuum Pack', price: 800, stock: 60, inStock: true },
      { weight: '1kg', label: '1 kg Box', price: 1500, stock: 45, inStock: true },
    ],
    rating: 4.75,
    reviewCount: 38,
    isBestSeller: false,
    isFeatured: false,
    isOrganic: true,
    tasteProfile: 'Caramel, Molasses, Tender Chew'
  },
  {
    id: 'prod-madinah-ajwa-dates',
    name: 'Premium Madinah Ajwa Dates',
    urduName: 'عجوہ کھجور مدینہ منورہ',
    slug: 'premium-madinah-ajwa-dates',
    categories: ['dates'],
    description: 'Directly sourced authentic Ajwa dates with their characteristic matte dark color, delicate fine white lines, and firm yet tender texture. Blessed heritage and wellness staple across Muslim households.',
    origin: 'Madinah Munawwarah (Direct Import)',
    harvestSeason: 'Fresh Harvest 2026',
    shelfLife: '12 Months',
    storageInfo: 'Store in an airtight container away from heat.',
    images: [
      'https://images.unsplash.com/photo-1596797882870-8c33deeac224?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Luxury Box', price: 1600, stock: 25, inStock: true },
      { weight: '500g', label: '500 g Gold Box', price: 3100, stock: 20, inStock: true },
      { weight: '1kg', label: '1 kg Royal Pack', price: 5900, stock: 12, inStock: true },
    ],
    rating: 5.0,
    reviewCount: 52,
    isBestSeller: true,
    isFeatured: true,
    tasteProfile: 'Fruity, Raisiny, Subtle Prune Undertones'
  },
  {
    id: 'prod-sundarkhani-raisins',
    name: 'Quetta Golden Sundarkhani Raisins',
    urduName: 'کوئٹہ سندرخانی کشمش',
    slug: 'quetta-golden-sundarkhani-raisins',
    categories: ['raisins'],
    description: 'Celebrated long-grain green and golden raisins sun-dried from seedless Balochistan grapes. Soft and plump with no added sugars or sulfur fumes.',
    origin: 'Chaman & Quetta Valleys, Balochistan',
    harvestSeason: 'Autumn 2026',
    shelfLife: '12 Months',
    storageInfo: 'Store in airtight pouch away from humidity.',
    images: [
      'https://images.unsplash.com/photo-1589135233689-d49914b181b5?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1628174542289-5f212fb9c3b1?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Pouch', price: 480, stock: 65, inStock: true },
      { weight: '500g', label: '500 g Pack', price: 900, stock: 45, inStock: true },
      { weight: '1kg', label: '1 kg Saver Bag', price: 1700, stock: 35, inStock: true },
    ],
    rating: 4.8,
    reviewCount: 31,
    isBestSeller: false,
    isFeatured: false,
    tasteProfile: 'Mild Floral, Honey Sweet, Juicy'
  },
  {
    id: 'prod-garland-figs',
    name: 'Organic Mountain Garland Figs (Injeer)',
    urduName: 'خالص پہاڑی انجیر',
    slug: 'organic-mountain-garland-figs',
    categories: ['figs'],
    description: 'Traditional string-threaded sun-dried figs harvested at peak ripeness. Golden amber tone, delightful crunchy interior seeds, and packed with digestive fiber and iron.',
    origin: 'Quetta & Kalat Foothills',
    harvestSeason: 'Late Summer 2026',
    shelfLife: '10 Months',
    storageInfo: 'Keep in a cool dry pantry or refrigerator.',
    images: [
      'https://images.unsplash.com/photo-1599818804918-0902c1f96408?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1589135233689-d49914b181b5?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Garland', price: 890, stock: 40, inStock: true },
      { weight: '500g', label: '500 g Tub', price: 1700, stock: 30, inStock: true },
      { weight: '1kg', label: '1 kg Box', price: 3250, stock: 15, inStock: true },
    ],
    rating: 4.85,
    reviewCount: 29,
    isBestSeller: false,
    isFeatured: true,
    isOrganic: true,
    tasteProfile: 'Deep Honey, Fig Jam Sweetness, Seed Crunch'
  },
  {
    id: 'prod-karakoram-trail-blend',
    name: 'Karakoram 7-Nut Royal Trail Blend',
    urduName: 'شاہی قراقرم مکس میوہ جات',
    slug: 'karakoram-7-nut-royal-trail-blend',
    categories: ['mixed-dry-fruits'],
    description: 'Our house signature master blend combining Gilgit Almonds, Skardu Walnuts, Jumbo Cashews, Salted Pistachios, Sundarkhani Raisins, Hunza Apricot slices, and organic pumpkin seeds in balanced proportions.',
    origin: 'Hand-blended in Rawalpindi / Gilgit Hub',
    harvestSeason: 'Current Fresh Batch',
    shelfLife: '9 Months',
    storageInfo: 'Reseal airtight container after opening.',
    images: [
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Pouch', price: 980, stock: 60, inStock: true },
      { weight: '500g', label: '500 g Canister', price: 1890, stock: 45, inStock: true },
      { weight: '1kg', label: '1 kg Master Pack', price: 3600, stock: 30, inStock: true },
    ],
    rating: 4.95,
    reviewCount: 96,
    isBestSeller: true,
    isFeatured: true,
    tasteProfile: 'Harmonious Sweet & Savory, High Protein'
  },
  {
    id: 'prod-k2-imperial-velvet-box',
    name: 'The K2 Imperial Velvet Gift Hamper',
    urduName: 'کے ٹو شاہی مخملی گفٹ باکس',
    slug: 'k2-imperial-velvet-gift-hamper',
    categories: ['premium-gift-boxes', 'mixed-dry-fruits'],
    description: 'A masterpiece of Pakistani hospitality. Deep forest-green velvet rigid chest with gold-embossed filigree, housing 6 distinct crystal-sealed compartments of Chilgoza, Jumbo Cashews, Gilgit Badam, Royal Pista, Skardu Akhrot, and Madinah Ajwa dates. Includes personalized greeting card.',
    origin: 'Curated by KARAKAROM MART Studio',
    harvestSeason: 'Freshly Assembled to Order',
    shelfLife: '9 Months',
    storageInfo: 'Keep in ambient air-conditioned space.',
    images: [
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1525904097878-94fb15835963?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '500g', label: '500 g 4-Compartment Velvet', price: 3800, stock: 20, inStock: true },
      { weight: '1kg', label: '1 kg 6-Compartment Imperial', price: 6500, stock: 15, inStock: true },
      { weight: '1.5kg', label: '1.5 kg Royal Sovereign Chest', price: 8900, stock: 8, inStock: true },
    ],
    rating: 5.0,
    reviewCount: 38,
    isBestSeller: true,
    isFeatured: true,
    specialOfferDiscount: 10,
    tasteProfile: 'Exquisite Selection of Northern Pakistan’s Finest'
  },
  {
    id: 'prod-hunza-carved-chest',
    name: 'Hunza Heritage Artisanal Wooden Chest',
    urduName: 'ہنزہ روایتی لکڑی کا گفٹ باکس',
    slug: 'hunza-heritage-artisanal-wooden-chest',
    categories: ['premium-gift-boxes', 'walnuts'],
    description: 'Solid walnut-wood handcrafted chest etched with traditional northern geometry by Karakoram woodworkers. Packed with 4 sealed 250g brass-label jars of mountain dry fruits.',
    origin: 'Handcarved in Altit / Hunza',
    harvestSeason: 'Artisan Crafted',
    shelfLife: '12 Months',
    storageInfo: 'Keepsake chest designed for lifetime reuse.',
    images: [
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '500g', label: '500 g 2-Jar Chest', price: 4200, stock: 12, inStock: true },
      { weight: '1kg', label: '1 kg 4-Jar Masterpiece Chest', price: 7200, stock: 9, inStock: true },
    ],
    rating: 4.95,
    reviewCount: 24,
    isBestSeller: false,
    isFeatured: true,
    tasteProfile: 'Collector’s Keepsake filled with Mountain Harvest'
  },
  {
    id: 'prod-black-kishmish',
    name: 'Balochistan Organic Black Raisins (Kala Mawa)',
    urduName: 'کالا میوہ کشمش',
    slug: 'balochistan-organic-black-raisins',
    categories: ['raisins'],
    description: 'Sun-dried seedless black grapes from mountain foothills of Balochistan. Renowned for improving hemoglobin levels, soothing fatigue, and baking richness.',
    origin: 'Pishin Valley, Balochistan',
    harvestSeason: 'Autumn 2026',
    shelfLife: '12 Months',
    storageInfo: 'Store in airtight pouch in cool room.',
    images: [
      'https://images.unsplash.com/photo-1589135233689-d49914b181b5?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Pouch', price: 420, stock: 50, inStock: true },
      { weight: '500g', label: '500 g Pack', price: 780, stock: 40, inStock: true },
      { weight: '1kg', label: '1 kg Saver Bag', price: 1480, stock: 25, inStock: true },
    ],
    rating: 4.8,
    reviewCount: 19,
    isBestSeller: false,
    isFeatured: false,
    tasteProfile: 'Deep Berry, Mild Tannic Sweetness'
  },
  {
    id: 'prod-emerald-pistachio-kernels',
    name: 'Raw Emerald Pistachio Kernels (Pista Giri)',
    urduName: 'خام سبز پستہ گری',
    slug: 'raw-emerald-pistachio-kernels',
    categories: ['pistachios'],
    description: 'Shelled 100% pure unsalted, non-roasted vivid emerald pistachio slivers. Essential for Pakistani gourmet culinary traditions: Shahi Halwa, Kheer, and artisanal bakery.',
    origin: 'Northern Border Valleys',
    harvestSeason: 'Autumn 2026',
    shelfLife: '9 Months',
    storageInfo: 'Refrigerate after opening to preserve bright green color and oils.',
    images: [
      'https://images.unsplash.com/photo-1525904097878-94fb15835963?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { weight: '250g', label: '250 g Vacuum Pouch', price: 1350, stock: 30, inStock: true },
      { weight: '500g', label: '500 g Jar', price: 2600, stock: 22, inStock: true },
      { weight: '1kg', label: '1 kg Pack', price: 4950, stock: 12, inStock: true },
    ],
    rating: 4.9,
    reviewCount: 22,
    isBestSeller: false,
    isFeatured: false,
    tasteProfile: 'Clean, Raw Pistachio Sweetness, Silky Texture'
  }
];

export const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Brigadier (R) Tariq Mahmood',
    city: 'Islamabad (F-7)',
    productName: 'Gilgit Kagzi Mountain Almonds',
    rating: 5,
    date: '28 September 2026',
    comment: 'The quality of these Kagzi Badam reminds me of my postings in Gilgit. You can crack them between two fingers and the oil content is remarkable. Delivered in Islamabad within 24 hours via Trax. Truly dependable brand.',
    verifiedPurchase: true
  },
  {
    id: 'rev-2',
    author: 'Dr. Ayesha Siddiqui',
    city: 'Karachi (DHA Phase 6)',
    productName: 'Hunza Organic Sun-Dried Apricots',
    rating: 5,
    date: '02 October 2026',
    comment: 'Most dry fruit shops in Karachi sell apricots treated with sulphur fumes which smell strange. KARAKAROM MART sent 100% natural, sweet, sun-dried Hunza apricots with the authentic edible kernels. My parents are delighted.',
    verifiedPurchase: true
  },
  {
    id: 'rev-3',
    author: 'Hamza Farooq',
    city: 'Lahore (Gulberg III)',
    productName: 'The K2 Imperial Velvet Gift Hamper',
    rating: 5,
    date: '05 October 2026',
    comment: 'Ordered 8 hampers for corporate Eid & wedding gifts in Lahore. The emerald velvet box with gold accents looks genuinely royal. Every single dry fruit compartment was fresh and crunchy without broken pieces.',
    verifiedPurchase: true
  },
  {
    id: 'rev-4',
    author: 'Maryam Bilal',
    city: 'Peshawar (University Town)',
    productName: 'Skardu Snow-White Walnut Halves',
    rating: 5,
    date: '08 October 2026',
    comment: 'Zero bitter aftertaste, which is very hard to find with walnut kernels. Fresh snow-white halves intact. Cash on delivery was seamless.',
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
    bannerSubtitle: 'Enjoy 10% instant off on select premium gift hampers and signature blends with code KARAKORAM10',
    couponCode: 'KARAKORAM10',
    discountPercent: 10,
  },
  contact: {
    phone: '+92 300 8594210',
    whatsapp: '+92 300 8594210',
    email: 'info@karakarommart.com',
    address: 'Karakoram Highway Hub, Gilgit / Distribution Centre: Sector I-9, Islamabad, Pakistan',
    workingHours: 'Mon - Sat: 9:00 AM - 9:00 PM PKT',
  }
};

export const FAQ_ITEMS = [
  {
    question: 'How do you guarantee freshness and mountain authenticity?',
    answer: 'We harvest and procure our dry fruits directly from certified family orchards and cooperatives in Hunza, Gilgit, Skardu, and Balochistan. Our produce is packed in food-grade, nitrogen-flushed or multi-layer airtight zipper bags at our high-altitude hub to lock in natural mountain oils, aroma, and crispness.'
  },
  {
    question: 'What are the delivery charges and delivery times across Pakistan?',
    answer: 'We ship nationwide using trusted courier partners (TCS, Leopards Courier, and Trax). Delivery is Rs. 250 flat across Pakistan, or completely FREE on orders over Rs. 3,500. Major cities (Islamabad, Rawalpindi, Lahore, Karachi, Peshawar) receive deliveries in 2 to 3 working days. Other cities and remote areas take 3 to 5 business days.'
  },
  {
    question: 'Do you offer Cash on Delivery (COD)?',
    answer: 'Yes! Cash on Delivery is available for 100% of Pakistani cities and tehsils. You only pay the courier when your sealed package arrives at your doorstep. We also accommodate direct bank transfers upon customer request.'
  },
  {
    question: 'Can I select different package weight variants for a product?',
    answer: 'Yes, almost every product is offered in multiple weights: 250 grams (ideal for tasting and small households), 500 grams (standard family pack), and 1 kg (value bulk saver pack). Prices update automatically when you switch weights.'
  },
  {
    question: 'What is your return and satisfaction policy?',
    answer: 'We provide a 7-day no-questions-asked fresh quality guarantee. If any dry fruit does not meet your expectations for freshness, aroma, or crispness, simply message our WhatsApp support (+92 300 8594210) for an immediate replacement or full refund.'
  },
  {
    question: 'Do you provide corporate and wedding gift box customization?',
    answer: 'Yes! We specialize in custom-branded wooden chests and luxury velvet boxes for corporate Eid gifts, weddings, and executive delegations. Contact us directly via WhatsApp or phone for bespoke orders.'
  }
];
