import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as ordersApi from '../api/ordersApi';
import { getApiErrorMessage } from '../api/client';
import { OrderStatusBadge } from '../components/orders/OrderStatusBadge';
import { PaymentPanel } from '../components/payments/PaymentPanel';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { Spinner } from '../components/ui/Spinner';
import type { Order } from '../types';
import { formatDateTime, formatMoney } from '../utils/format';

export function OrderDetailPage() {
  const { id } = useParams();
  const orderId = Number(id);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!Number.isFinite(orderId)) {
      setError('Invalid order id.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const o = await ordersApi.fetchOrder(orderId);
      setOrder(o);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <Link to="/orders" className="text-sm font-medium text-brand-700 hover:underline">
        ← Back to orders
      </Link>
      <ErrorBanner message={error} />
      {loading || !order ? (
        <Spinner />
      ) : (
        <div className="mt-4 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-2xl font-bold text-stone-900">Order #{order.id}</h1>
                <OrderStatusBadge status={order.status} />
              </div>
              <p className="mt-2 text-sm text-stone-600">
                Placed {formatDateTime(order.createdAt)} · Total{' '}
                <span className="font-semibold text-stone-900">{formatMoney(order.totalAmount)}</span>
              </p>
              <table className="mt-4 w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase text-stone-500">
                    <th className="py-2">Item</th>
                    <th className="py-2">Qty</th>
                    <th className="py-2">Line</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {order.items.map((i) => (
                    <tr key={i.id}>
                      <td className="py-2 font-medium">{i.foodName}</td>
                      <td className="py-2">{i.quantity}</td>
                      <td className="py-2">{formatMoney(i.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <PaymentPanel order={order} onRefreshOrder={() => void load()} />
          </div>
        </div>
      )}
    </div>
  );
}
