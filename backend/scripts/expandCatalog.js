/**
 * Idempotent catalog expansion script.
 * Adds rich varieties of Grains, Fruits, Vegetables, Pulses, Dairy Products,
 * Seeds, and Agricultural Land Listings across Indian agricultural hubs
 * without wiping existing users, orders, deals, or complaints.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const LandListing = require('../models/LandListing');

async function expand() {
  await connectDB();

  const farmers = await User.find({ role: 'farmer' });
  const landowner = await User.findOne({ role: 'landowner' });
  if (!farmers.length || !landowner) {
    console.error('Run "npm run seed" first to create base farmer & landowner accounts.');
    process.exit(1);
  }
  const f1 = farmers[0]._id;
  const f2 = (farmers[1] || farmers[0])._id;

  const catDocs = await Category.find();
  const catMap = Object.fromEntries(catDocs.map((c) => [c.name, c._id]));

  const newProducts = [
    // --- GRAINS ---
    {
      farmer: f1,
      name: 'Extra-Long Grain Basmati Rice',
      categoryName: 'Grains',
      description: 'Naturally aged aromatic 1121 basmati harvested from fertile Himalayan foothills. Elongates twice on cooking.',
      price: 118,
      unit: 'kg',
      quantity: 900,
      location: 'Karnal, Haryana',
      images: ['https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=900&q=80'],
      isFeatured: true,
      minBulkQty: 25,
    },
    {
      farmer: f2,
      name: 'MP Sharbati Whole Wheat',
      categoryName: 'Grains',
      description: 'Golden, naturally sweet Sharbati wheat grains ideal for soft rotis and artisan stone-ground chakki atta.',
      price: 46,
      unit: 'kg',
      quantity: 1500,
      location: 'Indore, Madhya Pradesh',
      images: ['https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      minBulkQty: 50,
    },
    {
      farmer: f1,
      name: 'Golden Sweet Corn (Maize)',
      categoryName: 'Grains',
      description: 'Plump, sun-dried yellow maize kernels rich in fiber — suitable for flour mills, poultry, and goshala feed.',
      price: 32,
      unit: 'kg',
      quantity: 1100,
      location: 'Ludhiana, Punjab',
      images: ['https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=900&q=80'],
      isSurplus: true,
      minBulkQty: 50,
    },
    {
      farmer: f2,
      name: 'Himalayan Organic Rolled Oats',
      categoryName: 'Grains',
      description: 'Whole-grain steamed oats grown in cool mountain valleys. High in beta-glucan soluble fiber.',
      price: 135,
      unit: 'kg',
      quantity: 340,
      location: 'Shimla, Himachal Pradesh',
      images: ['https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      minBulkQty: 15,
    },
    {
      farmer: f1,
      name: 'Desert-Grown Whole Barley (Jau)',
      categoryName: 'Grains',
      description: 'Clean, nutrient-rich whole barley harvested dry in Rajasthan. Ideal for malt, sattu, and healthy multigrain blends.',
      price: 44,
      unit: 'kg',
      quantity: 780,
      location: 'Jaipur, Rajasthan',
      images: ['https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 40,
    },

    // --- FRUITS ---
    {
      farmer: f2,
      name: 'Himachali Royal Delicious Apples',
      categoryName: 'Fruits',
      description: 'Crisp, juicy high-altitude apples picked straight from Shimla orchards with natural sweetness and deep crunch.',
      price: 165,
      unit: 'kg',
      quantity: 420,
      location: 'Shimla, Himachal Pradesh',
      images: ['https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=80'],
      isFeatured: true,
      minBulkQty: 20,
    },
    {
      farmer: f1,
      name: 'Wayanad Robusta Bananas',
      categoryName: 'Fruits',
      description: 'Farm-fresh naturally ripened bananas harvested in green-to-gold bunches for retailers and smoothie bars.',
      price: 42,
      unit: 'dozen',
      quantity: 520,
      location: 'Wayanad, Kerala',
      images: ['https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 25,
    },
    {
      farmer: f2,
      name: 'Nagpur Mandarin Oranges',
      categoryName: 'Fruits',
      description: 'GI-famous tangy-sweet Nagpur santra packed with Vitamin C — prime supply for cold-pressed juice businesses.',
      price: 78,
      unit: 'kg',
      quantity: 640,
      location: 'Nagpur, Maharashtra',
      images: ['https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=900&q=80'],
      isFeatured: true,
      minBulkQty: 25,
    },
    {
      farmer: f1,
      name: 'Thompson Seedless Green Grapes',
      categoryName: 'Fruits',
      description: 'Export-grade crisp green grapes grown under drip fertigation in Nashik vineyards.',
      price: 96,
      unit: 'kg',
      quantity: 380,
      location: 'Nashik, Maharashtra',
      images: ['https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      minBulkQty: 15,
    },
    {
      farmer: f2,
      name: 'Mahabaleshwar Fresh Strawberries',
      categoryName: 'Fruits',
      description: 'Hand-packed aromatic red strawberries harvested at dawn for cafes, juice brands, and direct retail.',
      price: 260,
      unit: 'kg',
      quantity: 140,
      location: 'Pune, Maharashtra',
      images: ['https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      minBulkQty: 10,
    },

    // --- VEGETABLES ---
    {
      farmer: f2,
      name: 'Nilgiri Sweet Fresh Carrots',
      categoryName: 'Vegetables',
      description: 'Bright orange crunchy carrots washed in mountain spring water. High beta-carotene content for juices & kitchens.',
      price: 52,
      unit: 'kg',
      quantity: 450,
      location: 'Coimbatore, Tamil Nadu',
      images: ['https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 25,
    },
    {
      farmer: f1,
      name: 'Farm-Fresh Kufri Jyoti Potatoes',
      categoryName: 'Vegetables',
      description: 'Uniform, firm potatoes with thin skin — great for home cooking, chips, and restaurant bulk supply.',
      price: 24,
      unit: 'kg',
      quantity: 1400,
      location: 'Amritsar, Punjab',
      images: ['https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=80'],
      isSurplus: true,
      minBulkQty: 50,
    },
    {
      farmer: f2,
      name: 'Organic Baby Spinach (Palak)',
      categoryName: 'Vegetables',
      description: 'Tender, iron-rich green spinach harvested daily without chemical sprays. Tied in fresh dampened bundles.',
      price: 25,
      unit: 'bundle',
      quantity: 310,
      location: 'Bengaluru Rural, Karnataka',
      images: ['https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      minBulkQty: 20,
    },
    {
      farmer: f1,
      name: 'Crisp Green Broccoli Florets',
      categoryName: 'Vegetables',
      description: 'Tight-head dark green broccoli crowns cooled right after harvest for extended shelf freshness.',
      price: 112,
      unit: 'kg',
      quantity: 185,
      location: 'Pune, Maharashtra',
      images: ['https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      minBulkQty: 10,
    },
    {
      farmer: f1,
      name: 'Tri-Color Bell Peppers (Capsicum)',
      categoryName: 'Vegetables',
      description: 'Greenhouse-grown sweet red, yellow, and green capsicums with glossy thick walls.',
      price: 98,
      unit: 'kg',
      quantity: 220,
      location: 'Solapur, Maharashtra',
      images: ['https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 15,
    },
    {
      farmer: f2,
      name: 'Snow-White Farm Cauliflower',
      categoryName: 'Vegetables',
      description: 'Compact fresh cauliflower heads harvested before sunrise to preserve sweetness and crisp texture.',
      price: 36,
      unit: 'piece',
      quantity: 390,
      location: 'Varanasi, Uttar Pradesh',
      images: ['https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 25,
    },
    {
      farmer: f1,
      name: 'Crisp Polyhouse Cucumbers',
      categoryName: 'Vegetables',
      description: 'Seedless, burpless English-style cucumbers ideal for fresh salads, hotels, and detox juices.',
      price: 44,
      unit: 'kg',
      quantity: 410,
      location: 'Guntur, Andhra Pradesh',
      images: ['https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 20,
    },

    // --- PULSES ---
    {
      farmer: f2,
      name: 'Whole Green Moong Beans',
      categoryName: 'Pulses',
      description: 'High-protein sprouting-grade green gram dried naturally under sunlight with zero artificial polish.',
      price: 112,
      unit: 'kg',
      quantity: 560,
      location: 'Warangal, Telangana',
      images: ['https://images.unsplash.com/photo-1551462147-ff29053bfc14?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      minBulkQty: 25,
    },
    {
      farmer: f1,
      name: 'Organic Red Masoor Dal',
      categoryName: 'Pulses',
      description: 'Fast-cooking split red lentils sourced directly from Madhya Pradesh smallholder collectives.',
      price: 94,
      unit: 'kg',
      quantity: 640,
      location: 'Indore, Madhya Pradesh',
      images: ['https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      minBulkQty: 25,
    },
    {
      farmer: f2,
      name: 'Premium Kabuli Chickpeas (Chana)',
      categoryName: 'Pulses',
      description: 'Bold-size cream-colored chickpeas with rich nutty taste — ideal for wholesale grocers and catering.',
      price: 128,
      unit: 'kg',
      quantity: 490,
      location: 'Jaipur, Rajasthan',
      images: ['https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 30,
    },

    // --- DAIRY PRODUCTS ---
    {
      farmer: f2,
      name: 'Pure Bilona A2 Cow Ghee',
      categoryName: 'Dairy Products',
      description: 'Traditional hand-churned curd ghee from free-grazing Gir cows. Rich grainy texture and nutty aroma.',
      price: 1450,
      unit: 'litre',
      quantity: 85,
      location: 'Anand, Gujarat',
      images: ['https://images.unsplash.com/photo-1631451095765-2c91616fc9e6?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      isFeatured: true,
      minBulkQty: 5,
    },
    {
      farmer: f1,
      name: 'Fresh Malai Farm Paneer',
      categoryName: 'Dairy Products',
      description: 'Soft, high-protein cottage cheese crafted daily from full-cream buffalo & cow milk without preservatives.',
      price: 380,
      unit: 'kg',
      quantity: 120,
      location: 'Karnal, Haryana',
      images: ['https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 10,
    },
    {
      farmer: f2,
      name: 'Thick Clay-Pot Probiotic Curd',
      categoryName: 'Dairy Products',
      description: 'Naturally fermented creamy dahi set in earthen pots for balanced gut-friendly probiotics.',
      price: 78,
      unit: 'kg',
      quantity: 165,
      location: 'Anand, Gujarat',
      images: ['https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      minBulkQty: 15,
    },
    {
      farmer: f1,
      name: 'Cultured Unsalted White Butter',
      categoryName: 'Dairy Products',
      description: 'Freshly churned traditional makkhan with zero added salt or artificial coloring.',
      price: 540,
      unit: 'kg',
      quantity: 70,
      location: 'Ludhiana, Punjab',
      images: ['https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 5,
    },

    // --- SEEDS ---
    {
      farmer: f1,
      name: 'Hybrid Sunflower Oilseeds',
      categoryName: 'Seeds',
      description: 'High oil-content black sunflower seeds tested at 94%+ germination rate for commercial oilseed farming.',
      price: 290,
      unit: 'bag',
      quantity: 260,
      location: 'Guntur, Andhra Pradesh',
      images: ['https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 10,
    },
    {
      farmer: f2,
      name: 'Organic Pumpkin Seeds (Planting & Edible)',
      categoryName: 'Seeds',
      description: 'Plump untreated pepitas suitable for both gourmet processing and high-yield seasonal vine sowing.',
      price: 410,
      unit: 'kg',
      quantity: 195,
      location: 'Indore, Madhya Pradesh',
      images: ['https://images.unsplash.com/photo-1509912760195-4f6cfd8cce2c?auto=format&fit=crop&w=900&q=80'],
      isOrganic: true,
      minBulkQty: 10,
    },
    {
      farmer: f1,
      name: 'Certified Mustard & Coriander Seed Mix',
      categoryName: 'Seeds',
      description: 'Drought-tolerant heirloom spice and oilseed pack ideal for Rabi intercropping across North & Central India.',
      price: 185,
      unit: 'bag',
      quantity: 310,
      location: 'Jaipur, Rajasthan',
      images: ['https://images.unsplash.com/photo-1473973266408-ed4e27abdd47?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 15,
    },
    {
      farmer: f2,
      name: 'Basmati Paddy Foundation Seeds',
      categoryName: 'Seeds',
      description: 'Disease-resistant foundation paddy seeds certified for high tiller strength and fragrant long grains.',
      price: 340,
      unit: 'bag',
      quantity: 240,
      location: 'Amritsar, Punjab',
      images: ['https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80'],
      minBulkQty: 10,
    },
  ];

  let addedProducts = 0;
  for (const item of newProducts) {
    const exists = await Product.findOne({ name: item.name });
    if (!exists) {
      await Product.create({
        ...item,
        category: catMap[item.categoryName],
        status: 'Available',
      });
      addedProducts++;
    }
  }

  const newLands = [
    {
      landowner: landowner._id,
      title: '15-Acre Canal-Fed Wheat & Paddy Belt Land',
      location: 'Ludhiana, Punjab',
      acreage: 15,
      soilType: 'Alluvial',
      waterAvailability: 'Canal Irrigation',
      rentalPrice: 120000,
      rentalPeriod: 'yearly',
      description: 'Prime Doaba flat farmland ideal for mechanized wheat, basmati paddy, and potato cultivation with wide tractor lane.',
      features: ['Tube Well Backup', 'Tractor Storage', 'Wide Road Access', 'Clear Documents'],
      images: ['https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80'],
      status: 'Available',
    },
    {
      landowner: landowner._id,
      title: '7-Acre Organic Spice & Horticulture Estate',
      location: 'Wayanad, Kerala',
      acreage: 7,
      soilType: 'Laterite',
      waterAvailability: 'Pond / Lake',
      rentalPrice: 54000,
      rentalPeriod: 'yearly',
      description: 'Lush shaded highland plot suitable for black pepper, cardamom, ginger, banana, and organic coffee intercropping.',
      features: ['Natural Spring Pond', 'Shade Trees', 'Organic Certified Soil'],
      images: ['https://images.unsplash.com/photo-1499529112087-3cb3b73cec95?auto=format&fit=crop&w=1000&q=80'],
      status: 'Available',
    },
    {
      landowner: landowner._id,
      title: '10-Acre Solar-Irrigated Vegetable Farm',
      location: 'Anand, Gujarat',
      acreage: 10,
      soilType: 'Loamy',
      waterAvailability: 'Drip System',
      rentalPrice: 8500,
      rentalPeriod: 'monthly',
      description: 'Zero-energy-cost solar pump irrigation connected to full drip lines, ideal for dairy fodder, bananas, and vegetables.',
      features: ['Solar Water Pump', 'Full Drip Network', 'Boundary Fencing'],
      images: ['https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1000&q=80'],
      status: 'Available',
    },
    {
      landowner: landowner._id,
      title: '9-Acre Pulses & Oilseeds Black Soil Plot',
      location: 'Indore, Madhya Pradesh',
      acreage: 9,
      soilType: 'Black Cotton',
      waterAvailability: 'Borewell',
      rentalPrice: 42000,
      rentalPeriod: 'seasonal',
      description: 'Well-drained Malwa plateau farmland known for Sharbati wheat, soybean, gram, and masoor dal yields.',
      features: ['2 Borewells', 'Storage Godown 500m Away', 'Highway Access'],
      images: ['https://images.unsplash.com/photo-1523741543316-beb7fc7023d8?auto=format&fit=crop&w=1000&q=80'],
      status: 'Available',
    },
    {
      landowner: landowner._id,
      title: '5-Acre River-Adjacent Chilli & Cotton Plot',
      location: 'Guntur, Andhra Pradesh',
      acreage: 5,
      soilType: 'Black Cotton',
      waterAvailability: 'River Nearby',
      rentalPrice: 38000,
      rentalPeriod: 'yearly',
      description: 'Rich mineral soil ideal for red chillies, pulses, sunflower seeds, and vegetable seed multiplication.',
      features: ['Drying Yard Included', 'Electricity Pole On-Site', 'Motorable Access'],
      images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80'],
      status: 'Available',
    },
  ];

  let addedLands = 0;
  for (const land of newLands) {
    const exists = await LandListing.findOne({ title: land.title });
    if (!exists) {
      await LandListing.create(land);
      addedLands++;
    }
  }

  const totalProducts = await Product.countDocuments();
  const totalLands = await LandListing.countDocuments();
  console.log(`Added ${addedProducts} new products (Total products: ${totalProducts})`);
  console.log(`Added ${addedLands} new land listings (Total lands: ${totalLands})`);

  await mongoose.disconnect();
}

expand().catch((err) => {
  console.error('Expand catalog error:', err);
  process.exit(1);
});
