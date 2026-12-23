const LandListing = require('../models/LandListing');
const LeaseRequest = require('../models/LeaseRequest');
const { uploadToCloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const resolveLandImages = async (files = [], fallbackUrl = '') => {
  const urls = [];
  if (files && files.length > 0) {
    for (const f of files) {
      if (isCloudinaryConfigured()) {
        try {
          const secureUrl = await uploadToCloudinary(f.path, 'agritech/lands');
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

exports.listLands = async (req, res, next) => {
  try {
    const {
      location,
      soilType,
      waterAvailability,
      minAcreage,
      maxRent,
      borewell,
      electricity,
      status,
      includeSuspended,
      limit = 50,
    } = req.query;

    const query = {};
    if (!(includeSuspended === 'true' && req.user?.role === 'admin')) {
      query.status = { $ne: 'Suspended' };
      query.isApproved = { $ne: false };
    }
    if (location) {
      const rx = new RegExp(String(location).trim(), 'i');
      query.$or = [{ location: rx }, { title: rx }, { district: rx }, { state: rx }, { village: rx }];
    }
    if (soilType) query.soilType = soilType;
    if (waterAvailability) query.waterAvailability = waterAvailability;
    if (status) query.status = status;
    if (minAcreage) query.acreage = { $gte: Number(minAcreage) };
    if (maxRent) query.rentalPrice = { $lte: Number(maxRent) };
    if (borewell === 'true') query.hasBorewell = true;
    if (electricity === 'true') query.hasElectricity = true;

    const lands = await LandListing.find(query)
      .populate('landowner', 'name organizationName phone email location avatar')
      .sort({ createdAt: -1 })
      .limit(Math.min(100, Number(limit) || 50));

    res.json({ lands });
  } catch (err) {
    next(err);
  }
};

exports.getMyLands = async (req, res, next) => {
  try {
    const lands = await LandListing.find({ landowner: req.user._id }).sort({ createdAt: -1 });
    res.json({ lands });
  } catch (err) {
    next(err);
  }
};

exports.getLand = async (req, res, next) => {
  try {
    const land = await LandListing.findById(req.params.id).populate(
      'landowner',
      'name organizationName phone email location bio avatar'
    );
    if (!land) return res.status(404).json({ message: 'Land listing not found.' });
    res.json({ land });
  } catch (err) {
    next(err);
  }
};

exports.createLand = async (req, res, next) => {
  try {
    const {
      title,
      location,
      village,
      district,
      state,
      acreage,
      soilType,
      waterAvailability,
      hasBorewell,
      hasElectricity,
      irrigationFacilities,
      rentalPrice,
      rentalPeriod,
      description,
      features,
      status,
      imageUrl,
    } = req.body;

    if (!title || !location || !acreage || !soilType || !waterAvailability || !rentalPrice || !description) {
      return res.status(400).json({ message: 'Please complete all required land listing fields.' });
    }

    const uploadedImages = await resolveLandImages(req.files, imageUrl);
    const parsedFeatures =
      typeof features === 'string'
        ? features
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : Array.isArray(features)
        ? features
        : [];

    const land = await LandListing.create({
      landowner: req.user._id,
      title: String(title).trim(),
      location: String(location).trim(),
      village: village ? String(village).trim() : '',
      district: district ? String(district).trim() : '',
      state: state ? String(state).trim() : '',
      acreage: Number(acreage),
      soilType,
      waterAvailability,
      hasBorewell: hasBorewell === undefined ? true : hasBorewell === 'true' || hasBorewell === true,
      hasElectricity:
        hasElectricity === undefined ? true : hasElectricity === 'true' || hasElectricity === true,
      irrigationFacilities: irrigationFacilities ? String(irrigationFacilities).trim() : '',
      rentalPrice: Number(rentalPrice),
      rentalPeriod: rentalPeriod || 'yearly',
      description: String(description).trim(),
      features: parsedFeatures,
      status: status || 'Available',
      images: uploadedImages,
    });

    res.status(201).json({ message: 'Land listing created.', land });
  } catch (err) {
    next(err);
  }
};

exports.updateLand = async (req, res, next) => {
  try {
    const land = await LandListing.findById(req.params.id);
    if (!land) return res.status(404).json({ message: 'Land listing not found.' });

    if (String(land.landowner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this listing.' });
    }

    [
      'title',
      'location',
      'village',
      'district',
      'state',
      'soilType',
      'waterAvailability',
      'irrigationFacilities',
      'rentalPeriod',
      'description',
      'status',
    ].forEach((f) => {
      if (req.body[f] !== undefined) land[f] = String(req.body[f]).trim();
    });
    if (req.body.acreage !== undefined) land.acreage = Number(req.body.acreage);
    if (req.body.rentalPrice !== undefined) land.rentalPrice = Number(req.body.rentalPrice);
    if (req.body.hasBorewell !== undefined) {
      land.hasBorewell = req.body.hasBorewell === 'true' || req.body.hasBorewell === true;
    }
    if (req.body.hasElectricity !== undefined) {
      land.hasElectricity = req.body.hasElectricity === 'true' || req.body.hasElectricity === true;
    }
    if (req.body.isApproved !== undefined && req.user.role === 'admin') {
      land.isApproved = req.body.isApproved === 'true' || req.body.isApproved === true;
    }
    if (req.body.features !== undefined) {
      land.features = String(req.body.features)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    const uploadedImages = await resolveLandImages(req.files, req.body.imageUrl);
    if (uploadedImages.length > 0) land.images = uploadedImages;

    await land.save();
    res.json({ message: 'Land listing updated.', land });
  } catch (err) {
    next(err);
  }
};

exports.deleteLand = async (req, res, next) => {
  try {
    const land = await LandListing.findById(req.params.id);
    if (!land) return res.status(404).json({ message: 'Land listing not found.' });

    if (String(land.landowner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this listing.' });
    }

    await LeaseRequest.deleteMany({ land: land._id });
    await land.deleteOne();
    res.json({ message: 'Land listing deleted.' });
  } catch (err) {
    next(err);
  }
};
