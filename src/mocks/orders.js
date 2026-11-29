import potteryImg from '../assets/images/pottery.svg';
import textilesImg from '../assets/images/textiles.svg';
import jewelryImg from '../assets/images/jewelry.svg';

export const mockInitialCartItems = [
  {
    userId: 'usr_1',
    productId: 'prd_1',
    quantity: 1,
  },
  {
    userId: 'usr_1',
    productId: 'prd_3',
    quantity: 1,
  },
];

export const mockInitialWishlist = [{ userId: 'usr_1', productId: 'prd_2' }];

export const mockOrders = [
  {
    id: 'ord_1048',
    orderNumber: '#SNA-1048',
    userId: 'usr_1',
    totalPrice: 1780,
    shippingAddress: 'المعادي، القاهرة',
    paymentMethod: 'cash_on_delivery',
    status: 'pending',
    createdAt: 'تم الطلب في ١٨ مايو ٢٠٢٥',
    itemsCount: 2,
    thumbnails: [potteryImg, textilesImg],
    sellerBreakdown: [
      { sellerName: 'ورشة طين تونس', itemName: 'مزهرية طين الفيوم المزججة', qty: 1, subtotal: 780 },
      { sellerName: 'نول أخميم', itemName: 'طقم مفارش قطنية', qty: 1, subtotal: 1000 },
    ],
  },
  {
    id: 'ord_1047',
    orderNumber: '#SNA-1047',
    userId: 'usr_1',
    totalPrice: 960,
    shippingAddress: 'الزمالك، القاهرة',
    paymentMethod: 'card',
    status: 'approved',
    createdAt: 'تم الطلب في ١٨ مايو ٢٠٢٥',
    itemsCount: 1,
    thumbnails: [jewelryImg, textilesImg],
    sellerBreakdown: [
      { sellerName: 'فضة سيوة', itemName: 'سوار نحاس مطروق بنقش سيوة', qty: 1, subtotal: 960 },
    ],
  },
  {
    id: 'ord_1046',
    orderNumber: '#SNA-1046',
    userId: 'usr_1',
    totalPrice: 540,
    shippingAddress: 'مدينة نصر، القاهرة',
    paymentMethod: 'cash_on_delivery',
    status: 'shipping',
    createdAt: 'تم الطلب في ١٢ مايو ٢٠٢٥',
    itemsCount: 1,
    thumbnails: [textilesImg],
    sellerBreakdown: [
      { sellerName: 'نول أخميم', itemName: 'شال قطن أخميم منسوج يدوياً', qty: 1, subtotal: 540 },
    ],
  },
  {
    id: 'ord_1045',
    orderNumber: '#SNA-1045',
    userId: 'usr_1',
    totalPrice: 1350,
    shippingAddress: 'المعادي، القاهرة',
    paymentMethod: 'card',
    status: 'completed',
    createdAt: 'تم الطلب في ٣ مايو ٢٠٢٥',
    itemsCount: 1,
    thumbnails: [jewelryImg],
    sellerBreakdown: [
      { sellerName: 'فضة سيوة', itemName: 'قلادة فضة عيار ٩٢٥ بحجر الفيروز', qty: 1, subtotal: 1350 },
    ],
  },
];

export const mockSellerOrders = [
  {
    id: 'sord_2001',
    orderId: 'ord_1048',
    sellerId: 'sel_1',
    subtotal: 780,
    status: 'pending',
  },
  {
    id: 'sord_2002',
    orderId: 'ord_1048',
    sellerId: 'sel_2',
    subtotal: 1000,
    status: 'pending',
  },
];

export const mockOrderItems = [
  {
    orderId: 'ord_1048',
    sellerOrderId: 'sord_2001',
    productId: 'prd_1',
    sellerId: 'sel_1',
    priceAtPurchase: 780,
    quantity: 1,
  },
];

export const mockPayments = [
  {
    orderId: 'ord_1047',
    status: 'paid',
    transactionId: 'txn_demo_991',
    amount: 960,
  },
];

export const mockCommissions = [
  {
    sellerOrderId: 'sord_2001',
    rate: 0.1,
    platformAmount: 78,
    sellerNetAmount: 702,
  },
];

export const mockShippings = [
  {
    sellerOrderId: 'sord_2001',
    address: 'المعادي، القاهرة',
    status: 'pending',
    trackingNumber: 'EG-SONAA-8821',
  },
];
