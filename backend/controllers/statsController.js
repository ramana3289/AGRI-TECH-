const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Deal = require('../models/Deal');
const LandListing = require('../models/LandListing');
const LeaseRequest = require('../models/LeaseRequest');
const Complaint = require('../models/Complaint');
const ContactMessage = require('../models/ContactMessage');

exports.publicStats = async (_req, res, next) => {
  try {
    const [farmers, businesses, products, orders, lands, activeDeals] = await Promise.all([
      User.countDocuments({ role: 'farmer', isActive: true }),
      User.countDocuments({
        role: { $in: ['shop', 'juice_business', 'goshala'] },
        isActive: true,
      }),
      Product.countDocuments({ status: 'Available' }),
      Order.countDocuments({ status: { $ne: 'Cancelled' } }),
      LandListing.countDocuments({ status: 'Available' }),
      Deal.countDocuments({ isActive: true, expiresAt: { $gt: new Date() } }),
    ]);

    res.json({ stats: { farmers, businesses, products, orders, lands, activeDeals } });
  } catch (err) {
    next(err);
  }
};

exports.farmerStats = async (req, res, next) => {
  try {
    const [products, orders, leaseRequests] = await Promise.all([
      Product.find({ farmer: req.user._id }),
      Order.find({ farmer: req.user._id })
        .populate('buyer', 'name organizationName role')
        .sort({ createdAt: -1 }),
      LeaseRequest.find({ farmer: req.user._id })
        .populate('land', 'title')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const totalProducts = products.length;
    const activeProducts = products.filter((p) => p.status === 'Available' && p.quantity > 0).length;
    const availableStock = products.reduce((sum, p) => sum + (p.quantity || 0), 0);

    const activeOrders = orders.filter((o) =>
      ['Pending', 'Confirmed', 'Accepted', 'Processing', 'Shipped'].includes(o.status)
    ).length;
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const totalOrders = orders.length;

    const validOrders = orders.filter((o) => !['Rejected', 'Cancelled'].includes(o.status));
    const totalSales = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const totalCustomers = new Set(validOrders.map((o) => String(o.buyer?._id || o.buyer))).size;

    // Monthly sales chart (last 6 months from real DB orders)
    const now = new Date();
    const monthlyMap = new Map();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap.set(key, {
        month: d.toLocaleDateString('en-IN', { month: 'short' }),
        sales: 0,
        orders: 0,
      });
    }
    for (const o of validOrders) {
      const d = new Date(o.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyMap.has(key)) {
        const entry = monthlyMap.get(key);
        entry.sales = Number((entry.sales + (o.totalAmount || 0)).toFixed(2));
        entry.orders += 1;
      }
    }

    // Product performance from real order line items
    const perfMap = new Map();
    for (const p of products) {
      perfMap.set(String(p._id), {
        _id: p._id,
        name: p.name,
        categoryName: p.categoryName,
        stock: p.quantity,
        unit: p.unit,
        unitsSold: 0,
        revenue: 0,
      });
    }
    for (const o of validOrders) {
      for (const item of o.items) {
        const key = String(item.product);
        if (perfMap.has(key)) {
          const entry = perfMap.get(key);
          entry.unitsSold += item.quantity || 0;
          entry.revenue = Number((entry.revenue + (item.subtotal || 0)).toFixed(2));
        }
      }
    }
    const productPerformance = Array.from(perfMap.values())
      .sort((a, b) => b.revenue - a.revenue || b.unitsSold - a.unitsSold)
      .slice(0, 6);

    const recentTransactions = orders.slice(0, 5).map((o) => ({
      _id: o._id,
      orderNumber: o.orderNumber,
      buyerName: o.buyer?.organizationName || o.buyer?.name || 'Buyer',
      amount: o.totalAmount,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus || 'Pending',
      status: o.status,
      createdAt: o.createdAt,
    }));

    const notifications = [];
    if (pendingOrders > 0) {
      notifications.push({
        type: 'order',
        message: `You have ${pendingOrders} pending order${pendingOrders > 1 ? 's' : ''} awaiting acceptance.`,
      });
    }
    const lowStock = products.filter((p) => p.quantity > 0 && p.quantity <= 25);
    if (lowStock.length > 0) {
      notifications.push({
        type: 'stock',
        message: `${lowStock.length} product${lowStock.length > 1 ? 's are' : ' is'} running low on stock (≤ 25 units).`,
      });
    }
    const approvedLeases = leaseRequests.filter((l) => l.status === 'Approved');
    if (approvedLeases.length > 0) {
      notifications.push({
        type: 'lease',
        message: `Lease approved for "${approvedLeases[0].land?.title || 'farmland'}".`,
      });
    }

    const recentActivities = [
      ...orders.slice(0, 4).map((o) => ({
        title: `Order ${o.orderNumber} (${o.status})`,
        detail: `${o.buyer?.organizationName || o.buyer?.name || 'Buyer'} • ₹${o.totalAmount}`,
        createdAt: o.createdAt,
      })),
      ...leaseRequests.slice(0, 3).map((l) => ({
        title: `Lease Request (${l.status})`,
        detail: l.land?.title || 'Agricultural Plot',
        createdAt: l.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);

    res.json({
      stats: {
        totalProducts,
        activeProducts,
        availableStock,
        totalOrders,
        activeOrders,
        completedOrders,
        pendingOrders,
        totalSales,
        totalEarnings: totalSales,
        totalCustomers,
      },
      monthlySales: Array.from(monthlyMap.values()),
      productPerformance,
      recentTransactions,
      recentActivities,
      notifications,
    });
  } catch (err) {
    next(err);
  }
};

exports.buyerStats = async (req, res, next) => {
  try {
    const orders = await Order.find({ buyer: req.user._id });
    const totalOrders = orders.length;
    const activeOrders = orders.filter((o) =>
      ['Pending', 'Confirmed', 'Accepted', 'Processing', 'Shipped'].includes(o.status)
    ).length;
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    const totalSpent = orders
      .filter((o) => !['Rejected', 'Cancelled'].includes(o.status))
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    res.json({
      stats: { totalOrders, activeOrders, completedOrders, totalSpent },
    });
  } catch (err) {
    next(err);
  }
};

exports.landownerStats = async (req, res, next) => {
  try {
    const [lands, pendingRequests] = await Promise.all([
      LandListing.find({ landowner: req.user._id }),
      LeaseRequest.countDocuments({ landowner: req.user._id, status: 'Pending' }),
    ]);

    res.json({
      stats: {
        totalListings: lands.length,
        availableListings: lands.filter((l) => l.status === 'Available').length,
        leasedListings: lands.filter((l) => l.status === 'Leased').length,
        pendingRequests,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.adminStats = async (_req, res, next) => {
  try {
    const [
      totalUsers,
      totalFarmers,
      totalCustomers,
      totalBusinesses,
      totalLandowners,
      totalProducts,
      totalOrders,
      totalLands,
      totalComplaints,
      totalDeals,
      totalMessages,
      pendingProducts,
      pendingLands,
      openComplaints,
      revenueAgg,
      recentUsers,
      recentOrders,
      recentComplaints,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'farmer' }),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: { $in: ['shop', 'juice_business', 'goshala'] } }),
      User.countDocuments({ role: 'landowner' }),
      Product.countDocuments(),
      Order.countDocuments(),
      LandListing.countDocuments(),
      Complaint.countDocuments(),
      Deal.countDocuments(),
      ContactMessage.countDocuments(),
      Product.countDocuments({ isApproved: false }),
      LandListing.countDocuments({ isApproved: false }),
      Complaint.countDocuments({ status: { $in: ['Open', 'In Review'] } }),
      Order.aggregate([
        { $match: { status: { $nin: ['Rejected', 'Cancelled'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      User.find().select('name role createdAt').sort({ createdAt: -1 }).limit(4),
      Order.find().select('orderNumber totalAmount status createdAt').sort({ createdAt: -1 }).limit(4),
      Complaint.find().select('subject status createdAt').sort({ createdAt: -1 }).limit(3),
    ]);

    const totalRevenue = revenueAgg[0]?.total || 0;
    const pendingApprovals = pendingProducts + pendingLands + openComplaints;

    const recentActivities = [
      ...recentUsers.map((u) => ({
        type: 'User Registration',
        message: `${u.name} joined as ${u.role.replace('_', ' ')}`,
        createdAt: u.createdAt,
      })),
      ...recentOrders.map((o) => ({
        type: 'Order Activity',
        message: `Order ${o.orderNumber} (${o.status}) — ₹${o.totalAmount}`,
        createdAt: o.createdAt,
      })),
      ...recentComplaints.map((c) => ({
        type: 'Support Ticket',
        message: `Complaint "${c.subject}" (${c.status})`,
        createdAt: c.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8);

    res.json({
      stats: {
        totalUsers,
        totalFarmers,
        totalCustomers,
        totalBusinesses,
        totalLandowners,
        totalProducts,
        totalOrders,
        totalLands,
        totalComplaints,
        totalDeals,
        totalMessages,
        pendingApprovals,
        totalRevenue,
      },
      recentActivities,
    });
  } catch (err) {
    next(err);
  }
};
