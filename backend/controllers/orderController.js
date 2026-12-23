const Order = require('../models/Order');
const Product = require('../models/Product');
const Deal = require('../models/Deal');

const generateOrderNumber = () => {
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `AGT-${Date.now().toString().slice(-6)}-${rand}`;
};

const generateInvoiceNumber = () => {
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}${rand}`;
};

exports.createOrder = async (req, res, next) => {
  try {
    const { items, deliveryAddress, contactPhone, paymentMethod, notes, isBulkOrder } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your order must include at least one item.' });
    }
    if (!deliveryAddress || !String(deliveryAddress).trim()) {
      return res.status(400).json({ message: 'Delivery address is required.' });
    }

    const byFarmer = new Map();

    for (const entry of items) {
      const qty = Math.floor(Number(entry.quantity));
      if (!qty || qty < 1) {
        return res.status(400).json({ message: 'Invalid item quantity.' });
      }

      const product = await Product.findById(entry.productId);
      if (!product) {
        return res.status(404).json({ message: 'One of the requested products no longer exists.' });
      }
      if (product.status !== 'Available' || product.quantity < qty) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name} (${product.quantity} ${product.unit} available).`,
        });
      }

      const activeDeal = await Deal.findOne({
        product: product._id,
        isActive: true,
        expiresAt: { $gt: new Date() },
      }).sort({ discountPercent: -1 });

      // Apply wholesale price if quantity meets minBulkQty and wholesalePrice is lower
      let basePrice = product.price;
      if (product.wholesalePrice && qty >= (product.minBulkQty || 10)) {
        basePrice = Math.min(basePrice, product.wholesalePrice);
      }
      const unitPrice = activeDeal ? Math.min(basePrice, activeDeal.offerPrice) : basePrice;
      const subtotal = Number((unitPrice * qty).toFixed(2));
      const farmerKey = String(product.farmer);

      if (!byFarmer.has(farmerKey)) {
        byFarmer.set(farmerKey, { farmerId: product.farmer, lineItems: [], total: 0 });
      }
      const bucket = byFarmer.get(farmerKey);
      bucket.lineItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || '',
        price: unitPrice,
        originalPrice: product.price,
        quantity: qty,
        unit: product.unit,
        subtotal,
      });
      bucket.total = Number((bucket.total + subtotal).toFixed(2));

      product.quantity -= qty;
      product.salesCount = (product.salesCount || 0) + qty;
      if (product.quantity === 0) product.status = 'Out of Stock';
      await product.save();
    }

    const method = paymentMethod || 'Cash on Delivery';
    const paymentStatus =
      method === 'Cash on Delivery'
        ? 'COD'
        : method === 'AgriTech Credit'
        ? 'Pending'
        : 'Demo Paid';

    const createdOrders = [];
    for (const bucket of byFarmer.values()) {
      const order = await Order.create({
        orderNumber: generateOrderNumber(),
        invoiceNumber: generateInvoiceNumber(),
        buyer: req.user._id,
        buyerRole: req.user.role,
        farmer: bucket.farmerId,
        items: bucket.lineItems,
        totalAmount: bucket.total,
        isBulkOrder: Boolean(
          isBulkOrder || ['shop', 'juice_business', 'goshala'].includes(req.user.role)
        ),
        deliveryAddress: String(deliveryAddress).trim(),
        contactPhone: contactPhone || req.user.phone || '',
        paymentMethod: method,
        paymentStatus,
        notes: notes || '',
        status: 'Pending',
        statusHistory: [{ status: 'Pending', note: 'Order placed by buyer.' }],
      });
      createdOrders.push(order);
    }

    res.status(201).json({
      message: 'Order placed successfully.',
      orders: createdOrders,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('farmer', 'name organizationName phone email location')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.getFarmerOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ farmer: req.user._id })
      .populate('buyer', 'name organizationName phone email location role')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.getAllOrders = async (_req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('buyer', 'name organizationName email role')
      .populate('farmer', 'name organizationName email')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('buyer', 'name organizationName email phone location role address')
      .populate('farmer', 'name organizationName email phone location address');
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    const uid = String(req.user._id);
    if (
      uid !== String(order.buyer._id) &&
      uid !== String(order.farmer._id) &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to view this order.' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const valid = [
      'Pending',
      'Confirmed',
      'Accepted',
      'Rejected',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled',
    ];
    if (!valid.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    const uid = String(req.user._id);
    const isBuyer = uid === String(order.buyer);
    const isFarmer = uid === String(order.farmer);
    const isAdmin = req.user.role === 'admin';

    if (!isFarmer && !isAdmin) {
      if (isBuyer && status === 'Cancelled' && order.status === 'Pending') {
        // allowed
      } else {
        return res.status(403).json({ message: 'Not authorized to update this order status.' });
      }
    }

    const prevStatus = order.status;
    order.status = status;
    if (status === 'Delivered' && order.paymentStatus === 'COD') {
      order.paymentStatus = 'Paid';
    }
    order.statusHistory.push({ status, note: note || `Updated by ${req.user.role}` });
    await order.save();

    if (
      ['Rejected', 'Cancelled'].includes(status) &&
      !['Rejected', 'Cancelled'].includes(prevStatus)
    ) {
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (product) {
          product.quantity += item.quantity;
          product.salesCount = Math.max(0, (product.salesCount || 0) - item.quantity);
          if (product.status === 'Out of Stock' && product.quantity > 0) {
            product.status = 'Available';
          }
          await product.save();
        }
      }
    }

    res.json({ message: `Order updated to ${status}.`, order });
  } catch (err) {
    next(err);
  }
};
