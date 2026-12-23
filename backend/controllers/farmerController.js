const { farmerStats } = require('./statsController');
const { getMyProducts } = require('./productController');
const { getFarmerOrders } = require('./orderController');
const { getMyDeals } = require('./dealController');
const { getMyRequests } = require('./leaseRequestController');

module.exports = {
  getStats: farmerStats,
  getProducts: getMyProducts,
  getOrders: getFarmerOrders,
  getDeals: getMyDeals,
  getLeaseRequests: getMyRequests,
};
