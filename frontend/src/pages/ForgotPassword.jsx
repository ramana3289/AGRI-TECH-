import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { authAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../utils/constants';

export default function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setLoading(true);
      const { data } = await authAPI.forgotPassword(email.trim());
      setResult(data);
      toast.success('Reset instructions generated!');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="card w-full p-6 sm:p-8">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
        </Link>

        <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-100 text-forest-800">
          <KeyRound className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">Forgot Password</h1>
        <p className="mt-1.5 text-sm text-gray-500">
          Enter your registered email address to generate a password reset link.
        </p>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {result ? (
          <div className="mt-5 space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
            <div className="flex items-center gap-2 font-bold text-sm">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Reset Link Ready
            </div>
            <p>{result.message}</p>
            {result.resetToken && (
              <div className="rounded-lg bg-white p-3 border border-emerald-200 space-y-2">
                <p className="font-bold text-amber-800">
                  Demo Mode (No SMTP configured): Click below to reset your password directly:
                </p>
                <Link
                  to={`/reset-password/${result.resetToken}`}
                  className="btn-primary w-full text-xs"
                >
                  Open Reset Password Page
                </Link>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-text">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field pl-10"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
