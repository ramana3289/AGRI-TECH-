import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Droplets, Layers, Maximize2, ArrowRight, Heart, Zap } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, FALLBACK_LAND_IMAGE, STATUS_BADGE_CLASSES } from '../utils/constants';

export default function LandCard({ land }) {
  const { isAuthenticated, savedLandIds, toggleSavedLand } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const ownerName = land.landowner?.organizationName || land.landowner?.name || 'Verified Landowner';
  const isSaved = savedLandIds.includes(String(land._id));

  const handleToggleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info('Please log in to bookmark farmland.');
      navigate('/login');
      return;
    }
    try {
      const res = await toggleSavedLand(land._id);
      toast.success(res.message);
    } catch {
      toast.error('Could not save farmland.');
    }
  };

  return (
    <article className="card-hover flex flex-col overflow-hidden group">
      <Link to={`/land-leasing/${land._id}`} className="relative block h-52 overflow-hidden bg-forest-50">
        <ImageWithFallback
          src={land.images?.[0]}
          alt={land.title}
          fallback={FALLBACK_LAND_IMAGE}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <button
          type="button"
          onClick={handleToggleSave}
          aria-label="Save farmland"
          className={`absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur transition-colors ${
            isSaved
              ? 'bg-rose-500 text-white'
              : 'bg-white/90 text-gray-600 hover:bg-white hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-white' : ''}`} />
        </button>

        <span
          className={`badge absolute right-3 top-3 ${
            STATUS_BADGE_CLASSES[land.status] || STATUS_BADGE_CLASSES.Available
          }`}
        >
          {land.status}
        </span>
        <span className="badge absolute bottom-3 left-3 bg-forest-900/90 text-white backdrop-blur">
          <Maximize2 className="h-3 w-3 text-fresh" />
          {land.acreage} Acres
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link to={`/land-leasing/${land._id}`}>
          <h3 className="text-lg font-bold text-ink transition-colors group-hover:text-forest-800 line-clamp-1">
            {land.title}
          </h3>
        </Link>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
          <MapPin className="h-4 w-4 shrink-0 text-forest-600" />
          <span className="truncate">{land.location}</span>
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2 rounded-xl bg-cream px-3 py-2 text-gray-700">
            <Layers className="h-3.5 w-3.5 shrink-0 text-harvest-600" />
            <span className="truncate font-medium">{land.soilType}</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-cream px-3 py-2 text-gray-700">
            <Droplets className="h-3.5 w-3.5 shrink-0 text-sky-600" />
            <span className="truncate font-medium">{land.waterAvailability}</span>
          </div>
        </div>

        {(land.hasBorewell || land.hasElectricity) && (
          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
            {land.hasBorewell && (
              <span className="badge bg-sky-50 text-sky-800 border border-sky-200">
                <Droplets className="h-3 w-3" /> Borewell
              </span>
            )}
            {land.hasElectricity && (
              <span className="badge bg-amber-50 text-amber-800 border border-amber-200">
                <Zap className="h-3 w-3" /> Electricity
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-end justify-between border-t border-gray-100 pt-4">
          <div>
            <p className="text-[11px] font-medium text-gray-500">By {ownerName}</p>
            <p className="text-xl font-extrabold text-forest-900">
              {formatCurrency(land.rentalPrice)}
              <span className="text-xs font-medium text-gray-500"> / {land.rentalPeriod}</span>
            </p>
          </div>
          <Link to={`/land-leasing/${land._id}`} className="btn-primary px-3.5 py-2 text-xs">
            Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
