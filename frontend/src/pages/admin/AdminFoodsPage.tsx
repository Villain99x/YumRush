import { FormEvent, useEffect, useState } from 'react';
import * as categoriesApi from '../../api/categoriesApi';
import * as foodsApi from '../../api/foodsApi';
import { getApiErrorMessage } from '../../api/client';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { Spinner } from '../../components/ui/Spinner';
import type { Category, FoodItem, FoodItemStatus } from '../../types';
import { formatMoney } from '../../utils/format';

export function AdminFoodsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('9.99');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [status, setStatus] = useState<FoodItemStatus>('AVAILABLE');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, list] = await Promise.all([categoriesApi.fetchCategories(), foodsApi.fetchFoods()]);
      setCategories(cats);
      setFoods(list);
      if (cats.length && categoryId === '') setCategoryId(cats[0].id);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const onCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || categoryId === '') {
      setError('Name and category are required.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await foodsApi.createFood({
        name: name.trim(),
        description: description.trim() || undefined,
        price,
        status,
        categoryId: Number(categoryId),
      });
      setName('');
      setDescription('');
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (id: number) => {
    if (!window.confirm('Delete this food item?')) return;
    setBusy(true);
    setError(null);
    try {
      await foodsApi.deleteFood(id);
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-stone-900">Admin · Foods</h1>
      <p className="mt-1 text-stone-600">Create and delete menu items.</p>
      <ErrorBanner message={error} />
      <form
        onSubmit={(e) => void onCreate(e)}
        className="mt-6 grid gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm md:grid-cols-2"
      >
        <div className="md:col-span-2">
          <label className="text-xs font-medium text-stone-600">Name</label>
          <input
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <label className="text-xs font-medium text-stone-600">Description</label>
          <input
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-stone-600">Price (decimal)</label>
          <input
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-stone-600">Category</label>
          {categories.length === 0 ? (
            <p className="mt-2 text-xs text-amber-700">Create a category first (Admin · Categories).</p>
          ) : (
            <select
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              value={categoryId === '' ? '' : String(categoryId)}
              onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </div>
        <div>
          <label className="text-xs font-medium text-stone-600">Status</label>
          <select
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value as FoodItemStatus)}
          >
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            Add food
          </button>
        </div>
      </form>
      {loading ? (
        <Spinner />
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-stone-200 text-sm">
            <thead className="bg-stone-50 text-left text-xs font-semibold uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {foods.map((f) => (
                <tr key={f.id}>
                  <td className="px-4 py-3 font-medium">{f.name}</td>
                  <td className="px-4 py-3 text-stone-600">{f.categoryName}</td>
                  <td className="px-4 py-3">{formatMoney(f.price)}</td>
                  <td className="px-4 py-3 text-xs">{f.status}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onDelete(f.id)}
                      className="text-red-600 hover:underline disabled:opacity-50"
                    >
                      Delete
                    </button>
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
