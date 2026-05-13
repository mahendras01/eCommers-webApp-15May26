import { NavLink } from 'react-router-dom';

const navItems = [
  { path: '/admin', label: 'Dashboard' },
  { path: '/admin/products', label: 'Products' },
  { path: '/admin/categories', label: 'Categories' },
  { path: '/admin/orders', label: 'Orders' },
  { path: '/admin/users', label: 'Users' },
  { path: '/admin/contact-queries', label: 'Contact Queries' },
];

export default function AdminSidebar({ isOpen, onClose }) {
  const sidebarContent = (
    <>
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Admin Panel</p>
        <h2 className="mt-3 text-2xl font-bold text-slate-900">Management</h2>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              `block rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                isActive ? 'bg-slate-900 text-white shadow' : 'text-slate-700 hover:bg-slate-100'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </>
  );

  return (
    <>
      {/* Mobile: Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
          role="presentation"
        />
      )}

      {/* Desktop: Sidebar (always visible) */}
      <aside className="hidden lg:block w-72 rounded-[30px] bg-white p-6 shadow-sm sticky top-20 h-fit">
        {sidebarContent}
      </aside>

      {/* Mobile: Drawer (slides in from left) */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[90vw] transform bg-white shadow-xl transition-transform duration-300 ease-in-out lg:hidden pt-20 overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="sticky top-0 flex items-center justify-between bg-white p-6 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Admin</h3>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-900 hover:bg-slate-100 transition"
            aria-label="Close sidebar"
          >
            <span className="text-2xl">✕</span>
          </button>
        </div>
        <div className="p-6">{sidebarContent}</div>
      </div>
    </>
  );
}
