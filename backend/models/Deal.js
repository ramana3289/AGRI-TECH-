const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    dealType: { type: String, enum: ['daily', 'weekly', 'seasonal', 'bulk'], default: 'daily' },
    originalPrice: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, required: true, min: 1, max: 90 },
    offerPrice: { type: Number, required: true, min: 0 },
    minBulkQty: { type: Number, default: 1, min: 1 },
    isFeatured: { type: Boolean, default: false },
    startDate: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Deal', dealSchema);
