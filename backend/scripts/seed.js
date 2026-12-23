require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Deal = require('../models/Deal');
const LandListing = require('../models/LandListing');
const LeaseRequest = require('../models/LeaseRequest');
const Order = require('../models/Order');
const Complaint = require('../models/Complaint');

const CATEGORIES = [
  { name: 'Vegetables', slug: 'vegetables', description: 'Farm-fresh seasonal vegetables and leafy greens.' },
  { name: 'Fruits', slug: 'fruits', description: 'Sun-ripened orchard fruits ideal for retail and juice businesses.' },
  { name: 'Grains', slug: 'grains', description: 'Wheat, rice, millets, and staple cereal grains.' },
  { name: 'Pulses', slug: 'pulses', description: 'Protein-rich lentils, chickpeas, and dals.' },
  { name: 'Dairy Products', slug: 'dairy-products', description: 'Fresh farm milk, ghee, paneer, and butter.' },
  { name: 'Organic Products', slug: 'organic-products', description: 'Certified chemical-free organic harvests.' },
  { name: 'Seeds', slug: 'seeds', description: 'High-germination heirloom and hybrid agricultural seeds.' },
  { name: 'Other Agricultural Products', slug: 'other-agricultural-products', description: 'Fodder, jaggery, honey, vermicompost, and allied farm goods.' },
];

