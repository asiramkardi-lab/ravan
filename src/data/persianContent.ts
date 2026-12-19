import type {
  AffirmationItem,
  BreathingPreset,
  EstekharehRecord,
  HafezPoem,
  MentalHealthTip,
  MoodId,
  NavTab,
  SoundTrack,
  TriggerTag,
  WellnessPlanKind,
} from '../types';

export const ASSET_IMAGES = {
  heroGarden: '/src/assets/images/hero_persian_garden_1797682400052.jpg',
  sanctuaryArch: '/src/assets/images/sanctuary_courtyard_arch_1797685500259.jpg',
  morningTeaJournal: '/src/assets/images/morning_tea_journal_1797685502121.jpg',
  tehranRain: '/src/assets/images/sound_tehran_rain_1797682401077.jpg',
  grandmaSamovar: '/src/assets/images/sound_grandma_samovar_1797682401676.jpg',
  northernForest: '/src/assets/images/sound_northern_forest_1797682401688.jpg',
  hafezStill: '/src/assets/images/hafez_poetry_still_1797682404007.jpg',
  desertNight: '/src/assets/images/sound_desert_night_1797684338265.jpg',
  oceanWaves: '/src/assets/images/sound_ocean_waves_1797694327943.jpg',
  warmFireplace: '/src/assets/images/sound_warm_fireplace_1797694328722.jpg',
  calmBox: '/src/assets/images/calm_box_sanctuary_1797684336612.jpg',
  estekharehStill: '/src/assets/images/estekhareh_sanctuary_1797684337625.jpg',
} as const;

export const MOOD_OPTIONS: Array<{
  id: MoodId;
  label: string;
  shortDesc: string;
  score: number;
  colorClass: string;
  softBg: string;
  barColor: string;
}> = [
  {
    id: 'calm',
    label: 'آرام',
    shortDesc: 'سبک و متعادل',
    score: 4,
    colorClass: 'text-[#155249] dark:text-[#7CC4B4]',
    softBg: 'bg-[#E2EFEA] dark:bg-[#19302B]',
    barColor: 'bg-[#155249] dark:bg-[#7CC4B4]',
  },
  {
    id: 'tired',
    label: 'خسته',
    shortDesc: 'کم‌انرژی و نیاز به مکث',
    score: 2,
    colorClass: 'text-[#8C6429] dark:text-[#D9BA7C]',
    softBg: 'bg-[#F5ECD9] dark:bg-[#2C2418]',
    barColor: 'bg-[#9C7232] dark:bg-[#D9BA7C]',
  },
  {
    id: 'anxious',
    label: 'مضطرب',
    shortDesc: 'شلوغی ذهن و نگرانی',
    score: 1,
    colorClass: 'text-[#94473A] dark:text-[#E59D90]',
    softBg: 'bg-[#F7E9E5] dark:bg-[#32201C]',
    barColor: 'bg-[#B45D4E] dark:bg-[#E59D90]',
  },
  {
    id: 'numb',
    label: 'بی‌حس',
    shortDesc: 'گنگ و بی‌تفاوت',
    score: 2,
    colorClass: 'text-[#505E64] dark:text-[#A9BCC4]',
    softBg: 'bg-[#ECEEEB] dark:bg-[#20292B]',
    barColor: 'bg-[#667880] dark:bg-[#95AAB2]',
  },
];

export const TRIGGER_TAGS: TriggerTag[] = [
  'کار',
  'خواب',
  'خانواده',
  'خبر',
  'مالی',
  'مطالعه',
  'تنهایی',
  'پیاده‌روی',
];

export const BREATHING_PRESETS: BreathingPreset[] = [
  {
    id: '4-7-8',
    title: 'تنفس ۴-۷-۸',
    subtitle: 'کاهش سریع اضطراب و تپش قلب',
    contextTag: 'اضطراب روزمره',
    defaultCycles: 4,
    phases: [
      {label: 'دم آرام', seconds: 4, instruction: 'از بینی به‌آرامی نفس را داخل بکش'},
      {label: 'نگه‌دار', seconds: 7, instruction: 'شانه‌ها را رها کن و مکث کن'},
      {label: 'بازدم کامل', seconds: 8, instruction: 'از دهان آرام و پیوسته بیرون بده'},
    ],
  },
  {
    id: 'box-konkoor',
    title: 'تنفس مربعی تمرکز',
    subtitle: 'مناسب قبل از مطالعه و آزمون کنکور',
    contextTag: 'تمرکز و امتحان',
    defaultCycles: 5,
    phases: [
      {label: 'دم', seconds: 4, instruction: 'نفس عمیق تا پر شدن قفسه سینه'},
      {label: 'مکث بالا', seconds: 4, instruction: 'آرام و بی‌تنش نگه‌دار'},
      {label: 'بازدم', seconds: 4, instruction: 'هوا را آرام بیرون بفرست'},
      {label: 'مکث پایین', seconds: 4, instruction: 'یک لحظه در سکوت بمان'},
    ],
  },
  {
    id: 'sleep-soft',
    title: 'آرام‌سازی قبل از خواب',
    subtitle: 'رها کردن روز، آماده شدن برای خواب',
    contextTag: 'شب و بی‌خوابی',
    defaultCycles: 6,
    phases: [
      {label: 'دم کوتاه', seconds: 4, instruction: 'چشم‌ها را نیمه‌باز یا بسته کن'},
      {label: 'بازدم بلند', seconds: 6, instruction: 'اجازه بده سنگینی روز بیرون برود'},
    ],
  },
  {
    id: 'commute-open',
    title: 'تنفس با چشم باز',
    subtitle: 'مناسب مترو، صف نان یا پشت ترافیک',
    contextTag: 'در مسیر روزمره',
    defaultCycles: 5,
    phases: [
      {label: 'دم آرام', seconds: 3, instruction: 'نگاهت را روی یک نقطه آرام بگذار'},
      {label: 'بازدم آرام', seconds: 5, instruction: 'فک و شانه‌ها را شل کن'},
    ],
  },
];

