const Product = require('../models/Product');
const Deal = require('../models/Deal');
const Category = require('../models/Category');
const { uploadToCloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const resolveUploadedImages = async (files = [], fallbackUrl = '') => {
  const urls = [];
  if (files && files.length > 0) {
    for (const f of files) {
      if (isCloudinaryConfigured()) {
        try {
          const secureUrl = await uploadToCloudinary(f.path, 'agritech/products');
          if (secureUrl) {
            urls.push(secureUrl);
            continue;
          }
        } catch {
          // fallback cleanly to local /uploads path
        }
      }
      urls.push(`/uploads/${f.filename}`);
    }
  } else if (fallbackUrl) {
    urls.push(String(fallbackUrl).trim());
  }
  return urls;
};

const attachActiveDeals = async (products) => {
  if (!products.length) return [];
  const ids = products.map((p) => p._id);
  const activeDeals = await Deal.find({
    product: { $in: ids },
    isActive: true,
    expiresAt: { $gt: new Date() },
  }).sort({ discountPercent: -1 });

  const dealMap = new Map();
  for (const deal of activeDeals) {
    const key = String(deal.product);
    if (!dealMap.has(key)) {
      dealMap.set(key, {
        _id: deal._id,
        title: deal.title,
        dealType: deal.dealType,
        originalPrice: deal.originalPrice,
        discountPercent: deal.discountPercent,
        offerPrice: deal.offerPrice,
        expiresAt: deal.expiresAt,
      });
    }
  }

  return products.map((p) => {
    const obj = p.toObject ? p.toObject() : { ...p };
    obj.activeDeal = dealMap.get(String(p._id)) || null;
    return obj;
  });
};

exports.listProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      location,
      qualityGrade,
      minPrice,
      maxPrice,
      organic,
      surplus,
      featured,
      sort = 'newest',
      limit = 100,
      includeInactive,
    } = req.query;

    const query = {};
    const allowInactive = includeInactive === 'true' && req.user?.role === 'admin';
    if (!allowInactive) {
      query.status = { $nin: ['Inactive', 'Suspended'] };
      query.isApproved = { $ne: false };
    }

    if (search) {
      const regex = new RegExp(String(search).trim(), 'i');
      query.$or = [
        { name: regex },
        { description: regex },
        { location: regex },
        { categoryName: regex },
      ];
    }
    if (category) {
      if (category === 'Rice and Grains' || category === 'Grains') {
        query.categoryName = { $in: ['Rice and Grains', 'Grains'] };
      } else {
        query.categoryName = category;
      }
    }
    if (location) {
      query.location = new RegExp(String(location).trim(), 'i');
    }
    if (qualityGrade) query.qualityGrade = qualityGrade;
    if (minPrice !== undefined && minPrice !== '') {
      query.price = { ...query.price, $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      query.price = { ...query.price, $lte: Number(maxPrice) };
    }
    if (organic === 'true') query.isOrganic = true;
    if (surplus === 'true') query.isSurplus = true;
    if (featured === 'true') query.isFeatured = true;

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'qty_desc') sortObj = { quantity: -1 };
    else if (sort === 'popular') sortObj = { salesCount: -1, isFeatured: -1, createdAt: -1 };

    const docs = await Product.find(query)
      .populate('farmer', 'name organizationName location phone email bio avatar')
      .sort(sortObj)
      .limit(Math.min(120, Number(limit) || 100));

    const products = await attachActiveDeals(docs);
    res.json({ products, count: products.length });
  } catch (err) {
    next(err);
  }
};

exports.getMyProducts = async (req, res, next) => {
  try {
    const docs = await Product.find({ farmer: req.user._id }).sort({ createdAt: -1 });
    const products = await attachActiveDeals(docs);
    res.json({ products });
  } catch (err) {
    next(err);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    const doc = await Product.findById(req.params.id).populate(
      'farmer',
      'name organizationName location phone email bio avatar'
    );
    if (!doc) return res.status(404).json({ message: 'Product not found.' });
    const [product] = await attachActiveDeals([doc]);
    res.json({ product });
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const {
      name,
      categoryName,
      description,
      price,
      wholesalePrice,
      qualityGrade,
      unit,
      quantity,
      location,
      minBulkQty,
      isOrganic,
      isSurplus,
      status,
      imageUrl,
    } = req.body;

    if (!name || !categoryName || !description || price === undefined || !location) {
      return res.status(400).json({ message: 'Please fill in all required product fields.' });
    }

    const uploadedImages = await resolveUploadedImages(req.files, imageUrl);
    const catDoc = await Category.findOne({ name: categoryName });
    const qtyNum = Number(quantity) || 0;

    const product = await Product.create({
      farmer: req.user._id,
      name: String(name).trim(),
      category: catDoc?._id,
      categoryName: String(categoryName).trim(),
      description: String(description).trim(),
      price: Number(price),
      wholesalePrice: wholesalePrice ? Number(wholesalePrice) : null,
      qualityGrade: qualityGrade || 'Grade A',
      unit: unit || 'kg',
      quantity: qtyNum,
      location: String(location).trim(),
      minBulkQty: Number(minBulkQty) || 10,
      isOrganic: isOrganic === 'true' || isOrganic === true,
      isSurplus: isSurplus === 'true' || isSurplus === true,
      status: status || (qtyNum > 0 ? 'Available' : 'Out of Stock'),
      images: uploadedImages,
    });

    res.status(201).json({ message: 'Product created.', product });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    if (String(product.farmer) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this product.' });
    }

    const fields = ['name', 'categoryName', 'description', 'unit', 'location', 'status', 'qualityGrade'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) product[f] = String(req.body[f]).trim();
    });
    if (req.body.categoryName) {
      const catDoc = await Category.findOne({ name: req.body.categoryName });
      if (catDoc) product.category = catDoc._id;
    }
    if (req.body.price !== undefined) product.price = Number(req.body.price);
    if (req.body.wholesalePrice !== undefined) {
      product.wholesalePrice = req.body.wholesalePrice ? Number(req.body.wholesalePrice) : null;
    }
    if (req.body.quantity !== undefined) product.quantity = Math.max(0, Number(req.body.quantity));
    if (req.body.minBulkQty !== undefined) product.minBulkQty = Math.max(1, Number(req.body.minBulkQty));
    if (req.body.isOrganic !== undefined) {
      product.isOrganic = req.body.isOrganic === 'true' || req.body.isOrganic === true;
    }
    if (req.body.isSurplus !== undefined) {
      product.isSurplus = req.body.isSurplus === 'true' || req.body.isSurplus === true;
    }
    if (req.body.isFeatured !== undefined && req.user.role === 'admin') {
      product.isFeatured = req.body.isFeatured === 'true' || req.body.isFeatured === true;
    }
    if (req.body.isApproved !== undefined && req.user.role === 'admin') {
      product.isApproved = req.body.isApproved === 'true' || req.body.isApproved === true;
    }

    const uploadedImages = await resolveUploadedImages(req.files, req.body.imageUrl);
    if (uploadedImages.length > 0) {
      product.images = uploadedImages;
    }

    await product.save();
    res.json({ message: 'Product updated.', product });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    if (String(product.farmer) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this product.' });
    }

    await Deal.deleteMany({ product: product._id });
    await product.deleteOne();
    res.json({ message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
};
