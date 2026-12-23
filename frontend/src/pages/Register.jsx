import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sprout,
  UserPlus,
  AlertCircle,
  Check,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PUBLIC_ROLES, ROLE_DASHBOARD_PATH, getApiError } from '../utils/constants';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    role: 'farmer',
    name: '',
    email: '',
    phone: '',
    location: '',
    organizationName: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedRole = PUBLIC_ROLES.find((r) => r.value === form.role);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      const user = await register({
        role: form.role,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
        organizationName: form.organizationName.trim(),
        password: form.password,
      });
      toast.success(`Account created! Welcome to AgriTech, ${user.name}.`);
      navigate(ROLE_DASHBOARD_PATH[user.role] || '/', { replace: true });
    } catch (err) {
      setError(getApiError(err, 'Registration failed. Please check your details.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-800 text-fresh shadow-soft">
          <Sprout className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-ink sm:text-4xl">
          Join the AgriTech Community
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Select your role to get a personalized dashboard tailored to your agricultural needs.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-6">
        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Role Selector */}
        <div>
          <label className="label-text mb-2.5">1. Select Your Role</label>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PUBLIC_ROLES.map((r) => {
              const active = form.role === r.value;
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setForm({ ...form, role: r.value })}
                  className={`relative rounded-xl border p-4 text-left transition-all ${
                    active
                      ? 'border-forest-700 bg-forest-50 ring-2 ring-forest-600/20'
                      : 'border-gray-200 bg-white hover:border-forest-300'
                  }`}
                >
                  {active && (
                    <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-forest-800 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                  <p className="text-sm font-bold text-ink">{r.label}</p>
                  <p className="mt-1 text-xs leading-snug text-gray-500">{r.desc}</p>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-gray-500">
            <ShieldAlert className="h-3.5 w-3.5 text-forest-700" />
            Administrator accounts are provisioned securely by platform operators and cannot be self-registered.
          </p>
        </div>

        {/* Account details */}
        <div>
          <label className="label-text mb-2.5">2. Account Details</label>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Full Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="Enter your full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Email Address</label>
              <input
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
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
            <div>
              <label className="label-text">City / District &amp; State</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Pune, Maharashtra"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            {selectedRole?.orgLabel && (
              <div className="sm:col-span-2">
                <label className="label-text">{selectedRole.orgLabel}</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder={`Enter your ${selectedRole.orgLabel.toLowerCase()}`}
                  value={form.organizationName}
                  onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                />
              </div>
            )}
            <div>
              <label className="label-text">Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={6}
              />
            </div>
            <div>
              <label className="label-text">Confirm Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                required
                minLength={6}
              />
            </div>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
          <UserPlus className="h-5 w-5" />
          {loading ? 'Creating Account...' : `Register as ${selectedRole?.label}`}
        </button>

        <p className="text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-forest-800 hover:underline">
            Sign In
          </Link>
        </p>
      </form>
    </div>
  );
}
