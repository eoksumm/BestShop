require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const connectDB = require('./config/db');

const products = [
  {
    name: 'Laptop',
    description: 'A good laptop for daily tasks and homework.',
    price: 599.99,
    category: 'Computers',
    stock: 20,
    image: 'https://www.hp.com/content/dam/sites/worldwide/personal-computers/consumer/laptops-and-2-in-1s/new/bf-updates/media@2x1.jpg'
  },
  {
    name: 'Wireless Mouse',
    description: 'Ergonomic computer mouse. Connects via USB or Bluetooth.',
    price: 19.99,
    category: 'Accessories',
    stock: 50,
    image: 'https://img-resizer.cyberport.de/cp/images/684x684/PI_684254122'
  },
  {
    name: 'Keyboard',
    description: 'Mechanical keyboard for working and gaming.',
    price: 39.99,
    category: 'Accessories',
    stock: 40,
    image: 'https://www.cnet.com/a/img/resize/c2fb79b15d18f335e85fc4acd72910059cc9758b/hub/2021/08/20/453e37bf-61cb-4e16-ad90-fd822bdc390a/keychron-k3-mechanical-keyboard.jpg?auto=webp&fit=crop&height=900&width=1200'
  },
  {
    name: 'Monitor',
    description: '27-inch screen for your desk.',
    price: 179.99,
    category: 'Computers',
    stock: 15,
    image: 'https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/peripherals/monitors/s-series/s2725h/pdp/monitor-s2725h-pdp-module-hero.psd?fmt=jpg&wid=3000&hei=2063'
  },
  {
    name: 'Headphones',
    description: 'Over-ear headphones for listening to music.',
    price: 85.00,
    category: 'Audio',
    stock: 30,
    image: 'https://accessworld.in/cdn/shop/files/Bose_QC_ultra_Headphone_Black_1.jpg?v=1706784117&width=1500'
  },
  {
    name: 'Phone Charger',
    description: '65W wall charger and cable.',
    price: 15.50,
    category: 'Accessories',
    stock: 100,
    image: 'https://cdn.shopify.com/s/files/1/1603/9553/files/Artboard_1_fefd9b6a-7533-4bf3-b8ab-61585e3f1570.jpg?v=1722427853'
  },
  {
    name: 'iPhone 17 Pro',
    description: 'Good camera and smooth performance.',
    price: 1099.99,
    category: 'Phones',
    stock: 18,
    image: 'https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_161551891?x=536&y=402&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=536&ey=402&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=536&cdy=402'
  }
];

async function seedDB() {
  try {
    await connectDB();
    await Product.deleteMany({});
    console.log('Cleared old products');

    const created = await Product.insertMany(products);
    console.log(`Inserted ${created.length} products`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seedDB();