export const SOUND_TRACKS: SoundTrack[] = [
  {
    id: 'rain',
    title: 'باران تهران',
    subtitle: 'باران ملایم روی شیشه پنجره در غروب',
    image: ASSET_IMAGES.tehranRain,
    accentNote: 'مناسب خواب و کاهش شلوغی ذهن',
  },
  {
    id: 'sea',
    title: 'موج‌های دریا',
    subtitle: 'رفت‌وآمد آرام موج روی ساحل در غروب طلایی',
    image: ASSET_IMAGES.oceanWaves,
    accentNote: 'مناسب رهایی از تنش و آرام‌سازی عمیق',
  },
  {
    id: 'forest',
    title: 'جنگل‌های شمال',
    subtitle: 'نسیم مه‌آلود لابه‌لای درختان هیرکانی',
    image: ASSET_IMAGES.northernForest,
    accentNote: 'مناسب تمرکز و مطالعه',
  },
  {
    id: 'fire',
    title: 'آتش و هیزُم',
    subtitle: 'گرمای آرام شعله و صدای ملایم سوختن چوب',
    image: ASSET_IMAGES.warmFireplace,
    accentNote: 'حس امنیت و دلگرمی شب‌های سرد',
  },
  {
    id: 'samovar',
    title: 'خانه مادربزرگ',
    subtitle: 'قل‌قل ملایم سماور و گرمای صبحگاهی',
    image: ASSET_IMAGES.grandmaSamovar,
    accentNote: 'حس آشنایی و امنیت کودکی',
  },
  {
    id: 'desert',
    title: 'شب کویر مرنجاب',
    subtitle: 'زمزمه عمیق و آرام شب‌های پرستاره',
    image: ASSET_IMAGES.desertNight,
    accentNote: 'مناسب ساعت ۳ صبح و بی‌خوابی',
  },
  {
    id: 'metro',
    title: 'ریتم آرام مسیر',
    subtitle: 'صدای یکنواخت و دور برای پوشاندن همهمه',
    accentNote: 'مناسب کار یا لحظات خستگی',
  },
];

export const SOUND_PRESET_MIXES: Array<{
  id: string;
  label: string;
  mix: Record<SoundTrack['id'], number>;
}> = [
  {id: 'tehran-cozy', label: 'باران و آتش', mix: {rain: 0.45, sea: 0, forest: 0, fire: 0.4, samovar: 0, desert: 0, metro: 0}},
  {id: 'sea-calm', label: 'ساحل و شب آرام', mix: {rain: 0, sea: 0.55, forest: 0, fire: 0, samovar: 0, desert: 0.25, metro: 0}},
  {id: 'grandma-tea', label: 'باران و سماور', mix: {rain: 0.5, sea: 0, forest: 0, fire: 0, samovar: 0.35, desert: 0, metro: 0}},
  {id: 'focus', label: 'تمرکز جنگل', mix: {rain: 0.2, sea: 0, forest: 0.6, fire: 0, samovar: 0, desert: 0, metro: 0}},
  {id: 'noise-mask', label: 'سکوت در همهمه', mix: {rain: 0.3, sea: 0.2, forest: 0, fire: 0, samovar: 0, desert: 0, metro: 0.35}},
];

export const DAILY_CALM_CARDS: Array<{title: string; line: string; tag: string}> = [
  {
    title: 'لازم نیست امروز همه‌چیز را حل کنی',
    line: 'بعضی روزها فقط نگه‌داشتن تعادل و یک نفس عمیق، خودش یک پیروزی کامل است.',
    tag: 'آرامش روزانه',
  },
  {
    title: 'اضطراب تو نشانه ضعفت نیست',
    line: 'ذهنت فقط سعی می‌کند از تو محافظت کند؛ با مهربانی به او بگو فعلاً در امنیتی.',
    tag: 'مهربانی با خود',
  },
  {
    title: 'مرز داشتن یعنی احترام به خودت',
    line: 'می‌توانی هم مؤدب باشی و هم بگویی الان ظرفیت این کار یا دیدار را ندارم.',
    tag: 'بدون رودربایستی',
  },
  {
    title: 'این هم می‌گذرد',
    line: 'هیچ ابر سنگینی برای همیشه یک‌جا نمانده است. فقط به همین یک ساعت پیش رو فکر کن.',
    tag: 'صبر و پذیرش',
  },
  {
    title: 'نمره یا نتیجه، تمام ارزش تو نیست',
    line: 'تلاش صادقانه تو ارزشمند است، حتی وقتی نتیجه دقیقاً شبیه تصور اولیه نمی‌شود.',
    tag: 'آرامش کنکور',
  },
  {
    title: 'شنیدن خبرهای بد، ظرفیت می‌خواهد',
    line: 'حق داری برای چند ساعت گوشی را کنار بگذاری؛ باخبر ماندن دائمی، قدرت عملت را کم می‌کند.',
    tag: 'اضطراب خبری',
  },
];

