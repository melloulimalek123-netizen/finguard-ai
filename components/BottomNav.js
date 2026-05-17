'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function BottomNav() {
  const pathname = usePathname();
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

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
    { href: '/dashboard', icon: '🏠' },
    { href: '/expenses', icon: '💸' },
    { href: '/goals', icon: '🎯' },
    { href: '/analysis', icon: '📊' },
    { href: '/advisor', icon: '🤖' },
  ];

  if (isKeyboardOpen) return null;

  return (
    <nav style={{
      position: 'fixed',
      bottom: '-15px',
      left: '5%',
      right: '5%',
      display: 'flex',
      justifyContent: 'space-around',
      alignItems: 'center',
      pointerEvents: 'none', 
      zIndex: 1000
    }}>
      {links.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link 
            key={link.href} 
            href={link.href}
            style={{
              pointerEvents: 'auto', 
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'transparent',
              textDecoration: 'none',
              transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              transform: isActive ? 'translateY(-10px) scale(1.1)' : 'none',
              fontSize: '1.8rem',
              filter: isActive 
                ? 'drop-shadow(0px 8px 12px rgba(123, 44, 191, 0.6))' 
                : 'drop-shadow(0px 4px 6px rgba(0,0,0,0.5)) grayscale(100%) opacity(0.7)'
            }}
          >
            {link.icon}
          </Link>
        );
      })}
    </nav>
  );
}
