import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Panel · Casa Arrayán', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-fondo">{children}</div>;
}
