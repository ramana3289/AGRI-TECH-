const LeaseRequest = require('../models/LeaseRequest');
const LandListing = require('../models/LandListing');

exports.createRequest = async (req, res, next) => {
  try {
    const { landId, startDate, durationMonths, proposedPurpose, offeredRent, message } = req.body;
    const land = await LandListing.findById(landId);
    if (!land) return res.status(404).json({ message: 'Land listing not found.' });
    if (land.status !== 'Available') {
      return res.status(400).json({ message: 'This land is currently not available for lease.' });
    }

    const request = await LeaseRequest.create({
      land: land._id,
      landowner: land.landowner,
      farmer: req.user._id,
      startDate,
      durationMonths: Number(durationMonths) || 12,
      proposedPurpose: String(proposedPurpose).trim(),
      offeredRent: Number(offeredRent) || land.rentalPrice,
      message: message || '',
    });

    res.status(201).json({ message: 'Lease request submitted.', request });
  } catch (err) {
    next(err);
  }
};

exports.getMyRequests = async (req, res, next) => {
  try {
    const requests = await LeaseRequest.find({ farmer: req.user._id })
      .populate('land', 'title location acreage rentalPrice rentalPeriod status images')
      .populate('landowner', 'name organizationName phone email')
      .sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    next(err);
  }
};

exports.getReceivedRequests = async (req, res, next) => {
  try {
    const requests = await LeaseRequest.find({ landowner: req.user._id })
      .populate('land', 'title location acreage rentalPrice rentalPeriod status')
      .populate('farmer', 'name organizationName phone email location')
      .sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    next(err);
  }
};

exports.updateRequestStatus = async (req, res, next) => {
  try {
    const { status, ownerResponse } = req.body;
    if (!['Approved', 'Rejected', 'Withdrawn'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status update.' });
    }

    const request = await LeaseRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Lease request not found.' });

    const uid = String(req.user._id);
    const isOwner = uid === String(request.landowner);
    const isFarmer = uid === String(request.farmer);
    const isAdmin = req.user.role === 'admin';

    if (status === 'Withdrawn' && !isFarmer && !isAdmin) {
      return res.status(403).json({ message: 'Only the applicant can withdraw this request.' });
    }
    if (['Approved', 'Rejected'].includes(status) && !isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Only the landowner can approve or reject requests.' });
    }

    request.status = status;
    if (ownerResponse !== undefined) request.ownerResponse = String(ownerResponse).trim();
    await request.save();

    if (status === 'Approved') {
      await LandListing.findByIdAndUpdate(request.land, { status: 'Leased' });
    }

    res.json({ message: `Lease request ${status.toLowerCase()}.`, request });
  } catch (err) {
    next(err);
  }
};
