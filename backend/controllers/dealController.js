const Deal = require('../models/Deal');
const Product = require('../models/Product');

exports.listDeals = async (req, res, next) => {
  try {
    const { dealType, featured, limit = 50 } = req.query;
    const query = { isActive: true, expiresAt: { $gt: new Date() } };
    if (dealType && ['daily', 'weekly', 'seasonal', 'bulk'].includes(dealType)) {
      query.dealType = dealType;
    }
    if (featured === 'true') query.isFeatured = true;

    const deals = await Deal.find(query)
      .populate('product', 'name images categoryName unit quantity location price status')
      .populate('farmer', 'name organizationName location phone email')
      .sort({ isFeatured: -1, discountPercent: -1, expiresAt: 1 })
      .limit(Math.min(100, Number(limit) || 50));

    res.json({ deals: deals.filter((d) => d.product) });
  } catch (err) {
    next(err);
  }
};

exports.getAllDealsAdmin = async (_req, res, next) => {
  try {
    const deals = await Deal.find()
      .populate('product', 'name categoryName price unit')
      .populate('farmer', 'name organizationName')
      .sort({ createdAt: -1 });
    res.json({ deals });
  } catch (err) {
    next(err);
  }
};

exports.getMyDeals = async (req, res, next) => {
  try {
    const deals = await Deal.find({ farmer: req.user._id })
      .populate('product', 'name images categoryName unit price')
      .sort({ createdAt: -1 });
    res.json({ deals });
  } catch (err) {
    next(err);
  }
};

exports.createDeal = async (req, res, next) => {
  try {
    const { productId, title, dealType, discountPercent, expiresAt, minBulkQty, isFeatured } =
      req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (String(product.farmer) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only create deals for your own products.' });
    }

    const discount = Number(discountPercent);
    if (!discount || discount < 1 || discount > 90) {
      return res.status(400).json({ message: 'Discount must be between 1% and 90%.' });
    }

    const validTypes = ['daily', 'weekly', 'seasonal', 'bulk'];
    const resolvedType = validTypes.includes(dealType) ? dealType : 'daily';
    const defaultDays = resolvedType === 'seasonal' ? 30 : resolvedType === 'weekly' ? 7 : 1;

    const expDate = expiresAt
      ? new Date(expiresAt)
      : new Date(Date.now() + defaultDays * 24 * 3600 * 1000);

    if (expDate <= new Date()) {
      return res.status(400).json({ message: 'Expiration time must be in the future.' });
    }

    const offerPrice = Number((product.price * (1 - discount / 100)).toFixed(2));
    const deal = await Deal.create({
      product: product._id,
      farmer: product.farmer,
      title: String(title || `${product.name} Special Offer`).trim(),
      dealType: resolvedType,
      originalPrice: product.price,
      discountPercent: discount,
      offerPrice,
      minBulkQty: Number(minBulkQty) || (resolvedType === 'bulk' ? 10 : 1),
      isFeatured: Boolean(isFeatured),
      expiresAt: expDate,
    });

    res.status(201).json({ message: 'Deal created.', deal });
  } catch (err) {
    next(err);
  }
};

exports.updateDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal) return res.status(404).json({ message: 'Deal not found.' });
    if (String(deal.farmer) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this deal.' });
    }

    if (req.body.title !== undefined) deal.title = String(req.body.title).trim();
    if (req.body.isActive !== undefined) deal.isActive = Boolean(req.body.isActive);
    if (req.body.isFeatured !== undefined) deal.isFeatured = Boolean(req.body.isFeatured);
    if (req.body.discountPercent !== undefined) {
      const discount = Number(req.body.discountPercent);
      deal.discountPercent = discount;
      deal.offerPrice = Number((deal.originalPrice * (1 - discount / 100)).toFixed(2));
    }
    if (req.body.expiresAt) deal.expiresAt = new Date(req.body.expiresAt);

    await deal.save();
    res.json({ message: 'Deal updated.', deal });
  } catch (err) {
    next(err);
  }
};

exports.deleteDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal) return res.status(404).json({ message: 'Deal not found.' });
    if (String(deal.farmer) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this deal.' });
    }
    await deal.deleteOne();
    res.json({ message: 'Deal deleted.' });
  } catch (err) {
    next(err);
  }
};
