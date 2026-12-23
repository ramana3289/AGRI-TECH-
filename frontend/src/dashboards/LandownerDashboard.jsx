import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Map,
  ClipboardList,
  MessageSquareWarning,
  UserCircle,
  Plus,
  Pencil,
  Trash2,
  Upload,
  CheckCircle2,
  Clock,
  MapPin,
  QrCode,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import ComplaintPanel from '../components/ComplaintPanel';
import ProfilePanel from '../components/ProfilePanel';
import ImageWithFallback from '../components/ImageWithFallback';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import QRCodeModal from '../components/QRCodeModal';
import { landsAPI, leaseRequestsAPI, statsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  SOIL_TYPES,
  WATER_SOURCES,
  STATUS_BADGE_CLASSES,
  formatCurrency,
  formatDate,
  FALLBACK_LAND_IMAGE,
  makeUpiId,
  getApiError,
} from '../utils/constants';

const EMPTY_LAND = {
  title: '',
  location: '',
  village: '',
  district: '',
  state: '',
  acreage: '',
  soilType: 'Loamy',
  waterAvailability: 'Borewell',
  hasBorewell: true,
  hasElectricity: true,
  irrigationFacilities: '',
  rentalPrice: '',
  rentalPeriod: 'yearly',
  description: '',
  features: '',
  status: 'Available',
  imageUrl: '',
};

