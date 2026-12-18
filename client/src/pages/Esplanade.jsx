import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { SECTIONS } from '../constants.js';
import ProductCard from '../components/ProductCard.jsx';

function Row({ title, list, to }) {
  if (!list?.length) return null;
  return (
    <section>
      <div className="sech"><h3>{title}</h3>{to && <Link to={to}>Voir tout ›</Link>}</div>
      <div className="row">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  );
}

// L'Esplanade : la vitrine de BioMarket. Tout ce que l'application propose y est mis en avant.
export default function Esplanade() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => { api('/esplanade').then(setD).catch(() => { setErr(true); setD({ featured: [], promos: [], rentals: [], sections: {}, shops: [] }); }); }, []);

  return (
    <>
      <div className="espl">
        <h2>🏛️ L'Esplanade</h2>
        <p>Toute l'agriculture au même endroit : vivriers, produits bio, engrais biologiques et machines agricoles.</p>
        <div className="rayons mini">
          {Object.entries(SECTIONS).map(([k, s]) => <Link key={k} to={`/categories?s=${k}`}><span>{s.icon}</span>{s.name}</Link>)}
        </div>
      </div>
      {!d && <div className="skelrow">{[0, 1, 2, 3].map((i) => <div className="skel" key={i}><i /><i /><i /></div>)}</div>}
      {err && <p className="notice">Impossible de charger l'Esplanade. Vérifiez votre connexion.</p>}
      {d && (
        <>
          <Row title="⭐ À la une" list={d.featured} to="/categories?featured=true" />
          <Row title="🔥 Promotions" list={d.promos} />
          <Row title="🚜 Machines à louer" list={d.rentals} to="/categories?s=machines&l=location" />
          {Object.entries(SECTIONS).map(([k, s]) => <Row key={k} title={`${s.icon} ${s.name}`} list={d.sections?.[k]} to={`/categories?s=${k}`} />)}
          {d.shops?.length > 0 && (
            <section>
              <h3>🏪 Nos boutiques</h3>
              <div className="shops">
                {d.shops.map((s) => (
                  <Link key={s.id} to={`/categories?shop=${s.id}`} className="shop"><b>{s.shop_name}</b><small>{s.city || 'Bénin'}</small></Link>
                ))}
              </div>
            </section>
          )}
          {!d.featured.length && !d.promos.length && !d.rentals.length && !Object.values(d.sections || {}).some((x) => x.length) && !err && <p className="muted">Les vendeurs publient bientôt leurs produits.</p>}
        </>
      )}
    </>
  );
}
