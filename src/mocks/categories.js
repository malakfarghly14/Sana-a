import potteryImg from '../assets/images/pottery.svg';
import textilesImg from '../assets/images/textiles.svg';
import jewelryImg from '../assets/images/jewelry.svg';
import placeholderImg from '../assets/images/placeholder.svg';

export const mockCategories = [
  {
    id: 'cat_1',
    name: 'الفخار والخزف',
    slug: 'pottery-ceramics',
    parentId: null,
    image: potteryImg,
    description: 'أوانٍ ومزهريات وأطباق خزفية مشكّلة يدوياً ومطلية بألوان طبيعية.',
    productCount: 42,
  },
  {
    id: 'cat_2',
    name: 'النسيج والكروشيه',
    slug: 'textiles-crochet',
    parentId: null,
    image: textilesImg,
    description: 'مفارش، شالات، وكروشيه منسوج على النول اليدوي بخيوط طبيعية.',
    productCount: 38,
  },
  {
    id: 'cat_3',
    name: 'الخوص والمكرمية',
    slug: 'wicker-macrame',
    parentId: null,
    image: jewelryImg,
    description: 'سلال خوص طبيعية ومعلقات مكرمية مصنوعة بعناية فائقة.',
    productCount: 29,
  },
  {
    id: 'cat_4',
    name: 'ديكور المنزل',
    slug: 'home-decor',
    parentId: null,
    image: placeholderImg,
    description: 'قطع فنية ولمسات دافئة تضفي روح الحرفة المصرية على منزلك.',
    productCount: 51,
  },
  {
    id: 'cat_5',
    name: 'الحلي والإكسسوارات',
    slug: 'jewelry-accessories',
    parentId: 'cat_4',
    image: jewelryImg,
    description: 'قلائد وأساور من الفضة والنحاس المطروق.',
    productCount: 56,
  },
];

export default mockCategories;
