import { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
} from 'lucide-react';
import { contactAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../utils/constants';

const FAQS = [
  {
    q: 'How do farmers register and start selling on AgriTech?',
    a: 'Click Register, choose the Farmer role, enter your farm name and district, and immediately list vegetables, fruits, grains, seeds, dairy, or create daily/weekly deals from your Farmer Dashboard.',
  },
  {
    q: 'How does land leasing work on AgriTech?',
    a: 'Landowners publish verified plots with acreage, soil type, borewell/electricity availability, and lease rent. Registered farmers can filter farmland and submit lease requests directly.',
  },
  {
    q: 'Are UPI QR payments live or demo?',
    a: 'AgriTech generates standard UPI QR codes and clearly marks online checkout payments as a demo verification flow unless a live payment gateway key is configured.',
  },
  {
    q: 'Can AgriBot answer questions in Telugu?',
    a: 'Yes! Click the floating AgriBot button at the bottom-right corner of any page or visit Weather & AI, then toggle between English and తెలుగు.',
  },
];

export default function Contact() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await contactAPI.submit(form);
      setSent(true);
      toast.success('Thank you! Your message has been saved for our team.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
          Customer &amp; Farmer Support
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
          Contact AgriTech Support
        </h1>
        <p className="mt-3 text-sm text-gray-600">
          Questions about onboarding your farm, wholesale partnerships, land leasing, or orders?
          Reach out to our team anytime.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-4">
          {[
            {
              icon: MapPin,
              title: 'Headquarters',
              text: 'Green Valley Agri Hub, 42 MG Road, Bengaluru, Karnataka 560001',
            },
            { icon: Phone, title: 'Helpline', text: '+91 80 4567 8900' },
            { icon: Mail, title: 'Email Support', text: 'support@agritechplatform.in' },
            { icon: Clock, title: 'Support Hours', text: 'Mon – Sat, 8:00 AM – 7:00 PM IST' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="card flex items-start gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-800">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-ink">{title}</h3>
                <p className="mt-1 text-sm text-gray-600">{text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="card p-6 sm:p-8 lg:col-span-3">
          {sent ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h3 className="mt-4 text-xl font-bold text-ink">Message Sent Successfully!</h3>
              <p className="mt-2 text-sm text-gray-600">
                Your inquiry is saved in our database and our administrators can respond promptly.
              </p>
              <button type="button" onClick={() => setSent(false)} className="btn-primary mt-6">
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-lg font-bold text-ink mb-2">Send Us a Message</h2>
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
                  <label className="label-text">Email Address</label>
                  <input
                    type="email"
                    className="input-field"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Phone Number (optional)</label>
                  <input
                    type="text"
                    className="input-field"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Subject</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g., Bulk procurement inquiry"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Message</label>
                <textarea
                  rows={5}
                  className="input-field"
                  placeholder="How can we help you?"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* FAQ Section */}
      <section className="mx-auto max-w-4xl">
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-forest-700">
            <HelpCircle className="h-4 w-4" /> Frequently Asked Questions
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink">Quick Support Answers</h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-ink hover:bg-cream/60"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-forest-700 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-gray-100 px-5 py-3.5 text-sm leading-relaxed text-gray-600">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
