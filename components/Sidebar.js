'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import { LayoutDashboard, WalletCards, ShieldCheck, Target, MessageSquareCode, LogOut } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAppContext();

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { href: '/expenses', label: 'Dépenses', icon: <WalletCards size={20} /> },
    { href: '/goals', label: 'Objectifs', icon: <Target size={20} /> },
    { href: '/analysis', label: 'Analyse IA', icon: <ShieldCheck size={20} /> },
    { href: '/advisor', label: 'Chat IA', icon: <MessageSquareCode size={20} /> },
  ];

  return (
    <aside style={{
      width: '260px',
      background: 'var(--color-dark-blue-2)',
      borderRight: '1px solid var(--color-dark-blue-1)',
      display: 'flex',
      flexDirection: 'column',
      padding: '2rem 1.5rem',
      position: 'fixed',
      height: '100vh',
      left: 0,
      top: 0
    }}>
      <div style={{ marginBottom: '3rem' }}>
        <h2 className="text-gradient" style={{ fontSize: '1.75rem', margin: 0 }}>FinGuard AI</h2>
        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Coach Financier</p>
      </div>

      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link 
              key={link.href} 
              href={link.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '0.875rem 1rem',
                borderRadius: '8px',
                background: isActive ? 'linear-gradient(90deg, rgba(123, 44, 191, 0.2) 0%, transparent 100%)' : 'transparent',
                color: isActive ? 'white' : 'var(--color-text-muted)',
                fontWeight: isActive ? 600 : 400,
                borderLeft: isActive ? '3px solid var(--color-purple)' : '3px solid transparent',
                transition: 'all 0.2s ease'
              }}
            >
              <span style={{ color: isActive ? 'var(--color-purple-light)' : 'inherit' }}>
                {link.icon}
              </span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <button 
        onClick={logout}
        style={{
          background: 'transparent',
          color: 'var(--color-red)',
          border: '1px solid rgba(208, 0, 0, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          boxShadow: 'none'
        }}
      >
        <LogOut size={18} />
        Déconnexion
      </button>
    </aside>
  );
}