export default function LandownerDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({});
  const [lands, setLands] = useState([]);
  const [requests, setRequests] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLand, setEditingLand] = useState(null);
  const [form, setForm] = useState(EMPTY_LAND);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [reviewReq, setReviewReq] = useState(null);
  const [ownerResponse, setOwnerResponse] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const [qrReq, setQrReq] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [sRes, lRes, rRes] = await Promise.allSettled([
        statsAPI.landowner(),
        landsAPI.mine(),
        leaseRequestsAPI.received(),
      ]);
      if (sRes.status === 'fulfilled') setStats(sRes.value.data.stats || {});
      if (lRes.status === 'fulfilled') setLands(lRes.value.data.lands || []);
      if (rRes.status === 'fulfilled') setRequests(rRes.value.data.requests || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAdd = () => {
    setEditingLand(null);
    setForm({ ...EMPTY_LAND, location: user?.location || '' });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (land) => {
    setEditingLand(land);
    setForm({
      title: land.title || '',
      location: land.location || '',
      village: land.village || '',
      district: land.district || '',
      state: land.state || '',
      acreage: land.acreage ?? '',
      soilType: land.soilType || 'Loamy',
      waterAvailability: land.waterAvailability || 'Borewell',
      hasBorewell: land.hasBorewell !== false,
      hasElectricity: land.hasElectricity !== false,
      irrigationFacilities: land.irrigationFacilities || '',
      rentalPrice: land.rentalPrice ?? '',
      rentalPeriod: land.rentalPeriod || 'yearly',
      description: land.description || '',
      features: (land.features || []).join(', '),
      status: land.status || 'Available',
      imageUrl: land.images?.[0]?.startsWith('http') ? land.images[0] : '',
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'imageUrl') {
          if (v && !imageFile) fd.append('imageUrl', v);
        } else {
          fd.append(k, String(v));
        }
      });
      if (imageFile) fd.append('images', imageFile);

      if (editingLand) {
        await landsAPI.update(editingLand._id, fd);
        toast.success('Land listing updated.');
      } else {
        await landsAPI.create(fd);
        toast.success('Land listing published!');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await landsAPI.remove(deleteTarget._id);
      toast.success('Land listing removed.');
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleReviewDecision = async (status) => {
    if (!reviewReq) return;
    try {
      setReviewing(true);
      await leaseRequestsAPI.updateStatus(reviewReq._id, {
        status,
        ownerResponse: ownerResponse.trim(),
      });
      toast.success(`Lease request ${status.toLowerCase()}.`);
      setReviewReq(null);
      setOwnerResponse('');
      await loadData();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setReviewing(false);
    }
  };

  const pendingCount = requests.filter((r) => r.status === 'Pending').length;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'lands', label: 'My Land Listings', icon: Map, badge: lands.length },
    { id: 'requests', label: 'Lease Requests', icon: ClipboardList, badge: pendingCount },
    { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning },
    { id: 'profile', label: 'Profile', icon: UserCircle },
  ];

  return (
    <DashboardLayout
      title="Landowner Dashboard"
      subtitle={`Manage farmland plots and review farmer lease proposals`}
      badgeText="Landowner"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {loading ? (
        <LoadingSpinner label="Loading your land portfolio..." />
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total Listings" value={stats.totalListings ?? lands.length} icon={Map} accent="forest" />
                <StatCard label="Available Plots" value={stats.availableListings ?? 0} icon={CheckCircle2} accent="fresh" />
                <StatCard label="Leased Out" value={stats.leasedListings ?? 0} icon={MapPin} accent="harvest" />
                <StatCard label="Pending Requests" value={pendingCount} icon={Clock} accent="rose" />
              </div>

              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={openAdd} className="btn-primary">
                  <Plus className="h-4 w-4" /> List Agricultural Land
                </button>
                <button type="button" onClick={() => setActiveTab('requests')} className="btn-outline">
                  Review Lease Requests ({pendingCount})
                </button>
              </div>

              <div className="card p-6">
                <h2 className="text-base font-bold text-ink mb-4">Recent Lease Requests</h2>
                {requests.length === 0 ? (
                  <p className="text-sm text-gray-500">No farmer lease requests received yet.</p>
                ) : (
                  <div className="space-y-3">
                    {requests.slice(0, 4).map((r) => (
                      <div key={r._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 bg-cream/60 p-4">
                        <div>
                          <p className="font-bold text-ink text-sm">{r.land?.title}</p>
                          <p className="text-xs text-gray-500">
                            Requested by <strong>{r.farmer?.name}</strong> • {r.durationMonths} months • {r.proposedPurpose}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`badge ${STATUS_BADGE_CLASSES[r.status] || ''}`}>
                            {r.status}
                          </span>
                          {r.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={() => {
                                setReviewReq(r);
                                setOwnerResponse('');
                              }}
                              className="btn-primary py-1.5 px-3 text-xs"
                            >
                              Review
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'lands' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-ink">My Land Listings ({lands.length})</h2>
                <button type="button" onClick={openAdd} className="btn-primary">
                  <Plus className="h-4 w-4" /> Add Land
                </button>
              </div>
              {lands.length === 0 ? (
                <EmptyState
                  icon={Map}
                  title="No land listed yet"
                  description="List your agricultural land with soil type, water availability, and rental terms."
                  action={<button type="button" onClick={openAdd} className="btn-primary">Add Your First Plot</button>}
                />
              ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {lands.map((land) => (
                    <div key={land._id} className="card overflow-hidden flex flex-col">
                      <div className="relative h-44 bg-forest-50">
                        <ImageWithFallback
                          src={land.images?.[0]}
                          alt={land.title}
                          fallback={FALLBACK_LAND_IMAGE}
                          className="h-full w-full object-cover"
                        />
                        <span className={`badge absolute right-3 top-3 ${STATUS_BADGE_CLASSES[land.status] || ''}`}>
                          {land.status}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="font-bold text-ink">{land.title}</h3>
                        <p className="text-xs text-gray-500 mt-0.5">{land.location}</p>
                        <p className="mt-2 text-xs font-medium text-gray-600">
                          {land.acreage} acres • {land.soilType} • {land.waterAvailability}
                        </p>
                        <p className="mt-2 text-lg font-extrabold text-forest-900">
                          {formatCurrency(land.rentalPrice)} / {land.rentalPeriod}
                        </p>
                        <div className="mt-4 flex gap-2 border-t border-gray-100 pt-3">
                          <button type="button" onClick={() => openEdit(land)} className="btn-outline flex-1 py-2 text-xs">
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(land)}
                            className="inline-flex items-center justify-center rounded-xl border border-red-200 px-3 py-2 text-red-600 hover:bg-red-50"
                            aria-label="Delete land"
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

          {activeTab === 'requests' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-ink">Incoming Lease Requests</h2>
              {requests.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No lease requests yet"
                  description="When farmers apply to lease your listed plots, their proposals appear here."
                />
              ) : (
                requests.map((r) => (
                  <div key={r._id} className="card p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-ink">{r.land?.title}</h3>
                          <span className={`badge ${STATUS_BADGE_CLASSES[r.status] || ''}`}>{r.status}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Farmer: <strong className="text-ink">{r.farmer?.name}</strong> ({r.farmer?.email} {r.farmer?.phone ? `• ${r.farmer.phone}` : ''})
                        </p>
                      </div>
                      <p className="text-base font-extrabold text-forest-900">
                        Offer: {formatCurrency(r.offeredRent)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-gray-600">
                      <span><strong>Start:</strong> {formatDate(r.startDate)}</span>
                      <span><strong>Duration:</strong> {r.durationMonths} months</span>
                      <span><strong>Purpose:</strong> {r.proposedPurpose}</span>
                    </div>
                    {r.message && <p className="text-xs italic text-gray-600">&ldquo;{r.message}&rdquo;</p>}
                    {r.ownerResponse && (
                      <p className="rounded-xl bg-forest-50 px-3 py-2 text-xs text-forest-900">
                        <strong>Your Response:</strong> {r.ownerResponse}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setQrReq(r)}
                        className="btn-outline py-1.5 px-3 text-xs"
                      >
                        <QrCode className="h-3.5 w-3.5" /> View Lease QR
                      </button>
                      {r.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => {
                            setReviewReq(r);
                            setOwnerResponse('');
                          }}
                          className="btn-primary py-1.5 px-4 text-xs"
                        >
                          Approve / Reject Request
                        </button>
                      )}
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

      {/* Add / Edit Land Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLand ? 'Edit Land Listing' : 'Add Agricultural Land'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text">Listing Title</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., 6-Acre Irrigated Black Soil Plot"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Summary Location</label>
              <input
                type="text"
                className="input-field"
                placeholder="Village, District, State"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Acreage (Acres)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                className="input-field"
                value={form.acreage}
                onChange={(e) => setForm({ ...form, acreage: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Village</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Niphad"
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">District</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Nashik"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">State</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Maharashtra"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Soil Type</label>
              <select className="input-field" value={form.soilType} onChange={(e) => setForm({ ...form, soilType: e.target.value })}>
                {SOIL_TYPES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text">Water Availability</label>
              <select className="input-field" value={form.waterAvailability} onChange={(e) => setForm({ ...form, waterAvailability: e.target.value })}>
                {WATER_SOURCES.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Irrigation Facilities</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., 2 Borewells + Drip manifold"
                value={form.irrigationFacilities}
                onChange={(e) => setForm({ ...form, irrigationFacilities: e.target.value })}
              />
            </div>
            <div className="flex items-end gap-5 pb-2.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-gray-700">
                <input
                  type="checkbox"
                  checked={form.hasBorewell}
                  onChange={(e) => setForm({ ...form, hasBorewell: e.target.checked })}
                  className="rounded text-sky-600"
                />
                Borewell Available
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-gray-700">
                <input
                  type="checkbox"
                  checked={form.hasElectricity}
                  onChange={(e) => setForm({ ...form, hasElectricity: e.target.checked })}
                  className="rounded text-amber-600"
                />
                Electricity Available
              </label>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Rental Price (₹)</label>
              <input
                type="number"
                min="1"
                className="input-field"
                value={form.rentalPrice}
                onChange={(e) => setForm({ ...form, rentalPrice: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Billing Period</label>
              <select className="input-field" value={form.rentalPeriod} onChange={(e) => setForm({ ...form, rentalPeriod: e.target.value })}>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="seasonal">Seasonal</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
            <div>
              <label className="label-text">Status</label>
              <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="Available">Available</option>
                <option value="Leased">Leased</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={3}
              className="input-field"
              placeholder="Road access, electricity, fencing, crop history..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-text">Key Features (comma-separated)</label>
            <input
              type="text"
              className="input-field"
              placeholder="Fenced Boundary, 3-Phase Power, Road Access, Storage Shed"
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Upload Land Photo</label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-forest-300 bg-forest-50/60 px-4 py-3 text-xs font-semibold text-forest-800 hover:bg-forest-50">
                <Upload className="h-4 w-4" />
                {imageFile ? imageFile.name : 'Choose JPG/PNG/WebP'}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
              </label>
            </div>
            <div>
              <label className="label-text">Or Image URL (optional)</label>
              <input
                type="url"
                className="input-field"
                placeholder="https://..."
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editingLand ? 'Save Changes' : 'Publish Listing'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Review Lease Request Modal */}
      <Modal
        isOpen={Boolean(reviewReq)}
        onClose={() => setReviewReq(null)}
        title="Review Lease Request"
        size="md"
      >
        {reviewReq && (
          <div className="space-y-4">
            <div className="rounded-xl bg-cream p-4 text-sm">
              <p className="font-bold text-ink">{reviewReq.land?.title}</p>
              <p className="text-xs text-gray-600 mt-1">
                Applicant: <strong>{reviewReq.farmer?.name}</strong> • Offered {formatCurrency(reviewReq.offeredRent)} for {reviewReq.durationMonths} months
              </p>
              <p className="text-xs text-gray-600 mt-1">Purpose: {reviewReq.proposedPurpose}</p>
            </div>
            <div>
              <label className="label-text">Response Note to Farmer</label>
              <textarea
                rows={3}
                className="input-field"
                placeholder="Add terms, visit timing, or reason for decision..."
                value={ownerResponse}
                onChange={(e) => setOwnerResponse(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={reviewing}
                onClick={() => handleReviewDecision('Rejected')}
                className="btn-danger"
              >
                Reject
              </button>
              <button
                type="button"
                disabled={reviewing}
                onClick={() => handleReviewDecision('Approved')}
                className="btn-primary"
              >
                Approve &amp; Mark Leased
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Land Listing?"
        message={`Remove "${deleteTarget?.title}" permanently?`}
        confirmText="Delete Listing"
      />

      <QRCodeModal
        isOpen={Boolean(qrReq)}
        onClose={() => setQrReq(null)}
        title={`Lease QR — ${qrReq?.land?.title || 'Plot'}`}
        subtitle="Share with farmer for rent payment & lease agreement verification"
        qrProps={
          qrReq
            ? {
                title: 'Land Lease Payment & Verification QR',
                subtitle: `Applicant: ${qrReq.farmer?.name || 'Farmer'}`,
                amount: qrReq.offeredRent,
                payeeName: user?.organizationName || user?.name || 'Landowner',
                upiId: makeUpiId(user?.organizationName || user?.name, 'agritech.lease@upi'),
                reference: `LEASE-${qrReq._id.slice(-6).toUpperCase()}`,
                note: `Lease ${qrReq.land?.title || ''}`,
                verificationPayload: {
                  platform: 'AgriTech',
                  type: 'LAND_LEASE_AGREEMENT',
                  requestId: qrReq._id,
                  landTitle: qrReq.land?.title,
                  farmer: qrReq.farmer?.name,
                  offeredRent: qrReq.offeredRent,
                  durationMonths: qrReq.durationMonths,
                  status: qrReq.status,
                },
              }
            : null
        }
      />
    </DashboardLayout>
  );
}
