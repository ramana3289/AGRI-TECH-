import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Boxes,
  ShoppingBag,
  MessageSquareWarning,
  UserCircle,
  Search,
  Phone,
  Mail,
  MapPin,
  Store,
  CupSoda,
  HeartHandshake,
  TrendingUp,
  Clock,
  CheckCircle2,
  Send,
  QrCode,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import OrderStatusTracker from '../components/OrderStatusTracker';
import ComplaintPanel from '../components/ComplaintPanel';
import ProfilePanel from '../components/ProfilePanel';
import ImageWithFallback from '../components/ImageWithFallback';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import QRCodeCard from '../components/QRCodeCard';
import QRCodeModal from '../components/QRCodeModal';
import { ordersAPI, productsAPI, statsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  PRODUCT_CATEGORIES,
  STATUS_BADGE_CLASSES,
  formatCurrency,
  formatDateTime,
  FALLBACK_PRODUCT_IMAGE,
  makeUpiId,
  getApiError,
} from '../utils/constants';

const BUSINESS_META = {
  shop: {
    title: 'Agricultural Shop Dashboard',
    badge: 'Agri Shop',
    icon: Store,
    preferredCategories: ['Seeds', 'Grains', 'Pulses', 'Organic Products'],
    tip: 'Bulk procure certified seeds, grains, and farm essentials directly from growers.',
  },
  juice_business: {
    title: 'Juice Business Dashboard',
    badge: 'Juice Business',
    icon: CupSoda,
    preferredCategories: ['Fruits', 'Vegetables', 'Organic Products'],
    tip: 'Source ripe, fresh fruits and cold-press produce in consistent bulk volumes.',
  },
  goshala: {
    title: 'Goshala Dashboard',
    badge: 'Goshala',
    icon: HeartHandshake,
    preferredCategories: ['Grains', 'Dairy Products', 'Vegetables', 'Other Agricultural Products'],
    tip: 'Order bulk grains, fodder-friendly produce, and surplus harvests at discounted farm rates.',
  },
};