export const POSITIVE_AFFIRMATIONS: AffirmationItem[] = [
  {id: 'af1', category: 'آرامش', text: 'من در این لحظه کافی هستم و حق دارم کمی استراحت کنم.'},
  {id: 'af2', category: 'مرز سالم', text: 'نه گفتنِ مؤدبانه نشانه بی‌احترامی نیست؛ نشانه مراقبت از خودم است.'},
  {id: 'af3', category: 'پذیرش', text: 'لازم نیست همه چیز را همین امروز درست کنم؛ یک قدم کوچک هم کافی است.'},
  {id: 'af4', category: 'قدرت درونی', text: 'پیش از این هم روزهای سخت را پشت سر گذاشته‌ام؛ از این روز هم عبور می‌کنم.'},
  {id: 'af5', category: 'خودارزشمندی', text: 'ارزش من به تایید دیگران، نمره یا نتیجه یک آزمون محدود نمی‌شود.'},
  {id: 'af6', category: 'خواب و شب', text: 'امروز تمام شد؛ نگرانی‌های فردا را با خیال راحت به فردا می‌سپارم.'},
  {id: 'af7', category: 'مهربانی با خود', text: 'با خودم همان‌قدر صبور و مهربان صحبت می‌کنم که با یک دوست عزیز.'},
  {id: 'af8', category: 'امید', text: 'در آرامشِ کوچک همین دقیقه، فضا برای تصمیم‌های بهتر باز می‌شود.'},
];

export const COPING_CARDS: Array<{
  id: string;
  category: string;
  title: string;
  prompt: string;
  step: string;
}> = [
  {
    id: 'news',
    category: 'اضطراب خبری',
    title: 'وقتی خبر تلخ شنیده‌ای',
    prompt: 'این خبر را نمی‌توانم الان عوض کنم، اما می‌توانم این دو دقیقه را آرام‌تر نفس بکشم.',
    step: 'تا ۱ ساعت آینده صفحه خبرها را ببند و یک لیوان آب خنک بنوش.',
  },
  {
    id: 'economy',
    category: 'اضطراب اقتصادی',
    title: 'وقتی نگرانی پول ذهنت را پر کرده',
    prompt: 'نگرانی مداوم درباره فردا، انرژی تصمیم‌گیری امروز را می‌گیرد.',
    step: 'فقط یک کار کوچک مالی که همین امروز در کنترل توست یادداشت کن (مثلاً نوشتن هزینه امروز).',
  },
  {
    id: 'family',
    category: 'اضطراب خانوادگی',
    title: 'وقتی بین محبت و خستگی گیر کرده‌ای',
    prompt: 'عشق به خانواده به معنای نادیده گرفتن حد و مرزهای خودت نیست.',
    step: 'قبل از جواب دادن به یک پیام خانوادگی، سه نفس آرام بکش و بعد پاسخ بده.',
  },
  {
    id: 'night',
    category: 'اضطراب شبانه',
    title: 'وقتی نیمه‌شب فکرت متوقف نمی‌شود',
    prompt: 'مشکلات در ساعت ۳ صبح همیشه بزرگ‌تر از ساعت ۱۰ صبح به نظر می‌رسند.',
    step: 'آن فکر را روی کاغذ بگذار و به خودت بگو: «فردا صبح با ذهن بیدار بررسی‌اش می‌کنم.»',
  },
  {
    id: 'unknown',
    category: 'اضطراب بی‌دلیل',
    title: 'وقتی نمی‌دانی چرا دلت گرفته',
    prompt: 'لازم نیست همیشه یک دلیل منطقی برای سنگینی دل پیدا کنی.',
    step: 'فقط یک دستت را روی قفسه سینه بگذار و گرمای نفس‌کشیدنت را حس کن.',
  },
];

export const HAFEZ_POEMS: HafezPoem[] = [
  {
    id: 1,
    title: 'غزل ۱۰۰ — دل قوی دار',
    couplet1: 'در نومیدی بسی امید است، پایان شب سیه سپید است',
    couplet2: 'از راه وفا اگر چه خستی، در سایه صبر دل ببستی',
    fallbackReflection:
      'این بیت یادآوری می‌کند که خستگی عمیق لزوماً به معنای بن‌بست نیست؛ ذهن در تاریکی، ادامه‌ی مسیر را کوتاه‌تر از واقعیت می‌بیند.',
    fallbackQuestion: 'اگر قرار بود همین امروز فقط یک پنجره کوچک به امید باز کنی، چه بود؟',
    fallbackMicroAction: 'امروز ۵ دقیقه در هوای تازه بایست و فقط آسمان را نگاه کن.',
  },
  {
    id: 2,
    title: 'غزل ۲۵۷ — غمی نباشد',
    couplet1: 'رسید مژده که ایام غم نخواهد ماند',
    couplet2: 'چنان نماند چنین نیز هم نخواهد ماند',
    fallbackReflection:
      'پذیرش گذرا بودنِ حال‌های سخت، از شدت تقلای درونی می‌کاهد. هیچ فشار روانی یا موقعیت دشواری ثابت و ابدی نیست.',
    fallbackQuestion: 'کدام تجربه سختِ سال‌های قبل را الان با آرامش بیشتری به یاد می‌آوری؟',
    fallbackMicroAction: 'یک بار آرام با خودت تکرار کن: «این لحظه هم در حال گذر است.»',
  },
  {
    id: 3,
    title: 'غزل ۴۷۰ — آیین مدارا',
    couplet1: 'آسایش دو گیتی تفسیر این دو حرف است',
    couplet2: 'با دوستان مروت با دشمنان مدارا',
    fallbackReflection:
      'بیشترین فشار روانی ما از جنگیدن با رفتار دیگران می‌آید. مدارا به معنای بی‌مرز بودن نیست، بلکه حفظ آرامشِ درونی در مواجهه با تنش‌هاست.',
    fallbackQuestion: 'کجا امروز می‌توانی به جای واکنش فوری، کمی مکث و مدارا انتخاب کنی؟',
    fallbackMicroAction: 'یک مکالمه پرتنش را امروز بدون عجله و با یک نفس عمیق شروع کن.',
  },
  {
    id: 4,
    title: 'غزل ۷ — صبوری',
    couplet1: 'صلاح کار کجا و من خراب کجا',
    couplet2: 'ببین تفاوت ره کز کجاست تا به کجا',
    fallbackReflection:
      'گاهی مقایسه بی‌وقفه خودمان با نسخه ایده‌آل یا دیگران، حس بی‌کفایتی می‌سازد. دیدن فاصله، قرار نیست سرزنش‌گر باشد، بلکه دعوت به شروع آرام است.',
    fallbackQuestion: 'کدام توقع سنگین از خودت را می‌توانی همین امروز کمی سبک‌تر کنی؟',
    fallbackMicroAction: 'یک کار کوچک نیمه‌تمام را بدون دنبال کردن کمال، به سرانجام برسان.',
  },
  {
    id: 5,
    title: 'غزل ۱۹۰ — همراهی با خویش',
    couplet1: 'یوسف گمگشته بازآید به کنعان غم مخور',
    couplet2: 'کلبه احزان شود روزی گلستان غم مخور',
    fallbackReflection:
      'غم‌نخوردن در زبان روان‌شناسی یعنی سرزنش نکردن خودت در دوران رکود. گاهی ذهن نیاز به فصل استراحت دارد تا دوباره شکوفا شود.',
    fallbackQuestion: 'چه بخش کوچکی از زندگی‌ات الان به مراقبت و صبوری بیشتری نیاز دارد؟',
    fallbackMicroAction: 'یک جمله مهربانانه برای خودت بنویس، همان‌طور که به یک دوست صمیمی می‌گویی.',
  },
  {
    id: 6,
    title: 'غزل ۲۹۳ — شنیدن سکوت',
    couplet1: 'هر آن که جانب اهل خدا نگه دارد',
    couplet2: 'خداش در همه حال از بلا نگه دارد',
    fallbackReflection:
      'اتصال به ارزش‌های عمیق و نیتِ خیرخواهانه، مثل لنگری است که در طوفان اخبار و نگرانی‌ها، ذهن را از پراکندگی نگه می‌دارد.',
    fallbackQuestion: 'امروز کدام ارزش درونی برایت از همه مهم‌تر است؟',
    fallbackMicroAction: 'قبل از خواب، برای ۳ چیز ساده که امروز وجود داشت قدردانی کن.',
  },
];

