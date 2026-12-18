import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { SECTIONS } from '../constants.js';
import ProductCard from '../components/ProductCard.jsx';

const DEFAULT_HOOKS = [
  { id: 'd1', kind: 'accroche', title: 'Du champ à votre porte', body: 'Vivriers, produits bio, engrais naturels et machines : tout l\'agricole au même endroit.', image_url: '/photos/esplanade-arbre.jpg', link: '/categories' },
  { id: 'd2', kind: 'pensee', title: 'La terre rend toujours ce qu\'on lui donne.' }
];

function Row({ title, list, to, mode }) {
  if (!list?.length) return null;
  return (
    <section>
      <div className="sech"><h3>{title}</h3>{to && <Link to={to}>Voir tout ›</Link>}</div>
      <div className="row">{list.map((p) => <ProductCard key={p.id} p={p} mode={mode} />)}</div>
    </section>
  );
}

// L'Esplanade : première page de BioMarket. Vitrine et marketing de tous les rayons.
export default function Esplanade() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState(false);
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const [pi, setPi] = useState(0);
  const [shopSec, setShopSec] = useState('');
  const nav = useNavigate();
  useEffect(() => { api('/esplanade').then(setD).catch(() => { setErr(true); setD({ featured: [], promos: [], rentals: [], sections: {}, shops: [], marketing: [] }); }); }, []);

  const mk = d?.marketing?.length ? d.marketing : DEFAULT_HOOKS;
  const hooks = mk.filter((m) => m.kind === 'accroche' && m.image_url);
  const quotes = mk.filter((m) => m.kind === 'pensee');
  const promoPosts = mk.filter((m) => m.kind === 'promo');
  useEffect(() => {
    const t = setInterval(() => { setI((x) => x + 1); setPi((x) => x + 1); }, 4500);
    return () => clearInterval(t);
  }, []);
  const hook = hooks.length ? hooks[i % hooks.length] : DEFAULT_HOOKS[0];
  const quote = quotes.length ? quotes[pi % quotes.length] : null;
  const shops = (d?.shops || []).filter((s) => !shopSec || s.sections?.includes(shopSec));

  return (
    <>
      <form className="search" onSubmit={(e) => { e.preventDefault(); nav(`/categories?q=${encodeURIComponent(q)}`); }}>
        <span className="sic">🔍</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit, une machine…" aria-label="Rechercher" />
      </form>

      <Link to={hook.link || '/categories'} className="banner hook" key={hook.id} style={{ backgroundImage: `linear-gradient(100deg, rgba(30,40,12,.78) 0%, rgba(30,40,12,.35) 60%, rgba(30,40,12,.05) 100%), url(${hook.image_url})` }}>
        <small className="kick">L'Esplanade</small>
        <strong>{hook.title}</strong>
        {hook.body && <span>{hook.body}</span>}
      </Link>
      {hooks.length > 1 && <div className="dots">{hooks.map((h, k) => <i key={h.id} className={k === i % hooks.length ? 'on' : ''} />)}</div>}

      <div className="tiles">
        {Object.entries(SECTIONS).map(([k, s]) => (
          <Link key={k} to={`/categories?s=${k}`} className="tile" style={{ '--ac': s.ac, backgroundImage: `linear-gradient(0deg, rgba(8,20,14,.85) 0%, rgba(8,20,14,.05) 65%), url(${s.img})` }}>
            <b>{s.full}</b><small>{s.hint}</small>
          </Link>
        ))}
      </div>
      <div className="duo">
        <Link to="/categories?s=machines&l=vente" className="duoc"><i>🛒</i><b>Acheter une machine</b><small>Tracteurs, outils, pompes…</small></Link>
        <Link to="/categories?s=machines&l=location" className="duoc alt"><i>🔑</i><b>Louer une machine</b><small>À la journée, avec devis</small></Link>
      </div>

      {quote && <blockquote className="pensee" key={quote.id}>“{quote.title}”<cite>— BioMarket</cite></blockquote>}

      {!d && <div className="skelrow">{[0, 1, 2, 3].map((k) => <div className="skel" key={k}><i /><i /><i /></div>)}</div>}
      {err && <p className="notice">Impossible de charger les produits. Vérifiez votre connexion.</p>}
      {d && (
        <>
          {promoPosts.length > 0 && (
            <section>
              <h3>📣 À ne pas manquer</h3>
              <div className="row promos">{promoPosts.map((m) => (
                <Link key={m.id} to={m.link || '/categories'} className="mpost" style={m.image_url ? { backgroundImage: `linear-gradient(0deg, rgba(30,40,12,.8), rgba(30,40,12,.05) 70%), url(${m.image_url})` } : undefined}>
                  <b>{m.title}</b>{m.body && <small>{m.body}</small>}
                </Link>
              ))}</div>
            </section>
          )}
          <Row title="⭐ À la une" list={d.featured} to="/categories?featured=true" />
          <Row title="🔥 Promotions" list={d.promos} />
          <Row title="🔑 Machines à louer" mode="rent" list={d.rentals} to="/categories?s=machines&l=location" />
          {Object.entries(SECTIONS).map(([k, s]) => <Row key={k} title={`${s.icon} ${s.name}`} list={d.sections?.[k]} to={`/categories?s=${k}`} />)}
          {d.shops?.length > 0 && (
            <section>
              <h3>🏪 Nos boutiques</h3>
              <div className="chips">
                <button className={!shopSec ? 'on' : ''} onClick={() => setShopSec('')}>Toutes</button>
                {Object.entries(SECTIONS).map(([k, s]) => <button key={k} className={shopSec === k ? 'on' : ''} onClick={() => setShopSec(k)}>{s.icon} {s.name}</button>)}
              </div>
              <div className="shops">
                {shops.map((s) => <Link key={s.id} to={`/categories?shop=${s.id}`} className="shop"><b>{s.shop_name}</b><small>{s.city || 'Côte d\'Ivoire'}</small></Link>)}
                {!shops.length && <p className="muted">Aucune boutique dans ce rayon pour le moment.</p>}
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
