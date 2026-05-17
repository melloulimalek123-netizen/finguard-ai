'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Home, PieChart, Target, Bot, Briefcase, Users, Menu, X, MessageSquareHeart } from 'lucide-react';

export default function EcosystemNavigation() {
  const pathname = usePathname();
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleFocus = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) {
        setIsKeyboardOpen(true);
      }
    };
    const handleBlur = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) {
        setIsKeyboardOpen(false);
      }
    };
    window.addEventListener('focusin', handleFocus);
    window.addEventListener('focusout', handleBlur);
    return () => {
      window.removeEventListener('focusin', handleFocus);
      window.removeEventListener('focusout', handleBlur);
    };
  }, []);

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: <Home size={24} /> },
    { href: '/wealth', label: 'Patrimoine', icon: <Briefcase size={24} /> },
    { href: '/analysis', label: 'Analytique', icon: <PieChart size={24} /> },
    { href: '/goals', label: 'Projets', icon: <Target size={24} /> },
    { href: '/community', label: 'Communauté', icon: <Users size={24} /> },
    { href: '/advisor', label: 'Fin.AI', icon: <Bot size={24} /> },
    { href: '/feedback', label: 'Donner un avis', icon: <MessageSquareHeart size={24} /> },
  ];

  if (isKeyboardOpen) return null;

  return (
    <>
      {/* Desktop Sidebar */}
      <nav className="desktop-sidebar">
        <div style={{ padding: '2rem 1rem', display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
          <h2 style={{ paddingLeft: '1rem', color: 'var(--color-purple-light)', marginBottom: '1rem' }}>Fin.AI</h2>
          {links.map(link => {
            const isActive = pathname === link.href;
            return (
              <Link key={link.href} href={link.href} style={{
                display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', borderRadius: '12px',
                background: isActive ? 'rgba(123, 44, 191, 0.2)' : 'transparent',
                color: isActive ? 'white' : 'var(--color-text-muted)',
                textDecoration: 'none', transition: '0.3s'
              }}>
                {link.icon}
                <span style={{ fontWeight: isActive ? 'bold' : 'normal' }}>{link.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-bottom-nav">
        {links.slice(0, 4).map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link key={link.href} href={link.href} className={`nav-item ${isActive ? 'active' : ''}`}>
              {link.icon}
            </Link>
          );
        })}
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className={`nav-item ${mobileMenuOpen ? 'active' : ''}`} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile Expandable Hub Menu */}
      {mobileMenuOpen && (
        <div className="mobile-hub-menu fade-in">
          {links.slice(4).map(link => (
            <Link key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)} style={{
              display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--color-dark-blue-2)',
              borderRadius: '12px', color: 'white', textDecoration: 'none', marginBottom: '0.5rem', border: '1px solid var(--color-purple)'
            }}>
              {link.icon} {link.label}
            </Link>
          ))}
        </div>
      )}
      
      <style>{`
        .desktop-sidebar { display: none; width: 250px; background: var(--color-dark-blue-1); border-right: 1px solid var(--color-purple); position: fixed; left: 0; top: 0; bottom: 0; }
        .mobile-bottom-nav { position: fixed; bottom: 0; left: 0; right: 0; display: flex; justify-content: space-around; background: var(--color-dark-blue-1); padding: 1rem; border-top: 1px solid var(--color-purple); z-index: 1000; }
        .nav-item { color: var(--color-text-muted); display: flex; flex-direction: column; alignItems: center; transition: 0.3s; }
        .nav-item.active { color: var(--color-purple-light); transform: translateY(-5px); }
        .mobile-hub-menu { position: fixed; bottom: 80px; right: 1rem; background: var(--color-dark-blue-1); padding: 1rem; border-radius: 16px; border: 1px solid var(--color-purple); z-index: 999; box-shadow: 0 10px 20px rgba(0,0,0,0.5); }
        @media (min-width: 768px) {
          .desktop-sidebar { display: block; }
          .mobile-bottom-nav, .mobile-hub-menu { display: none; }
        }
      `}</style>
    </>
  );
}
