import { useEffect } from'react';
import { useLocation } from'react-router-dom';

/**
 * Scroll window to top when route (pathname) changes,
 * so every new page starts at the top.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
