import type { Category } from '../../types';

interface CategoryFilterProps {
  categories: Category[];
  selectedId: number | 'all';
  onChange: (id: number | 'all') => void;
}

export function CategoryFilter({ categories, selectedId, onChange }: CategoryFilterProps) {
  return (
    <div className="mb-6 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onChange('all')}
        className={[
          'rounded-full px-4 py-1.5 text-sm font-medium transition',
          selectedId === 'all'
            ? 'bg-brand-600 text-white shadow'
            : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50',
        ].join(' ')}
      >
        All
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onChange(c.id)}
          className={[
            'rounded-full px-4 py-1.5 text-sm font-medium transition',
            selectedId === c.id
              ? 'bg-brand-600 text-white shadow'
              : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50',
          ].join(' ')}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
