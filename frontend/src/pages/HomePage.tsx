import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <div className="grid gap-10 md:grid-cols-2 md:items-center">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-stone-900 md:text-5xl">
          Hungry? <span className="text-brand-600">YumRush</span> it.
        </h1>
        <p className="mt-4 text-lg text-stone-600">
          Browse the menu, build your cart, and checkout with simulated payments — all wired to your
          Spring Boot backend.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/menu"
            className="inline-flex rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-brand-700"
          >
            View menu
          </Link>
          <Link
            to="/register"
            className="inline-flex rounded-lg border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-800 hover:bg-stone-100"
          >
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}
