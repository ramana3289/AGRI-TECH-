import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Flame,
  ShoppingBag,
  MapPin,
  MessageSquareWarning,
  UserCircle,
  Plus,
  Pencil,
  Trash2,
  Upload,
  CheckCircle2,
  TrendingUp,
  Users,
  Clock,
  ExternalLink,
  QrCode,
  Bell,
  FileText,
  BarChart3,
  Activity,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ComplaintPanel from '../components/ComplaintPanel';
import ProfilePanel from '../components/ProfilePanel';
import ImageWithFallback from '../components/ImageWithFallback';
import QRCodeModal from '../components/QRCodeModal';
import OrderInvoiceModal from '../components/OrderInvoiceModal';
import {
  statsAPI,
  productsAPI,
  dealsAPI,
  ordersAPI,
  leaseRequestsAPI,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  PRODUCT_CATEGORIES,
  QUALITY_GRADES,
  PRODUCT_UNITS,
  ORDER_STATUSES,
  STATUS_BADGE_CLASSES,
  formatCurrency,
  formatDate,
  formatDateTime,
  FALLBACK_PRODUCT_IMAGE,
  toLocalDateTimeInput,
  makeUpiId,
  getApiError,
} from '../utils/constants';

const EMPTY_PRODUCT = {
  name: '',
  categoryName: 'Vegetables',
  description: '',
  price: '',
  wholesalePrice: '',
  qualityGrade: 'Grade A',
  unit: 'kg',
  quantity: '',
  location: '',
  minBulkQty: 10,
  isOrganic: false,
  isSurplus: false,
  status: 'Available',
  imageUrl: '',
};

const EMPTY_DEAL = {
  productId: '',
  title: '',
  dealType: 'daily',
  discountPercent: 15,
  expiresAt: '',
};

