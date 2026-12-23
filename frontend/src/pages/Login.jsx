import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sprout, Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ROLE_DASHBOARD_PATH, getApiError } from '../utils/constants';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);
      const user = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${user.name}!`);
      const from = location.state?.from?.pathname;
      const target = from && from !== '/login' ? from : ROLE_DASHBOARD_PATH[user.role] || '/';
      navigate(target, { replace: true });
    } catch (err) {
      setError(getApiError(err, 'Invalid email or password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="card grid w-full overflow-hidden lg:grid-cols-2">
        {/* Visual Side */}
        <div className="relative hidden flex-col justify-between bg-forest-950 p-10 text-white lg:flex">
          <img
            src="https://images.unsplash.com/photo-1523741543316-beb7fc7023d8?auto=format&fit=crop&w=900&q=80"
            alt="Green farm field"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800">
                <Sprout className="h-5 w-5 text-fresh" />
              </div>
              <span className="font-display text-2xl font-bold">AgriTech</span>
            </div>
            <h2 className="mt-10 font-display text-3xl font-bold leading-tight">
              Your Smart Agricultural Hub Awaits
            </h2>
            <p className="mt-4 text-sm text-forest-100/85 leading-relaxed">
              Sign in to access your role-based dashboard — whether you manage a farm, shop fresh
              produce, source bulk ingredients, lease farmland, or administer the platform.
            </p>
          </div>
          <div className="relative z-10 rounded-xl border border-white/15 bg-forest-900/60 p-4 text-xs text-forest-100/90 backdrop-blur">
            <p className="font-bold text-fresh">Secure Role-Based Access</p>
            <p className="mt-1">
              Encrypted JWT sessions automatically route Farmers, Customers, Businesses, Landowners,
              and Administrators to their dedicated workspace.
            </p>
          </div>
        </div>

        {/* Form Side */}
        <div className="p-6 sm:p-10">
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Welcome Back</h1>
          <p className="mt-1.5 text-sm text-gray-500">
            Sign in with your AgriTech email and password.
          </p>

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-text">Email Address</label>
              <input
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-forest-800 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field pr-11"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              <LogIn className="h-4 w-4" />
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            New to AgriTech?{' '}
            <Link to="/register" className="font-bold text-forest-800 hover:underline">
              Create an Account
            </Link>
          </p>

          {/* One-Click Demo Accounts for Evaluation */}
          <div className="mt-6 border-t border-gray-100 pt-5">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Quick Demo Sign-In (All 7 Roles)
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[
                { label: 'Farmer', email: 'farmer@agritech.com', pass: 'Password@123' },
                { label: 'Customer', email: 'customer@agritech.com', pass: 'Password@123' },
                { label: 'Agri Shop', email: 'shop@agritech.com', pass: 'Password@123' },
                { label: 'Juice Biz', email: 'juice@agritech.com', pass: 'Password@123' },
                { label: 'Goshala', email: 'goshala@agritech.com', pass: 'Password@123' },
                { label: 'Landowner', email: 'landowner@agritech.com', pass: 'Password@123' },
                { label: 'Admin', email: 'admin@agritech.com', pass: 'Admin@123456' },
              ].map((acc) => (
                <button
                  key={acc.label}
                  type="button"
                  disabled={loading}
                  onClick={async () => {
                    setError('');
                    setEmail(acc.email);
                    setPassword(acc.pass);
                    try {
                      setLoading(true);
                      const loggedIn = await login({ email: acc.email, password: acc.pass });
                      toast.success(`Signed in as ${acc.label}`);
                      navigate(ROLE_DASHBOARD_PATH[loggedIn.role] || '/', { replace: true });
                    } catch (err) {
                      setError(getApiError(err));
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="rounded-xl border border-forest-900/10 bg-cream px-2.5 py-2 text-xs font-semibold text-forest-900 transition-colors hover:bg-forest-100"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