// Curated Quranic Estekhareh table following classic Aviny portal style (5 classic tiers)
export const ESTEKHAREH_RECORDS: EstekharehRecord[] = [
  {
    id: 'est-1',
    surah: 'شرح',
    ayah: 'آیات ۵ و ۶',
    arabicSnippet: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    translation: 'بی‌تردید با هر سختی، آسانی است؛ بی‌تردید با هر سختی، آسانی است.',
    pageNumber: 596,
    resultLevel: 'بسیار خوب',
    resultCode: 'very-good',
    summary: 'با توکل و امید انجام بده؛ گشایش و آرامش در این مسیر است.',
    marriageAdvice: 'بسیار خوب و مبارک است؛ با تفاهم و صداقت پیش برو.',
    transactionAdvice: 'سودمند و دارای برکت است، با رعایت انصاف اقدام کن.',
    advice: 'مراقب ناامیدی زودهنگام نباش؛ گام‌هایت را آرام اما پیوسته بردار.',
  },
  {
    id: 'est-2',
    surah: 'آل‌عمران',
    ayah: 'آیه ۱۵۹',
    arabicSnippet: 'فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ',
    translation: 'پس هنگامی که تصمیم گرفتی، بر خداوند توکل کن.',
    pageNumber: 71,
    resultLevel: 'خوب',
    resultCode: 'good',
    summary: 'کار خوبی است؛ مشورت کوتاه کن و سپس با اطمینان تصمیم بگیر.',
    marriageAdvice: 'خوب است، به شرط آنکه شناخت و مشورت را کامل کرده باشی.',
    transactionAdvice: 'خوب و قابل انجام است؛ شرایط قرارداد را دقیق بخوان.',
    advice: 'پس از بررسی منطقی و مشورت، تردید را کنار بگذار.',
  },
  {
    id: 'est-3',
    surah: 'بقره',
    ayah: 'آیه ۱۵۳',
    arabicSnippet: 'اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    translation: 'از صبر و نماز یاری بجویید که خدا همراه صابران است.',
    pageNumber: 23,
    resultLevel: 'خوب',
    resultCode: 'good',
    summary: 'نتیجه مطلوب است اما نیاز به صبوری، نظم و عجله نکردن دارد.',
    marriageAdvice: 'مناسب است، با حوصله و احترام به زمان همدیگر پیش بروید.',
    transactionAdvice: 'خوب است ولی بازدهی آن میان‌مدت خواهد بود.',
    advice: 'آرامش و خویشتن‌داری کلید نتیجه خوب این تصمیم است.',
  },
  {
    id: 'est-4',
    surah: 'بقره',
    ayah: 'آیه ۲۸۶',
    arabicSnippet: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    translation: 'خداوند هیچ کس را جز به اندازه توانش تکلیف نمی‌کند.',
    pageNumber: 49,
    resultLevel: 'میانه',
    resultCode: 'neutral',
    summary: 'کار دشواری دارد؛ اگر حوصله و توان کافی داری انجام بده وگرنه به زمان دیگری بسپار.',
    marriageAdvice: 'میانه است؛ نیاز به بررسی بیشتر تفاوت‌ها و انتظارات است.',
    transactionAdvice: 'میانه است؛ ریسک را دقیق بسنج و بی‌گدار به آب نزن.',
    advice: 'قبل از هر تعهد جدیدی، ظرفیت واقعی انرژی و زمان خودت را بررسی کن.',
  },
  {
    id: 'est-5',
    surah: 'کهف',
    ayah: 'آیه ۲۳',
    arabicSnippet: 'وَلَا تَقُولَنَّ لِشَيْءٍ إِنِّي فَاعِلٌ ذَٰلِكَ غَدًا',
    translation: 'و درباره هیچ کاری نگو که من فردا حتماً آن را انجام می‌دهم (مگر خدا بخواهد).',
    pageNumber: 296,
    resultLevel: 'میانه',
    resultCode: 'neutral',
    summary: 'هنوز همه شرایط روشن نیست؛ کمی صبر کن و دوباره با اطلاعات کامل تصمیم بگیر.',
    marriageAdvice: 'فعلاً عجله نکن و فرصت شناخت بیشتری بگذار.',
    transactionAdvice: 'میانه است؛ پیش‌بینی‌های قطعی نداشته باش و حاشیه امنیت نگه دار.',
    advice: 'صدقه کوچکی کنار بگذار و بدون شتاب فکر کن.',
  },
  {
    id: 'est-6',
    surah: 'نور',
    ayah: 'آیه ۳۹',
    arabicSnippet: 'كَسَرَابٍ بِقِيعَةٍ يَحْسَبُهُ الظَّمْآنُ مَاءً',
    translation: 'همچون سرابی در بیابانی هموار که تشنه آن را آب می‌پندارد.',
    pageNumber: 355,
    resultLevel: 'بد',
    resultCode: 'bad',
    summary: 'ممکن است ظاهر ماجرا فریبنده باشد؛ فعلاً انجام نده و بیشتر بررسی کن.',
    marriageAdvice: 'مناسب نیست یا ابهام مهمی پنهان است؛ مکث کن.',
    transactionAdvice: 'ریسک زیان و سوءتفاهم بالاست؛ فعلاً دست نگه دار.',
    advice: 'فاصله بگیر و اجازه بده هیجان اولیه فروکش کند.',
  },
  {
    id: 'est-7',
    surah: 'فصلت',
    ayah: 'آیه ۱۶',
    arabicSnippet: 'فِي أَيَّامٍ نَّحِسَاتٍ',
    translation: 'در روزهایی پرآشوب و ناموافق.',
    pageNumber: 478,
    resultLevel: 'بسیار بد',
    resultCode: 'very-bad',
    summary: 'انجام نده؛ زمان و شرایط فعلی به صلاح تو نیست و رنجش به دنبال دارد.',
    marriageAdvice: 'پیشنهاد نمی‌شود؛ فعلاً از تصمیم قطعی صرف‌نظر کن.',
    transactionAdvice: 'بسیار پرخطر است؛ از این معامله دوری کن.',
    advice: 'درنگ کن، صدقه بده و با عقل و آرامش راه جایگزین پیدا کن.',
  },
];

