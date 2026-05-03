import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as cartApi from '../api/cartApi';
import { getApiErrorMessage } from '../api/client';
import { CartTable } from '../components/cart/CartTable';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { Spinner } from '../components/ui/Spinner';
import type { Cart } from '../types';

export function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const c = await cartApi.fetchCart();
      setCart(c);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const onUpdate = async (cartItemId: number, quantity: number) => {
    setBusy(true);
    setError(null);
    try {
      const c = await cartApi.updateCartItem(cartItemId, quantity);
      setCart(c);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const onRemove = async (cartItemId: number) => {
    setBusy(true);
    setError(null);
    try {
      const c = await cartApi.removeCartItem(cartItemId);
      setCart(c);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const onClear = async () => {
    setBusy(true);
    setError(null);
    try {
      const c = await cartApi.clearCart();
      setCart(c);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const checkoutDisabled = !cart?.items.length || busy;

  return (
    <div>
      <h1 className="text-3xl font-bold text-stone-900">Your cart</h1>
      <p className="mt-1 text-stone-600">Review items before checkout.</p>
      <ErrorBanner message={error} />
      {loading || !cart ? (
        <Spinner />
      ) : (
        <>
          <div className="mt-6">
            <CartTable
              cart={cart}
              onUpdateQuantity={onUpdate}
              onRemove={onRemove}
              onClear={onClear}
              busy={busy}
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/menu"
              className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-800 hover:bg-stone-50"
            >
              Continue shopping
            </Link>
            <Link
              to="/checkout"
              className={`rounded-lg px-4 py-2 text-sm font-semibold text-white shadow ${
                checkoutDisabled ? 'pointer-events-none bg-stone-400' : 'bg-brand-600 hover:bg-brand-700'
              }`}
              aria-disabled={checkoutDisabled}
            >
              Proceed to checkout
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
