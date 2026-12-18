import { Link, useLocation } from 'react-router-dom';
import { SECTIONS } from '../constants.js';

// Barre des rayons, toujours visible sous l'en-tête : Esplanade + 4 rayons.
export default function RayonNav() {
  const { pathname, search } = useLocation();
  const s = new URLSearchParams(search).get('s') || '';
  const onCat = pathname === '/categories';
  return (
    <nav className="rnav" aria-label="Rayons">
      <Link to="/" className={pathname === '/' ? 'on' : ''}><i>🏛️</i>Esplanade</Link>
      {Object.entries(SECTIONS).map(([k, x]) => (
        <Link key={k} to={`/categories?s=${k}`} className={onCat && s === k ? 'on' : ''} style={{ '--ac': x.ac }}><i>{x.icon}</i>{x.name}</Link>
      ))}
    </nav>
  );
}
