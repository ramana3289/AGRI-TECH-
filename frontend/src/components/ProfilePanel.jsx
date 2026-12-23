import { useEffect, useState } from 'react';
import { Save, UserCircle, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ROLE_LABELS, resolveImageUrl, getApiError } from '../utils/constants';

export default function ProfilePanel() {
  const { user, updateProfile, uploadAvatar } = useAuth();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    location: '',
    address: '',
    organizationName: '',
    bio: '',
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        location: user.location || '',
        address: user.address || '',
        organizationName: user.organizationName || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingAvatar(true);
      await uploadAvatar(file);
      toast.success('Profile photo updated!');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateProfile(form);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const orgLabel =
    user?.role === 'farmer'
      ? 'Farm Name'
      : user?.role === 'shop'
      ? 'Shop Name'
      : user?.role === 'juice_business'
      ? 'Juice Business Name'
      : user?.role === 'goshala'
      ? 'Goshala Name'
      : 'Organization / Estate Name';

  return (
    <div className="card max-w-2xl p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="flex items-center gap-4">
          {user?.avatar ? (
            <img
              src={resolveImageUrl(user.avatar)}
              alt={user.name}
              className="h-16 w-16 rounded-2xl object-cover border border-forest-200"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-800 text-xl font-bold text-white">
              {user?.name?.charAt(0).toUpperCase() || <UserCircle className="h-8 w-8" />}
            </div>
          )}
          <div>
            <h3 className="text-lg font-bold text-ink">{user?.name}</h3>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <span className="mt-1 inline-block rounded-full bg-forest-100 px-2.5 py-0.5 text-xs font-semibold text-forest-800">
              {ROLE_LABELS[user?.role] || user?.role}
            </span>
          </div>
        </div>

        <label className="btn-outline cursor-pointer px-3.5 py-2 text-xs">
          <Upload className="h-3.5 w-3.5" />
          {uploadingAvatar ? 'Uploading...' : 'Upload Photo'}
          <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </label>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Full Name</label>
            <input
              type="text"
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-text">Phone Number</label>
            <input
              type="text"
              className="input-field"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">City / District &amp; State</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., Nashik, Maharashtra"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          {user?.role !== 'customer' && (
            <div>
              <label className="label-text">{orgLabel}</label>
              <input
                type="text"
                className="input-field"
                value={form.organizationName}
                onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
              />
            </div>
          )}
        </div>

        <div>
          <label className="label-text">Full Address</label>
          <textarea
            rows={2}
            className="input-field"
            placeholder="Street address, village/landmark, PIN code"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div>
          <label className="label-text">About / Bio</label>
          <textarea
            rows={3}
            className="input-field"
            placeholder="Tell buyers or landowners about your farm or organization..."
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />
        </div>

        <div className="pt-2">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
