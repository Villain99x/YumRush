import { useState } from 'react';
import * as paymentsApi from '../../api/paymentsApi';
import { getApiErrorMessage } from '../../api/client';
import type { Order, Payment } from '../../types';
import { formatDateTime, formatMoney } from '../../utils/format';
import { ErrorBanner } from '../ui/ErrorBanner';
import { PaymentStatusBadge } from './PaymentStatusBadge';

interface PaymentPanelProps {
  order: Order;
  onRefreshOrder: () => void;
}

export function PaymentPanel({ order, onRefreshOrder }: PaymentPanelProps) {
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadByOrder = async () => {
    setLoading(true);
    setError(null);
    try {
      const p = await paymentsApi.fetchPaymentByOrder(order.id);
      setPayment(p);
    } catch (e) {
      setPayment(null);
      const msg = getApiErrorMessage(e);
      if (!msg.toLowerCase().includes('not found')) setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const create = async () => {
    setLoading(true);
    setError(null);
    try {
      const p = await paymentsApi.createPayment(order.id);
      setPayment(p);
      onRefreshOrder();
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const complete = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const p = await paymentsApi.completePayment(id);
      setPayment(p);
      onRefreshOrder();
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const fail = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const p = await paymentsApi.failPayment(id);
      setPayment(p);
      onRefreshOrder();
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-stone-900">Payment</h2>
        <button
          type="button"
          disabled={loading}
          onClick={() => void loadByOrder()}
          className="text-sm font-medium text-brand-700 hover:underline disabled:opacity-50"
        >
          Refresh payment
        </button>
      </div>
      <ErrorBanner message={error} />
      {!payment && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void create()}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            Create payment
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadByOrder()}
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
          >
            Load existing
          </button>
        </div>
      )}
      {payment && (
        <div className="mt-4 space-y-2 text-sm">
          <p>
            <span className="text-stone-500">Status:</span>{' '}
            <PaymentStatusBadge status={payment.status} />
          </p>
          <p>
            <span className="text-stone-500">Amount:</span>{' '}
            <span className="font-medium">{formatMoney(payment.amount)}</span>
          </p>
          <p className="text-stone-600">Created {formatDateTime(payment.createdAt)}</p>
          {payment.status === 'PENDING' && (
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => void complete(payment.id)}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                Simulate success
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void fail(payment.id)}
                className="rounded-lg border border-red-300 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                Simulate failure
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
