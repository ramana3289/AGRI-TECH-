import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  PackageCheck,
  FileText,
  Info,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ordersAPI } from '../services/api';
import ImageWithFallback from '../components/ImageWithFallback';
import EmptyState from '../components/EmptyState';
import QRCodeCard from '../components/QRCodeCard';
import OrderInvoiceModal from '../components/OrderInvoiceModal';
import {
  formatCurrency,
  FALLBACK_PRODUCT_IMAGE,
  BUSINESS_ROLES,
  makeUpiId,
  getApiError,
} from '../utils/constants';

export default function Cart() {
  const { items, subtotal, savings, farmerGroups, updateQuantity, removeItem, clearCart } =
    useCart();
  const { user, isAuthenticated, dashboardPath } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || user?.location || '');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);
  const [placedOrders, setPlacedOrders] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  useEffect(() => {
    if (user) {
      setDeliveryAddress((prev) => prev || user.address || user.location || '');
      setContactPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  const isBusiness = user && BUSINESS_ROLES.includes(user.role);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please log in to complete your order.');
      navigate('/login', { state: { from: { pathname: '/cart' } } });
      return;
    }
    if (!deliveryAddress.trim()) {
      toast.error('Please enter your delivery address.');
      return;
    }

    try {
      setPlacing(true);
      const payload = {
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
        deliveryAddress: deliveryAddress.trim(),
        contactPhone: contactPhone.trim(),
        paymentMethod,
        notes: notes.trim(),
        isBulkOrder: Boolean(isBusiness || items.some((i) => i.quantity >= 25)),
      };
      const { data } = await ordersAPI.create(payload);
      clearCart();
      setPlacedOrders(data.orders || []);
      toast.success('Order placed successfully!');
    } catch (err) {
      toast.error(getApiError(err, 'Failed to place order.'));
    } finally {
      setPlacing(false);
    }
  };

  if (placedOrders) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="card p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold text-ink">Order Confirmed!</h1>
          <p className="mt-2 text-sm text-gray-600">
            Your order{placedOrders.length > 1 ? 's have' : ' has'} been routed directly to the
            farmer{placedOrders.length > 1 ? 's' : ''} for acceptance and dispatch.
          </p>
          <div className="mt-6 space-y-5 text-left">
            {placedOrders.map((o) => (
              <div key={o._id} className="space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-forest-900/10 bg-cream px-4 py-3 text-sm">
                  <span className="flex items-center gap-2 font-bold text-forest-900">
                    <PackageCheck className="h-4 w-4 text-fresh" />
                    {o.orderNumber}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-ink">{formatCurrency(o.totalAmount)}</span>
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(o)}
                      className="btn-outline py-1 px-2.5 text-xs"
                    >
                      <FileText className="h-3.5 w-3.5" /> Invoice
                    </button>
                  </div>
                </div>
                <QRCodeCard
                  compact
                  size={140}
                  title={`Order QR — ${o.orderNumber}`}
                  subtitle="Pay via UPI or show Verification QR on delivery"
                  amount={o.totalAmount}
                  payeeName="AgriTech Marketplace"
                  upiId="agritech.orders@upi"
                  reference={o.orderNumber}
                  note={`Order ${o.orderNumber}`}
                  verificationPayload={{
                    platform: 'AgriTech',
                    type: 'ORDER_RECEIPT',
                    orderNumber: o.orderNumber,
                    totalAmount: o.totalAmount,
                    paymentMethod: o.paymentMethod,
                    status: o.status,
                    itemsCount: o.items?.length || 0,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={dashboardPath} className="btn-primary">
              Track in Dashboard
            </Link>
            <Link to="/products" className="btn-outline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
            Shopping Cart
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">Your Agri Basket</h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-red-600 hover:underline"
          >
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Browse fresh farm produce and daily harvest deals to add items to your basket."
          action={
            <Link to="/products" className="btn-primary">
              Explore Products <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            {farmerGroups.map((group) => (
              <div key={group.farmerId} className="card overflow-hidden">
                <div className="flex items-center justify-between border-b border-gray-100 bg-forest-50/60 px-5 py-3">
                  <p className="text-xs font-bold text-forest-900">
                    Seller: {group.farmerName}
                  </p>
                  <p className="text-xs font-semibold text-forest-700">
                    Subtotal: {formatCurrency(group.subtotal)}
                  </p>
                </div>
                <div className="divide-y divide-gray-100">
                  {group.items.map((item) => (
                    <div key={item.productId} className="flex gap-4 p-4 sm:p-5">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.name}
                        fallback={FALLBACK_PRODUCT_IMAGE}
                        className="h-20 w-20 shrink-0 rounded-xl object-cover bg-forest-50"
                      />
                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              to={`/products/${item.productId}`}
                              className="truncate text-sm font-bold text-ink hover:text-forest-800 block"
                            >
                              {item.name}
                            </Link>
                            <p className="text-xs text-gray-500">
                              {formatCurrency(item.price)} / {item.unit}
                              {item.originalPrice > item.price && (
                                <span className="ml-2 text-gray-400 line-through">
                                  {formatCurrency(item.originalPrice)}
                                </span>
                              )}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center rounded-lg border border-gray-200 bg-cream">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              className="p-1.5 text-gray-600 hover:text-forest-900"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <input
                              type="number"
                              min="1"
                              max={item.maxStock}
                              value={item.quantity}
                              onChange={(e) =>
                                updateQuantity(item.productId, Number(e.target.value) || 1)
                              }
                              className="w-12 bg-transparent text-center text-xs font-bold text-ink focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              className="p-1.5 text-gray-600 hover:text-forest-900"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-extrabold text-forest-900">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleCheckout} className="card sticky top-24 p-6 space-y-4">
              <h2 className="text-lg font-bold text-ink">Checkout Summary</h2>
              {isBusiness && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-semibold text-amber-800">
                  Bulk Business Order Mode enabled for your account.
                </div>
              )}

              <div>
                <label className="label-text">Delivery Address</label>
                <textarea
                  rows={2}
                  className="input-field"
                  placeholder="House/Shop no, Street, Village/City, PIN"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="label-text">Contact Phone</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="+91 98765 43210"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
              </div>

              <div>
                <label className="label-text">Payment Method</label>
                <select
                  className="input-field"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="UPI / Bank Transfer">UPI / Bank Transfer (QR Demo)</option>
                  <option value="Demo Card / Gateway">Demo Card / Test Gateway</option>
                  <option value="Cash on Delivery">Cash on Delivery</option>
                  <option value="AgriTech Credit">AgriTech Business Credit</option>
                </select>
              </div>

              {(paymentMethod === 'UPI / Bank Transfer' || paymentMethod === 'Demo Card / Gateway') && (
                <div className="space-y-3">
                  <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11px] text-amber-900">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <span>
                      <strong>Demo Payment Flow:</strong> Live payment gateway keys are not
                      configured, so placing this order records a verified test/demo payment without
                      real card charges.
                    </span>
                  </div>
                  {paymentMethod === 'UPI / Bank Transfer' && (
                    <QRCodeCard
                      compact
                      size={136}
                      title="Instant UPI Payment QR"
                      subtitle="Scan to pay or use Verification QR after checkout"
                      amount={subtotal}
                      payeeName={
                        farmerGroups.length === 1 ? farmerGroups[0].farmerName : 'AgriTech Escrow'
                      }
                      upiId={
                        farmerGroups.length === 1
                          ? makeUpiId(farmerGroups[0].farmerName)
                          : 'agritech.orders@upi'
                      }
                      reference={`CART-${items.length}ITEMS`}
                      note={`AgriTech Order (${items.length} items)`}
                    />
                  )}
                </div>
              )}

              <div>
                <label className="label-text">Order Notes (optional)</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Preferred delivery window or packaging note"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="space-y-2 border-t border-gray-100 pt-4 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Orders Created</span>
                  <span className="font-semibold text-ink">{farmerGroups.length} seller(s)</span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Deal Savings</span>
                    <span className="font-bold">- {formatCurrency(savings)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span className="font-semibold text-emerald-700">Free</span>
                </div>
                <div className="flex justify-between border-t border-gray-100 pt-3 text-base font-extrabold text-forest-900">
                  <span>Total Payable</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
              </div>

              <button type="submit" disabled={placing} className="btn-primary w-full py-3">
                {placing
                  ? 'Placing Order...'
                  : isAuthenticated
                  ? `Place Order (${formatCurrency(subtotal)})`
                  : 'Login to Place Order'}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
                <ShieldCheck className="h-3.5 w-3.5 text-forest-600" />
                Direct farm-verified order tracking &amp; dispute protection
              </p>
            </form>
          </div>
        </div>
      )}

      <OrderInvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
