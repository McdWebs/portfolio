export type Work = {
  id: string;
  title: string;
  category: string;
  blurb: string;
  image: string;
  url?: string;
  isNew?: boolean;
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
    isNew: true,
  },
  {
    id: "02",
    title: "Shoshi Halperin",
    category: "Food / Workshops",
    blurb:
      "A bilingual site for a home kitchen brand: cooking and sourdough workshops, recipes, a shop and a gallery, all in one place.",
    image: "/work/shoshi.jpg",
    url: "https://www.shoshihalperin.com/",
    isNew: true,
  },
  {
    id: "03",
    title: "Reacho",
    category: "Marketplace / Home services",
    blurb:
      "A marketplace for verified home professionals: pick the job, see a fixed price up front, track the pro on the way and pay when it’s done.",
    image: "/work/reacho.jpg",
    url: "https://www.reacho.work/",
    isNew: true,
  },
  {
    id: "04",
    title: "Fernwood Bakery",
    category: "Food / Local business",
    blurb:
      "A warm, editorial site for a neighborhood bakery, with a live menu, a pre-order tray and opening hours that know what day it is.",
    image: "/work/fernwood.jpg",
    url: "/fernwood/",
  },
  {
    id: "05",
    title: "Ledgerly",
    category: "SaaS / Fintech",
    blurb:
      "A crisp product site for an invoicing tool: an interactive dashboard preview, ROI calculator and clear pricing.",
    image: "/work/ledgerly.jpg",
    url: "/ledgerly/",
  },
  {
    id: "06",
    title: "Rook Electric",
    category: "E-commerce / Brand",
    blurb:
      "A loud, brutalist launch site for an e-bike brand, with a bike you can recolor and a finder that picks your model.",
    image: "/work/rook.jpg",
    url: "/rook/",
  },
  {
    id: "07",
    title: "Maré",
    category: "Hospitality / Travel",
    blurb:
      "A photography-led site for a coastal retreat, with a slow word-by-word intro, a draggable room carousel and a live stay estimator.",
    image: "/work/mare.jpg",
    url: "/mare/",
  },
  {
    id: "08",
    title: "Netanel Levinstein",
    category: "Photography",
    blurb:
      "A portfolio for a photographer who sells feeling, not files. The site gets out of the way so the frames do the talking.",
    image: "/work/netanel.jpg",
    url: "https://www.netanelewen.com/Home?lang=en",
  },
  {
    id: "09",
    title: "Terra Ceramics",
    category: "Craft / Local studio",
    blurb:
      "A tactile, collage-style site for a pottery studio, with a class finder and a glaze picker that recolors the whole page.",
    image: "/work/terra.jpg",
    url: "/terra/",
  },
  {
    id: "10",
    title: "Wavelength Festival",
    category: "Events / Music",
    blurb:
      "A loud, colorful festival site where you tune a wavelength and the whole page, and its sound wave, shifts with it.",
    image: "/work/wavelength.jpg",
    url: "/wavelength/",
  },
];

