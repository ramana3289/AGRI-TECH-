import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Package,
  Map,
  ShoppingBag,
  MessageSquareWarning,
  Tags,
  UserCircle,
  Search,
  Trash2,
  Power,
  Plus,
  TrendingUp,
  Store,
  Sprout,
  Activity,
  Flame,
  Mail,
  CheckCircle2,
  Ban,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import ProfilePanel from '../components/ProfilePanel';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  statsAPI,
  usersAPI,
  productsAPI,
  landsAPI,
  ordersAPI,
  complaintsAPI,
  categoriesAPI,
  dealsAPI,
  adminAPI,
} from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  ROLE_LABELS,
  ORDER_STATUSES,
  STATUS_BADGE_CLASSES,
  formatCurrency,
  formatDateTime,
  toLocalDateTimeInput,
  getApiError,
} from '../utils/constants';

export default function AdminDashboard() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({});
  const [activities, setActivities] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [lands, setLands] = useState([]);
  const [orders, setOrders] = useState([]);
  const [deals, setDeals] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [messages, setMessages] = useState([]);
  const [categories, setCategories] = useState([]);

  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Complaint review modal
  const [reviewComplaint, setReviewComplaint] = useState(null);
  const [complaintStatus, setComplaintStatus] = useState('In Review');
  const [resolutionComment, setResolutionComment] = useState('');

  // Category form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catSubmitting, setCatSubmitting] = useState(false);

  // Deal form modal
  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [dealForm, setDealForm] = useState({
    productId: '',
    title: '',
    dealType: 'seasonal',
    discountPercent: 15,
    isFeatured: true,
    expiresAt: '',
  });

  // Confirm delete dialog
  const [confirmState, setConfirmState] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [sRes, uRes, pRes, lRes, oRes, dRes, cRes, mRes, catRes] = await Promise.allSettled([
        statsAPI.admin(),
        usersAPI.list(),
        productsAPI.list({ limit: 120, includeInactive: true }),
        landsAPI.list({ limit: 120, includeSuspended: true }),
        ordersAPI.all(),
        adminAPI.listDeals(),
        complaintsAPI.all(),
        adminAPI.listMessages(),
        categoriesAPI.list(),
      ]);
      if (sRes.status === 'fulfilled') {
        setStats(sRes.value.data.stats || {});
        setActivities(sRes.value.data.recentActivities || []);
      }
      if (uRes.status === 'fulfilled') setUsers(uRes.value.data.users || []);
      if (pRes.status === 'fulfilled') setProducts(pRes.value.data.products || []);
      if (lRes.status === 'fulfilled') setLands(lRes.value.data.lands || []);
      if (oRes.status === 'fulfilled') setOrders(oRes.value.data.orders || []);
      if (dRes.status === 'fulfilled') setDeals(dRes.value.data.deals || []);
      if (cRes.status === 'fulfilled') setComplaints(cRes.value.data.complaints || []);
      if (mRes.status === 'fulfilled') setMessages(mRes.value.data.messages || []);
      if (catRes.status === 'fulfilled') setCategories(catRes.value.data.categories || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleUser = async (u) => {
    try {
      await usersAPI.toggleStatus(u._id);
      toast.success(`${u.name}'s account ${u.isActive ? 'suspended' : 'activated'}.`);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleModerateProduct = async (p, payload) => {
    try {
      await adminAPI.moderateProduct(p._id, payload);
      toast.success(`Updated ${p.name}.`);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleModerateLand = async (l, payload) => {
    try {
      await adminAPI.moderateLand(l._id, payload);
      toast.success(`Updated ${l.title}.`);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await ordersAPI.updateStatus(orderId, { status });
      toast.success(`Order status set to ${status}.`);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmState) return;
    try {
      if (confirmState.type === 'user') await usersAPI.remove(confirmState.id);
      if (confirmState.type === 'product') await productsAPI.remove(confirmState.id);
      if (confirmState.type === 'land') await landsAPI.remove(confirmState.id);
      if (confirmState.type === 'deal') await dealsAPI.remove(confirmState.id);
      if (confirmState.type === 'category') await categoriesAPI.remove(confirmState.id);
      toast.success(`${confirmState.label} deleted.`);
      setConfirmState(null);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleResolveComplaint = async (e) => {
    e.preventDefault();
    if (!reviewComplaint) return;
    try {
      await complaintsAPI.resolve(reviewComplaint._id, {
        status: complaintStatus,
        resolutionComment: resolutionComment.trim(),
      });
      toast.success('Complaint updated.');
      setReviewComplaint(null);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleUpdateMessage = async (msg, status) => {
    try {
      await adminAPI.updateMessage(msg._id, { status });
      toast.success(`Message marked as ${status}.`);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      setCatSubmitting(true);
      await categoriesAPI.create({ name: catName.trim(), description: catDesc.trim() });
      toast.success('Category created.');
      setCatName('');
      setCatDesc('');
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setCatSubmitting(false);
    }
  };

  const handleCreateDeal = async (e) => {
    e.preventDefault();
    try {
      await dealsAPI.create({
        ...dealForm,
        discountPercent: Number(dealForm.discountPercent),
      });
      toast.success('Offer published!');
      setDealModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchRole = !roleFilter || u.role === roleFilter;
    const matchSearch =
      !userSearch.trim() ||
      u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearch.toLowerCase());
    return matchRole && matchSearch;
  });

  const openComplaintsCount = complaints.filter((c) => ['Open', 'In Review'].includes(c.status)).length;
  const newMessagesCount = messages.filter((m) => m.status === 'New').length;

  const navItems = [
    { id: 'overview', label: 'Analytics & Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Users & Roles', icon: Users, badge: users.length },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'lands', label: 'Land Listings', icon: Map },
    { id: 'orders', label: 'All Orders', icon: ShoppingBag },
    { id: 'deals', label: 'Deals & Offers', icon: Flame },
    { id: 'complaints', label: 'Reported / Complaints', icon: MessageSquareWarning, badge: openComplaintsCount },
    { id: 'messages', label: 'Contact Messages', icon: Mail, badge: newMessagesCount },
    { id: 'categories', label: 'Categories', icon: Tags },
    { id: 'profile', label: 'Profile', icon: UserCircle },
  ];

  const roleBreakdown = [
    { label: 'Farmers', count: stats.totalFarmers ?? 0, color: 'bg-forest-700' },
    { label: 'Customers', count: stats.totalCustomers ?? 0, color: 'bg-fresh' },
    { label: 'Agri Businesses', count: stats.totalBusinesses ?? 0, color: 'bg-harvest-500' },
    { label: 'Landowners', count: stats.totalLandowners ?? 0, color: 'bg-sky-500' },
  ];
  const maxRoleCount = Math.max(1, ...roleBreakdown.map((r) => r.count));

  return (
    <DashboardLayout
      title="Administrator Console"
      subtitle="Platform analytics, approvals, users, deals, orders, and support messages"
      badgeText="Admin"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {loading ? (
        <LoadingSpinner label="Loading platform analytics..." />
      ) : (
        <>
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Registered Users" value={stats.totalUsers ?? users.length} icon={Users} accent="forest" />
                <StatCard label="Total Farmers" value={stats.totalFarmers ?? 0} icon={Sprout} accent="fresh" />
                <StatCard label="Total Customers" value={stats.totalCustomers ?? 0} icon={Users} accent="sky" />
                <StatCard label="Marketplace Sales" value={formatCurrency(stats.totalRevenue ?? 0)} subtext={`${stats.totalOrders ?? orders.length} orders`} icon={TrendingUp} accent="harvest" />
                <StatCard label="Listed Products" value={stats.totalProducts ?? products.length} icon={Package} accent="indigo" />
                <StatCard label="Farmland Listings" value={stats.totalLands ?? lands.length} icon={Map} accent="forest" />
                <StatCard label="Pending Approvals" value={stats.pendingApprovals ?? openComplaintsCount} subtext={`${newMessagesCount} unread messages`} icon={MessageSquareWarning} accent="rose" />
                <StatCard label="Agri Businesses" value={stats.totalBusinesses ?? 0} subtext={`${stats.totalDeals ?? deals.length} deals`} icon={Store} accent="harvest" />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card p-6">
                  <h2 className="text-base font-bold text-ink mb-4">User Distribution by Role</h2>
                  <div className="space-y-4">
                    {roleBreakdown.map((r) => (
                      <div key={r.label}>
                        <div className="mb-1 flex justify-between text-xs font-semibold">
                          <span className="text-gray-700">{r.label}</span>
                          <span className="text-ink">{r.count}</span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-cream">
                          <div
                            className={`h-full rounded-full ${r.color} transition-all duration-500`}
                            style={{ width: `${Math.max(4, (r.count / maxRoleCount) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card p-6">
                  <h2 className="flex items-center gap-2 text-base font-bold text-ink mb-4">
                    <Activity className="h-4 w-4 text-forest-700" /> Recent Platform Activities
                  </h2>
                  {activities.length === 0 ? (
                    <p className="text-sm text-gray-500">No recent activities recorded.</p>
                  ) : (
                    <ul className="space-y-3">
                      {activities.map((a, idx) => (
                        <li key={idx} className="flex items-start justify-between gap-3 border-b border-gray-100 pb-2.5 last:border-0 text-xs">
                          <div>
                            <p className="font-semibold text-ink">{a.message}</p>
                            <p className="text-gray-400 mt-0.5">{a.type}</p>
                          </div>
                          <span className="shrink-0 text-[11px] text-gray-400">
                            {formatDateTime(a.createdAt)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* USERS */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="card flex flex-wrap items-center gap-3 p-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    className="input-field pl-9 text-xs"
                    placeholder="Search user name or email..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                  />
                </div>
                <select
                  className="input-field w-48 text-xs"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option value="">All Roles</option>
                  {Object.entries(ROLE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>

              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-cream text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-5 py-3.5">User</th>
                        <th className="px-5 py-3.5">Role</th>
                        <th className="px-5 py-3.5">Location</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredUsers.map((u) => (
                        <tr key={u._id} className="hover:bg-cream/50">
                          <td className="px-5 py-3.5">
                            <p className="font-bold text-ink">{u.name}</p>
                            <p className="text-xs text-gray-500">{u.email}</p>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="badge bg-forest-50 text-forest-800">
                              {ROLE_LABELS[u.role] || u.role}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-gray-600">{u.location || '—'}</td>
                          <td className="px-5 py-3.5">
                            <span className={`badge ${u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                              {u.isActive ? 'Active' : 'Suspended'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {u.role !== 'admin' ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleUser(u)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-semibold hover:bg-forest-50"
                                >
                                  <Power className="h-3.5 w-3.5" />
                                  {u.isActive ? 'Suspend' : 'Activate'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmState({ type: 'user', id: u._id, label: `User ${u.name}` })
                                  }
                                  className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                                  aria-label="Delete user"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs font-semibold text-gray-400">Protected</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {activeTab === 'products' && (
            <div className="card overflow-hidden">
              <div className="border-b border-gray-100 px-5 py-4">
                <h2 className="text-base font-bold text-ink">Manage Products ({products.length})</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-cream text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-5 py-3">Product</th>
                      <th className="px-5 py-3">Farmer</th>
                      <th className="px-5 py-3">Price</th>
                      <th className="px-5 py-3">Stock</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {products.map((p) => (
                      <tr key={p._id} className="hover:bg-cream/50">
                        <td className="px-5 py-3">
                          <p className="font-bold text-ink">{p.name}</p>
                          <p className="text-xs text-gray-500">{p.categoryName}</p>
                        </td>
                        <td className="px-5 py-3 text-xs">{p.farmer?.name || '—'}</td>
                        <td className="px-5 py-3 font-semibold">{formatCurrency(p.price)}/{p.unit}</td>
                        <td className="px-5 py-3 text-xs">{p.quantity}</td>
                        <td className="px-5 py-3">
                          <span className={`badge ${STATUS_BADGE_CLASSES[p.status] || ''}`}>{p.status}</span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {p.status === 'Suspended' ? (
                              <button
                                type="button"
                                onClick={() => handleModerateProduct(p, { status: 'Available', isApproved: true })}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleModerateProduct(p, { status: 'Suspended', isApproved: false })}
                                className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800"
                              >
                                <Ban className="h-3.5 w-3.5" /> Suspend
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setConfirmState({ type: 'product', id: p._id, label: p.name })}
                              className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                              aria-label="Delete product"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* LANDS */}
          {activeTab === 'lands' && (
            <div className="card overflow-hidden">
              <div className="border-b border-gray-100 px-5 py-4">
                <h2 className="text-base font-bold text-ink">Manage Land Listings ({lands.length})</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-cream text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-5 py-3">Title</th>
                      <th className="px-5 py-3">Owner</th>
                      <th className="px-5 py-3">Acreage</th>
                      <th className="px-5 py-3">Rent</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {lands.map((l) => (
                      <tr key={l._id} className="hover:bg-cream/50">
                        <td className="px-5 py-3">
                          <p className="font-bold text-ink">{l.title}</p>
                          <p className="text-xs text-gray-500">{l.location}</p>
                        </td>
                        <td className="px-5 py-3 text-xs">{l.landowner?.name || '—'}</td>
                        <td className="px-5 py-3 text-xs">{l.acreage} acres</td>
                        <td className="px-5 py-3 font-semibold">{formatCurrency(l.rentalPrice)}/{l.rentalPeriod}</td>
                        <td className="px-5 py-3">
                          <span className={`badge ${STATUS_BADGE_CLASSES[l.status] || ''}`}>{l.status}</span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {l.status === 'Suspended' ? (
                              <button
                                type="button"
                                onClick={() => handleModerateLand(l, { status: 'Available', isApproved: true })}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleModerateLand(l, { status: 'Suspended', isApproved: false })}
                                className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800"
                              >
                                <Ban className="h-3.5 w-3.5" /> Suspend
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setConfirmState({ type: 'land', id: l._id, label: l.title })}
                              className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                              aria-label="Delete land"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="card overflow-hidden">
              <div className="border-b border-gray-100 px-5 py-4">
                <h2 className="text-base font-bold text-ink">Manage All Orders ({orders.length})</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-cream text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-5 py-3">Order #</th>
                      <th className="px-5 py-3">Buyer</th>
                      <th className="px-5 py-3">Farmer</th>
                      <th className="px-5 py-3">Amount</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.map((o) => (
                      <tr key={o._id} className="hover:bg-cream/50">
                        <td className="px-5 py-3 font-bold text-forest-900">{o.orderNumber}</td>
                        <td className="px-5 py-3 text-xs">{o.buyer?.name} ({o.buyerRole})</td>
                        <td className="px-5 py-3 text-xs">{o.farmer?.name}</td>
                        <td className="px-5 py-3 font-semibold">{formatCurrency(o.totalAmount)}</td>
                        <td className="px-5 py-3">
                          <select
                            className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-semibold"
                            value={o.status}
                            onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-3 text-xs text-gray-500">{formatDateTime(o.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* DEALS */}
          {activeTab === 'deals' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-ink">Manage Platform Deals ({deals.length})</h2>
                <button
                  type="button"
                  onClick={() => {
                    if (!products.length) return;
                    setDealForm({
                      productId: products[0]._id,
                      title: `${products[0].name} Seasonal Deal`,
                      dealType: 'seasonal',
                      discountPercent: 15,
                      isFeatured: true,
                      expiresAt: toLocalDateTimeInput(Date.now() + 7 * 24 * 3600 * 1000),
                    });
                    setDealModalOpen(true);
                  }}
                  className="btn-accent text-xs font-bold"
                >
                  <Plus className="h-4 w-4" /> Create Featured Offer
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {deals.map((d) => (
                  <div key={d._id} className="card p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex gap-1.5 mb-1">
                        <span className="badge bg-harvest-500 text-forest-950 font-bold">
                          {d.discountPercent}% OFF
                        </span>
                        <span className="badge bg-forest-100 text-forest-800 uppercase text-[10px]">
                          {d.dealType}
                        </span>
                        {d.isFeatured && (
                          <span className="badge bg-amber-100 text-amber-800">Featured</span>
                        )}
                      </div>
                      <h3 className="font-bold text-ink truncate">{d.title}</h3>
                      <p className="text-xs text-gray-500">
                        {formatCurrency(d.offerPrice)} (was {formatCurrency(d.originalPrice)}) • Seller: {d.farmer?.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfirmState({ type: 'deal', id: d._id, label: d.title })}
                      className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                      aria-label="Delete deal"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COMPLAINTS */}
          {activeTab === 'complaints' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-ink">Reported Content &amp; Complaints ({complaints.length})</h2>
              {complaints.length === 0 ? (
                <p className="card p-6 text-sm text-gray-500">No complaints submitted yet.</p>
              ) : (
                complaints.map((c) => (
                  <div key={c._id} className="card p-5 space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold uppercase text-forest-700">{c.category}</span>
                        <h3 className="font-bold text-ink">{c.subject}</h3>
                        <p className="text-xs text-gray-500">
                          By {c.user?.name} ({ROLE_LABELS[c.userRole] || c.userRole}) • {formatDateTime(c.createdAt)}
                        </p>
                      </div>
                      <span className={`badge ${STATUS_BADGE_CLASSES[c.status] || ''}`}>{c.status}</span>
                    </div>
                    <p className="text-sm text-gray-700">{c.description}</p>
                    {c.resolutionComment && (
                      <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                        <strong>Resolution:</strong> {c.resolutionComment}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setReviewComplaint(c);
                        setComplaintStatus(c.status === 'Open' ? 'In Review' : c.status);
                        setResolutionComment(c.resolutionComment || '');
                      }}
                      className="btn-outline py-1.5 px-3.5 text-xs"
                    >
                      Review &amp; Update Status
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* CONTACT MESSAGES */}
          {activeTab === 'messages' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-ink">Customer &amp; Farmer Contact Messages ({messages.length})</h2>
              {messages.length === 0 ? (
                <p className="card p-6 text-sm text-gray-500">No contact inquiries received yet.</p>
              ) : (
                messages.map((m) => (
                  <div key={m._id} className="card p-5 space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-ink">{m.subject}</h3>
                        <p className="text-xs text-gray-500">
                          From: <strong>{m.name}</strong> ({m.email} {m.phone ? `• ${m.phone}` : ''}) • {formatDateTime(m.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`badge ${
                          m.status === 'Replied'
                            ? 'bg-emerald-100 text-emerald-800'
                            : m.status === 'Reviewed'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {m.status || 'New'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{m.message}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleUpdateMessage(m, 'Reviewed')}
                        className="btn-outline py-1 px-3 text-xs"
                      >
                        Mark Reviewed
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateMessage(m, 'Replied')}
                        className="btn-primary py-1 px-3 text-xs"
                      >
                        Mark Replied
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="grid gap-6 lg:grid-cols-3">
              <form onSubmit={handleAddCategory} className="card p-6 h-fit space-y-4">
                <h3 className="text-base font-bold text-ink">Add Product Category</h3>
                <div>
                  <label className="label-text">Category Name</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g., Spices & Herbs"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Description</label>
                  <textarea
                    rows={3}
                    className="input-field"
                    placeholder="Short category summary..."
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                  />
                </div>
                <button type="submit" disabled={catSubmitting} className="btn-primary w-full">
                  <Plus className="h-4 w-4" /> Add Category
                </button>
              </form>

              <div className="lg:col-span-2 grid gap-3 sm:grid-cols-2">
                {categories.map((cat) => (
                  <div key={cat._id} className="card flex items-start justify-between gap-3 p-4">
                    <div>
                      <h4 className="font-bold text-ink">{cat.name}</h4>
                      <p className="mt-1 text-xs text-gray-500">{cat.description || 'Agricultural product category'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({ type: 'category', id: cat._id, label: cat.name })
                      }
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                      aria-label="Delete category"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'profile' && <ProfilePanel />}
        </>
      )}

      {/* Create Deal Modal */}
      <Modal
        isOpen={dealModalOpen}
        onClose={() => setDealModalOpen(false)}
        title="Publish Platform Offer"
        size="md"
      >
        <form onSubmit={handleCreateDeal} className="space-y-4">
          <div>
            <label className="label-text">Product</label>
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
            >
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({formatCurrency(p.price)}/{p.unit})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Offer Title</label>
            <input
              type="text"
              className="input-field"
              value={dealForm.title}
              onChange={(e) => setDealForm({ ...dealForm, title: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Deal Type</label>
              <select
                className="input-field"
                value={dealForm.dealType}
                onChange={(e) => setDealForm({ ...dealForm, dealType: e.target.value })}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="seasonal">Seasonal</option>
                <option value="bulk">Bulk Discount</option>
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
          <div>
            <label className="label-text">Expires At</label>
            <input
              type="datetime-local"
              className="input-field"
              value={dealForm.expiresAt}
              onChange={(e) => setDealForm({ ...dealForm, expiresAt: e.target.value })}
              required
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setDealModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" className="btn-accent font-bold">Publish Deal</button>
          </div>
        </form>
      </Modal>

      {/* Resolve Complaint Modal */}
      <Modal
        isOpen={Boolean(reviewComplaint)}
        onClose={() => setReviewComplaint(null)}
        title="Update Complaint Status"
        size="md"
      >
        {reviewComplaint && (
          <form onSubmit={handleResolveComplaint} className="space-y-4">
            <div className="rounded-xl bg-cream p-4 text-xs">
              <p className="font-bold text-ink text-sm">{reviewComplaint.subject}</p>
              <p className="mt-1 text-gray-600">{reviewComplaint.description}</p>
            </div>
            <div>
              <label className="label-text">Status</label>
              <select
                className="input-field"
                value={complaintStatus}
                onChange={(e) => setComplaintStatus(e.target.value)}
              >
                <option value="Open">Open</option>
                <option value="In Review">In Review</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="label-text">Resolution Comment</label>
              <textarea
                rows={3}
                className="input-field"
                placeholder="Explain the action taken to resolve this issue..."
                value={resolutionComment}
                onChange={(e) => setResolutionComment(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setReviewComplaint(null)} className="btn-outline">
                Cancel
              </button>
              <button type="submit" className="btn-primary">Save Update</button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        message={`Permanently delete ${confirmState?.label}? This action cannot be undone.`}
        confirmText="Delete"
      />
    </DashboardLayout>
  );
}