export const TAAROF_PRESETS = [
  {
    label: 'دعوت فامیلی',
    relation: 'عمه / اقوام نزدیک',
    scenario: 'عمه‌ام پیام داده: «این هفته خیلی دلمون تنگ شده، جمعه حتماً بیاین شام، دیگه بهونه نیارین، ناراحت میشم ها.» ولی من این هفته خیلی خسته‌ام و نیاز به استراحت دارم.',
  },
  {
    label: 'اضافه‌کاری',
    relation: 'مدیر / همکار',
    scenario: 'رئیسم دم رفتن گفت: «اگر کار مهمی نداری امشب دو ساعت بیشتر بمون این فایل را تمام کنیم، خیلی ممنون میشم.» ولی من تمام هفته اضافه‌کاری مانده‌ام.',
  },
  {
    label: 'قرض دادن به دوست',
    relation: 'دوست نزدیک',
    scenario: 'دوستم گفت: «شرمنده‌ام، این ماه یکم دستم خالیه، می‌تونی برام ۵ میلیون بزنی ماه دیگه برمی‌گردونم؟» راستش خودم هم بودجه‌ام خیلی محدوده و می‌ترسم دوستی‌مون خراب بشه.',
  },
  {
    label: 'تعارف شام و هزینه',
    relation: 'همراه / آشنا',
    scenario: 'بعد از کافه دوستم سه بار اصرار کرد «نه من حساب می‌کنم، قابلی نداره، مگه می‌شه بذارم تو بدی» و من نمی‌دانم تعارف است یا واقعاً می‌خواهد حساب کند.',
  },
];

export const CBT_PRESETS = [
  {
    context: 'آینده و کنکور',
    thought: 'اگر امسال قبول نشوم، تمام زحمت‌هایم هدر رفته و دیگر هیچ فرصتی ندارم.',
  },
  {
    context: 'قضاوت اطرافیان',
    thought: 'امروز توی جمع فامیلی کم حرف زدم، حتماً همه فکر می‌کنند مغرور یا بی‌ادبم.',
  },
  {
    context: 'اضطراب اقتصادی',
    thought: 'همه‌چیز هر روز گران‌تر می‌شود، پس هیچ برنامه‌ریزی‌ای فایده ندارد.',
  },
];

export const TELL_ME_PRESETS = [
  'به من بگو الان که خیلی آشفته‌ام دقیقاً چیکار کنم؟',
  'به من بگو چطور بدون عذاب وجدان به خانواده نه بگم؟',
  'به من بگو این اضطراب بی‌دلیل طبیعیه؟',
  'به من بگو امشب که خوابم نمی‌بره چطور آروم بشم؟',
];

