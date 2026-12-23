const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    categoryName: { type: String, required: true, trim: true },
    description: { type: String, required: [true, 'Description is required'], trim: true },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price must be positive'] },
    wholesalePrice: { type: Number, min: [0, 'Wholesale price must be positive'], default: null },
    qualityGrade: {
      type: String,
      enum: ['Premium A+', 'Grade A', 'Organic Certified', 'Export Grade', 'Standard'],
      default: 'Grade A',
    },
    unit: {
      type: String,
      enum: ['kg', 'quintal', 'ton', 'litre', 'dozen', 'piece', 'bundle', 'bag'],
      default: 'kg',
    },
    quantity: { type: Number, required: true, min: [0, 'Quantity cannot be negative'], default: 0 },
    location: { type: String, required: [true, 'Location is required'], trim: true },
    images: [{ type: String }],
    isOrganic: { type: Boolean, default: false },
    isSurplus: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isApproved: { type: Boolean, default: true },
    minBulkQty: { type: Number, default: 10, min: 1 },
    salesCount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['Available', 'Out of Stock', 'Inactive', 'Suspended'],
      default: 'Available',
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', location: 'text', categoryName: 'text' });

module.exports = mongoose.model('Product', productSchema);
