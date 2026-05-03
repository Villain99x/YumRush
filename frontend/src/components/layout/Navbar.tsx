import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-md px-3 py-2 text-sm font-medium transition',
    isActive ? 'bg-brand-600 text-white' : 'text-stone-700 hover:bg-stone-200/80',
  ].join(' ');

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  return (
    <header className="border-b border-stone-200 bg-white/90 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="text-lg font-bold tracking-tight text-brand-700">
          YumRush
        </Link>
        <nav className="flex flex-wrap items-center gap-1">
          <NavLink to="/menu" className={linkClass}>
            Menu
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/cart" className={linkClass}>
                Cart
              </NavLink>
              <NavLink to="/orders" className={linkClass}>
                My orders
              </NavLink>
              <NavLink to="/profile" className={linkClass}>
                Profile
              </NavLink>
            </>
          )}
          {isAdmin && (
            <>
              <span className="mx-1 hidden h-6 w-px bg-stone-300 sm:inline" aria-hidden />
              <NavLink to="/admin/categories" className={linkClass}>
                Admin · Categories
              </NavLink>
              <NavLink to="/admin/foods" className={linkClass}>
                Admin · Foods
              </NavLink>
              <NavLink to="/admin/orders" className={linkClass}>
                Admin · Orders
              </NavLink>
              <NavLink to="/admin/users" className={linkClass}>
                Admin · Users
              </NavLink>
            </>
          )}
        </nav>
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <span className="hidden text-xs text-stone-500 sm:inline" title={user?.email}>
                {user?.email}
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-md border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white shadow hover:bg-brand-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
