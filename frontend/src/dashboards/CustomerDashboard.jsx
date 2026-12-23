import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  MessageSquareWarning,
  UserCircle,
  Search,
  CheckCircle2,
  Clock,
  ShoppingCart,
  QrCode,
  Heart,
  MapPin,
  FileText,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import ProductCard from '../components/ProductCard';
import LandCard from '../components/LandCard';
import OrderStatusTracker from '../components/OrderStatusTracker';
import ComplaintPanel from '../components/ComplaintPanel';
import ProfilePanel from '../components/ProfilePanel';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import QRCodeModal from '../components/QRCodeModal';
import OrderInvoiceModal from '../components/OrderInvoiceModal';
import { authAPI, ordersAPI, productsAPI, statsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import {
  PRODUCT_CATEGORIES,
  STATUS_BADGE_CLASSES,
  formatCurrency,
  formatDateTime,
  makeUpiId,
  getApiError,
} from '../utils/constants';

export default function CustomerDashboard() {
  const { user, wishlistIds, savedLandIds } = useAuth();
  const { itemCount } = useCart();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [savedLands, setSavedLands] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [qrOrder, setQrOrder] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [sRes, oRes, pRes, wRes, lRes] = await Promise.allSettled([
        statsAPI.buyer(),
        ordersAPI.mine(),
        productsAPI.list({ limit: 12 }),
        authAPI.getWishlist(),
        authAPI.getSavedLands(),
      ]);
      if (sRes.status === 'fulfilled') setStats(sRes.value.data.stats || {});
      if (oRes.status === 'fulfilled') setOrders(oRes.value.data.orders || []);
      if (pRes.status === 'fulfilled') setProducts(pRes.value.data.products || []);
      if (wRes.status === 'fulfilled') setWishlist(wRes.value.data.wishlist || []);
      if (lRes.status === 'fulfilled') setSavedLands(lRes.value.data.savedLands || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (activeTab === 'wishlist') {
      authAPI.getWishlist().then(({ data }) => setWishlist(data.wishlist || [])).catch(() => {});
      authAPI.getSavedLands().then(({ data }) => setSavedLands(data.savedLands || [])).catch(() => {});
    }
  }, [activeTab, wishlistIds.length, savedLandIds.length]);

  const handleBrowseFilter = async (nextSearch, nextCat) => {
    try {
      const params = { limit: 24 };
      if (nextSearch.trim()) params.search = nextSearch.trim();
      if (nextCat) params.category = nextCat;
      const { data } = await productsAPI.list(params);
      setProducts(data.products || []);
    } catch {
      /* keep current */
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await ordersAPI.updateStatus(orderId, { status: 'Cancelled' });
      toast.success('Order cancelled.');
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'browse', label: 'Browse Products', icon: Package },
    { id: 'orders', label: 'My Orders', icon: ShoppingBag, badge: stats.activeOrders || 0 },
    { id: 'wishlist', label: 'Wishlist & Saved', icon: Heart, badge: wishlistIds.length },
    { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning },
    { id: 'profile', label: 'Profile', icon: UserCircle },
  ];

  return (
    <DashboardLayout
      title="Customer Dashboard"
      subtitle={`Welcome, ${user?.name} — shop fresh harvests, manage wishlist & track deliveries`}
      badgeText="Customer"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total Orders" value={stats.totalOrders ?? orders.length} icon={ShoppingBag} accent="forest" />
                <StatCard label="Active Orders" value={stats.activeOrders ?? 0} icon={Clock} accent="harvest" />
                <StatCard label="Completed Orders" value={stats.completedOrders ?? 0} icon={CheckCircle2} accent="fresh" />
                <StatCard label="Cart Items" value={itemCount} icon={ShoppingCart} accent="sky" />
              </div>

              <div className="card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold text-ink">Recent Order Tracking</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-forest-800 hover:underline"
                  >
                    All orders →
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    You haven&apos;t placed an order yet.{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('browse')}
                      className="font-bold text-forest-800 hover:underline"
                    >
                      Browse fresh produce
                    </button>
                  </p>
                ) : (
                  <div className="space-y-5">
                    {orders.slice(0, 2).map((o) => (
                      <div key={o._id} className="rounded-xl border border-gray-100 bg-cream/60 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-forest-900">{o.orderNumber}</span>
                            <span className="ml-2 text-xs text-gray-500">
                              from {o.farmer?.organizationName || o.farmer?.name}
                            </span>
                          </div>
                          <span className="font-bold text-ink">{formatCurrency(o.totalAmount)}</span>
                        </div>
                        <OrderStatusTracker status={o.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold text-ink">Fresh Picks For You</h2>
                  <Link to="/deals" className="text-xs font-semibold text-amber-700 hover:underline">
                    See Today&apos;s Deals →
                  </Link>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {products.slice(0, 4).map((p) => (
                    <ProductCard key={p._id} product={p} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'browse' && (
            <div className="space-y-5">
              <div className="card flex flex-wrap items-center gap-3 p-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    className="input-field pl-9 text-xs"
                    placeholder="Search farm-fresh produce..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      handleBrowseFilter(e.target.value, category);
                    }}
                  />
                </div>
                <select
                  className="input-field w-48 text-xs"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    handleBrowseFilter(search, e.target.value);
                  }}
                >
                  <option value="">All Categories</option>
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <Link to="/cart" className="btn-accent py-2 text-xs">
                  <ShoppingCart className="h-4 w-4" /> Cart ({itemCount})
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-ink">Order History &amp; Invoices</h2>
              {orders.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No orders placed yet"
                  description="Add fresh agricultural products to your cart and place your first order."
                  action={
                    <button type="button" onClick={() => setActiveTab('browse')} className="btn-primary">
                      Explore Products
                    </button>
                  }
                />
              ) : (
                orders.map((order) => (
                  <div key={order._id} className="card p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-forest-900">{order.orderNumber}</span>
                          <span className={`badge ${STATUS_BADGE_CLASSES[order.status] || ''}`}>
                            {order.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          Farmer: <strong className="text-ink">{order.farmer?.organizationName || order.farmer?.name}</strong> • Placed {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                      <div className="text-right space-y-1.5">
                        <p className="text-lg font-extrabold text-forest-900">
                          {formatCurrency(order.totalAmount)}
                        </p>
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setInvoiceOrder(order)}
                            className="btn-outline py-1 px-2.5 text-xs"
                          >
                            <FileText className="h-3.5 w-3.5" /> Invoice
                          </button>
                          <button
                            type="button"
                            onClick={() => setQrOrder(order)}
                            className="btn-outline py-1 px-2.5 text-xs"
                          >
                            <QrCode className="h-3.5 w-3.5" /> View QR
                          </button>
                          {order.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(order._id)}
                              className="text-xs font-semibold text-red-600 hover:underline"
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <OrderStatusTracker status={order.status} />

                    <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="rounded-xl bg-cream px-3 py-1.5 text-xs">
                          <span className="font-semibold text-ink">{item.name}</span> — {item.quantity} {item.unit} × {formatCurrency(item.price)}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-lg font-bold text-ink mb-4">Saved Products ({wishlist.length})</h2>
                {wishlist.length === 0 ? (
                  <EmptyState
                    icon={Heart}
                    title="Your wishlist is empty"
                    description="Tap the heart icon on any product in the marketplace to bookmark it here."
                    action={<Link to="/products" className="btn-primary">Explore Marketplace</Link>}
                  />
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {wishlist.map((p) => (
                      <ProductCard key={p._id} product={p} />
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="text-lg font-bold text-ink mb-4">Saved Farmland ({savedLands.length})</h2>
                {savedLands.length === 0 ? (
                  <EmptyState
                    icon={MapPin}
                    title="No saved farmland yet"
                    description="Bookmark agricultural land listings to compare soil types and rental prices."
                    action={<Link to="/land-leasing" className="btn-outline">Browse Land Leasing</Link>}
                  />
                ) : (
                  <div className="grid gap-5 md:grid-cols-3">
                    {savedLands.map((l) => (
                      <LandCard key={l._id} land={l} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'complaints' && <ComplaintPanel />}
          {activeTab === 'profile' && <ProfilePanel />}
        </>
      )}

      <QRCodeModal
        isOpen={Boolean(qrOrder)}
        onClose={() => setQrOrder(null)}
        title={`Order QR — ${qrOrder?.orderNumber || ''}`}
        subtitle="Scan with UPI app to pay or switch to Verify for delivery receipt"
        qrProps={
          qrOrder
            ? {
                title: 'Order Payment & Receipt QR',
                subtitle: `Seller: ${qrOrder.farmer?.organizationName || qrOrder.farmer?.name}`,
                amount: qrOrder.totalAmount,
                payeeName: qrOrder.farmer?.organizationName || qrOrder.farmer?.name || 'AgriTech Seller',
                upiId: makeUpiId(qrOrder.farmer?.organizationName || qrOrder.farmer?.name),
                reference: qrOrder.orderNumber,
                note: `Order ${qrOrder.orderNumber}`,
                verificationPayload: {
                  platform: 'AgriTech',
                  type: 'ORDER_RECEIPT',
                  orderNumber: qrOrder.orderNumber,
                  farmer: qrOrder.farmer?.organizationName || qrOrder.farmer?.name,
                  totalAmount: qrOrder.totalAmount,
                  status: qrOrder.status,
                },
              }
            : null
        }
      />

      <OrderInvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </DashboardLayout>
  );
}
