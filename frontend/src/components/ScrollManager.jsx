import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Starts each page at the top, or at the section named in the URL hash. */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo(0, 0);
  }, [pathname, hash, key]);
  return null;
}
