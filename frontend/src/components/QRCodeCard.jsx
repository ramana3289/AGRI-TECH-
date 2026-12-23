import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Copy, Check, QrCode, Smartphone, ShieldCheck } from 'lucide-react';

/**
 * Generates a real, scannable UPI Payment QR code or Order/Lease Verification QR code.
 * Uses QRCodeCanvas so users can scan directly OR download as a crisp PNG image.
 */
export default function QRCodeCard({
  title = 'Scan & Pay via UPI',
  subtitle = 'Scan with GPay, PhonePe, Paytm, or any QR scanner',
  amount = 0,
  payeeName = 'AgriTech Platform',
  upiId = 'agritech@upi',
  reference = '',
  note = '',
  verificationPayload = null,
  defaultMode = 'upi', // 'upi' | 'verify'
  size = 168,
  compact = false,
}) {
  const canvasWrapRef = useRef(null);
  const [mode, setMode] = useState(
    defaultMode === 'verify' && verificationPayload ? 'verify' : 'upi'
  );
  const [copied, setCopied] = useState(false);

  const safeAmount = Math.max(0, Number(amount) || 0).toFixed(2);
  const upiParams = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    am: safeAmount,
    cu: 'INR',
    tn: (note || reference || 'AgriTech Payment').slice(0, 50),
  });
  if (reference) upiParams.set('tr', reference.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 35));

  const upiUri = `upi://pay?${upiParams.toString()}`;
  const verifyValue = verificationPayload
    ? JSON.stringify(verificationPayload)
    : JSON.stringify({ platform: 'AgriTech', reference, payeeName, amount: safeAmount });

  const qrValue = mode === 'verify' ? verifyValue : upiUri;

  const handleCopy = async () => {
    const text = mode === 'verify' ? reference || upiId : upiId;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const canvas = canvasWrapRef.current?.querySelector('canvas');
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `AgriTech-${reference || 'QR'}-${mode}.png`;
    link.click();
  };

  return (
    <div
      className={`rounded-2xl border border-forest-900/10 bg-gradient-to-br from-forest-50/80 via-white to-amber-50/50 ${
        compact ? 'p-4' : 'p-5'
      } shadow-soft`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-800 text-fresh">
            <QrCode className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-ink leading-tight">{title}</p>
            <p className="text-[11px] text-gray-500">{subtitle}</p>
          </div>
        </div>

        {verificationPayload && (
          <div className="inline-flex rounded-lg border border-forest-900/10 bg-white p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setMode('upi')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
                mode === 'upi' ? 'bg-forest-800 text-white' : 'text-gray-600 hover:text-forest-900'
              }`}
            >
              <Smartphone className="h-3 w-3" /> UPI Pay
            </button>
            <button
              type="button"
              onClick={() => setMode('verify')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
                mode === 'verify'
                  ? 'bg-forest-800 text-white'
                  : 'text-gray-600 hover:text-forest-900'
              }`}
            >
              <ShieldCheck className="h-3 w-3" /> Verify
            </button>
          </div>
        )}
      </div>

      <div className={`flex flex-col ${compact ? 'sm:flex-row' : 'sm:flex-row'} items-center gap-4`}>
        <div
          ref={canvasWrapRef}
          className="shrink-0 rounded-2xl border-2 border-forest-800/15 bg-white p-3 shadow-sm"
        >
          <QRCodeCanvas
            value={qrValue}
            size={size}
            level="M"
            includeMargin={false}
            fgColor="#14532d"
            bgColor="#ffffff"
          />
        </div>

        <div className="w-full space-y-2.5 text-center sm:text-left">
          {mode === 'upi' ? (
            <>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                  Amount Payable
                </p>
                <p className="text-2xl font-extrabold text-forest-900">
                  ₹{Number(safeAmount).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="text-xs text-gray-600 space-y-0.5">
                <p>
                  <span className="font-semibold text-ink">Payee:</span> {payeeName}
                </p>
                <p>
                  <span className="font-semibold text-ink">UPI ID:</span>{' '}
                  <code className="rounded bg-forest-100/70 px-1.5 py-0.5 text-[11px] font-semibold text-forest-900">
                    {upiId}
                  </code>
                </p>
                {reference && (
                  <p>
                    <span className="font-semibold text-ink">Ref:</span> {reference}
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-1 text-xs text-gray-600">
              <p className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified Digital Receipt
              </p>
              {reference && (
                <p className="pt-1">
                  <span className="font-semibold text-ink">Reference ID:</span> {reference}
                </p>
              )}
              <p>
                <span className="font-semibold text-ink">Party:</span> {payeeName}
              </p>
              <p>
                <span className="font-semibold text-ink">Value:</span> ₹
                {Number(safeAmount).toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] text-gray-500">
                Encodes verified JSON details for pickup, delivery, or lease handover checks.
              </p>
            </div>
          )}

          <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopy}
              className="btn-outline px-3 py-1.5 text-xs"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : mode === 'verify' ? 'Copy Ref' : 'Copy UPI ID'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="btn-primary px-3 py-1.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" /> Download PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