export default function FarmerDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({});
  const [monthlySales, setMonthlySales] = useState([]);
  const [productPerformance, setProductPerformance] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [products, setProducts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [leaseRequests, setLeaseRequests] = useState([]);
  const [orderFilter, setOrderFilter] = useState('');

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [productImageFile, setProductImageFile] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [dealForm, setDealForm] = useState(EMPTY_DEAL);
  const [savingDeal, setSavingDeal] = useState(false);
  const [qrState, setQrState] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [sRes, pRes, dRes, oRes, lRes] = await Promise.allSettled([
        statsAPI.farmer(),
        productsAPI.my(),
        dealsAPI.mine(),
        ordersAPI.farmer(),
        leaseRequestsAPI.mine(),
      ]);
      if (sRes.status === 'fulfilled') {
        const d = sRes.value.data;
        setStats(d.stats || {});
        setMonthlySales(d.monthlySales || []);
        setProductPerformance(d.productPerformance || []);
        setRecentTransactions(d.recentTransactions || []);
        setRecentActivities(d.recentActivities || []);
        setNotifications(d.notifications || []);
      }
      if (pRes.status === 'fulfilled') setProducts(pRes.value.data.products || []);
      if (dRes.status === 'fulfilled') setDeals(dRes.value.data.deals || []);
      if (oRes.status === 'fulfilled') setOrders(oRes.value.data.orders || []);
      if (lRes.status === 'fulfilled') setLeaseRequests(lRes.value.data.requests || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({ ...EMPTY_PRODUCT, location: user?.location || '' });
    setProductImageFile(null);
    setProductModalOpen(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name || '',
      categoryName: product.categoryName || 'Vegetables',
      description: product.description || '',
      price: product.price ?? '',
      wholesalePrice: product.wholesalePrice ?? '',
      qualityGrade: product.qualityGrade || 'Grade A',
      unit: product.unit || 'kg',
      quantity: product.quantity ?? '',
      location: product.location || '',
      minBulkQty: product.minBulkQty ?? 10,
      isOrganic: Boolean(product.isOrganic),
      isSurplus: Boolean(product.isSurplus),
      status: product.status || 'Available',
      imageUrl: product.images?.[0]?.startsWith('http') ? product.images[0] : '',
    });
    setProductImageFile(null);
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      setSavingProduct(true);
      const fd = new FormData();
      Object.entries(productForm).forEach(([k, v]) => {
        if (k === 'imageUrl') {
          if (v && !productImageFile) fd.append('imageUrl', v);
        } else {
          fd.append(k, String(v));
        }
      });
      if (productImageFile) {
        fd.append('images', productImageFile);
      }

      if (editingProduct) {
        await productsAPI.update(editingProduct._id, fd);
        toast.success('Product updated successfully.');
      } else {
        await productsAPI.create(fd);
        toast.success('Product added to marketplace!');
      }
      setProductModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    try {
      await productsAPI.remove(deleteTarget._id);
      toast.success('Product removed.');
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleCreateDeal = async (e) => {
    e.preventDefault();
    try {
      setSavingDeal(true);
      await dealsAPI.create({
        productId: dealForm.productId,
        title: dealForm.title,
        dealType: dealForm.dealType,
        discountPercent: Number(dealForm.discountPercent),
        expiresAt: dealForm.expiresAt,
      });
      toast.success('Deal published successfully!');
      setDealModalOpen(false);
      setDealForm(EMPTY_DEAL);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSavingDeal(false);
    }
  };

  const handleDeleteDeal = async (id) => {
    try {
      await dealsAPI.remove(id);
      toast.success('Deal removed.');
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleOrderStatus = async (orderId, nextStatus) => {
    try {
      await ordersAPI.updateStatus(orderId, { status: nextStatus });
      toast.success(`Order marked as ${nextStatus}.`);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;
  const filteredOrders = orderFilter ? orders.filter((o) => o.status === orderFilter) : orders;
  const maxMonthSale = Math.max(1, ...monthlySales.map((m) => m.sales));

  const navItems = [
    { id: 'overview', label: 'Overview & Sales', icon: LayoutDashboard },
    { id: 'products', label: 'My Products', icon: Package, badge: products.length },
    { id: 'deals', label: 'Deals & Offers', icon: Flame },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: pendingOrdersCount },
    { id: 'leases', label: 'Land Leases', icon: MapPin },
    { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning },
    { id: 'profile', label: 'Profile', icon: UserCircle },
  ];

  const selectedDealProduct = products.find((p) => p._id === dealForm.productId);
  const previewOfferPrice = selectedDealProduct
    ? (selectedDealProduct.price * (1 - Number(dealForm.discountPercent || 0) / 100)).toFixed(2)
    : null;

  return (
    <DashboardLayout
      title="Farmer Dashboard"
      subtitle={`Manage harvests, monthly sales, deals, and orders for ${user?.organizationName || user?.name}`}
      badgeText="Farmer Portal"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {loading ? (
        <LoadingSpinner label="Loading your farm dashboard..." />
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Notifications banner */}
              {notifications.length > 0 && (
                <div className="card border-amber-200 bg-amber-50/70 p-4 space-y-1.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900">
                    <Bell className="h-4 w-4 text-amber-600" /> Farm Notifications
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs text-amber-900">
                    {notifications.map((n, i) => (
                      <span key={i} className="rounded-lg bg-white px-3 py-1.5 shadow-sm">
                        {n.message}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* 6 Key KPIs */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <StatCard
                  label="Total Earnings"
                  value={formatCurrency(stats.totalEarnings ?? stats.totalSales ?? 0)}
                  subtext={`${stats.availableStock ?? 0} units stock remaining`}
                  icon={TrendingUp}
                  accent="harvest"
                />
                <StatCard
                  label="Products Listed"
                  value={stats.totalProducts ?? products.length}
                  subtext={`${stats.activeProducts ?? 0} active`}
                  icon={Package}
                  accent="forest"
                />
                <StatCard
                  label="Active Orders"
                  value={stats.activeOrders ?? 0}
                  subtext={`${stats.pendingOrders ?? pendingOrdersCount} pending confirmation`}
                  icon={Clock}
                  accent="indigo"
                />
                <StatCard
                  label="Completed Orders"
                  value={stats.completedOrders ?? 0}
                  icon={CheckCircle2}
                  accent="fresh"
                />
                <StatCard
                  label="Pending Orders"
                  value={stats.pendingOrders ?? pendingOrdersCount}
                  icon={ShoppingBag}
                  accent="rose"
                />
                <StatCard
                  label="Total Customers"
                  value={stats.totalCustomers ?? 0}
                  icon={Users}
                  accent="sky"
                />
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2.5">
                <button type="button" onClick={openAddProduct} className="btn-primary text-xs">
                  <Plus className="h-4 w-4" /> Add Product
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="btn-outline text-xs"
                >
                  Manage Products
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="btn-outline text-xs"
                >
                  View Orders ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className="btn-outline text-xs"
                >
                  Update Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (products.length === 0) {
                      toast.info('Add a product first to create a deal.');
                      return;
                    }
                    const defaultExp = toLocalDateTimeInput(Date.now() + 24 * 3600 * 1000);
                    setDealForm({
                      ...EMPTY_DEAL,
                      productId: products[0]._id,
                      title: `${products[0].name} Special Offer`,
                      expiresAt: defaultExp,
                    });
                    setDealModalOpen(true);
                  }}
                  className="btn-accent text-xs font-bold"
                >
                  <Flame className="h-4 w-4" /> Create Deals
                </button>
                <Link to="/land-leasing" className="btn-outline text-xs">
                  <ExternalLink className="h-4 w-4" /> Lease Farmland
                </Link>
              </div>

              {/* Monthly Sales Chart + Product Performance */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                        <BarChart3 className="h-4 w-4 text-forest-700" /> Monthly Sales Chart
                      </h2>
                      <p className="text-xs text-gray-500">Last 6 months revenue from MongoDB orders</p>
                    </div>
                  </div>
                  <div className="flex h-48 items-end justify-between gap-3 pt-4">
                    {monthlySales.map((m) => {
                      const pct = Math.max(8, Math.round((m.sales / maxMonthSale) * 100));
                      return (
                        <div key={m.month} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
                          <span className="text-[10px] font-bold text-forest-900">
                            {m.sales > 0 ? formatCurrency(m.sales) : '₹0'}
                          </span>
                          <div className="w-full max-w-[44px] flex-1 flex items-end">
                            <div
                              className="w-full rounded-t-xl bg-gradient-to-t from-forest-800 to-fresh transition-all duration-500"
                              style={{ height: `${pct}%` }}
                              title={`${m.month}: ${formatCurrency(m.sales)} (${m.orders} orders)`}
                            />
                          </div>
                          <span className="text-xs font-semibold text-gray-600">{m.month}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="card p-6">
                  <h2 className="text-base font-bold text-ink mb-4">Product Performance</h2>
                  {productPerformance.length === 0 ? (
                    <p className="text-sm text-gray-500">Add products to view performance.</p>
                  ) : (
                    <div className="space-y-3">
                      {productPerformance.map((p) => (
                        <div key={p._id} className="flex items-center justify-between gap-3 rounded-xl bg-cream px-4 py-2.5 text-xs">
                          <div className="min-w-0">
                            <p className="truncate font-bold text-ink">{p.name}</p>
                            <p className="text-gray-500">
                              {p.unitsSold} {p.unit} sold • Stock: {p.stock}
                            </p>
                          </div>
                          <span className="font-extrabold text-forest-900 shrink-0">
                            {formatCurrency(p.revenue)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Transactions + Recent Activities */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card overflow-hidden">
                  <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                    <h2 className="text-base font-bold text-ink">Recent Transactions</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-forest-800 hover:underline"
                    >
                      View all →
                    </button>
                  </div>
                  {recentTransactions.length === 0 ? (
                    <p className="p-6 text-sm text-gray-500">No transactions yet.</p>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {recentTransactions.map((t) => (
                        <div key={t._id} className="flex items-center justify-between px-5 py-3 text-xs">
                          <div>
                            <p className="font-bold text-forest-900">{t.orderNumber}</p>
                            <p className="text-gray-500">
                              {t.buyerName} • {t.paymentMethod} ({t.paymentStatus})
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-extrabold text-ink">{formatCurrency(t.amount)}</p>
                            <span className={`badge mt-0.5 ${STATUS_BADGE_CLASSES[t.status] || ''}`}>
                              {t.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="card p-5">
                  <h2 className="flex items-center gap-2 text-base font-bold text-ink mb-4">
                    <Activity className="h-4 w-4 text-forest-700" /> Recent Activities
                  </h2>
                  {recentActivities.length === 0 ? (
                    <p className="text-sm text-gray-500">No recent activities yet.</p>
                  ) : (
                    <ul className="space-y-3">
                      {recentActivities.map((act, idx) => (
                        <li
                          key={idx}
                          className="flex items-start justify-between gap-3 border-b border-gray-100 pb-2.5 last:border-0 text-xs"
                        >
                          <div>
                            <p className="font-bold text-ink">{act.title}</p>
                            <p className="text-gray-500">{act.detail}</p>
                          </div>
                          <span className="shrink-0 text-[11px] text-gray-400">
                            {formatDateTime(act.createdAt)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* MY PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-ink">Manage Farm Products ({products.length})</h2>
                <button type="button" onClick={openAddProduct} className="btn-primary">
                  <Plus className="h-4 w-4" /> Add Product
                </button>
              </div>

              {products.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No products added yet"
                  description="Start listing your vegetables, fruits, grains, seeds, or dairy produce."
                  action={
                    <button type="button" onClick={openAddProduct} className="btn-primary">
                      Add First Product
                    </button>
                  }
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {products.map((p) => (
                    <div key={p._id} className="card overflow-hidden flex flex-col">
                      <div className="relative h-44 bg-forest-50">
                        <ImageWithFallback
                          src={p.images?.[0]}
                          alt={p.name}
                          fallback={FALLBACK_PRODUCT_IMAGE}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute left-3 top-3 flex gap-1.5">
                          {p.isSurplus && <span className="badge bg-amber-600 text-white">Surplus</span>}
                          {p.isOrganic && <span className="badge bg-forest-800 text-white">Organic</span>}
                        </div>
                        <span className={`badge absolute right-3 top-3 ${STATUS_BADGE_CLASSES[p.status] || ''}`}>
                          {p.status}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <span className="text-[11px] font-semibold uppercase text-forest-700">
                          {p.categoryName} • {p.qualityGrade || 'Grade A'}
                        </span>
                        <h3 className="mt-0.5 font-bold text-ink">{p.name}</h3>
                        <p className="mt-1 text-xs text-gray-500">{p.location}</p>
                        <div className="mt-3 flex items-baseline justify-between">
                          <div>
                            <span className="text-lg font-extrabold text-forest-900">
                              {formatCurrency(p.price)} / {p.unit}
                            </span>
                            {p.wholesalePrice && (
                              <p className="text-[11px] font-semibold text-emerald-700">
                                Bulk: {formatCurrency(p.wholesalePrice)} ({p.minBulkQty}+)
                              </p>
                            )}
                          </div>
                          <span className="text-xs font-semibold text-gray-600">
                            Stock: {p.quantity} {p.unit}
                          </span>
                        </div>
                        <div className="mt-4 flex gap-2 pt-3 border-t border-gray-100">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            className="btn-outline flex-1 py-2 text-xs"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            className="inline-flex items-center justify-center rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                            aria-label="Delete product"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* DEALS */}
          {activeTab === 'deals' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-ink">Deals &amp; Seasonal Offers</h2>
                  <p className="text-xs text-gray-500">Create daily, weekly, seasonal, or bulk discounts.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (products.length === 0) {
                      toast.info('Please add a product before creating a deal.');
                      return;
                    }
                    const defaultExp = toLocalDateTimeInput(Date.now() + 24 * 3600 * 1000);
                    setDealForm({
                      ...EMPTY_DEAL,
                      productId: products[0]._id,
                      title: `${products[0].name} Flash Deal`,
                      expiresAt: defaultExp,
                    });
                    setDealModalOpen(true);
                  }}
                  className="btn-accent"
                >
                  <Plus className="h-4 w-4" /> Create Deal
                </button>
              </div>

              {deals.length === 0 ? (
                <EmptyState
                  icon={Flame}
                  title="No active deals created"
                  description="Create daily, weekly, seasonal, or bulk discounts to attract buyers."
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {deals.map((d) => {
                    const expired = new Date(d.expiresAt) < new Date();
                    return (
                      <div key={d._id} className="card p-5 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap gap-1.5 mb-1.5">
                            <span className="badge bg-harvest-500 text-forest-950 font-bold">
                              {d.discountPercent}% OFF
                            </span>
                            <span className="badge bg-forest-100 text-forest-800 uppercase text-[10px]">
                              {d.dealType}
                            </span>
                            {expired && <span className="badge bg-red-100 text-red-700">Expired</span>}
                          </div>
                          <h3 className="font-bold text-ink truncate">{d.title}</h3>
                          <p className="text-sm font-bold text-forest-900 mt-1">
                            {formatCurrency(d.offerPrice)}{' '}
                            <span className="text-xs font-normal text-gray-400 line-through">
                              {formatCurrency(d.originalPrice)}
                            </span>
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            Expires {formatDateTime(d.expiresAt)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteDeal(d._id)}
                          className="rounded-xl border border-red-200 p-2.5 text-red-600 hover:bg-red-50"
                          aria-label="Delete deal"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* INCOMING ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-ink">Incoming Orders ({filteredOrders.length})</h2>
                <select
                  className="input-field w-44 py-2 text-xs"
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {filteredOrders.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No orders match this filter"
                  description="Incoming customer and bulk business orders will appear here."
                />
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => (
                    <div key={order._id} className="card p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-forest-900">{order.orderNumber}</span>
                            <span className={`badge ${STATUS_BADGE_CLASSES[order.status] || ''}`}>
                              {order.status}
                            </span>
                            {order.isBulkOrder && (
                              <span className="badge bg-indigo-100 text-indigo-800">Bulk Order</span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-gray-500">
                            Buyer: <strong className="text-ink">{order.buyer?.organizationName || order.buyer?.name}</strong> ({order.buyerRole}) • Placed {formatDateTime(order.createdAt)}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-500">
                            Deliver to: {order.deliveryAddress} {order.contactPhone ? `• ${order.contactPhone}` : ''}
                          </p>
                        </div>
                        <div className="text-right space-y-1.5">
                          <p className="text-lg font-extrabold text-forest-900">
                            {formatCurrency(order.totalAmount)}
                          </p>
                          <p className="text-[11px] text-gray-500">{order.paymentMethod}</p>
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setInvoiceOrder(order)}
                              className="btn-outline py-1 px-2.5 text-xs"
                            >
                              <FileText className="h-3.5 w-3.5" /> Invoice
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setQrState({
                                  title: `Order QR — ${order.orderNumber}`,
                                  subtitle: 'Collect UPI payment or verify dispatch receipt',
                                  qrProps: {
                                    title: 'Order Payment & Receipt QR',
                                    subtitle: `Buyer: ${order.buyer?.organizationName || order.buyer?.name}`,
                                    amount: order.totalAmount,
                                    payeeName: user?.organizationName || user?.name || 'Farmer',
                                    upiId: makeUpiId(user?.organizationName || user?.name),
                                    reference: order.orderNumber,
                                    note: `Order ${order.orderNumber}`,
                                    verificationPayload: {
                                      platform: 'AgriTech',
                                      type: 'ORDER_RECEIPT',
                                      orderNumber: order.orderNumber,
                                      totalAmount: order.totalAmount,
                                      status: order.status,
                                    },
                                  },
                                })
                              }
                              className="btn-outline py-1 px-2.5 text-xs"
                            >
                              <QrCode className="h-3.5 w-3.5" /> QR
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="rounded-xl bg-cream px-3 py-2 text-xs">
                            <span className="font-semibold text-ink">{item.name}</span> —{' '}
                            {item.quantity} {item.unit} × {formatCurrency(item.price)}
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {order.status === 'Pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOrderStatus(order._id, 'Confirmed')}
                              className="btn-primary py-1.5 px-3.5 text-xs"
                            >
                              Confirm Order
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOrderStatus(order._id, 'Rejected')}
                              className="btn-danger py-1.5 px-3.5 text-xs"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {['Confirmed', 'Accepted', 'Processing', 'Shipped'].includes(order.status) && (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-gray-500">Update Status:</span>
                            {['Confirmed', 'Accepted'].includes(order.status) && (
                              <button
                                type="button"
                                onClick={() => handleOrderStatus(order._id, 'Processing')}
                                className="btn-outline py-1.5 px-3 text-xs"
                              >
                                Mark Processing
                              </button>
                            )}
                            {['Confirmed', 'Accepted', 'Processing'].includes(order.status) && (
                              <button
                                type="button"
                                onClick={() => handleOrderStatus(order._id, 'Shipped')}
                                className="btn-outline py-1.5 px-3 text-xs"
                              >
                                Mark Shipped
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleOrderStatus(order._id, 'Delivered')}
                              className="btn-secondary py-1.5 px-3 text-xs"
                            >
                              Mark Delivered
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* LEASE REQUESTS */}
          {activeTab === 'leases' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-ink">My Land Lease Requests</h2>
                <Link to="/land-leasing" className="btn-primary text-xs">
                  Browse Available Land
                </Link>
              </div>
              {leaseRequests.length === 0 ? (
                <EmptyState
                  icon={MapPin}
                  title="No lease requests yet"
                  description="Explore verified farmland in the Land Leasing Marketplace and send a lease proposal."
                  action={<Link to="/land-leasing" className="btn-primary">Explore Farmland</Link>}
                />
              ) : (
                <div className="space-y-3">
                  {leaseRequests.map((req) => (
                    <div key={req._id} className="card p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-ink">{req.land?.title || 'Land Listing'}</h3>
                          <p className="text-xs text-gray-500">
                            {req.land?.location} • {req.land?.acreage} acres • Owner: {req.landowner?.name}
                          </p>
                        </div>
                        <span className={`badge ${STATUS_BADGE_CLASSES[req.status] || ''}`}>
                          {req.status}
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-4 text-xs text-gray-600">
                          <span><strong>Start:</strong> {formatDate(req.startDate)}</span>
                          <span><strong>Duration:</strong> {req.durationMonths} months</span>
                          <span><strong>Purpose:</strong> {req.proposedPurpose}</span>
                          <span><strong>Offered Rent:</strong> {formatCurrency(req.offeredRent)}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setQrState({
                              title: `Lease QR — ${req.land?.title || 'Land'}`,
                              subtitle: 'Pay rent via UPI or show Lease Verification QR',
                              qrProps: {
                                title: 'Land Lease Payment & Agreement QR',
                                subtitle: `Landowner: ${req.landowner?.name || 'Owner'}`,
                                amount: req.offeredRent,
                                payeeName: req.landowner?.name || 'Landowner',
                                upiId: makeUpiId(req.landowner?.name, 'agritech.lease@upi'),
                                reference: `LEASE-${req._id.slice(-6).toUpperCase()}`,
                                note: `Lease ${req.land?.title || ''}`,
                                verificationPayload: {
                                  platform: 'AgriTech',
                                  type: 'LAND_LEASE_AGREEMENT',
                                  requestId: req._id,
                                  landTitle: req.land?.title,
                                  farmer: user?.name,
                                  offeredRent: req.offeredRent,
                                  status: req.status,
                                },
                              },
                            })
                          }
                          className="btn-outline py-1 px-2.5 text-xs"
                        >
                          <QrCode className="h-3.5 w-3.5" /> Lease QR
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'complaints' && <ComplaintPanel />}
          {activeTab === 'profile' && <ProfilePanel />}
        </>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      <Modal
        isOpen={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add Agricultural Product'}
        subtitle="Set retail & wholesale pricing, quality grade, and clear imagery."
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Product Name</label>
              <input
                type="text"
                className="input-field"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Category</label>
              <select
                className="input-field"
                value={productForm.categoryName}
                onChange={(e) => setProductForm({ ...productForm, categoryName: e.target.value })}
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="label-text">Retail Price (₹)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                className="input-field"
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Wholesale ₹ (opt.)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="input-field"
                placeholder="Bulk rate"
                value={productForm.wholesalePrice}
                onChange={(e) => setProductForm({ ...productForm, wholesalePrice: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Unit</label>
              <select
                className="input-field"
                value={productForm.unit}
                onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
              >
                {PRODUCT_UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Available Stock</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={productForm.quantity}
                onChange={(e) => setProductForm({ ...productForm, quantity: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Quality Grade</label>
              <select
                className="input-field"
                value={productForm.qualityGrade}
                onChange={(e) => setProductForm({ ...productForm, qualityGrade: e.target.value })}
              >
                {QUALITY_GRADES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Farm Location</label>
              <input
                type="text"
                className="input-field"
                value={productForm.location}
                onChange={(e) => setProductForm({ ...productForm, location: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Status</label>
              <select
                className="input-field"
                value={productForm.status}
                onChange={(e) => setProductForm({ ...productForm, status: e.target.value })}
              >
                <option value="Available">Available</option>
                <option value="Out of Stock">Out of Stock</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={3}
              className="input-field"
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Upload Product Image</label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-forest-300 bg-forest-50/60 px-4 py-3 text-xs font-semibold text-forest-800 hover:bg-forest-50">
                <Upload className="h-4 w-4" />
                {productImageFile ? productImageFile.name : 'Choose JPG/PNG/WebP'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setProductImageFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            <div>
              <label className="label-text">Or Image URL (optional)</label>
              <input
                type="url"
                className="input-field"
                placeholder="https://..."
                value={productForm.imageUrl}
                onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-gray-700">
              <input
                type="checkbox"
                checked={productForm.isOrganic}
                onChange={(e) => setProductForm({ ...productForm, isOrganic: e.target.checked })}
                className="rounded text-forest-700"
              />
              Organic Produce
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-gray-700">
              <input
                type="checkbox"
                checked={productForm.isSurplus}
                onChange={(e) => setProductForm({ ...productForm, isSurplus: e.target.checked })}
                className="rounded text-amber-600"
              />
              Mark as Surplus Stock
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" onClick={() => setProductModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={savingProduct} className="btn-primary">
              {savingProduct ? 'Saving...' : editingProduct ? 'Save Changes' : 'Publish Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* CREATE DEAL MODAL */}
      <Modal
        isOpen={dealModalOpen}
        onClose={() => setDealModalOpen(false)}
        title="Create Deal or Offer"
        subtitle="Publish daily, weekly, seasonal, or bulk discounts."
        size="md"
      >
        <form onSubmit={handleCreateDeal} className="space-y-4">
          <div>
            <label className="label-text">Select Product</label>
            <select
              className="input-field"
              value={dealForm.productId}
              onChange={(e) => {
                const p = products.find((item) => item._id === e.target.value);
                setDealForm({
                  ...dealForm,
                  productId: e.target.value,
                  title: p ? `${p.name} Offer` : dealForm.title,
                });
              }}
              required
            >
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({formatCurrency(p.price)} / {p.unit})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Deal Title</label>
            <input
              type="text"
              className="input-field"
              value={dealForm.title}
              onChange={(e) => setDealForm({ ...dealForm, title: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-text">Deal Type</label>
              <select
                className="input-field"
                value={dealForm.dealType}
                onChange={(e) => {
                  const type = e.target.value;
                  const hours = type === 'seasonal' ? 24 * 30 : type === 'weekly' ? 24 * 7 : 24;
                  const nextExp = toLocalDateTimeInput(Date.now() + hours * 3600 * 1000);
                  setDealForm({ ...dealForm, dealType: type, expiresAt: nextExp });
                }}
              >
                <option value="daily">Daily Deal</option>
                <option value="weekly">Weekly Deal</option>
                <option value="seasonal">Seasonal Offer</option>
                <option value="bulk">Bulk Purchase Discount</option>
              </select>
            </div>
            <div>
              <label className="label-text">Discount %</label>
              <input
                type="number"
                min="1"
                max="80"
                className="input-field"
                value={dealForm.discountPercent}
                onChange={(e) => setDealForm({ ...dealForm, discountPercent: e.target.value })}
                required
              />
            </div>
          </div>
          {selectedDealProduct && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
              Original: <strong>{formatCurrency(selectedDealProduct.price)}</strong> → Offer Price:{' '}
              <strong className="text-forest-900 text-sm">{formatCurrency(previewOfferPrice)}</strong>
            </div>
          )}
          <div>
            <label className="label-text">Offer Expires At</label>
            <input
              type="datetime-local"
              className="input-field"
              value={dealForm.expiresAt}
              onChange={(e) => setDealForm({ ...dealForm, expiresAt: e.target.value })}
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setDealModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={savingDeal} className="btn-accent font-bold">
              {savingDeal ? 'Publishing...' : 'Publish Deal'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteProduct}
        title="Delete Product?"
        message={`Are you sure you want to remove "${deleteTarget?.name}" from the marketplace?`}
        confirmText="Delete Product"
      />

      <QRCodeModal
        isOpen={Boolean(qrState)}
        onClose={() => setQrState(null)}
        title={qrState?.title || ''}
        subtitle={qrState?.subtitle || ''}
        qrProps={qrState?.qrProps || null}
      />

      <OrderInvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </DashboardLayout>
  );
}
