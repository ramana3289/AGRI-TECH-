const mongoose = require('mongoose');

const landListingSchema = new mongoose.Schema(
  {
    landowner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: [true, 'Land title is required'], trim: true },
    location: { type: String, required: [true, 'Location is required'], trim: true },
    village: { type: String, default: '', trim: true },
    district: { type: String, default: '', trim: true },
    state: { type: String, default: '', trim: true },
    acreage: { type: Number, required: [true, 'Acreage is required'], min: 0.1 },
    soilType: {
      type: String,
      enum: ['Loamy', 'Black Cotton', 'Red Soil', 'Alluvial', 'Clay', 'Sandy', 'Laterite', 'Other'],
      required: true,
    },
    waterAvailability: {
      type: String,
      enum: [
        'Borewell',
        'Canal Irrigation',
        'River Nearby',
        'Rain-fed',
        'Drip System',
        'Pond / Lake',
        'Multiple Sources',
      ],
      required: true,
    },
    hasBorewell: { type: Boolean, default: true },
    hasElectricity: { type: Boolean, default: true },
    irrigationFacilities: { type: String, default: '', trim: true },
    rentalPrice: { type: Number, required: [true, 'Rental price is required'], min: 0 },
    rentalPeriod: {
      type: String,
      enum: ['monthly', 'quarterly', 'seasonal', 'yearly'],
      default: 'yearly',
    },
    description: { type: String, required: [true, 'Description is required'], trim: true },
    images: [{ type: String }],
    features: [{ type: String }],
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    isApproved: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['Available', 'Leased', 'Inactive', 'Suspended'],
      default: 'Available',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LandListing', landListingSchema);
