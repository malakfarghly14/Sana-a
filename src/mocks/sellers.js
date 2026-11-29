import potteryImg from '../assets/images/pottery.svg';
import textilesImg from '../assets/images/textiles.svg';
import jewelryImg from '../assets/images/jewelry.svg';
import heroImg from '../assets/images/hero.jpg';

export const mockSellers = [
  {
    id: 'sel_1',
    userId: 'usr_2',
    storeName: 'ورشة طين تونس',
    description:
      'خزف وفخار يدوي مستوحى من قرية تونس بالفيوم بألوان وتزجيجات طبيعية.',
    logo: potteryImg,
    coverImage: heroImg,
    specialty: 'الفخار والخزف',
    productsCount: 24,
    rating: 4.9,
    contactInfo: {
      city: 'قرية تونس، الفيوم',
      governorate: 'الفيوم',
      phone: '+201098765432',
    },
    status: 'approved',
  },
  {
    id: 'sel_2',
    userId: 'usr_3',
    storeName: 'نول أخميم',
    description:
      'منسوجات قطنية وكروشيه يدوي منسوج على النول الخشبي بتراث صعيد مصر الأصيل.',
    logo: textilesImg,
    coverImage: textilesImg,
    specialty: 'النسيج والكروشيه',
    productsCount: 18,
    rating: 4.8,
    contactInfo: {
      city: 'أخميم، سوهاج',
      governorate: 'سوهاج',
      phone: '+201122334455',
    },
    status: 'approved',
  },
  {
    id: 'sel_3',
    userId: 'usr_4',
    storeName: 'فضة سيوة',
    description:
      'حلي ومجوهرات فضية ونحاسية مطروقة يدوياً بنقوش هندسية من واحات مصر.',
    logo: jewelryImg,
    coverImage: jewelryImg,
    specialty: 'الحلي والإكسسوارات',
    productsCount: 31,
    rating: 4.9,
    contactInfo: {
      city: 'واحة سيوة، مطروح',
      governorate: 'مطروح',
      phone: '+201234567890',
    },
    status: 'approved',
  },
];

export default mockSellers;
