import type { FoodItem } from '../../types';
import { formatMoney } from '../../utils/format';
import { getFoodImageUrl, getFallbackImagePath } from '../../utils/images';

interface FoodCardProps {
  item: FoodItem;
  onAddToCart: (item: FoodItem, quantity: number) => void;
  busy?: boolean;
}

export function FoodCard({ item, onAddToCart, busy }: FoodCardProps) {
  const available = item.status === 'AVAILABLE';

  return (
    <article className="flex flex-col rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex-1">
        <div className="mb-3 h-40 w-full overflow-hidden rounded-md bg-stone-100">
          <img
            src={getFoodImageUrl(item.name, item.categoryName)}
            alt={item.name ?? 'food'}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement;
              img.onerror = null;
              img.src = getFallbackImagePath(item.categoryName, item.name);
            }}
          />
        </div>
        <h3 className="font-semibold text-stone-900">{item.name}</h3>
        {item.categoryName && (
          <p className="mt-1 text-xs uppercase tracking-wide text-stone-500">{item.categoryName}</p>
        )}
        {item.description && <p className="mt-2 line-clamp-3 text-sm text-stone-600">{item.description}</p>}
        <p className="mt-3 text-lg font-bold text-brand-700">{formatMoney(item.price)}</p>
        {!available && (
          <p className="mt-1 text-xs font-medium text-amber-700">Currently out of stock</p>
        )}
      </div>
      <button
        type="button"
        disabled={!available || busy}
        onClick={() => onAddToCart(item, 1)}
        className="mt-4 w-full rounded-lg bg-brand-600 py-2 text-sm font-semibold text-white shadow hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-stone-300"
      >
        Add to cart
      </button>
    </article>
  );
}
