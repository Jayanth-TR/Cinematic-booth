import React, { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function KioskWrapper({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const timeoutRef = useRef(null);

  const resetKiosk = () => {
    sessionStorage.clear();
    navigate('/');
  };

  const startTimer = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    // Don't timeout on users gallery, loading, dashboard, or print gallery
    if (
      location.pathname === '/' ||
      location.pathname === '/users' ||
      location.pathname === '/loading' ||
      location.pathname === '/dashboard' ||
      location.pathname === '/print'
    ) return;

    // Set 30 second timeout
    timeoutRef.current = setTimeout(resetKiosk, 30000);
  };

  useEffect(() => {
    const handleActivity = () => startTimer();

    // Listen for common interactions
    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('mousedown', handleActivity);
    window.addEventListener('keypress', handleActivity);
    window.addEventListener('touchstart', handleActivity);

    // Initial start
    startTimer();

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('mousedown', handleActivity);
      window.removeEventListener('keypress', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [location.pathname]);

  return <>{children}</>;
}
