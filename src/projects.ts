export type Work = {
  id: string;
  title: string;
  category: string;
  blurb: string;
  image: string;
  url?: string;
  /** shown in place of the title; height is in ems of the title's font size */
  logo?: { src: string; height: number };
  he: { title: string; category: string; blurb: string };
};

export const works: Work[] = [
  {
    id: "01",
    title: "Lashon Hara",
    category: "E-commerce / Social cause",
    blurb:
      "A Hebrew store and home for a movement against gossip and harmful speech, selling bracelets, rings and apparel that carry the message.",
    // one of the 7 hero slides from the site, picked again on every page load
    image: `/work/lashonhara-${1 + Math.floor(Math.random() * 7)}.jpg`,
    url: "https://lashonhara.co.il/",
    logo: { src: "/logos/lashonhara.png", height: 1.15 },

    he: { title: "לשון הרע לא מדבר אליי", category: "חנות אינטרנטית / מיזם חברתי", blurb: "חנות ובית למיזם נגד רכילות ולשון הרע, עם צמידים, טבעות וביגוד שנושאים את המסר." },
  },
  {
    id: "02",
    title: "Shoshi Halperin",
    category: "Food / Workshops",
    blurb:
      "A bilingual site for a home kitchen brand: cooking and sourdough workshops, recipes, a shop and a gallery, all in one place.",
    image: "/work/shoshi.jpg",
    url: "https://www.shoshihalperin.com/",
    logo: { src: "/logos/shoshi.png", height: 2.1 },

    he: { title: "המטבח של שושי", category: "אוכל / סדנאות", blurb: "אתר דו־לשוני למותג מטבח ביתי: סדנאות בישול ומחמצת, מתכונים, חנות וגלריה, הכול במקום אחד." },
  },
  {
    id: "03",
    title: "Reacho",
    category: "Marketplace / Home services",
    blurb:
      "A marketplace for verified home professionals: pick the job, see a fixed price up front, track the pro on the way and pay when it’s done.",
    image: "/work/reacho.jpg",
    url: "https://www.reacho.work/",
    logo: { src: "/logos/reacho.svg", height: 1.3 },

    he: { title: "Reacho", category: "מרקטפלייס / שירותים לבית", blurb: "מרקטפלייס לבעלי מקצוע מאומתים לבית: בוחרים עבודה, רואים מחיר מראש, עוקבים אחרי בעל המקצוע בדרך ומשלמים בסוף." },
  },
  {
    id: "04",
    title: "Fernwood Bakery",
    category: "Food / Local business",
    blurb:
      "A warm, editorial site for a neighborhood bakery, with a live menu, a pre-order tray and opening hours that know what day it is.",
    image: "/work/fernwood.jpg",
    url: "/fernwood/",

    he: { title: "מאפיית Fernwood", category: "אוכל / עסק מקומי", blurb: "אתר חם למאפייה שכונתית, עם תפריט חי, הזמנה מראש ושעות פתיחה שיודעות איזה יום היום." },
  },
  {
    id: "05",
    title: "Ledgerly",
    category: "SaaS / Fintech",
    blurb:
      "A crisp product site for an invoicing tool: an interactive dashboard preview, ROI calculator and clear pricing.",
    image: "/work/ledgerly.jpg",
    url: "/ledgerly/",

    he: { title: "Ledgerly", category: "SaaS / פינטק", blurb: "אתר מוצר נקי לכלי חשבוניות: תצוגה אינטראקטיבית של הדשבורד, מחשבון החזר ותמחור ברור." },
  },
  {
    id: "06",
    title: "Rook Electric",
    category: "E-commerce / Brand",
    blurb:
      "A loud, brutalist launch site for an e-bike brand, with a bike you can recolor and a finder that picks your model.",
    image: "/work/rook.jpg",
    url: "/rook/",

    he: { title: "Rook Electric", category: "מסחר / מותג", blurb: "אתר השקה נועז למותג אופניים חשמליים, עם אופניים שאפשר לצבוע ושאלון שבוחר לכם דגם." },
  },
  {
    id: "07",
    title: "Maré",
    category: "Hospitality / Travel",
    blurb:
      "A photography-led site for a coastal retreat, with a slow word-by-word intro, a draggable room carousel and a live stay estimator.",
    image: "/work/mare.jpg",
    url: "/mare/",

    he: { title: "Maré", category: "אירוח / תיירות", blurb: "אתר מבוסס צילום לבית נופש על הים, עם פתיח איטי, גלריית חדרים נגררת ומחשבון שהייה." },
  },
  {
    id: "08",
    title: "Netanel Levinstein",
    category: "Photography",
    blurb:
      "A portfolio for a photographer who sells feeling, not files. The site gets out of the way so the frames do the talking.",
    image: "/work/netanel.jpg",
    url: "https://www.netanelewen.com/Home?lang=en",

    he: { title: "נתנאל לוונשטיין", category: "צילום", blurb: "תיק עבודות לצלם שמוכר רגש ולא קבצים. האתר זז הצידה כדי שהתמונות ידברו." },
  },
  {
    id: "09",
    title: "Terra Ceramics",
    category: "Craft / Local studio",
    blurb:
      "A tactile, collage-style site for a pottery studio, with a class finder and a glaze picker that recolors the whole page.",
    image: "/work/terra.jpg",
    url: "/terra/",

    he: { title: "Terra Ceramics", category: "מלאכת יד / סטודיו", blurb: "אתר בסגנון קולאז׳ לסטודיו לקרמיקה, עם מאתר חוגים ובוחר גלזורה שצובע את כל העמוד." },
  },
  {
    id: "10",
    title: "Wavelength Festival",
    category: "Events / Music",
    blurb:
      "A loud, colorful festival site where you tune a wavelength and the whole page, and its sound wave, shifts with it.",
    image: "/work/wavelength.jpg",
    url: "/wavelength/",

    he: { title: "פסטיבל Wavelength", category: "אירועים / מוזיקה", blurb: "אתר פסטיבל צבעוני שבו מכוונים תדר, וכל העמוד וגל הקול משתנים איתו." },
  },
];

