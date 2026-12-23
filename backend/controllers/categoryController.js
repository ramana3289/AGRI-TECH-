const Category = require('../models/Category');

const toSlug = (str) =>
  String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

exports.listCategories = async (_req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }
    const category = await Category.create({
      name: String(name).trim(),
      slug: toSlug(name),
      description: description || '',
    });
    res.status(201).json({ message: 'Category created.', category });
  } catch (err) {
    next(err);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });
    if (req.body.name) {
      category.name = String(req.body.name).trim();
      category.slug = toSlug(req.body.name);
    }
    if (req.body.description !== undefined) category.description = String(req.body.description).trim();
    if (req.body.isActive !== undefined) category.isActive = Boolean(req.body.isActive);
    await category.save();
    res.json({ message: 'Category updated.', category });
  } catch (err) {
    next(err);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
};
