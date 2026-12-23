import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Droplets,
  Layers,
  Maximize2,
  Phone,
  Mail,
  Send,
  ShieldCheck,
  CheckCircle2,
  Heart,
  Zap,
} from 'lucide-react';
import ImageWithFallback from '../components/ImageWithFallback';
import LoadingSpinner from '../components/LoadingSpinner';
import QRCodeCard from '../components/QRCodeCard';
import { landsAPI, leaseRequestsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  formatCurrency,
  FALLBACK_LAND_IMAGE,
  STATUS_BADGE_CLASSES,
  makeUpiId,
  getApiError,
} from '../utils/constants';

export default function LandDetail() {
  const { id } = useParams();
  const { user, isAuthenticated, savedLandIds, toggleSavedLand } = useAuth();
  const toast = useToast();
  const [land, setLand] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    startDate: '',
    durationMonths: 12,
    proposedPurpose: '',
    offeredRent: '',
    message: '',
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const { data } = await landsAPI.get(id);
        if (active) {
          setLand(data.land);
          setForm((prev) => ({ ...prev, offeredRent: data.land.rentalPrice || '' }));
        }
      } catch {
        if (active) setLand(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleLeaseRequest = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await leaseRequestsAPI.create({
        landId: land._id,
        ...form,
        durationMonths: Number(form.durationMonths),
        offeredRent: Number(form.offeredRent) || land.rentalPrice,
      });
      setSubmitted(true);
      toast.success('Lease request sent to the landowner!');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading land details..." />;

  if (!land) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="font-display text-2xl font-bold text-ink">Land Listing Not Found</h2>
        <Link to="/land-leasing" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" /> Back to Land Leasing
        </Link>
      </div>
    );
  }

  const owner = land.landowner || {};
  const isFarmer = user?.role === 'farmer';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/land-leasing"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Land Leasing
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="card overflow-hidden aspect-[16/10] bg-forest-50">
            <ImageWithFallback
              src={land.images?.[0]}
              alt={land.title}
              fallback={FALLBACK_LAND_IMAGE}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`badge ${STATUS_BADGE_CLASSES[land.status] || ''}`}>
                    {land.status}
                  </span>
                  {land.hasBorewell && (
                    <span className="badge bg-sky-50 text-sky-800 border border-sky-200">
                      <Droplets className="h-3 w-3" /> Borewell
                    </span>
                  )}
                  {land.hasElectricity && (
                    <span className="badge bg-amber-50 text-amber-800 border border-amber-200">
                      <Zap className="h-3 w-3" /> 3-Phase Electricity
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      if (!isAuthenticated) {
                        toast.info('Log in to save farmland.');
                        return;
                      }
                      const res = await toggleSavedLand(land._id);
                      toast.success(res.message);
                    }}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      savedLandIds.includes(String(land._id))
                        ? 'border-rose-200 bg-rose-50 text-rose-600'
                        : 'border-gray-200 text-gray-600 hover:border-rose-200'
                    }`}
                  >
                    <Heart
                      className={`h-3 w-3 ${
                        savedLandIds.includes(String(land._id)) ? 'fill-rose-500 text-rose-500' : ''
                      }`}
                    />
                    {savedLandIds.includes(String(land._id)) ? 'Saved' : 'Save'}
                  </button>
                </div>
                <h1 className="mt-2 font-display text-3xl font-bold text-ink">{land.title}</h1>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                  <MapPin className="h-4 w-4 text-forest-600" />
                  {[land.village, land.district, land.state].filter(Boolean).join(', ') || land.location}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs font-medium text-gray-500">Rental Rate</p>
                <p className="text-3xl font-extrabold text-forest-900">
                  {formatCurrency(land.rentalPrice)}
                </p>
                <p className="text-xs font-semibold text-forest-700">per {land.rentalPeriod}</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-cream p-4">
                <Maximize2 className="h-5 w-5 text-forest-700" />
                <p className="mt-2 text-xs text-gray-500">Area</p>
                <p className="text-sm font-bold text-ink">{land.acreage} Acres</p>
              </div>
              <div className="rounded-xl bg-cream p-4">
                <Layers className="h-5 w-5 text-harvest-600" />
                <p className="mt-2 text-xs text-gray-500">Soil Type</p>
                <p className="text-sm font-bold text-ink">{land.soilType}</p>
              </div>
              <div className="rounded-xl bg-cream p-4">
                <Droplets className="h-5 w-5 text-sky-600" />
                <p className="mt-2 text-xs text-gray-500">Water</p>
                <p className="text-sm font-bold text-ink">{land.waterAvailability}</p>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">
                Land Description
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-700">{land.description}</p>
            </div>

            {land.features?.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">
                  Key Features
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {land.features.map((f) => (
                    <span key={f} className="badge bg-forest-50 text-forest-800 border border-forest-200">
                      <CheckCircle2 className="h-3 w-3" /> {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* OpenStreetMap interactive location preview when coordinates or location exist */}
            <div className="mt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-2">
                Location Map Preview
              </h2>
              <div className="overflow-hidden rounded-xl border border-gray-200 bg-cream">
                <iframe
                  title={`Map for ${land.location}`}
                  className="h-52 w-full border-0"
                  loading="lazy"
                  src={
                    land.coordinates?.lat && land.coordinates?.lng
                      ? `https://www.openstreetmap.org/export/embed.html?bbox=${land.coordinates.lng - 0.05}%2C${land.coordinates.lat - 0.05}%2C${land.coordinates.lng + 0.05}%2C${land.coordinates.lat + 0.05}&layer=mapnik&marker=${land.coordinates.lat}%2C${land.coordinates.lng}`
                      : `https://maps.google.com/maps?q=${encodeURIComponent(land.location)}&t=&z=10&ie=UTF8&iwloc=&output=embed`
                  }
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card p-6">
            <h2 className="text-base font-bold text-ink">Landowner Details</h2>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-800 text-base font-bold text-white">
                {owner.name?.charAt(0).toUpperCase() || 'L'}
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                  {owner.organizationName || owner.name}
                  <ShieldCheck className="h-4 w-4 text-fresh" />
                </p>
                <p className="text-xs text-gray-500">{owner.location || land.location}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-xs font-medium text-forest-800">
              {owner.phone && (
                <a href={`tel:${owner.phone}`} className="flex items-center gap-2 hover:underline">
                  <Phone className="h-4 w-4 text-forest-600" /> {owner.phone}
                </a>
              )}
              {owner.email && (
                <a href={`mailto:${owner.email}`} className="flex items-center gap-2 hover:underline">
                  <Mail className="h-4 w-4 text-forest-600" /> {owner.email}
                </a>
              )}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-base font-bold text-ink">Submit a Lease Request</h2>
            {land.status !== 'Available' ? (
              <p className="mt-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                This land is currently marked as <strong>{land.status}</strong> and is not accepting new requests.
              </p>
            ) : submitted ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                  <p className="mt-2 font-bold text-emerald-900">Lease Request Submitted!</p>
                  <p className="mt-1 text-xs text-emerald-700">
                    Scan or download the Lease QR below for agreement verification and optional advance payment.
                  </p>
                </div>
                <QRCodeCard
                  compact
                  size={140}
                  title="Lease Payment & Verification QR"
                  subtitle={`Land: ${land.title}`}
                  amount={Number(form.offeredRent) || land.rentalPrice}
                  payeeName={owner.organizationName || owner.name || 'Landowner'}
                  upiId={makeUpiId(owner.organizationName || owner.name, 'agritech.lease@upi')}
                  reference={`LEASE-${land._id.slice(-6).toUpperCase()}`}
                  note={`Land lease for ${land.title}`}
                  verificationPayload={{
                    platform: 'AgriTech',
                    type: 'LAND_LEASE_REQUEST',
                    landId: land._id,
                    landTitle: land.title,
                    location: land.location,
                    acreage: land.acreage,
                    landowner: owner.organizationName || owner.name,
                    offeredRent: Number(form.offeredRent) || land.rentalPrice,
                    rentalPeriod: land.rentalPeriod,
                    durationMonths: Number(form.durationMonths),
                    purpose: form.proposedPurpose,
                  }}
                />
                <Link to="/dashboard/farmer" className="btn-primary w-full text-xs">
                  Track in Farmer Dashboard
                </Link>
              </div>
            ) : !isAuthenticated ? (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-gray-600">
                  Log in or register as a <strong>Farmer</strong> to send a lease request directly to the landowner.
                </p>
                <div className="flex gap-2.5">
                  <Link to="/login" className="btn-primary flex-1">Login</Link>
                  <Link to="/register" className="btn-outline flex-1">Register</Link>
                </div>
              </div>
            ) : !isFarmer ? (
              <p className="mt-3 rounded-xl bg-sky-50 p-4 text-sm text-sky-800">
                Only registered <strong>Farmer</strong> accounts can submit agricultural land lease requests.
              </p>
            ) : (
              <form onSubmit={handleLeaseRequest} className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-text">Start Date</label>
                    <input
                      type="date"
                      className="input-field"
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="label-text">Duration (Months)</label>
                    <input
                      type="number"
                      min="1"
                      max="120"
                      className="input-field"
                      value={form.durationMonths}
                      onChange={(e) => setForm({ ...form, durationMonths: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="label-text">Proposed Rent Offer (₹ / {land.rentalPeriod})</label>
                  <input
                    type="number"
                    min="0"
                    className="input-field"
                    value={form.offeredRent}
                    onChange={(e) => setForm({ ...form, offeredRent: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Proposed Crop / Farming Purpose</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g., Organic turmeric & vegetables"
                    value={form.proposedPurpose}
                    onChange={(e) => setForm({ ...form, proposedPurpose: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Message to Landowner</label>
                  <textarea
                    rows={3}
                    className="input-field"
                    placeholder="Share your farming experience and irrigation plan..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>
                <QRCodeCard
                  compact
                  size={128}
                  title="Lease Advance / Rent QR"
                  subtitle="Optional scan-to-pay UPI preview for this land"
                  amount={Number(form.offeredRent) || land.rentalPrice}
                  payeeName={owner.organizationName || owner.name || 'Landowner'}
                  upiId={makeUpiId(owner.organizationName || owner.name, 'agritech.lease@upi')}
                  reference={`LEASE-${land._id.slice(-6).toUpperCase()}`}
                  note={`Lease ${land.acreage} acres in ${land.location}`}
                  verificationPayload={{
                    platform: 'AgriTech',
                    type: 'LAND_LEASE_PREVIEW',
                    landId: land._id,
                    landTitle: land.title,
                    location: land.location,
                    offeredRent: Number(form.offeredRent) || land.rentalPrice,
                    durationMonths: Number(form.durationMonths),
                  }}
                />
                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending Request...' : 'Send Lease Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
