const { adminStats } = require('./statsController');
const { listUsers, toggleUserStatus, deleteUser } = require('./userController');
const { getAllOrders, updateOrderStatus } = require('./orderController');
const { getAllComplaints, resolveComplaint } = require('./complaintController');
const { listProducts, updateProduct, deleteProduct } = require('./productController');
const { listLands, updateLand, deleteLand } = require('./landController');
const { getAllDealsAdmin, createDeal, updateDeal, deleteDeal } = require('./dealController');
const {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('./categoryController');
const ContactMessage = require('../models/ContactMessage');
const Product = require('../models/Product');
const LandListing = require('../models/LandListing');

const listMessages = async (_req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
};

const updateMessageStatus = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const msg = await ContactMessage.findById(req.params.id);
    if (!msg) return res.status(404).json({ message: 'Contact message not found.' });
    if (status && ['New', 'Reviewed', 'Replied'].includes(status)) msg.status = status;
    if (adminNote !== undefined) msg.adminNote = String(adminNote).trim();
    await msg.save();
    res.json({ message: 'Contact message updated.', data: msg });
  } catch (err) {
    next(err);
  }
};

const moderateProduct = async (req, res, next) => {
  try {
    const { status, isApproved, isFeatured } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (status) product.status = status;
    if (isApproved !== undefined) product.isApproved = Boolean(isApproved);
    if (isFeatured !== undefined) product.isFeatured = Boolean(isFeatured);
    await product.save();
    res.json({ message: 'Product status updated.', product });
  } catch (err) {
    next(err);
  }
};

const moderateLand = async (req, res, next) => {
  try {
    const { status, isApproved } = req.body;
    const land = await LandListing.findById(req.params.id);
    if (!land) return res.status(404).json({ message: 'Land listing not found.' });
    if (status) land.status = status;
    if (isApproved !== undefined) land.isApproved = Boolean(isApproved);
    await land.save();
    res.json({ message: 'Land listing status updated.', land });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getStats: adminStats,
  listUsers,
  toggleUserStatus,
  deleteUser,
  getAllOrders,
  updateOrderStatus,
  getAllComplaints,
  resolveComplaint,
  listProducts,
  updateProduct,
  moderateProduct,
  deleteProduct,
  listLands,
  updateLand,
  moderateLand,
  deleteLand,
  getAllDealsAdmin,
  createDeal,
  updateDeal,
  deleteDeal,
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listMessages,
  updateMessageStatus,
};