export default function BusinessDashboard({ forcedType }) {
  const { user } = useAuth();
  const toast = useToast();
  const roleKey = forcedType || user?.role || 'shop';
  const meta = BUSINESS_META[roleKey] || BUSINESS_META.shop;

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  // Bulk Order Modal
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [bulkQty, setBulkQty] = useState(20);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);

  // Farmer Contact Modal
  const [contactFarmer, setContactFarmer] = useState(null);
  const [qrOrder, setQrOrder] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [sRes, oRes, pRes] = await Promise.allSettled([
        statsAPI.buyer(),
        ordersAPI.mine(),
        productsAPI.list({ limit: 40 }),
      ]);
      if (sRes.status === 'fulfilled') setStats(sRes.value.data.stats || {});
      if (oRes.status === 'fulfilled') setOrders(oRes.value.data.orders || []);
      if (pRes.status === 'fulfilled') setProducts(pRes.value.data.products || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    setDeliveryAddress(user?.address || user?.location || '');
    setContactPhone(user?.phone || '');
  }, [loadData, user]);

  const openBulkOrder = (product) => {
    setSelectedProduct(product);
    const defaultQty = Math.min(product.quantity, Math.max(product.minBulkQty || 10, 10));
    setBulkQty(defaultQty);
    setNotes('');
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    try {
      setPlacing(true);
      await ordersAPI.create({
        items: [{ productId: selectedProduct._id, quantity: Number(bulkQty) }],
        deliveryAddress: deliveryAddress.trim(),
        contactPhone: contactPhone.trim(),
        paymentMethod: 'UPI / Bank Transfer',
        notes: notes.trim(),
        isBulkOrder: true,
      });
      toast.success(`Bulk order placed for ${bulkQty} ${selectedProduct.unit} of ${selectedProduct.name}!`);
      setSelectedProduct(null);
      await loadData();
      setActiveTab('orders');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setPlacing(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.location?.toLowerCase().includes(search.toLowerCase());
    const matchesCat = !category || p.categoryName === category;
    return matchesSearch && matchesCat;
  });

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'catalog', label: 'Bulk Procurement', icon: Boxes },
    { id: 'orders', label: 'Bulk Orders', icon: ShoppingBag, badge: stats.activeOrders || 0 },
    { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning },
    { id: 'profile', label: 'Business Profile', icon: UserCircle },
  ];

  const IconBanner = meta.icon;
  const activeUnitPrice = selectedProduct?.activeDeal
    ? selectedProduct.activeDeal.offerPrice
    : selectedProduct?.price || 0;

  return (
    <DashboardLayout
      title={meta.title}
      subtitle={`${user?.organizationName || user?.name} — ${meta.tip}`}
      badgeText={meta.badge}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {loading ? (
        <LoadingSpinner label="Loading business workspace..." />
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="card flex flex-col gap-4 bg-gradient-to-r from-forest-900 to-forest-800 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-fresh">
                    <IconBanner className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">{user?.organizationName || meta.badge}</h2>
                    <p className="mt-1 text-sm text-forest-100/85">{meta.tip}</p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {meta.preferredCategories.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => {
                            setCategory(c);
                            setActiveTab('catalog');
                          }}
                          className="rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-semibold hover:bg-fresh hover:text-forest-950 transition-colors"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className="btn-accent shrink-0"
                >
                  Place Bulk Order
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total Orders" value={stats.totalOrders ?? orders.length} icon={ShoppingBag} accent="forest" />
                <StatCard label="Active Deliveries" value={stats.activeOrders ?? 0} icon={Clock} accent="harvest" />
                <StatCard label="Completed Orders" value={stats.completedOrders ?? 0} icon={CheckCircle2} accent="fresh" />
                <StatCard label="Total Spend" value={formatCurrency(stats.totalSpent ?? 0)} icon={TrendingUp} accent="indigo" />
              </div>

              <div className="card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">Recommended Wholesale Stock</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('catalog')}
                    className="text-xs font-semibold text-forest-800 hover:underline"
                  >
                    Full Catalog →
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {products
                    .filter((p) => meta.preferredCategories.includes(p.categoryName))
                    .slice(0, 3)
                    .map((p) => (
                      <div key={p._id} className="rounded-xl border border-gray-100 bg-cream/60 p-4 flex flex-col gap-3">
                        <div className="flex gap-3">
                          <ImageWithFallback
                            src={p.images?.[0]}
                            alt={p.name}
                            fallback={FALLBACK_PRODUCT_IMAGE}
                            className="h-16 w-16 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold uppercase text-forest-700">{p.categoryName}</span>
                            <h4 className="truncate font-bold text-ink text-sm">{p.name}</h4>
                            <p className="text-xs text-gray-500">
                              {formatCurrency(p.price)} / {p.unit} • {p.quantity} left
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => openBulkOrder(p)}
                          disabled={p.quantity <= 0}
                          className="btn-primary py-2 text-xs w-full"
                        >
                          Order in Bulk
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'catalog' && (
            <div className="space-y-5">
              <div className="card flex flex-wrap items-center gap-3 p-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    className="input-field pl-9 text-xs"
                    placeholder="Search produce or location..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <select
                  className="input-field w-48 text-xs"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {filteredProducts.length === 0 ? (
                <EmptyState icon={Boxes} title="No products found" description="Try another search term or category." />
              ) : (
                <div className="card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-cream text-xs uppercase text-gray-500">
                        <tr>
                          <th className="px-5 py-3.5">Product</th>
                          <th className="px-5 py-3.5">Farmer</th>
                          <th className="px-5 py-3.5">Unit Price</th>
                          <th className="px-5 py-3.5">Available Stock</th>
                          <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredProducts.map((p) => {
                          const price = p.activeDeal ? p.activeDeal.offerPrice : p.price;
                          return (
                            <tr key={p._id} className="hover:bg-cream/50">
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-3">
                                  <ImageWithFallback
                                    src={p.images?.[0]}
                                    alt={p.name}
                                    className="h-11 w-11 rounded-lg object-cover bg-forest-50 shrink-0"
                                  />
                                  <div>
                                    <p className="font-bold text-ink">{p.name}</p>
                                    <p className="text-xs text-gray-500">{p.categoryName} • {p.location}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-xs">
                                <p className="font-semibold text-ink">
                                  {p.farmer?.organizationName || p.farmer?.name}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => setContactFarmer(p.farmer)}
                                  className="mt-0.5 text-forest-700 font-semibold hover:underline"
                                >
                                  Contact Farmer
                                </button>
                              </td>
                              <td className="px-5 py-3.5 font-bold text-forest-900">
                                {formatCurrency(price)} <span className="text-xs font-normal text-gray-500">/ {p.unit}</span>
                              </td>
                              <td className="px-5 py-3.5">
                                <span className="badge bg-forest-50 text-forest-800">
                                  {p.quantity} {p.unit}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  type="button"
                                  disabled={p.quantity <= 0 || p.status !== 'Available'}
                                  onClick={() => openBulkOrder(p)}
                                  className="btn-primary py-1.5 px-3.5 text-xs"
                                >
                                  Bulk Order
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-ink">Business Order History</h2>
              {orders.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No bulk orders yet"
                  description="Browse the wholesale catalog to place your first bulk order directly with farmers."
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
                          {order.isBulkOrder && (
                            <span className="badge bg-indigo-100 text-indigo-800">Bulk</span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          Seller: {order.farmer?.organizationName || order.farmer?.name} • {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                      <div className="text-right space-y-1.5">
                        <p className="text-lg font-extrabold text-forest-900">
                          {formatCurrency(order.totalAmount)}
                        </p>
                        <button
                          type="button"
                          onClick={() => setQrOrder(order)}
                          className="btn-outline py-1 px-2.5 text-xs"
                        >
                          <QrCode className="h-3.5 w-3.5" /> View QR
                        </button>
                      </div>
                    </div>
                    <OrderStatusTracker status={order.status} />
                    <div className="flex flex-wrap gap-2">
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

          {activeTab === 'complaints' && <ComplaintPanel />}
          {activeTab === 'profile' && <ProfilePanel />}
        </>
      )}

      {/* Bulk Order Modal */}
      <Modal
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title="Place Direct Bulk Order"
        subtitle={selectedProduct ? `${selectedProduct.name} • Stock: ${selectedProduct.quantity} ${selectedProduct.unit}` : ''}
        size="md"
      >
        {selectedProduct && (
          <form onSubmit={handleBulkSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-text">Quantity ({selectedProduct.unit})</label>
                <input
                  type="number"
                  min="1"
                  max={selectedProduct.quantity}
                  className="input-field"
                  value={bulkQty}
                  onChange={(e) => setBulkQty(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label-text">Estimated Total</label>
                <div className="flex h-[42px] items-center rounded-xl bg-forest-50 px-3.5 text-base font-extrabold text-forest-900">
                  {formatCurrency(activeUnitPrice * Number(bulkQty || 0))}
                </div>
              </div>
            </div>
            <div>
              <label className="label-text">Delivery Address</label>
              <textarea
                rows={2}
                className="input-field"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label-text">Contact Phone</label>
              <input
                type="text"
                className="input-field"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label-text">Logistics / Packaging Notes</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Crate packaging preferred, morning delivery"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <QRCodeCard
              compact
              size={128}
              title="Bulk Order UPI Payment QR"
              subtitle="Scan to pay farmer directly or verify bulk receipt"
              amount={activeUnitPrice * Number(bulkQty || 0)}
              payeeName={selectedProduct.farmer?.organizationName || selectedProduct.farmer?.name || 'Farmer'}
              upiId={makeUpiId(selectedProduct.farmer?.organizationName || selectedProduct.farmer?.name)}
              reference={`BULK-${selectedProduct._id.slice(-6).toUpperCase()}`}
              note={`Bulk ${bulkQty} ${selectedProduct.unit} ${selectedProduct.name}`}
            />
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setSelectedProduct(null)} className="btn-outline">
                Cancel
              </button>
              <button type="submit" disabled={placing} className="btn-primary">
                <Send className="h-4 w-4" />
                {placing ? 'Submitting...' : 'Confirm Bulk Order'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Farmer Contact Modal */}
      <Modal
        isOpen={Boolean(contactFarmer)}
        onClose={() => setContactFarmer(null)}
        title="Farmer Contact Information"
        size="sm"
      >
        {contactFarmer && (
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-lg font-bold text-ink">
                {contactFarmer.organizationName || contactFarmer.name}
              </p>
              <p className="text-xs text-gray-500">Contact Person: {contactFarmer.name}</p>
            </div>
            {contactFarmer.location && (
              <p className="flex items-center gap-2 text-gray-700">
                <MapPin className="h-4 w-4 text-forest-700" /> {contactFarmer.location}
              </p>
            )}
            {contactFarmer.phone && (
              <a
                href={`tel:${contactFarmer.phone}`}
                className="flex items-center gap-2 font-semibold text-forest-800 hover:underline"
              >
                <Phone className="h-4 w-4" /> {contactFarmer.phone}
              </a>
            )}
            {contactFarmer.email && (
              <a
                href={`mailto:${contactFarmer.email}`}
                className="flex items-center gap-2 font-semibold text-forest-800 hover:underline"
              >
                <Mail className="h-4 w-4" /> {contactFarmer.email}
              </a>
            )}
          </div>
        )}
      </Modal>

      <QRCodeModal
        isOpen={Boolean(qrOrder)}
        onClose={() => setQrOrder(null)}
        title={`Bulk Order QR — ${qrOrder?.orderNumber || ''}`}
        subtitle="Scan with any UPI app or verify shipment receipt"
        qrProps={
          qrOrder
            ? {
                title: 'Bulk Order Payment & Receipt QR',
                subtitle: `Seller: ${qrOrder.farmer?.organizationName || qrOrder.farmer?.name}`,
                amount: qrOrder.totalAmount,
                payeeName: qrOrder.farmer?.organizationName || qrOrder.farmer?.name || 'AgriTech Seller',
                upiId: makeUpiId(qrOrder.farmer?.organizationName || qrOrder.farmer?.name),
                reference: qrOrder.orderNumber,
                note: `Bulk Order ${qrOrder.orderNumber}`,
                verificationPayload: {
                  platform: 'AgriTech',
                  type: 'BULK_ORDER_RECEIPT',
                  orderNumber: qrOrder.orderNumber,
                  totalAmount: qrOrder.totalAmount,
                  status: qrOrder.status,
                },
              }
            : null
        }
      />
    </DashboardLayout>
  );
}
