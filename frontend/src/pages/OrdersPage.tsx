import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as ordersApi from '../api/ordersApi';
import { getApiErrorMessage } from '../api/client';
import { OrderStatusBadge } from '../components/orders/OrderStatusBadge';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { Spinner } from '../components/ui/Spinner';
import type { Order } from '../types';
import { formatDateTime, formatMoney } from '../utils/format';

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const list = await ordersApi.fetchMyOrders();
        if (!cancelled) setOrders(list);
      } catch (e) {
        if (!cancelled) setError(getApiErrorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-stone-900">My orders</h1>
      <p className="mt-1 text-stone-600">Track status and open an order for payment details.</p>
      <ErrorBanner message={error} />
      {loading ? (
        <Spinner />
      ) : orders.length === 0 ? (
        <p className="mt-6 text-stone-600">
          No orders yet.{' '}
          <Link to="/menu" className="font-medium text-brand-700 hover:underline">
            Browse the menu
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                to={`/orders/${o.id}`}
                className="flex flex-col gap-2 rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-brand-300 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-stone-900">Order #{o.id}</p>
                  <p className="text-xs text-stone-500">{formatDateTime(o.createdAt)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <OrderStatusBadge status={o.status} />
                  <span className="font-medium text-stone-900">{formatMoney(o.totalAmount)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
