import { routes, buildCategoryRoute } from './routes.js';

export const topBarMessages = {
  right: 'توصيل مجاني للطلبات فوق ١٥٠٠ ج.م',
  left: 'اكتشف صناعة مصرية تحكي حكاية',
};

export const mainNavLinks = [
  { id: 'home', label: 'الرئيسية', to: routes.HOME, end: true },
  { id: 'products', label: 'تسوّق المنتجات', to: routes.PRODUCTS },
  { id: 'offers', label: 'العروض والخصومات', to: routes.OFFERS },
  { id: 'workshops', label: 'الصنّاع والورش', to: routes.WORKSHOPS },
  { id: 'compare', label: 'المقارنة', to: routes.COMPARE },
  { id: 'contact', label: 'تواصل معنا', to: routes.CONTACT },
];

export const artisansNav = [
  { id: 'whyJoin', label: 'لماذا صُنعة؟', href: '/#why-join' },
  { id: 'howItWorks', label: 'كيف تبدأ؟', href: '/#how-it-works' },
  { id: 'commission', label: 'العمولة والرسوم', href: '/#commission' },
  { id: 'faq', label: 'الأسئلة الشائعة', href: '/#faq' },
  { id: 'about', label: 'قصتنا', to: routes.ABOUT },
];

export const quickCategoryLinks = [
  {
    id: 'pottery',
    label: 'الفخار والخزف',
    to: buildCategoryRoute('pottery-ceramics'),
  },
  {
    id: 'textiles',
    label: 'النسيج والكروشيه',
    to: buildCategoryRoute('textiles-crochet'),
  },
  {
    id: 'wicker',
    label: 'الخوص والمكرمية',
    to: buildCategoryRoute('wicker-macrame'),
  },
  {
    id: 'decor',
    label: 'ديكور المنزل',
    to: buildCategoryRoute('home-decor'),
  },
  {
    id: 'all',
    label: 'كل المنتجات',
    to: routes.PRODUCTS,
  },
];

export const footerColumns = [
  {
    id: 'explore',
    title: 'استكشف',
    links: [
      { label: 'كل المنتجات', to: routes.PRODUCTS },
      { label: 'الصنّاع والورش', to: routes.WORKSHOPS },
      { label: 'قصتنا', to: routes.ABOUT },
    ],
  },
  {
    id: 'help',
    title: 'المساعدة',
    links: [
      { label: 'العروض والخصومات', to: routes.OFFERS },
      { label: 'طلباتي', to: routes.ORDERS },
      { label: 'تواصل معنا', to: routes.CONTACT },
    ],
  },
];

export default {
  topBarMessages,
  mainNavLinks,
  artisansNav,
  quickCategoryLinks,
  footerColumns,
};
