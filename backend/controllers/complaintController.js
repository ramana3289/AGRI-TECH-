const Complaint = require('../models/Complaint');

exports.createComplaint = async (req, res, next) => {
  try {
    const { category, subject, description, relatedOrder } = req.body;
    if (!subject || !description) {
      return res.status(400).json({ message: 'Subject and description are required.' });
    }

    const complaint = await Complaint.create({
      user: req.user._id,
      userRole: req.user.role,
      category: category || 'Other',
      subject: String(subject).trim(),
      description: String(description).trim(),
      relatedOrder: relatedOrder || undefined,
    });

    res.status(201).json({ message: 'Complaint submitted.', complaint });
  } catch (err) {
    next(err);
  }
};

exports.getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ complaints });
  } catch (err) {
    next(err);
  }
};

exports.getAllComplaints = async (req, res, next) => {
  try {
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.category) query.category = req.query.category;

    const complaints = await Complaint.find(query)
      .populate('user', 'name email role organizationName')
      .populate('resolvedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ complaints });
  } catch (err) {
    next(err);
  }
};

exports.resolveComplaint = async (req, res, next) => {
  try {
    const { status, resolutionComment } = req.body;
    if (!['Open', 'In Review', 'Resolved', 'Closed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid complaint status.' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });

    complaint.status = status;
    if (resolutionComment !== undefined) {
      complaint.resolutionComment = String(resolutionComment).trim();
    }
    if (['Resolved', 'Closed'].includes(status)) {
      complaint.resolvedBy = req.user._id;
      complaint.resolvedAt = new Date();
    }
    await complaint.save();
    res.json({ message: 'Complaint updated.', complaint });
  } catch (err) {
    next(err);
  }
};
