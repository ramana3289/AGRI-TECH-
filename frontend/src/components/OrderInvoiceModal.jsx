import { Printer, Sprout, CheckCircle2 } from 'lucide-react';
import Modal from './Modal';
import { formatCurrency, formatDateTime } from '../utils/constants';

export default function OrderInvoiceModal({ order, onClose }) {
  if (!order) return null;

  const sellerName =
    order.farmer?.organizationName || order.farmer?.name || 'AgriTech Verified Grower';
  const buyerName = order.buyer?.organizationName || order.buyer?.name || 'AgriTech Buyer';

  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={onClose}
      title={`Tax & Order Invoice`}
      subtitle={`Invoice #${order.invoiceNumber || order.orderNumber}`}
      size="lg"
    >
      <div className="space-y-5 text-sm" id="agritech-invoice-print">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-fresh">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-forest-900">AgriTech Platform</p>
              <p className="text-xs text-gray-500">Smart Digital Agriculture Marketplace</p>
            </div>
          </div>
          <div className="text-left sm:text-right text-xs text-gray-600 space-y-0.5">
            <p className="font-bold text-ink">
              Invoice: {order.invoiceNumber || `INV-${order.orderNumber}`}
            </p>
            <p>Order #: {order.orderNumber}</p>
            <p>Date: {formatDateTime(order.createdAt)}</p>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
              <CheckCircle2 className="h-3 w-3" /> {order.paymentStatus || 'Demo Paid'} (
              {order.paymentMethod})
            </span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 rounded-xl bg-cream p-4 text-xs">
          <div>
            <p className="font-bold uppercase tracking-wider text-gray-500">Seller / Grower</p>
            <p className="mt-1 font-bold text-ink text-sm">{sellerName}</p>
            {order.farmer?.location && <p className="text-gray-600">{order.farmer.location}</p>}
            {order.farmer?.phone && <p className="text-gray-600">{order.farmer.phone}</p>}
          </div>
          <div>
            <p className="font-bold uppercase tracking-wider text-gray-500">Deliver To</p>
            <p className="mt-1 font-bold text-ink text-sm">{buyerName}</p>
            <p className="text-gray-600">{order.deliveryAddress}</p>
            {order.contactPhone && <p className="text-gray-600">{order.contactPhone}</p>}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream uppercase text-gray-500">
              <tr>
                <th className="px-4 py-2.5">Item</th>
                <th className="px-4 py-2.5">Rate</th>
                <th className="px-4 py-2.5">Qty</th>
                <th className="px-4 py-2.5 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(order.items || []).map((item, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-2.5 font-semibold text-ink">{item.name}</td>
                  <td className="px-4 py-2.5">
                    {formatCurrency(item.price)} / {item.unit}
                  </td>
                  <td className="px-4 py-2.5">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="px-4 py-2.5 text-right font-bold">
                    {formatCurrency(item.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-forest-50/70 font-extrabold text-forest-900">
              <tr>
                <td colSpan={3} className="px-4 py-3 text-right">
                  Total Amount
                </td>
                <td className="px-4 py-3 text-right text-base">
                  {formatCurrency(order.totalAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-[11px] text-gray-500">
            Note: Demo payment flow active when live gateway keys are not configured.
          </p>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary px-4 py-2 text-xs"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF
          </button>
        </div>
      </div>
    </Modal>
  );
}
