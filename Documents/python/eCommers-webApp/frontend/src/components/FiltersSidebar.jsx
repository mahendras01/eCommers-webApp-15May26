import { useState } from 'react';

export default function FiltersSidebar({
  categories,
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
  onSearch,
  onClearFilters,
  filtersApplied,
}) {
  const [isOpen, setIsOpen] = useState(false);

  const handleClose = () => setIsOpen(false);
  const handleOpen = () => setIsOpen(true);

  const content = (
    <form className="flex flex-col gap-4 items-start">
      {/* Search Bar */}
      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700 mb-2 text-left">
          Search Products
        </label>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search..."
          className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900"
        />
      </div>

      {/* Category Filter */}
      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700 mb-2 text-left">
          Category
        </label>
        <select
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Min Price */}
      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700 mb-2 text-left">
          Min Price
        </label>
        <input
          type="number"
          value={minPrice}
          onChange={(e) => onMinPriceChange(e.target.value)}
          placeholder="₹0"
          min="0"
          step="0.01"
          className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900"
        />
      </div>

      {/* Max Price */}
      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700 mb-2 text-left">
          Max Price
        </label>
        <input
          type="number"
          value={maxPrice}
          onChange={(e) => onMaxPriceChange(e.target.value)}
          placeholder="₹10000"
          min="0"
          step="0.01"
          className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900"
        />
      </div>

      {/* Search & Clear Buttons */}
      <div className="w-full flex flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            onSearch();
            handleClose();
          }}
          className="w-full rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Search
        </button>
        {filtersApplied && (
          <button
            type="button"
            onClick={() => {
              onClearFilters();
              handleClose();
            }}
            className="w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:text-slate-900 transition"
          >
            Clear Filters
          </button>
        )}
      </div>
    </form>
  );

  return (
    <>
      {/* Mobile: Filters Button */}
      <div className="md:hidden flex gap-2 mb-4">
        <button
          onClick={handleOpen}
          className="flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <span>☰</span>
          <span>Filters</span>
        </button>
      </div>

      {/* Mobile: Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={handleClose}
          role="presentation"
        />
      )}

      {/* Desktop: Sidebar (always visible) */}
      <aside className="hidden md:block w-full md:w-64 md:flex-shrink-0">
        <div className="rounded-3xl bg-white p-6 shadow-sm sticky top-20">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Filters</h3>
          {content}
        </div>
      </aside>

      {/* Mobile: Drawer (slides in from left) */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-80 max-w-[90vw] transform bg-white shadow-xl transition-transform duration-300 ease-in-out md:hidden pt-20 overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="sticky top-20 flex items-center justify-between bg-white p-6 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Filters</h3>
          <button
            onClick={handleClose}
            className="rounded-full p-2 text-slate-900 hover:bg-slate-100 transition"
            aria-label="Close filters"
          >
            <span className="text-2xl">✕</span>
          </button>
        </div>
        <div className="p-6">{content}</div>
      </div>
    </>
  );
}
