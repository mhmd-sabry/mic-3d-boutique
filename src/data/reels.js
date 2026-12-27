/**
 * Real Mic Boutique catalog mapped directly to the 3D U-shaped store walls.
 * Each item has:
 *  - wall: 'right' | 'back' | 'left'
 *  - wallU / wallV: normalized position on the wall image (u: 0 left -> 1 right, v: 0 bottom -> 1 top)
 *  - pinLabel: short label shown on the floating 3D shelf hotspot
 */
const NOW = Date.now();
const MIN = 60 * 1000;
const HR = 60 * MIN;

export const REELS = [
  {
    id: 'gold-necklaces',
    index: '01',
    categoryKey: 'jewelry',
    wall: 'right',
    wallU: 0.25,
    wallV: 0.65,
    pinLabel: { ar: 'سلاسل دهبي', en: 'Gold Chains' },
    createdAt: NOW - 8 * MIN,
    image: './media/products/necklaces.jpg',
    video: null,
    duration: '0:18',
    durationSec: 18,
    accentHex: '#FA1A92',
    accentRgb: [0.98, 0.102, 0.573],
    priceUsd: 4.5, // ~220 EGP
    likes: 1240,
    reposts: 48,
    creator: {
      handle: '@mic.store',
      initials: 'MC',
      role: { ar: 'بوتيك Mic الرسمي', en: 'Official Mic Boutique' }
    },
    category: { ar: 'سلاسل وإكسسوارات', en: 'Jewelry' },
    title: { ar: 'سلاسل وأساور ستانلس دهبي', en: 'Gold Stainless Necklaces' },
    productName: { ar: 'سلسلة أدوار ستانلس ضد الصدأ', en: 'Layered Anti-Tarnish Necklace' },
    stock: { ar: 'متوفر · جدار اليمين', en: 'In Stock · Right Wall' },
    caption: {
      ar: 'تشكيلة سلاسل أدوار وأساور وحلقان دهبي وفضي متاحة دلوقتي على جدار اليمين داخل Mic.',
      en: 'Fresh gold & silver layered chains, hoops, and bangles on the Right Wall at Mic.'
    },
    tags: {
      ar: ['#سلاسل', '#إكسسوارات', '#Mic'],
      en: ['#Necklaces', '#Jewelry', '#Mic']
    },
    variants: [
      { id: 'gold', label: { ar: 'دهبي', en: 'Gold' }, priceDelta: 0 },
      { id: 'silver', label: { ar: 'فضي', en: 'Silver' }, priceDelta: 0 },
      { id: 'set', label: { ar: 'طقم كامل', en: 'Full Set' }, priceDelta: 2.5 }
    ],
    comments: [
      {
        author: '@salma.m',
        time: { ar: 'منذ ٥ د', en: '5m ago' },
        text: { ar: 'الزوم على السلاسل تحفة أكنّي واقفة قدام الستاند فعلاً! ❤️', en: 'Zooming straight into the jewelry board feels so real!' }
      }
    ]
  },
  {
    id: 'stanley-mugs',
    index: '02',
    categoryKey: 'mugs',
    wall: 'right',
    wallU: 0.89,
    wallV: 0.72,
    pinLabel: { ar: 'مجات وزمزميات', en: 'Mugs & Bottles' },
    createdAt: NOW - 35 * MIN,
    image: './media/products/mugs.jpg',
    video: null,
    duration: '0:22',
    durationSec: 22,
    accentHex: '#FA1A92',
    accentRgb: [0.98, 0.102, 0.573],
    priceUsd: 6.9, // ~340 EGP
    likes: 980,
    reposts: 32,
    creator: {
      handle: '@mic.store',
      initials: 'MC',
      role: { ar: 'بوتيك Mic الرسمي', en: 'Official Mic Boutique' }
    },
    category: { ar: 'مجات وهدايا', en: 'Mugs & Gifts' },
    title: { ar: 'مجات حرارية وزمزميات ستانلي', en: 'Thermal Mugs & Bottles' },
    productName: { ar: 'مج حراري ومطارة ستانلي بألوان باستيل', en: 'Pastel Thermal Tumbler & Bottle' },
    stock: { ar: 'وصل حديثاً · ألوان جديدة', en: 'Just Arrived · New Colors' },
    caption: {
      ar: 'مجات ستانلي وزمزميات أطفال بشخصيات كرتون تحفظ الحرارة والبرودة — موجودة أعلى جدار اليمين.',
      en: 'Colorful insulated tumblers & character bottles — displayed on the upper Right Wall.'
    },
    tags: {
      ar: ['#مجات', '#زمزميات', '#هدايا'],
      en: ['#Tumblers', '#Mugs', '#Gifts']
    },
    variants: [
      { id: 'pink', label: { ar: 'بينك باستيل', en: 'Pastel Pink' }, priceDelta: 0 },
      { id: 'blue', label: { ar: 'أزرق × برتقالي', en: 'Blue / Coral' }, priceDelta: 0 },
      { id: 'kids', label: { ar: 'زمزمية أطفال', en: 'Kids Bottle' }, priceDelta: -1.5 }
    ],
    comments: []
  },
  {
    id: 'designer-sunglasses',
    index: '03',
    categoryKey: 'eyewear',
    wall: 'back',
    wallU: 0.22,
    wallV: 0.66,
    pinLabel: { ar: 'نظارات شمس', en: 'Sunglasses' },
    createdAt: NOW - 2 * HR,
    image: './media/products/sunglasses.jpg',
    video: null,
    duration: '0:20',
    durationSec: 20,
    accentHex: '#FA1A92',
    accentRgb: [0.98, 0.102, 0.573],
    priceUsd: 7.9, // ~390 EGP
    likes: 2150,
    reposts: 84,
    creator: {
      handle: '@mic.store',
      initials: 'MC',
      role: { ar: 'بوتيك Mic الرسمي', en: 'Official Mic Boutique' }
    },
    category: { ar: 'نظارات شمس', en: 'Eyewear' },
    title: { ar: 'تشكيلة نظارات شمس UV400', en: 'UV400 Sunglasses Wall' },
    productName: { ar: 'نظارة شمس فريم أبيض أو أسود كلاسيك', en: 'Classic Acetate UV400 Sunglasses' },
    stock: { ar: 'متوفر · جدار الوش', en: 'In Stock · Back Wall' },
    caption: {
      ar: 'أحدث موديلات نظارات الشمس الكلاسيك والكات-آي بحماية كاملة من الشمس — على الأرفف الذهبية في جدار الوش.',
      en: 'Curated cat-eye, oval & classic frames on the golden Back Wall shelves.'
    },
    tags: {
      ar: ['#نظارات', '#UV400', '#ترند'],
      en: ['#Sunglasses', '#Eyewear', '#Mic']
    },
    variants: [
      { id: 'black', label: { ar: 'أسود كلاسيك', en: 'Classic Black' }, priceDelta: 0 },
      { id: 'white', label: { ar: 'أبيض فريم', en: 'Ivory White' }, priceDelta: 0 },
      { id: 'brown', label: { ar: 'هافان بني', en: 'Tortoise Brown' }, priceDelta: 0 }
    ],
    comments: [
      {
        author: '@youssef_a',
        time: { ar: 'منذ ساعة', en: '1h ago' },
        text: { ar: 'النظارة الأوف-وايت فوق على الشمال موجودة لسه؟', en: 'Is the ivory white frame on the top shelf still in stock?' }
      }
    ]
  },
  {
    id: 'mens-wallets',
    index: '04',
    categoryKey: 'wallets',
    wall: 'back',
    wallU: 0.69,
    wallV: 0.74,
    pinLabel: { ar: 'محافظ رجالي', en: 'Men Wallets' },
    createdAt: NOW - 4 * HR,
    image: './media/products/wallets-men.jpg',
    video: null,
    duration: '0:16',
    durationSec: 16,
    accentHex: '#FA1A92',
    accentRgb: [0.98, 0.102, 0.573],
    priceUsd: 5.9, // ~290 EGP
    likes: 1630,
    reposts: 59,
    creator: {
      handle: '@mic.store',
      initials: 'MC',
      role: { ar: 'بوتيك Mic الرسمي', en: 'Official Mic Boutique' }
    },
    category: { ar: 'محافظ وهدايا', en: 'Wallets & Gifts' },
    title: { ar: 'محافظ جلد رجالي في علب هدايا', en: 'Boxed Leather Men Wallets' },
    productName: { ar: 'محفظة رجالي جلد فاخر مع علبة أنيقة', en: 'Gift-Boxed Leather Wallet' },
    stock: { ar: 'جاهزة للتغليف كهدية', en: 'Gift-Box Ready' },
    caption: {
      ar: 'محافظ رجالي جلد أسود وبني ومنقوش داخل علب فاخرة مناسبة جداً للهدايا — أعلى يمين جدار الوش.',
      en: 'Black, espresso & embossed men’s wallets presented in gift boxes on the upper Back Wall.'
    },
    tags: {
      ar: ['#محافظ', '#هدايا_رجالي', '#Mic'],
      en: ['#Wallets', '#Gifts', '#Mic']
    },
    variants: [
      { id: 'black', label: { ar: 'أسود سادة', en: 'Matte Black' }, priceDelta: 0 },
      { id: 'brown', label: { ar: 'بني منقوش', en: 'Brown Embossed' }, priceDelta: 0 }
    ],
    comments: []
  },
  {
    id: 'luxury-watches',
    index: '05',
    categoryKey: 'watches',
    wall: 'back',
    wallU: 0.71,
    wallV: 0.36,
    pinLabel: { ar: 'ساعات وأساور', en: 'Watches' },
    createdAt: NOW - 7 * HR,
    image: './media/products/watches.jpg',
    video: null,
    duration: '0:25',
    durationSec: 25,
    accentHex: '#FA1A92',
    accentRgb: [0.98, 0.102, 0.573],
    priceUsd: 9.9, // ~490 EGP
    likes: 2890,
    reposts: 112,
    creator: {
      handle: '@mic.store',
      initials: 'MC',
      role: { ar: 'بوتيك Mic الرسمي', en: 'Official Mic Boutique' }
    },
    category: { ar: 'ساعات', en: 'Watches' },
    title: { ar: 'ساعات هدايا وأساور أكليريك', en: 'Gift Watches & Bangles' },
    productName: { ar: 'ساعة كلاسيك في علبة هدايا فاخرة', en: 'Classic Gift-Boxed Watch' },
    stock: { ar: 'كمية محدودة · جدار الوش', en: 'Limited Pieces' },
    caption: {
      ar: 'ساعات رجالي وحريمي في علب خشب وقطيفة مع أساور ملونة — في قلب جدار الوش الذهبي.',
      en: 'Men’s & women’s watches in presentation boxes paired with statement bangles.'
    },
    tags: {
      ar: ['#ساعات', '#هدايا', '#Mic'],
      en: ['#Watches', '#GiftBox', '#Mic']
    },
    variants: [
      { id: 'gold', label: { ar: 'استيك دهبي', en: 'Gold Strap' }, priceDelta: 0 },
      { id: 'leather', label: { ar: 'استيك جلد', en: 'Leather Strap' }, priceDelta: 0 }
    ],
    comments: []
  },
  {
    id: 'pastel-clutches',
    index: '06',
    categoryKey: 'wallets',
    wall: 'back',
    wallU: 0.70,
    wallV: 0.14,
    pinLabel: { ar: 'كلتش حريمي', en: 'Clutches' },
    createdAt: NOW - 11 * HR,
    image: './media/products/clutches.jpg',
    video: null,
    duration: '0:19',
    durationSec: 19,
    accentHex: '#FA1A92',
    accentRgb: [0.98, 0.102, 0.573],
    priceUsd: 6.5, // ~320 EGP
    likes: 1420,
    reposts: 64,
    creator: {
      handle: '@mic.store',
      initials: 'MC',
      role: { ar: 'بوتيك Mic الرسمي', en: 'Official Mic Boutique' }
    },
    category: { ar: 'شنط ومحافظ', en: 'Clutches & Bags' },
    title: { ar: 'محافظ وكلتشات حريمي باستيل', en: 'Pastel Women Clutches' },
    productName: { ar: 'محفظة كلتش حريمي قفل معدني', en: 'Clasp Leather Women Clutch' },
    stock: { ar: '5 ألوان متاحة', en: '5 Colors Available' },
    caption: {
      ar: 'محافظ وكلتشات حريمي بألوان بينك وبيج ورمادي وموف وأسود — أسفل جدار الوش الذهبي.',
      en: 'Soft blush, cream, sage, lilac & black clasp clutches on the lower Back Wall.'
    },
    tags: {
      ar: ['#كلتش', '#محافظ_حريمي', '#باستيل'],
      en: ['#Clutches', '#Pastel', '#Mic']
    },
    variants: [
      { id: 'blush', label: { ar: 'بينك هادي', en: 'Blush Pink' }, priceDelta: 0 },
      { id: 'cream', label: { ar: 'كريمي', en: 'Cream' }, priceDelta: 0 },
      { id: 'sage', label: { ar: 'أخضر هادي', en: 'Sage Green' }, priceDelta: 0 }
    ],
    comments: []
  },
  {
    id: 'hair-bows',
    index: '07',
    categoryKey: 'hair',
    wall: 'left',
    wallU: 0.59,
    wallV: 0.64,
    pinLabel: { ar: 'توك وفيونكات', en: 'Bows & Clips' },
    createdAt: NOW - 16 * HR,
    image: './media/products/bows.jpg',
    video: null,
    duration: '0:17',
    durationSec: 17,
    accentHex: '#FA1A92',
    accentRgb: [0.98, 0.102, 0.573],
    priceUsd: 2.5, // ~120 EGP
    likes: 1870,
    reposts: 95,
    creator: {
      handle: '@mic.store',
      initials: 'MC',
      role: { ar: 'بوتيك Mic الرسمي', en: 'Official Mic Boutique' }
    },
    category: { ar: 'توك وإكسسوارات', en: 'Hair & Charms' },
    title: { ar: 'توك شعر وفيونكات وميداليات Mic', en: 'Hair Bows, Clips & Charms' },
    productName: { ar: 'باكيت توك فيونكات ستان / سكرانشي', en: 'Satin Bow & Scrunchie Set' },
    stock: { ar: 'متوفر · جدار الشمال', en: 'In Stock · Left Wall' },
    caption: {
      ar: 'أكبر تشكيلة توك فيونكات ستان وسكرانشي وميداليات شنط ومفاتيح كيوت — على جدار الشمال بالكامل.',
      en: 'Our signature wall of satin hair bows, pastel scrunchies, claw clips & cute bag charms.'
    },
    tags: {
      ar: ['#توك', '#فيونكات', '#ميداليات'],
      en: ['#HairBows', '#Scrunchies', '#Mic']
    },
    variants: [
      { id: 'bow', label: { ar: 'فيونكة ستان', en: 'Satin Bow' }, priceDelta: 0 },
      { id: 'scrunchie', label: { ar: 'سكرانشي', en: 'Scrunchie Pack' }, priceDelta: 0 },
      { id: 'charm', label: { ar: 'ميدالية شنطة', en: 'Bag Charm' }, priceDelta: 0.8 }
    ],
    comments: []
  },
  {
    id: 'winter-caps',
    index: '08',
    categoryKey: 'caps',
    wall: 'left',
    wallU: 0.12,
    wallV: 0.52,
    pinLabel: { ar: 'كابات وآيس كاب', en: 'Caps & Beanies' },
    createdAt: NOW - 26 * HR,
    image: './media/products/caps.jpg',
    video: null,
    duration: '0:21',
    durationSec: 21,
    accentHex: '#FA1A92',
    accentRgb: [0.98, 0.102, 0.573],
    priceUsd: 5.1, // ~250 EGP
    likes: 1120,
    reposts: 44,
    creator: {
      handle: '@mic.store',
      initials: 'MC',
      role: { ar: 'بوتيك Mic الرسمي', en: 'Official Mic Boutique' }
    },
    category: { ar: 'كابات وشتوي', en: 'Caps & Winter' },
    title: { ar: 'كابات وآيس كاب وسكارفات شتوي', en: 'Caps, Beanies & Scarves' },
    productName: { ar: 'كاب فرو / آيس كاب شتوي دافئ', en: 'Cozy Winter Cap & Beanie' },
    stock: { ar: 'تشكيلة الشتاء · جدار الشمال', en: 'Winter Drop · Left Wall' },
    caption: {
      ar: 'كابات فرو وكوردوري وآيس كاب أطفال وكبار وسكارفات ناعمة بألوان دافئة — أول ما تدخل على إيدك الشمال.',
      en: 'Shearling caps, ribbed beanies & soft winter scarves right by the Left Wall entrance.'
    },
    tags: {
      ar: ['#كابات', '#آيس_كاب', '#شتاء'],
      en: ['#Caps', '#Winter', '#Mic']
    },
    variants: [
      { id: 'beige', label: { ar: 'بيج كوردوري', en: 'Beige Corduroy' }, priceDelta: 0 },
      { id: 'black', label: { ar: 'أسود فرو', en: 'Black Fleece' }, priceDelta: 0 },
      { id: 'beanie', label: { ar: 'آيس كاب صوف', en: 'Knit Beanie' }, priceDelta: -1 }
    ],
    comments: []
  }
];