export const GAD7_QUESTIONS = [
  'احساس عصبی بودن، اضطراب یا تنش شدید',
  'ناتوانی در متوقف کردن یا کنترل نگرانی‌ها',
  'نگرانی بیش از حد درباره موضوعات مختلف',
  'مشکل در آرام شدن و استراحت کردن',
  'بی‌قراری به قدری که یک‌جا نشستن سخت باشد',
  'زود رنجیدن یا تحریک‌پذیری بالا',
  'احساس ترس از اینکه اتفاق بدی بیفتد',
];

export const PHQ9_QUESTIONS = [
  'بی‌علاقگی یا کاهش لذت در انجام کارها',
  'احساس غم، دلتنگی یا ناامیدی',
  'مشکل در به خواب رفتن، بیدار شدن مکرر یا پرخوابی',
  'احساس خستگی مداوم یا کمبود انرژی',
  'کم‌اشتهایی یا پرخوری عصبی',
  'احساس بد درباره خودت یا احساس شکست خوردن',
  'مشکل در تمرکز هنگام خواندن یا دیدن ویدیو',
  'کند شدن حرکات/حرف زدن یا بی‌قراری شدید',
  'افکار درباره اینکه کاش نبودی یا آسیب زدن به خودت',
];

export const GAD7_OPTIONS = [
  {value: 0, label: 'اصلاً'},
  {value: 1, label: 'چند روز'},
  {value: 2, label: 'بیش از نیمی از روزها'},
  {value: 3, label: 'تقریباً هر روز'},
];

export const KONKOOR_7DAY_PLAN: Array<{
  day: number;
  title: string;
  breath: string;
  cbt: string;
}> = [
  {
    day: 1,
    title: 'توقف مقایسه بی‌وقفه',
    breath: '۳ دقیقه تنفس مربعی قبل از اولین پارت مطالعه',
    cbt: 'فکر «همه از من جلوترند» را به «من فقط با دیروز خودم مقایسه می‌شوم» برگردان.',
  },
  {
    day: 2,
    title: 'آرام کردن بدن سر جلسه آزمون',
    breath: '۵ دقیقه تنفس ۴-۷-۸ قبل از شروع آزمون آزمایشی',
    cbt: 'تپش قلب یعنی بدنم انرژی آماده دارد، نه اینکه قرار است خراب کنم.',
  },
  {
    day: 3,
    title: 'رها کردن درس‌های نخوانده',
    breath: '۲ دقیقه تنفس با چشم باز وسط ظهر',
    cbt: 'به جای لیست کارهای جامانده، فقط ۳ مبحث قطعی امروز را بنویس.',
  },
  {
    day: 4,
    title: 'تنظیم مرز با انتظارات خانواده',
    breath: '۳ دقیقه تنفس آرام بعد از صحبت با والدین',
    cbt: 'محبت خانواده‌ام را می‌فهمم، اما فشار مقایسه‌گر را با احترام متوقف می‌کنم.',
  },
  {
    day: 5,
    title: 'شب قبل از آزمون',
    breath: '۶ چرخه آرام‌سازی قبل از خواب با صدای باران تهران',
    cbt: 'امشب هیچ نتیجه قطعی نمی‌توانم بسازم؛ خواب خوب بزرگ‌ترین سرمایه‌گذاری است.',
  },
  {
    day: 6,
    title: 'تکنیک بازیابی بعد از تست سخت',
    breath: '۱ دقیقه بازدم بلند هرگاه روی یک سؤال گیر کردی',
    cbt: 'سخت بودن یک سؤال یعنی سخت برای همه، نه نشانه بی‌سوادی من.',
  },
  {
    day: 7,
    title: 'دیدن ارزش واقعی خودت',
    breath: '۵ دقیقه سکوت و قدردانی از پشتکار یک هفته',
    cbt: 'یک جمله بنویس: «من فراتر از یک عدد یا رتبه، یک انسان ارزشمندم.»',
  },
];

export const GROUNDING_STEPS = [
  {count: 5, label: 'چیز که می‌بینی', placeholder: 'مثلاً لیوان چای، رنگ دیوار، سایه پنجره...'},
  {count: 4, label: 'چیز که لمس می‌کنی', placeholder: 'مثلاً بافت لباس، خنکی میز، زمین زیر پا...'},
  {count: 3, label: 'صدا که می‌شنوی', placeholder: 'مثلاً صدای ساعت، رفت‌وآمد دور، نفس خودم...'},
  {count: 2, label: 'بو که حس می‌کنی', placeholder: 'مثلاً عطر صابون، هوای تازه، چای...'},
  {count: 1, label: 'طعم یا حس درونی', placeholder: 'مثلاً یک جرعه آب یا آرامش آرام‌ترین بخش بدنم...'},
];

export const CRISIS_HOTLINES = [
  {number: '۱۲۳', title: 'اورژانس اجتماعی بهزیستی', note: 'رایگان و شبانه‌روزی'},
  {number: '۱۴۸۰', title: 'صدای مشاور بهزیستی', note: 'مشاوره رایگان روان‌شناسی'},
  {number: '۱۱۵', title: 'اورژانس پزشکی', note: 'در موارد خطر جسمی فوری'},
];

export interface WellnessPlanDay {
  day: number;
  title: string;
  task: string;
  actionLabel: string;
  targetTab: NavTab;
  targetSubTab: string;
}

export const SEVEN_DAY_PLANS: Record<
  WellnessPlanKind,
  {title: string; subtitle: string; days: WellnessPlanDay[]}
