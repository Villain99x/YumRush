import type { Cart } from '../../types';
import { formatMoney } from '../../utils/format';

interface CartTableProps {
  cart: Cart;
  onUpdateQuantity: (cartItemId: number, quantity: number) => void;
  onRemove: (cartItemId: number) => void;
  onClear: () => void;
  busy?: boolean;
}

export function CartTable({ cart, onUpdateQuantity, onRemove, onClear, busy }: CartTableProps) {
  if (!cart.items.length) {
    return <p className="text-stone-600">Your cart is empty. Browse the menu to add items.</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-stone-200 text-sm">
        <thead className="bg-stone-50 text-left text-xs font-semibold uppercase text-stone-500">
          <tr>
            <th className="px-4 py-3">Item</th>
            <th className="px-4 py-3">Price</th>
            <th className="px-4 py-3">Qty</th>
            <th className="px-4 py-3">Line</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {cart.items.map((line) => (
            <tr key={line.id}>
              <td className="px-4 py-3 font-medium text-stone-900">{line.foodName}</td>
              <td className="px-4 py-3 text-stone-600">{formatMoney(line.unitPrice)}</td>
              <td className="px-4 py-3">
                <input
                  type="number"
                  min={1}
                  className="w-20 rounded border border-stone-300 px-2 py-1"
                  defaultValue={line.quantity}
                  key={line.quantity}
                  disabled={busy}
                  onBlur={(e) => {
                    const q = Number(e.target.value);
                    if (!Number.isFinite(q) || q < 1) {
                      e.target.value = String(line.quantity);
                      return;
                    }
                    if (q !== line.quantity) onUpdateQuantity(line.id, q);
                  }}
                />
              </td>
              <td className="px-4 py-3 font-medium">{formatMoney(line.lineTotal)}</td>
              <td className="px-4 py-3 text-right">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onRemove(line.id)}
                  className="text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-stone-50 px-4 py-3">
        <button
          type="button"
          disabled={busy}
          onClick={onClear}
          className="text-sm font-medium text-stone-600 hover:text-stone-900 disabled:opacity-50"
        >
          Clear cart
        </button>
        <p className="text-base font-semibold text-stone-900">Subtotal: {formatMoney(cart.subtotal)}</p>
      </div>
    </div>
  );
}
