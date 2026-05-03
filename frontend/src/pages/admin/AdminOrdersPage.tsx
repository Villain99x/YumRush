import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as ordersApi from '../../api/ordersApi';
import { getApiErrorMessage } from '../../api/client';
import { OrderStatusBadge } from '../../components/orders/OrderStatusBadge';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { Spinner } from '../../components/ui/Spinner';
import type { Order, OrderStatus } from '../../types';
import { formatDateTime, formatMoney } from '../../utils/format';

const statuses: OrderStatus[] = ['PLACED', 'PREPARING', 'DELIVERED', 'CANCELLED'];

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await ordersApi.fetchAllOrdersAdmin();
      setOrders(list);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const patchStatus = async (id: number, status: OrderStatus) => {
    setBusyId(id);
    setError(null);
    try {
      const updated = await ordersApi.updateOrderStatus(id, status);
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-stone-900">Admin · Orders</h1>
      <p className="mt-1 text-stone-600">View all orders and update kitchen status.</p>
      <ErrorBanner message={error} />
      {loading ? (
        <Spinner />
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-stone-200 text-sm">
            <thead className="bg-stone-50 text-left text-xs font-semibold uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Set status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-mono text-xs">#{o.id}</td>
                  <td className="px-4 py-3">{o.userEmail}</td>
                  <td className="px-4 py-3 text-xs text-stone-600">{formatDateTime(o.createdAt)}</td>
                  <td className="px-4 py-3 font-medium">{formatMoney(o.totalAmount)}</td>
                  <td className="px-4 py-3">
                    <OrderStatusBadge status={o.status} />
                  </td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded border border-stone-300 px-2 py-1 text-xs"
                      value={o.status}
                      disabled={busyId === o.id}
                      onChange={(e) => void patchStatus(o.id, e.target.value as OrderStatus)}
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/orders/${o.id}`} className="text-brand-700 hover:underline">
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