async function seed() {
  await connectDB();
  console.log('Clearing existing sample data...');
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Deal.deleteMany({}),
    LandListing.deleteMany({}),
    LeaseRequest.deleteMany({}),
    Order.deleteMany({}),
    Complaint.deleteMany({}),
  ]);

  console.log('Creating categories...');
  const catDocs = await Category.insertMany(CATEGORIES);
  const catMap = Object.fromEntries(catDocs.map((c) => [c.name, c._id]));

  console.log('Creating users across all 7 roles...');
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@agritech.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

  const users = await User.create([
    {
      name: process.env.ADMIN_NAME || 'AgriTech Administrator',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      phone: '+91 80 4567 8900',
      location: 'Bengaluru, Karnataka',
      organizationName: 'AgriTech Headquarters',
    },
    {
      name: 'Ramesh Patel',
      email: 'farmer@agritech.com',
      password: 'Password@123',
      role: 'farmer',
      phone: '+91 98230 11223',
      location: 'Nashik, Maharashtra',
      address: 'Plot 14, Green Valley Farm, Niphad Road, Nashik',
      organizationName: 'Patel Organic Farms',
      bio: 'Third-generation organic grower specializing in tomatoes, grapes, and chemical-free vegetables.',
    },
    {
      name: 'Lakshmi Devi',
      email: 'lakshmi.farmer@agritech.com',
      password: 'Password@123',
      role: 'farmer',
      phone: '+91 94480 55667',
      location: 'Mandya, Karnataka',
      address: 'Cauvery Belt Farms, Maddur, Mandya',
      organizationName: 'Cauvery Harvest Collective',
      bio: 'Delivering heirloom rice, pulses, fresh dairy, and seasonal fruits directly from Mandya.',
    },
    {
      name: 'Priya Nair',
      email: 'customer@agritech.com',
      password: 'Password@123',
      role: 'customer',
      phone: '+91 99001 22334',
      location: 'Bengaluru, Karnataka',
      address: '204 Green Oaks Apartment, Indiranagar, Bengaluru 560038',
    },
    {
      name: 'Karthik Reddy',
      email: 'shop@agritech.com',
      password: 'Password@123',
      role: 'shop',
      phone: '+91 98490 77889',
      location: 'Hyderabad, Telangana',
      address: 'Market Yard Road, Secunderabad, Hyderabad',
      organizationName: 'Kisan Seva Agro Shop',
      bio: 'Retail agricultural store supplying certified seeds, grains, and farm essentials.',
    },
    {
      name: 'Ananya Sharma',
      email: 'juice@agritech.com',
      password: 'Password@123',
      role: 'juice_business',
      phone: '+91 98111 66554',
      location: 'Pune, Maharashtra',
      address: 'Unit 9, Koregaon Industrial Park, Pune',
      organizationName: 'PurePress Fresh Juices',
      bio: 'Cold-pressed juice brand sourcing ripe fruits directly from orchard growers.',
    },
    {
      name: 'Govind Das',
      email: 'goshala@agritech.com',
      password: 'Password@123',
      role: 'goshala',
      phone: '+91 97650 44332',
      location: 'Coimbatore, Tamil Nadu',
      address: 'Kamdhenu Road, Pollachi, Coimbatore',
      organizationName: 'Kamdhenu Seva Goshala',
      bio: 'Community goshala caring for 180+ indigenous cows, sourcing bulk grains and green fodder.',
    },
    {
      name: 'Suresh Gowda',
      email: 'landowner@agritech.com',
      password: 'Password@123',
      role: 'landowner',
      phone: '+91 98450 99881',
      location: 'Mysuru, Karnataka',
      address: 'Srirangapatna Highway, Mysuru',
      organizationName: 'Gowda Heritage Estates',
      bio: 'Offering well-irrigated, road-accessible agricultural plots for sustainable farming leases.',
    },
  ]);

  const farmer1 = users.find((u) => u.email === 'farmer@agritech.com');
  const farmer2 = users.find((u) => u.email === 'lakshmi.farmer@agritech.com');
  const customer = users.find((u) => u.email === 'customer@agritech.com');
  const juice = users.find((u) => u.email === 'juice@agritech.com');
  const goshala = users.find((u) => u.email === 'goshala@agritech.com');
  const landowner = users.find((u) => u.email === 'landowner@agritech.com');

  console.log('Creating 12 agricultural products across all 8 categories...');
  const products = await Product.insertMany([
    {
      farmer: farmer1._id,
      name: 'Vine-Ripened Organic Tomatoes',
      category: catMap['Vegetables'],
      categoryName: 'Vegetables',
      description: 'Hand-picked hybrid red tomatoes grown without synthetic pesticides. Ideal for households and juice/sauce processors.',
      price: 38,
      unit: 'kg',
      quantity: 320,
      location: 'Nashik, Maharashtra',
      images: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      isFeatured: true,
      minBulkQty: 25,
    },
    {
      farmer: farmer1._id,
      name: 'Fresh Red Onions (Grade A)',
      category: catMap['Vegetables'],
      categoryName: 'Vegetables',
      description: 'Naturally cured Nashik red onions with long shelf life and rich pungency. Packed in breathable mesh sacks.',
      price: 28,
      unit: 'kg',
      quantity: 850,
      location: 'Nashik, Maharashtra',
      images: ['https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=900&q=80'],
      isSurplus: true,
      isFeatured: true,
      minBulkQty: 50,
    },
    {
      farmer: farmer1._id,
      name: 'Alphonso & Kesar Orchard Mangoes',
      category: catMap['Fruits'],
      categoryName: 'Fruits',
      description: 'Naturally ripened sweet mangoes harvested at peak Brix level. Perfect for fresh retail and cold-press juice brands.',
      price: 145,
      unit: 'kg',
      quantity: 240,
      location: 'Ratnagiri, Maharashtra',
      images: ['https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      isFeatured: true,
      minBulkQty: 20,
    },
    {
      farmer: farmer1._id,
      name: 'Ruby Red Pomegranates',
      category: catMap['Fruits'],
      categoryName: 'Fruits',
      description: 'Juicy Bhagwa pomegranates packed with antioxidants. Bulk crates available for juice businesses.',
      price: 120,
      unit: 'kg',
      quantity: 190,
      location: 'Solapur, Maharashtra',
      images: ['https://images.unsplash.com/photo-1541344999736-83eca272f6fc?auto=format&fit=crop&w=900&q=80'],
      isFeatured: true,
      minBulkQty: 20,
    },
    {
      farmer: farmer2._id,
      name: 'Heirloom Sona Masoori Rice',
      category: catMap['Grains'],
      categoryName: 'Grains',
      description: 'Aromatic low-starch aged rice milled fresh from our Cauvery delta harvest. Clean and stone-free.',
      price: 68,
      unit: 'kg',
      quantity: 1200,
      location: 'Mandya, Karnataka',
      images: ['https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80'],
      isFeatured: true,
      minBulkQty: 50,
    },
    {
      farmer: farmer2._id,
      name: 'Organic Finger Millet (Ragi)',
      category: catMap['Grains'],
      categoryName: 'Grains',
      description: 'Nutrient-dense sun-dried ragi grains grown with natural compost. Excellent for flour mills and health stores.',
      price: 54,
      unit: 'kg',
      quantity: 600,
      location: 'Mandya, Karnataka',
      images: ['https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      isFeatured: true,
      minBulkQty: 30,
    },
    {
      farmer: farmer2._id,
      name: 'Unpolished Toor Dal (Split Pigeon Pea)',
      category: catMap['Pulses'],
      categoryName: 'Pulses',
      description: 'Farm-processed unpolished toor dal retaining natural oils and flavor. Fast cooking and rich in protein.',
      price: 138,
      unit: 'kg',
      quantity: 420,
      location: 'Kalaburagi, Karnataka',
      images: ['https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=900&q=80'],
      isFeatured: true,
      minBulkQty: 25,
    },
    {
      farmer: farmer2._id,
      name: 'A2 Gir Cow Fresh Milk',
      category: catMap['Dairy Products'],
      categoryName: 'Dairy Products',
      description: 'Morning-milked pure A2 cow milk chilled within 30 minutes of milking. Zero preservatives or additives.',
      price: 85,
      unit: 'litre',
      quantity: 110,
      location: 'Mandya, Karnataka',
      images: ['https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      isFeatured: true,
      minBulkQty: 15,
    },
    {
      farmer: farmer1._id,
      name: 'Certified Organic Raw Wild Honey',
      category: catMap['Organic Products'],
      categoryName: 'Organic Products',
      description: 'Unheated, raw forest honey harvested sustainably from Western Ghats apiaries.',
      price: 460,
      unit: 'kg',
      quantity: 65,
      location: 'Sahyadri Hills, Maharashtra',
      images: ['https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      minBulkQty: 5,
    },
    {
      farmer: farmer2._id,
      name: 'High-Yield Vegetable Seed Kit',
      category: catMap['Seeds'],
      categoryName: 'Seeds',
      description: 'Germination-tested heirloom seed pack including tomato, okra, spinach, coriander, and chilli varieties.',
      price: 220,
      unit: 'bag',
      quantity: 180,
      location: 'Mysuru, Karnataka',
      images: ['https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 10,
    },
    {
      farmer: farmer1._id,
      name: 'Green Napier Cattle Fodder Bundles',
      category: catMap['Other Agricultural Products'],
      categoryName: 'Other Agricultural Products',
      description: 'Freshly cut nutrient-rich green fodder ideal for goshalas and dairy cooperatives.',
      price: 180,
      unit: 'bundle',
      quantity: 300,
      location: 'Nashik, Maharashtra',
      images: ['https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=900&q=80'],
      isSurplus: true,
      minBulkQty: 20,
    },
    {
      farmer: farmer2._id,
      name: 'Organic Sugarcane Jaggery Blocks',
      category: catMap['Other Agricultural Products'],
      categoryName: 'Other Agricultural Products',
      description: 'Traditional chemical-free jaggery prepared in small farm batches using iron pans.',
      price: 92,
      unit: 'kg',
      quantity: 260,
      location: 'Mandya, Karnataka',
      images: ['https://images.unsplash.com/photo-1604480132736-44c188fe4d20?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      minBulkQty: 20,
    },
  ]);

  console.log('Creating daily & weekly deals...');
  await Deal.insertMany([
    {
      product: products[0]._id,
      farmer: farmer1._id,
      title: 'Fresh Organic Tomatoes Flash Deal',
      dealType: 'daily',
      originalPrice: 38,
      discountPercent: 20,
      offerPrice: 30.4,
      expiresAt: new Date(Date.now() + 20 * 3600 * 1000),
    },
    {
      product: products[2]._id,
      farmer: farmer1._id,
      title: 'Orchard Mangoes Daily Harvest Drop',
      dealType: 'daily',
      originalPrice: 145,
      discountPercent: 15,
      offerPrice: 123.25,
      expiresAt: new Date(Date.now() + 18 * 3600 * 1000),
    },
    {
      product: products[4]._id,
      farmer: farmer2._id,
      title: 'Sona Masoori Rice Weekly Bulk Saver',
      dealType: 'weekly',
      originalPrice: 68,
      discountPercent: 12,
      offerPrice: 59.84,
      expiresAt: new Date(Date.now() + 5 * 24 * 3600 * 1000),
    },
    {
      product: products[10]._id,
      farmer: farmer1._id,
      title: 'Surplus Green Fodder Weekly Offer',
      dealType: 'weekly',
      originalPrice: 180,
      discountPercent: 25,
      offerPrice: 135,
      expiresAt: new Date(Date.now() + 6 * 24 * 3600 * 1000),
    },
  ]);

  console.log('Creating agricultural land listings...');
  const lands = await LandListing.insertMany([
    {
      landowner: landowner._id,
      title: '6-Acre Irrigated Loamy Plot near Cauvery Canal',
      location: 'Srirangapatna, Mysuru, Karnataka',
      acreage: 6,
      soilType: 'Loamy',
      waterAvailability: 'Canal Irrigation',
      rentalPrice: 48000,
      rentalPeriod: 'yearly',
      description: 'Highly fertile flat farmland with year-round canal irrigation, fenced perimeter, 3-phase electricity, and direct tar road access for tractor and harvest transport.',
      features: ['Fenced Boundary', '3-Phase Power', 'Tractor Road Access', 'Storage Shed'],
      images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80'],
      status: 'Available',
    },
    {
      landowner: landowner._id,
      title: '12-Acre Black Cotton Farmland with Borewells',
      location: 'Niphad, Nashik, Maharashtra',
      acreage: 12,
      soilType: 'Black Cotton',
      waterAvailability: 'Multiple Sources',
      rentalPrice: 9500,
      rentalPeriod: 'monthly',
      description: 'Two high-yield borewells plus drip irrigation manifold already laid out. Previously used for organic grapes and onions.',
      features: ['Drip Lines Installed', '2 Borewells', 'Worker Quarter', 'Solar Pump Ready'],
      images: ['https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=1000&q=80'],
      status: 'Available',
    },
    {
      landowner: landowner._id,
      title: '4.5-Acre Red Soil Organic Orchard Land',
      location: 'Pollachi, Coimbatore, Tamil Nadu',
      acreage: 4.5,
      soilType: 'Red Soil',
      waterAvailability: 'Drip System',
      rentalPrice: 36000,
      rentalPeriod: 'seasonal',
      description: 'Clean pesticide-free soil ideal for coconut intercropping, turmeric, vegetables, or banana cultivation with shaded packing area.',
      features: ['Organic History', 'Shaded Packing Bay', 'Electricity Connected'],
      images: ['https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1000&q=80'],
      status: 'Available',
    },
    {
      landowner: landowner._id,
      title: '8-Acre Alluvial Riverbed Vegetable Farm',
      location: 'Sangli, Maharashtra',
      acreage: 8,
      soilType: 'Alluvial',
      waterAvailability: 'River Nearby',
      rentalPrice: 64000,
      rentalPeriod: 'yearly',
      description: 'Rich silt-deposited agricultural land suitable for high-value horticulture and leafy greens.',
      features: ['River Pump Access', 'Highway 2km Away', 'Clear Title'],
      images: ['https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1000&q=80'],
      status: 'Available',
    },
  ]);

  console.log('Creating sample orders, lease requests & complaints...');
  const sampleOrders = await Order.insertMany([
    {
      orderNumber: 'AGT-100201-DEMO',
      buyer: customer._id,
      buyerRole: 'customer',
      farmer: farmer1._id,
      items: [
        {
          product: products[0]._id,
          name: products[0].name,
          image: products[0].images[0],
          price: 30.4,
          originalPrice: 38,
          quantity: 5,
          unit: 'kg',
          subtotal: 152,
        },
      ],
      totalAmount: 152,
      deliveryAddress: customer.address,
      contactPhone: customer.phone,
      paymentMethod: 'UPI / Bank Transfer',
      status: 'Processing',
      statusHistory: [
        { status: 'Pending', note: 'Order placed.' },
        { status: 'Accepted', note: 'Confirmed by Patel Organic Farms.' },
        { status: 'Processing', note: 'Harvest packed fresh.' },
      ],
    },
    {
      orderNumber: 'AGT-100202-BULK',
      buyer: juice._id,
      buyerRole: 'juice_business',
      farmer: farmer1._id,
      items: [
        {
          product: products[2]._id,
          name: products[2].name,
          image: products[2].images[0],
          price: 123.25,
          originalPrice: 145,
          quantity: 40,
          unit: 'kg',
          subtotal: 4930,
        },
      ],
      totalAmount: 4930,
      isBulkOrder: true,
      deliveryAddress: juice.address,
      contactPhone: juice.phone,
      paymentMethod: 'UPI / Bank Transfer',
      notes: 'Crate packaging preferred for morning cold-press run.',
      status: 'Pending',
      statusHistory: [{ status: 'Pending', note: 'Bulk order placed by PurePress Fresh Juices.' }],
    },
    {
      orderNumber: 'AGT-100203-GOSH',
      buyer: goshala._id,
      buyerRole: 'goshala',
      farmer: farmer1._id,
      items: [
        {
          product: products[10]._id,
          name: products[10].name,
          image: products[10].images[0],
          price: 135,
          originalPrice: 180,
          quantity: 25,
          unit: 'bundle',
          subtotal: 3375,
        },
      ],
      totalAmount: 3375,
      isBulkOrder: true,
      deliveryAddress: goshala.address,
      contactPhone: goshala.phone,
      paymentMethod: 'Cash on Delivery',
      status: 'Delivered',
      statusHistory: [
        { status: 'Pending', note: 'Order placed.' },
        { status: 'Delivered', note: 'Delivered to goshala gate.' },
      ],
    },
  ]);

  await LeaseRequest.create({
    land: lands[0]._id,
    landowner: landowner._id,
    farmer: farmer1._id,
    startDate: new Date(Date.now() + 30 * 24 * 3600 * 1000),
    durationMonths: 12,
    proposedPurpose: 'Organic vegetable & millet rotation',
    offeredRent: 48000,
    message: 'We have 10+ years of organic certification experience and would love to inspect the plot next week.',
    status: 'Pending',
  });

  await Complaint.create({
    user: customer._id,
    userRole: 'customer',
    category: 'Delivery Delay',
    subject: 'Requested afternoon delivery window confirmation',
    description: 'Order AGT-100201-DEMO shows Processing — please confirm whether dispatch reaches Indiranagar before 5 PM.',
    relatedOrder: sampleOrders[0]._id,
    status: 'Open',
  });

  console.log('\n✅ AgriTech database seeded successfully!');
  console.log('----------------------------------------------');
  console.log('Demo Accounts:');
  console.log(`  Admin:          ${adminEmail} / ${adminPassword}`);
  console.log('  Farmer:         farmer@agritech.com / Password@123');
  console.log('  Customer:       customer@agritech.com / Password@123');
  console.log('  Agri Shop:      shop@agritech.com / Password@123');
  console.log('  Juice Business: juice@agritech.com / Password@123');
  console.log('  Goshala:        goshala@agritech.com / Password@123');
  console.log('  Landowner:      landowner@agritech.com / Password@123');
  console.log('----------------------------------------------');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