> = {
  anxiety: {
    title: 'برنامه ۷ روزه کاهش اضطراب',
    subtitle: 'تمرین‌های کوتاه و ملایم برای آرام کردن بدن و کند کردن فکرهای پرتکرار.',
    days: [
      {day: 1, title: 'بازگرداندن ریتم نفس', task: '۴ چرخه تنفس ۴-۷-۸ انجام بده تا سیستم عصبی علامت امنیت بگیرد.', actionLabel: 'تمرین نفس', targetTab: 'breathe', targetSubTab: 'breath'},
      {day: 2, title: 'زمین‌گیری در لحظه حال', task: 'تمرین ۵-۴-۳-۲-۱ را برای بیرون آمدن از شلوغی فکرها امتحان کن.', actionLabel: 'زمین‌گیری', targetTab: 'breathe', targetSubTab: 'grounding'},
      {day: 3, title: 'شناسایی محرک‌های اضطراب', task: 'حالت را همراه با عامل اصلی (کار، خبر، خواب یا خانواده) ثبت کن.', actionLabel: 'ثبت حال', targetTab: 'journal', targetSubTab: 'dashboard'},
      {day: 4, title: 'صدای طبیعت برای رهایی', task: '۱۰ دقیقه به صدای باران یا موج دریا گوش بده و کار دیگری نکن.', actionLabel: 'پخش صدا', targetTab: 'breathe', targetSubTab: 'sound'},
      {day: 5, title: 'به چالش کشیدن نگرانی', task: 'یک فکر نگران‌کننده را در بخش بازنگری افکار بررسی و متعادل کن.', actionLabel: 'بازنگری فکر', targetTab: 'journal', targetSubTab: 'journal'},
      {day: 6, title: 'مراقبت از خواب شبانه', task: 'ساعت و کیفیت خوابت را ثبت کن و یک ساعت قبل از خواب صفحه خبر را ببند.', actionLabel: 'ثبت خواب', targetTab: 'journal', targetSubTab: 'sleep'},
      {day: 7, title: 'مرور آرامش و قدردانی', task: 'سه چیز کوچک که این هفته کمکت کردند آرام‌تر باشی بنویس.', actionLabel: 'دفتر قدردانی', targetTab: 'journal', targetSubTab: 'journal'},
    ],
  },
  mood: {
    title: 'برنامه ۷ روزه تقویت روحیه و انرژی',
    subtitle: 'قدم‌های کوچک و بدون فشار برای روزهایی که خستگی یا بی‌حوصلگی سنگین است.',
    days: [
      {day: 1, title: 'یک یادداشت ساده در دفتر خاطرات', task: 'بدون قضاوت فقط ۲ جمله از احساست در دفتر خاطرات روزانه بنویس.', actionLabel: 'دفتر خاطرات', targetTab: 'journal', targetSubTab: 'journal'},
      {day: 2, title: 'دیدن سه خوبی کوچک', task: 'حتی چیزهای ساده مثل یک چای گرم یا نور آفتاب را ثبت کن.', actionLabel: 'شکرگزاری', targetTab: 'journal', targetSubTab: 'journal'},
      {day: 3, title: 'تنفس ملایم و سبک', task: '۲ دقیقه تنفس آرام با چشم باز کنار پنجره انجام بده.', actionLabel: 'شروع تنفس', targetTab: 'breathe', targetSubTab: 'breath'},
      {day: 4, title: 'ساختن یک کارت مقابله شخصی', task: 'یک جمله مهربان که در روزهای سنگین به دردت می‌خورد ذخیره کن.', actionLabel: 'کارت مقابله', targetTab: 'breathe', targetSubTab: 'grounding'},
      {day: 5, title: 'نور، گرما و صدای آتش', task: 'چند دقیقه کنار صدای آرام آتش یا خانه مادربزرگ استراحت کن.', actionLabel: 'صدای آرامش', targetTab: 'breathe', targetSubTab: 'sound'},
      {day: 6, title: 'بررسی خواب و انرژی', task: 'ساعت خوابت را ثبت کن تا ببینی ارتباطش با انرژی فردایت چیست.', actionLabel: 'ثبت خواب', targetTab: 'journal', targetSubTab: 'sleep'},
      {day: 7, title: 'گفتگو یا فال حافظ', task: 'یک بیت حافظ برای خودت بخوان و یک قدم کوچک مهربانانه انتخاب کن.', actionLabel: 'آیین حافظ', targetTab: 'culture', targetSubTab: 'hafez'},
    ],
  },
  balance: {
    title: 'برنامه ۷ روزه حفظ آرامش و خودآگاهی',
    subtitle: 'یک روتین سبک روزانه برای نگه‌داشتن تعادل و شناخت بهتر احساساتت.',
    days: [
      {day: 1, title: 'ثبت حال امروز', task: 'با چند ثانیه تمرکز، حال امروزت را ثبت کن.', actionLabel: 'ثبت حال', targetTab: 'journal', targetSubTab: 'dashboard'},
      {day: 2, title: 'سه خوبی هر روز', task: 'سه اتفاق کوچک و دلنشین امروزت را یادداشت کن.', actionLabel: 'شکرگزاری', targetTab: 'journal', targetSubTab: 'journal'},
      {day: 3, title: '۳ دقیقه تنفس مربعی', task: 'قبل از شروع کار یا مطالعه، تمرکزت را با تنفس مربعی تازه کن.', actionLabel: 'تنفس مربعی', targetTab: 'breathe', targetSubTab: 'breath'},
      {day: 4, title: 'مرور یک دانستنی سلامت روان', task: 'یک نکته کاربردی درباره خواب یا مرزهای سالم بخوان.', actionLabel: 'دانستنی‌ها', targetTab: 'culture', targetSubTab: 'tips'},
      {day: 5, title: 'استراحت با صدای دریا', task: 'وسط روز ۱۰ دقیقه چشمانت را ببند و به صدای دریا گوش بده.', actionLabel: 'صدای دریا', targetTab: 'breathe', targetSubTab: 'sound'},
      {day: 6, title: 'ثبت خواب هفتگی', task: 'کیفیت خواب دیشب را وارد کن تا نمودار هفتگی کامل‌تر شود.', actionLabel: 'ثبت خواب', targetTab: 'journal', targetSubTab: 'sleep'},
      {day: 7, title: 'مرور گزارش هفتگی', task: 'الگوهای هفته‌ات را ببین و برای هفته آینده یک نیت آرام بگذار.', actionLabel: 'گزارش هفتگی', targetTab: 'journal', targetSubTab: 'dashboard'},
    ],
  },
};

