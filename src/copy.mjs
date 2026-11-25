export const LANGUAGES = ['ar', 'en']

export const copy = {
  ar: {
    dir: 'rtl',
    locale: 'ar-SA',
    problem: {
      headline: ['لا يوجد تطبيق', 'يناسب احتياجات متجرك؟'],
      accent: 'متجرك؟',
      apps: ['تقارير عامة', 'نقاط ولاء', 'تنبيهات مخزون', 'رسائل واتساب', 'عروض وخصومات', 'سلات متروكة'],
      notAFit: 'لا يناسب',
      voiceover: 'لا يوجد تطبيق يناسب احتياجات متجرك؟',
    },
    describe: {
      headline: ['صِف ما يحتاجه', 'متجرك.'],
      accent: 'متجرك.',
      prompt: 'ابنِ لي تطبيق تقارير يعرض أكثر المنتجات مبيعًا هذا الشهر',
      button: 'أنشئ تطبيقي',
      chips: ['تطبيق تقارير مبيعات', 'برنامج ولاء ونقاط', 'متابعة المخزون'],
      voiceover: 'صِف ما يحتاجه متجرك بكلامك العادي.',
    },
    build: {
      headline: ['الذكاء الاصطناعي', 'يبنيه في دقائق.'],
      accent: 'في دقائق.',
      tasks: ['قراءة المبيعات والطلبات', 'تحليل الاتجاهات والمنتجات', 'توليد التوصيات الذكية', 'تصميم لوحة التقرير'],
      noCode: 'بلا كود',
      voiceover: 'والذكاء الاصطناعي يبنيه لك في دقائق، وبلا كود.',
    },
    result: {
      headline: ['مربوط ببيانات', 'متجرك على سلة.'],
      accent: 'سلة.',
      appName: 'بناي · المحلّل الذكي',
      live: 'مباشر',
      sources: ['المنتجات', 'الطلبات', 'العملاء'],
      stats: [
        { label: 'المبيعات', value: 128450, delta: '+١٢٪' },
        { label: 'الطلبات', value: 1240, delta: '+٨٪' },
        { label: 'متوسط السلة', value: 103, suffix: ' ر.س', delta: '+٥٪' },
      ],
      insight: { icon: '📦', text: '«عطر العود الملكي» سينفد خلال ٣ أيام بهذا المعدل.', action: 'اطلب كمية' },
      voiceover: 'مربوط مباشرةً ببيانات متجرك على سلة، ويخبرك كل يوم بما عليك فعله.',
    },
    endCard: {
      headline: ['حان الوقت ليكون', 'لمتجرك تطبيقه الخاص.'],
      accent: 'تطبيقه الخاص.',
      button: 'ابدأ الآن ←',
      site: 'bannai.tech',
      voiceover: 'بنّاي. حان الوقت ليكون لمتجرك تطبيقه الخاص.',
    },
  },
  en: {
    dir: 'ltr',
    locale: 'en-US',
    problem: {
      headline: ["Can't find the", 'right app?'],
      accent: 'right app?',
      apps: ['Generic reports', 'Loyalty points', 'Stock alerts', 'WhatsApp alerts', 'Offers', 'Abandoned carts'],
      notAFit: 'Not a fit',
      voiceover: "Can't find the right app for your store?",
    },
    describe: {
      headline: ['Describe what', 'your store needs.'],
      accent: 'needs.',
      prompt: 'Show me my best-selling products this month',
      button: 'Build my app',
      chips: ['Sales report', 'Loyalty points', 'Stock alerts'],
      voiceover: 'Just describe what your store needs, in plain words.',
    },
    build: {
      headline: ['AI builds it', 'in minutes.'],
      accent: 'in minutes.',
      tasks: [
        'Reading sales and orders',
        'Spotting trends and top products',
        'Writing smart recommendations',
        'Designing the dashboard',
      ],
      noCode: 'Zero code',
      voiceover: 'AI builds it for you in minutes. Zero code.',
    },
    result: {
      headline: ['Already hooked', 'up to Salla.'],
      accent: 'Salla.',
      appName: 'BannAi · Smart Analyst',
      live: 'Live',
      sources: ['Products', 'Orders', 'Customers'],
      stats: [
        { label: 'Revenue', value: 128450, delta: '+12%' },
        { label: 'Orders', value: 1240, delta: '+8%' },
        { label: 'Avg. order', value: 103, prefix: 'SAR ', delta: '+5%' },
      ],
      insight: { icon: '📦', text: 'Royal Oud Perfume sells out in 3 days at this pace.', action: 'Restock' },
      voiceover: 'It plugs straight into your Salla store, and tells you what to do next, every day.',
    },
    endCard: {
      headline: ['Your store deserves', 'an app of its own.'],
      accent: 'its own.',
      button: 'Get started →',
      site: 'bannai.tech',
      voiceover: 'BannAi. Your store deserves an app of its own.',
    },
  },
}

export const SCENE_KEYS = ['problem', 'describe', 'build', 'result', 'endCard']

export const voiceoverFile = (lang, sceneKey) => `audio/${lang}/vo-${sceneKey}.mp3`

export const MUSIC_FILE = 'audio/music.mp3'

export const SFX = {
  pop: { file: 'audio/sfx/pop.mp3', prompt: 'Short soft UI pop, warm wooden blip', seconds: 0.5 },
  thud: { file: 'audio/sfx/thud.mp3', prompt: 'Soft muted low UI error thud, gentle and short', seconds: 0.5 },
  typing: {
    file: 'audio/sfx/typing.mp3',
    prompt: 'Fast quiet typing on a modern laptop keyboard, close up, no room noise',
    seconds: 3,
  },
  click: { file: 'audio/sfx/click.mp3', prompt: 'Crisp single mouse click on a UI button', seconds: 0.5 },
  tick: { file: 'audio/sfx/tick.mp3', prompt: 'Light bright checkmark success tick, short UI sound', seconds: 0.5 },
  chime: { file: 'audio/sfx/chime.mp3', prompt: 'Warm soft notification chime, two gentle notes', seconds: 1 },
  whoosh: {
    file: 'audio/sfx/whoosh.mp3',
    prompt: 'Short smooth airy whoosh transition, clean and modern',
    seconds: 0.8,
  },
}

export const MUSIC_PROMPT =
  'Warm uplifting modern background music for a tech product ad, subtle Middle Eastern flavour with oud plucks ' +
  'and soft hand percussion over light electronic pop, optimistic and confident, steady 110 BPM, polished and ' +
  'minimal, instrumental, leaves room for a voiceover'
