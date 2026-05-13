import { useState } from 'react';
import AdminSidebar from '../components/AdminSidebar.jsx';

export default function AdminLayout({ children, title = 'Admin Dashboard' }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleCloseSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="min-h-screen bg-slate-100 pt-20 py-8">
      <div className="mx-auto flex w-full max-w-7xl gap-6 px-4">
        <AdminSidebar isOpen={isSidebarOpen} onClose={handleCloseSidebar} />
        <div className="flex-1 space-y-6">
          <div className="rounded-[28px] bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {/* Mobile: Hamburger Menu */}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden flex items-center justify-center rounded-full w-10 h-10 bg-slate-100 hover:bg-slate-200 transition"
                aria-label="Toggle sidebar"
              >
                <span className="text-xl">☰</span>
              </button>

              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Admin</p>
                <h1 className="mt-2 text-3xl font-bold text-slate-900">{title}</h1>
              </div>
            </div>
          </div>
          <div className="space-y-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