export const MENTAL_HEALTH_TIPS: MentalHealthTip[] = [
  {
    id: 'tip-1',
    category: 'اضطراب',
    title: 'چرا بازدم طولانی اضطراب را سریع کم می‌کند؟',
    summary: 'وقتی بازدم از دم طولانی‌تر است، عصب واگ پیام آرامش را مستقیماً به قلب می‌فرستد و تپش قلب آرام‌تر می‌شود.',
    practice: 'همین الان ۳ بار به آرامی ۴ ثانیه دم بگیر و ۶ ثانیه بیرون بده.',
    readTime: '۱ دقیقه',
  },
  {
    id: 'tip-2',
    category: 'خواب',
    title: 'قانون ۲۰ دقیقه برای شب‌های بی‌خوابی',
    summary: 'اگر بیشتر از ۲۰ دقیقه در تخت بیدار مانده‌ای، ماندن در تخت فقط ذهن را با بی‌قراری شرطی می‌کند.',
    practice: 'چند دقیقه در نور ملایم یک یادداشت کوتاه بنویس و با صدای باران دوباره برگرد.',
    readTime: '۱ دقیقه',
  },
  {
    id: 'tip-3',
    category: 'فکر و ذهن',
    title: 'نام‌گذاری احساس، شدت آن را کمتر می‌کند',
    summary: 'گفتن جمله «الان احساس نگرانی دارم» به جای «حالم خیلی بده» بخشی از مغز را فعال می‌کند که هیجان را تنظیم می‌کند.',
    practice: 'اسم دقیق حال الانت را بگو: خسته، مضطرب، دلگیر یا بی‌حس؟',
    readTime: '۱ دقیقه',
  },
  {
    id: 'tip-4',
    category: 'روابط',
    title: 'مرز داشتن با مهربانی ممکن است',
    summary: 'می‌توانی بدون توضیح طولانی یا احساس گناه بگویی: «ممنونم که یادم بودی، اما این هفته توان آمدن ندارم.»',
    practice: 'قبل از جواب دادن به یک درخواست سخت، یک نفس عمیق بکش و مکث کن.',
    readTime: '۲ دقیقه',
  },
  {
    id: 'tip-5',
    category: 'مهربانی با خود',
    title: 'آیا با دوست صمیمی‌ات هم همین‌طور حرف می‌زدی؟',
    summary: 'سرزنش کردن خود بعد از یک اشتباه، انگیزه را بیشتر نمی‌کند بلکه خستگی و تعلل می‌آورد.',
    practice: 'جمله‌ای را که به خودت می‌گویی، یک بار از زبان یک دوست مهربان بازنویسی کن.',
    readTime: '۱ دقیقه',
  },
  {
    id: 'tip-6',
    category: 'خبر و تمرکز',
    title: 'رژیم خبری سبک برای حفظ سلامت روان',
    summary: 'مرور مداوم خبرهای تلخ در طول روز، سیستم استرس بدن را در حالت آماده‌باش دائم نگه می‌دارد.',
    practice: 'فقط یک زمان مشخص در روز را برای خبر بگذار و یک ساعت قبل از خواب دور باش.',
    readTime: '۱ دقیقه',
  },
  {
    id: 'tip-7',
    category: 'شکرگزاری',
    title: 'قدردانی جزئی مؤثرتر از قدردانی کلی است',
    summary: 'به جای «بابت سلامتی ممنونم»، چیزهای ریز و واقعی مثل «طعم چای عصر» یا «پیام یک دوست» را بنویس.',
    practice: 'امشب سه جزئیات کوچک روزت را در دفتر شکرگزاری ثبت کن.',
    readTime: '۱ دقیقه',
  },
  {
    id: 'tip-8',
    category: 'تمرکز',
    title: 'فکرهای ناتمام را روی کاغذ بریز',
    summary: 'مغز برای کارهای انجام‌نشده حلقه باز می‌سازد و انرژی زیادی برای یادآوری آن‌ها می‌سوزاند.',
    practice: '۳ دقیقه همه‌چیزهایی را که توی ذهنت می‌چرخد بدون نظم روی صفحه تخلیه ذهن بنویس.',
    readTime: '۱ دقیقه',
  },
  {
    id: 'tip-9',
    category: 'اضطراب',
    title: 'تفاوت نگرانی سازنده و نشخوار فکری',
    summary: 'اگر یک فکر به یک قدم عملی امروز ختم شود، مفید است؛ اگر فقط در گذشته یا فردا بچرخد، نشخوار فکری است.',
    practice: 'از خودت بپرس: «آیا همین الان کاری در کنترل من هست؟»',
    readTime: '۲ دقیقه',
  },
  {
    id: 'tip-10',
    category: 'خواب',
    title: 'نور صبح و خلق‌وخوی شب',
    summary: 'دیدن چند دقیقه نور طبیعی در ابتدای روز به تنظیم ساعت درونی بدن و راحت‌تر خوابیدن شب کمک می‌کند.',
    practice: 'صبح فردا ۵ دقیقه پرده را کنار بزن و چند نفس آرام کنار پنجره بکش.',
    readTime: '۱ دقیقه',
  },
];

