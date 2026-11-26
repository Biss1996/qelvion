// Fictional catalogue for the "Kito Market" storefront (powered by Qoda Commerce).
// Set to true AFTER you add real product photos to public/media/shop/ (named <product-id>.jpg — see the
// README there). While false, the store shows the built-in illustrations and makes no image requests.
export const SHOP_PHOTOS = false;

export const CATEGORIES = ['All', 'Audio', 'Wearables', 'Computing', 'Home', 'Fashion', 'Coffee & Tea'];

export const ZONES_KE = [
  { id: 'cbd', name: 'Nairobi CBD', fee: 150, eta: 'Same day' },
  { id: 'nbo', name: 'Nairobi suburbs', fee: 300, eta: 'Same / next day' },
  { id: 'towns', name: 'Mombasa, Kisumu, Nakuru, Eldoret', fee: 500, eta: '1–2 days' },
  { id: 'country', name: 'Rest of Kenya (courier)', fee: 650, eta: '2–3 days' },
  { id: 'pickup', name: 'Pickup — Westlands store', fee: 0, eta: 'Ready in 2 hours' },
];

const p = (id, name, category, price, stock, icon, hue, rating, desc, compareAt) => ({ id, name, category, price, stock, icon, hue, rating, desc, compareAt, active: true });

// International shipping zones — fees are stored in the KES base (USD × 129) and converted for display.
export const ZONES_INTL = [
  { id: 'na', name: 'USA & Canada', fee: 3225, eta: '5–8 business days' },
  { id: 'eu', name: 'UK & Europe', fee: 2838, eta: '4–7 business days' },
  { id: 'row', name: 'Rest of world', fee: 3870, eta: '6–10 business days' },
  { id: 'express', name: 'Express worldwide (DHL)', fee: 5805, eta: '2–4 business days' },
];

export const seedProducts = () => [
  p('p1', 'Pulse ANC Headphones', 'Audio', 12999, 14, 'headphones', 22, 4.7, 'Over-ear wireless headphones with active noise cancelling and 40-hour battery life.', 15999),
  p('p2', 'Echo Mini Speaker', 'Audio', 4499, 32, 'speaker', 200, 4.4, 'Pocket-size Bluetooth speaker, splash resistant, 12-hour playtime.'),
  p('p3', 'Stride Smartwatch', 'Wearables', 9499, 9, 'watch', 260, 4.5, 'Heart-rate, sleep and step tracking with 7-day battery and M-Pesa-ready notifications.'),
  p('p4', 'Aero 14 Laptop', 'Computing', 84999, 4, 'laptop', 215, 4.8, '14-inch ultralight laptop, 16 GB RAM, 512 GB SSD, all-day battery.', 92999),
  p('p5', 'Keys Pro Mechanical Keyboard', 'Computing', 7999, 18, 'keyboard', 280, 4.6, 'Hot-swappable mechanical keyboard with quiet tactile switches.'),
  p('p6', 'Glide Wireless Mouse', 'Computing', 2499, 41, 'mouse', 190, 4.3, 'Ergonomic silent-click mouse with USB-C charging.'),
  p('p7', 'Lumen Desk Lamp', 'Home', 3999, 22, 'lamp', 45, 4.5, 'Dimmable LED desk lamp with warm-to-cool colour temperature.'),
  p('p8', 'Savanna Linen Shirt', 'Fashion', 3299, 27, 'shirt', 30, 4.2, 'Breathable linen shirt, relaxed fit. Sizes S–XXL.'),
  p('p9', 'Trail Daypack 22L', 'Fashion', 5499, 3, 'backpack', 150, 4.6, 'Water-resistant daypack with padded laptop sleeve.'),
  p('p10', 'Kiambu AA Coffee Beans 500g', 'Coffee & Tea', 1450, 60, 'coffee', 25, 4.9, 'Single-origin Kenyan AA, medium roast, notes of blackcurrant and citrus.'),
  p('p11', 'Kericho Gold Tea Tin', 'Coffee & Tea', 650, 0, 'leaf', 95, 4.7, 'Premium loose-leaf Kenyan black tea in a reusable tin.'),
  p('p12', 'Snap 4K Action Camera', 'Wearables', 15999, 6, 'camera', 340, 4.4, 'Waterproof 4K action camera with stabilisation and mounts.'),
  p('p13', 'Arcade Wireless Controller', 'Computing', 5999, 12, 'gamepad', 300, 4.5, 'Bluetooth controller for PC, Android and smart TVs.'),
  p('p14', 'Terra Ceramic Mug Set', 'Home', 1999, 35, 'coffee', 15, 4.3, 'Set of four hand-glazed stoneware mugs.'),
  p('p15', 'Solar Power Bank 20,000mAh', 'Computing', 3499, 25, 'sun', 50, 4.4, 'Rugged power bank with solar panel, two USB-C ports.'),
  p('p16', 'Studio Buds', 'Audio', 6999, 2, 'headphones', 330, 4.5, 'True wireless earbuds with transparency mode and 30-hour case.'),
];

export const seedOrders = () => {
  const d = (days) => new Date(Date.now() - days * 864e5).toISOString();
  return [
    { id: 'KM-10421', date: d(1), customer: 'Amina Otieno', phone: '0722 *** 481', zone: 'Nairobi suburbs', items: [{ id: 'p1', name: 'Pulse ANC Headphones', qty: 1, price: 12999 }], delivery: 300, total: 13299, status: 'Processing', payment: { method: 'M-Pesa', receipt: 'SKD4H2LQ8P', status: 'Paid' } },
    { id: 'KM-10420', date: d(2), customer: 'Brian Kamau', phone: '0711 *** 902', zone: 'Nairobi CBD', items: [{ id: 'p10', name: 'Kiambu AA Coffee Beans 500g', qty: 3, price: 1450 }, { id: 'p14', name: 'Terra Ceramic Mug Set', qty: 1, price: 1999 }], delivery: 150, total: 6499, status: 'Delivered', payment: { method: 'M-Pesa', receipt: 'SKC8J1MX2T', status: 'Paid' } },
    { id: 'KM-10419', date: d(3), customer: 'Grace Wanjiru', phone: '0733 *** 156', zone: 'Mombasa, Kisumu, Nakuru, Eldoret', items: [{ id: 'p3', name: 'Stride Smartwatch', qty: 1, price: 9499 }], delivery: 500, total: 9999, status: 'Dispatched', payment: { method: 'Card', receipt: 'ch_demo_7Hq2', status: 'Paid' } },
    { id: 'KM-10418', date: d(4), customer: 'David Mwangi', phone: '0790 *** 233', zone: 'Rest of Kenya (courier)', items: [{ id: 'p9', name: 'Trail Daypack 22L', qty: 1, price: 5499 }], delivery: 650, total: 6149, status: 'Pending payment', payment: { method: 'Pay on delivery', receipt: '', status: 'Unpaid' } },
  ];
};
