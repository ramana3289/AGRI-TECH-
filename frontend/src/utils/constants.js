export const ROLE_LABELS = {
  farmer: 'Farmer',
  customer: 'Customer',
  shop: 'Agricultural Shop',
  juice_business: 'Juice Business',
  goshala: 'Goshala',
  landowner: 'Landowner',
  admin: 'Administrator',
};

export const ROLE_DASHBOARD_PATH = {
  farmer: '/dashboard/farmer',
  customer: '/dashboard/customer',
  shop: '/dashboard/shop',
  juice_business: '/dashboard/juice-business',
  goshala: '/dashboard/goshala',
  landowner: '/dashboard/landowner',
  admin: '/dashboard/admin',
};

export const PUBLIC_ROLES = [
  {
    value: 'farmer',
    label: 'Farmer',
    desc: 'Sell fresh harvest, run daily deals & lease farmland.',
    orgLabel: 'Farm Name',
  },
  {
    value: 'customer',
    label: 'Customer',
    desc: 'Shop farm-fresh produce directly from verified growers.',
    orgLabel: null,
  },
  {
    value: 'shop',
    label: 'Agricultural Shop',
    desc: 'Source bulk seeds, grains, and produce for retail.',
    orgLabel: 'Shop Name',
  },
  {
    value: 'juice_business',
    label: 'Juice Business',
    desc: 'Procure fresh fruits & organic veggies in bulk.',
    orgLabel: 'Business Name',
  },
  {
    value: 'goshala',
    label: 'Goshala',
    desc: 'Order bulk grains, fodder & surplus farm produce.',
    orgLabel: 'Goshala Name',
  },
  {
    value: 'landowner',
    label: 'Landowner',
    desc: 'List agricultural land & connect with trusted farmers.',
    orgLabel: 'Estate / Landowner Group (optional)',
  },
];

export const BUSINESS_ROLES = ['shop', 'juice_business', 'goshala'];

export const PRODUCT_CATEGORIES = [
  'Rice and Grains',
  'Vegetables',
  'Fruits',
  'Seeds',
  'Fertilizers',
  'Organic Products',
  'Dairy Products',
  'Farming Equipment',
  'Pulses',
  'Spices',
];

export const QUALITY_GRADES = [
  'Premium A+',
  'Grade A',
  'Organic Certified',
  'Export Grade',
  'Standard',
];

export const AGRI_LOCATIONS = [
  'Nashik, Maharashtra',
  'Pune, Maharashtra',
  'Solapur, Maharashtra',
  'Ratnagiri, Maharashtra',
  'Sangli, Maharashtra',
  'Nagpur, Maharashtra',
  'Mandya, Karnataka',
  'Mysuru, Karnataka',
  'Bengaluru Rural, Karnataka',
  'Kalaburagi, Karnataka',
  'Shimla, Himachal Pradesh',
  'Amritsar, Punjab',
  'Ludhiana, Punjab',
  'Karnal, Haryana',
  'Jaipur, Rajasthan',
  'Indore, Madhya Pradesh',
  'Anand, Gujarat',
  'Guntur, Andhra Pradesh',
  'Warangal, Telangana',
  'Coimbatore, Tamil Nadu',
  'Wayanad, Kerala',
  'Darjeeling, West Bengal',
  'Varanasi, Uttar Pradesh',
  'Bhubaneswar, Odisha',
];

export const makeUpiId = (name, fallback = 'agritech@upi') => {
  if (!name) return fallback;
  const slug = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 18);
  return slug ? `${slug}.agri@upi` : fallback;
};

export const PRODUCT_UNITS = ['kg', 'quintal', 'ton', 'litre', 'dozen', 'piece', 'bundle', 'bag'];

export const SOIL_TYPES = [
  'Loamy',
  'Black Cotton',
  'Red Soil',
  'Alluvial',
  'Clay',
  'Sandy',
  'Laterite',
  'Other',
];

export const WATER_SOURCES = [
  'Borewell',
  'Canal Irrigation',
  'River Nearby',
  'Rain-fed',
  'Drip System',
  'Pond / Lake',
  'Multiple Sources',
];

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Accepted',
  'Rejected',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const COMPLAINT_CATEGORIES = [
  'Product Quality',
  'Order Issue',
  'Delivery Delay',
  'Payment Issue',
  'Land Leasing',
  'Account Issue',
  'Other',
];

export const STATUS_BADGE_CLASSES = {
  Pending: 'bg-amber-100 text-amber-800 border border-amber-200',
  Confirmed: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  Accepted: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  Processing: 'bg-sky-100 text-sky-800 border border-sky-200',
  Shipped: 'bg-indigo-100 text-indigo-800 border border-indigo-200',
  Delivered: 'bg-forest-100 text-forest-800 border border-forest-200',
  Rejected: 'bg-red-100 text-red-800 border border-red-200',
  Cancelled: 'bg-gray-100 text-gray-700 border border-gray-200',
  Available: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  'Out of Stock': 'bg-red-100 text-red-800 border border-red-200',
  Inactive: 'bg-gray-100 text-gray-600 border border-gray-200',
  Suspended: 'bg-red-100 text-red-700 border border-red-200',
  Leased: 'bg-amber-100 text-amber-800 border border-amber-200',
  Approved: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  Withdrawn: 'bg-gray-100 text-gray-600 border border-gray-200',
  Open: 'bg-amber-100 text-amber-800 border border-amber-200',
  'In Review': 'bg-sky-100 text-sky-800 border border-sky-200',
  Resolved: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  Closed: 'bg-gray-100 text-gray-700 border border-gray-200',
};

export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const FALLBACK_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80';

export const FALLBACK_LAND_IMAGE =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80';

export const resolveImageUrl = (path, fallback = FALLBACK_PRODUCT_IMAGE) => {
  if (!path) return fallback;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  return path.startsWith('/') ? path : `/${path}`;
};

export const getApiError = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message || error?.message || fallback;

export const toLocalDateTimeInput = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

export const getTimeRemaining = (expiresAt) => {
  const total = new Date(expiresAt).getTime() - Date.now();
  if (total <= 0) return { expired: true, label: 'Expired' };
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((total / (1000 * 60)) % 60);
  if (days > 0) return { expired: false, label: `${days}d ${hours}h left` };
  if (hours > 0) return { expired: false, label: `${hours}h ${mins}m left` };
  return { expired: false, label: `${Math.max(1, mins)}m left` };
};
