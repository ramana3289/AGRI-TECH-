const { authorize } = require('./auth');

const isAdmin = authorize('admin');
const isFarmer = authorize('farmer');
const isLandowner = authorize('landowner');
const isBusiness = authorize('shop', 'juice_business', 'goshala');
const isBuyer = authorize('customer', 'shop', 'juice_business', 'goshala');

module.exports = {
  authorize,
  isAdmin,
  isFarmer,
  isLandowner,
  isBusiness,
  isBuyer,
};
