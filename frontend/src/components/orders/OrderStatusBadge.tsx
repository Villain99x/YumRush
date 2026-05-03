import type { OrderStatus } from '../../types';

const styles: Record<OrderStatus, string> = {
  PLACED: 'bg-sky-100 text-sky-800',
  PREPARING: 'bg-amber-100 text-amber-900',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-stone-200 text-stone-700',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
}
