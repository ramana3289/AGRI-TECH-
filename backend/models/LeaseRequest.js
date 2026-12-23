const mongoose = require('mongoose');

const leaseRequestSchema = new mongoose.Schema(
  {
    land: { type: mongoose.Schema.Types.ObjectId, ref: 'LandListing', required: true },
    landowner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    startDate: { type: Date, required: true },
    durationMonths: { type: Number, required: true, min: 1, max: 120 },
    proposedPurpose: { type: String, required: true, trim: true },
    offeredRent: { type: Number, required: true, min: 0 },
    message: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Withdrawn'],
      default: 'Pending',
    },
    ownerResponse: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LeaseRequest', leaseRequestSchema);
