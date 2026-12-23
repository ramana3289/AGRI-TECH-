import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Send,
} from 'lucide-react';
import { newsletterAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../utils/constants';

export default function Footer() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      setSubmitting(true);
      const { data } = await newsletterAPI.subscribe(email.trim());
      toast.success(data.message || 'Subscribed to AgriTech updates!');
      setEmail('');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-forest-950 text-forest-100">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-fresh">
                <Sprout className="h-5 w-5" />
              </div>
              <div>
                <span className="block font-display text-xl font-bold text-white">AgriTech</span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-fresh">
                  Smart Farming
                </span>
              </div>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-forest-200/80">
              Empowering farmers, agricultural businesses, landowners, and communities through one
              transparent, smart digital agriculture ecosystem.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              {[
                { Icon: Facebook, label: 'Facebook', href: 'https://facebook.com' },
                { Icon: Twitter, label: 'Twitter', href: 'https://twitter.com' },
                { Icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
                { Icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
              ].map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest-900 text-forest-200 transition-colors hover:bg-fresh hover:text-forest-950"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Marketplace */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Marketplace</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-200/85">
              <li><Link to="/products" className="hover:text-fresh transition-colors">All Products</Link></li>
              <li><Link to="/deals" className="hover:text-fresh transition-colors">Deals &amp; Seasonal Offers</Link></li>
              <li><Link to="/land-leasing" className="hover:text-fresh transition-colors">Land Leasing</Link></li>
              <li><Link to="/farming-info" className="hover:text-fresh transition-colors">Weather &amp; AgriBot AI</Link></li>
              <li><Link to="/products?category=Organic+Products" className="hover:text-fresh transition-colors">Organic Produce</Link></li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Ecosystem</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-200/85">
              <li><Link to="/about" className="hover:text-fresh transition-colors">About AgriTech</Link></li>
              <li><Link to="/register" className="hover:text-fresh transition-colors">Join as Farmer</Link></li>
              <li><Link to="/register" className="hover:text-fresh transition-colors">Partner Business</Link></li>
              <li><Link to="/register" className="hover:text-fresh transition-colors">List Your Land</Link></li>
              <li><Link to="/contact" className="hover:text-fresh transition-colors">Support &amp; FAQs</Link></li>
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Stay Connected</h3>
            <ul className="mt-4 space-y-2.5 text-xs text-forest-200/85">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-fresh" />
                <span>Green Valley Agri Hub, MG Road, Bengaluru 560001</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-fresh" />
                <a href="tel:+918045678900" className="hover:text-fresh">+91 80 4567 8900</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-fresh" />
                <a href="mailto:support@agritechplatform.in" className="hover:text-fresh">
                  support@agritechplatform.in
                </a>
              </li>
            </ul>

            <form onSubmit={handleSubscribe} className="mt-5">
              <label className="block text-xs font-semibold text-white mb-2">
                Weekly Harvest Newsletter
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email..."
                  className="w-full rounded-xl border border-forest-800 bg-forest-900 px-3 py-2 text-xs text-white placeholder:text-forest-300/60 focus:border-fresh focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="shrink-0 rounded-xl bg-fresh px-3.5 py-2 text-xs font-bold text-forest-950 hover:bg-forest-400 transition-colors disabled:opacity-60"
                  aria-label="Subscribe to newsletter"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-forest-900 pt-6 text-xs text-forest-300 sm:flex-row">
          <p>© {new Date().getFullYear()} AgriTech – Smart Digital Agriculture Ecosystem.</p>
          <p>Growing Together, Connecting Agriculture.</p>
        </div>
      </div>
    </footer>
  );
}
