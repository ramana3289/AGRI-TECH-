import { useEffect, useState } from 'react';
import { MessageSquareWarning, Send, CheckCircle2 } from 'lucide-react';
import { complaintsAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';
import {
  COMPLAINT_CATEGORIES,
  STATUS_BADGE_CLASSES,
  formatDateTime,
  getApiError,
} from '../utils/constants';

export default function ComplaintPanel() {
  const toast = useToast();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    category: 'Order Issue',
    subject: '',
    description: '',
  });

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const { data } = await complaintsAPI.mine();
      setComplaints(data.complaints || []);
    } catch (err) {
      toast.error(getApiError(err, 'Failed to load complaints'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) {
      toast.error('Please enter both a subject and complaint description.');
      return;
    }
    try {
      setSubmitting(true);
      await complaintsAPI.create(form);
      toast.success('Complaint submitted. Our team will review it shortly.');
      setForm({ category: 'Order Issue', subject: '', description: '' });
      await loadComplaints();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="card p-6 lg:col-span-2 h-fit">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <MessageSquareWarning className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-ink">Submit a Complaint</h3>
            <p className="text-xs text-gray-500">Report issues directly to AgriTech support.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-text">Category</label>
            <select
              className="input-field"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Subject</label>
            <input
              type="text"
              className="input-field"
              placeholder="Brief summary of the issue"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={4}
              className="input-field"
              placeholder="Share order IDs, product details, or any helpful context..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      </div>

      <div className="lg:col-span-3 space-y-4">
        <h3 className="text-base font-bold text-ink">My Submitted Complaints</h3>
        {loading ? (
          <LoadingSpinner label="Loading complaints..." />
        ) : complaints.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="No complaints raised"
            description="Everything looks smooth! If you ever encounter an issue, use the form to notify our administrators."
          />
        ) : (
          <div className="space-y-3">
            {complaints.map((c) => (
              <div key={c._id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-forest-700">
                      {c.category}
                    </span>
                    <h4 className="text-sm font-bold text-ink">{c.subject}</h4>
                  </div>
                  <span className={`badge ${STATUS_BADGE_CLASSES[c.status] || ''}`}>
                    {c.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-gray-600">{c.description}</p>
                <p className="mt-2 text-xs text-gray-400">Submitted {formatDateTime(c.createdAt)}</p>
                {c.resolutionComment && (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                    <p className="text-xs font-bold text-emerald-900">Admin Resolution Comment</p>
                    <p className="mt-1 text-xs text-emerald-800">{c.resolutionComment}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
