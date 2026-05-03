import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as cartApi from '../api/cartApi';
import * as categoriesApi from '../api/categoriesApi';
import * as foodsApi from '../api/foodsApi';
import { getApiErrorMessage } from '../api/client';
import { CategoryFilter } from '../components/food/CategoryFilter';
import { FoodCard } from '../components/food/FoodCard';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../context/AuthContext';
import type { Category, FoodItem } from '../types';

export function MenuPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [filter, setFilter] = useState<number | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cartBusy, setCartBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, items] = await Promise.all([
        categoriesApi.fetchCategories(),
        foodsApi.fetchFoods(filter === 'all' ? undefined : filter),
      ]);
      setCategories(cats);
      setFoods(items);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const onAddToCart = async (item: FoodItem, quantity: number) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/menu' } });
      return;
    }
    setCartBusy(true);
    setError(null);
    try {
      await cartApi.addCartItem(item.id, quantity);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setCartBusy(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Menu</h1>
          <p className="mt-1 text-stone-600">Filter by category and add dishes to your cart.</p>
        </div>
        {isAuthenticated && (
          <Link
            to="/cart"
            className="inline-flex items-center justify-center rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Go to cart
          </Link>
        )}
      </div>
      <ErrorBanner message={error} />
      <CategoryFilter categories={categories} selectedId={filter} onChange={setFilter} />
      {loading ? (
        <Spinner />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {foods.map((f) => (
            <FoodCard key={f.id} item={f} onAddToCart={onAddToCart} busy={cartBusy} />
          ))}
        </div>
      )}
      {!loading && foods.length === 0 && (
        <div className="mt-6 rounded-lg bg-stone-50 p-4">
          {filter === 'all' ? (
            <p className="text-stone-600">No dishes available yet — check back later.</p>
          ) : (
            <p className="text-stone-600">
              {(() => {
                const cat = categories.find((c) => c.id === filter);
                return cat ? `No dishes in the “${cat.name}” category yet.` : 'No dishes found for this category.';
              })()}
            </p>
          )}
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => void load()}
              className="inline-flex items-center justify-center rounded-md bg-stone-900 px-3 py-1 text-sm font-medium text-white hover:bg-stone-800"
            >
              Refresh
            </button>
            {filter !== 'all' && (
              <button
                onClick={() => setFilter('all')}
                className="inline-flex items-center justify-center rounded-md border border-stone-200 bg-white px-3 py-1 text-sm text-stone-700 hover:bg-stone-50"
              >
                View all
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
