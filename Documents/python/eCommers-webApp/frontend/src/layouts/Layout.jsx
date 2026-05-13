import Header from '../components/Header.jsx';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />
      <main className="mx-auto w-full max-w-6xl px-4 pt-20 pb-8">{children}</main>
    </div>
  );
}
