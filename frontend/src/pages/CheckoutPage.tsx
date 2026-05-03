import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as ordersApi from '../api/ordersApi';
import { getApiErrorMessage } from '../api/client';
import { ErrorBanner } from '../components/ui/ErrorBanner';

export function CheckoutPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const placeOrder = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const order = await ordersApi.checkout();
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-stone-900">Checkout</h1>
      <p className="mt-2 text-sm text-stone-600">
        This places an order from your current cart using <code className="rounded bg-stone-100 px-1">POST /api/orders/checkout</code>.
      </p>
      <ErrorBanner message={error} />
      <button
        type="button"
        disabled={submitting}
        onClick={() => void placeOrder()}
        className="mt-6 w-full rounded-lg bg-brand-600 py-3 text-sm font-semibold text-white shadow hover:bg-brand-700 disabled:opacity-60"
      >
        {submitting ? 'Placing order…' : 'Place order'}
      </button>
    </div>
  );
}
