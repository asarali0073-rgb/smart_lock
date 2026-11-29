import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { logout } from '@/app/admin/actions';

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="adm-shell">
      <header className="adm-bar">
        <Link href="/admin" className="adm-brand"><span className="adm-mark" aria-hidden="true"><span /></span> Secure<em>Lux</em> <small>Admin</small></Link>
        <div className="adm-bar-right">
          <a href="/" target="_blank" rel="noopener noreferrer">View website ↗</a>
          <form action={logout}><button type="submit" className="adm-ghost"><LogOut size={15} aria-hidden="true" /> Sign out</button></form>
        </div>
      </header>
      <div className="adm-body">{children}</div>
    </div>
  );
}
