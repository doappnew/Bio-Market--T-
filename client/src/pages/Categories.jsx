import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import { SECTIONS } from '../constants.js';

// Page d'un rayon (ou recherche / sélection). Les machines ont deux onglets séparés : À acheter / À louer.
export default function Categories() {
  const [sp, setSp] = useSearchParams();
  const c = sp.get('c') || '';
  const q = sp.get('q') || '';
  const sec = SECTIONS[sp.get('s')] ? sp.get('s') : '';
  const isMach = sec === 'machines';
  const listing = isMach ? (sp.get('l') === 'location' ? 'location' : 'vente') : (sp.get('l') || '');
  const shop = sp.get('shop') || '';
  const featured = sp.get('featured') || '';
  const [cats, setCats] = useState([]);
  const [list, setList] = useState(null);
  const [sort, setSort] = useState('recent');
  const [shops, setShops] = useState([]);
  const [qq, setQq] = useState(q);
  const X = SECTIONS[sec];

  useEffect(() => { api('/categories').then(setCats).catch(() => {}); }, []);
  useEffect(() => { setShops([]); if (sec) api('/shops?section=' + sec).then(setShops).catch(() => {}); }, [sec]);
  useEffect(() => { setQq(q); }, [q]);
  useEffect(() => {
    setList(null);
    const p = new URLSearchParams({ sort, ...(c && { category: c }), ...(q && { q }), ...(sec && { section: sec }), ...(listing && { listing }), ...(shop && { shop }), ...(featured && { featured }) });
    api('/products?' + p).then(setList).catch(() => setList([]));
  }, [c, q, sec, listing, shop, featured, sort]);

  const go = (extra) => setSp({ ...(sec && { s: sec }), ...(isMach && listing && { l: listing }), ...extra });
  const mode = isMach ? (listing === 'location' ? 'rent' : 'buy') : undefined;

  return (
    <div className="rayon" style={X ? { '--ac': X.ac } : undefined}>
      {X ? (
        <div className="rhero" style={{ backgroundImage: `linear-gradient(100deg, rgba(8,20,14,.82) 0%, rgba(8,20,14,.45) 60%, rgba(8,20,14,.1) 100%), url(${X.img})` }}>
          <small>Rayon</small>
          <h2>{X.full}</h2>
          <p>{X.hint}</p>
        </div>
      ) : <h2 className="ptitle">{q ? 'Recherche' : featured ? 'À la une' : shop ? 'Boutique' : 'Tous les produits'}</h2>}

      <form className="search" onSubmit={(e) => { e.preventDefault(); setSp({ ...(sec && { s: sec }), ...(qq && { q: qq }) }); }}>
        <span className="sic">🔍</span>
        <input value={qq} onChange={(e) => setQq(e.target.value)} placeholder={X ? `Rechercher dans ${X.full.toLowerCase()}` : 'Rechercher un produit, une machine…'} aria-label="Rechercher" />
      </form>

      {isMach && (
        <div className="seg" role="tablist">
          <button role="tab" aria-selected={listing === 'vente'} className={listing === 'vente' ? 'on' : ''} onClick={() => go({ l: 'vente' })}>🛒 À acheter</button>
          <button role="tab" aria-selected={listing === 'location'} className={listing === 'location' ? 'on' : ''} onClick={() => go({ l: 'location' })}>🔑 À louer</button>
        </div>
      )}
      {isMach && listing === 'location' && <p className="hint">Louez à la journée : choisissez une machine, indiquez vos dates et recevez un devis du vendeur.</p>}

      {sec && (
        <div className="chips">
          <button className={!c ? 'on' : ''} onClick={() => go({})}>Tout</button>
          {cats.filter((x) => x.section === sec).map((x) => (
            <button key={x.id} className={c === x.slug ? 'on' : ''} onClick={() => go({ c: x.slug })}>{x.icon} {x.name}</button>
          ))}
        </div>
      )}
      {sec && shops.length > 0 && (
        <div className="chips shopchips"><span className="muted">🏪</span>
          {shops.map((x) => <button key={x.id} className={shop === x.id ? 'on' : ''} onClick={() => go({ shop: x.id })}>{x.shop_name}</button>)}
        </div>
      )}
      {(shop || featured || q) && <p className="muted">{shop ? 'Produits de cette boutique' : featured ? 'Sélection à la une' : `Résultats pour « ${q} »`} · <button className="linkb" onClick={() => setSp(sec ? { s: sec } : {})}>Tout afficher</button></p>}

      <div className="rcount">
        <span>{list ? `${list.length} ${list.length > 1 ? 'résultats' : 'résultat'}` : 'Chargement…'}</span>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Trier">
          <option value="recent">Plus récents</option>
          <option value="price">Prix croissant</option>
        </select>
      </div>
      {list === null && <div className="skelrow">{[0, 1, 2, 3].map((i) => <div className="skel" key={i}><i /><i /><i /></div>)}</div>}
      <div className="grid">{(list || []).map((p) => <ProductCard key={p.id} p={p} mode={mode} />)}</div>
      {list && !list.length && <p className="muted center">Aucun produit trouvé.</p>}

      {sec && (
        <Link to="/vendeur" className="sellcta">
          <b>{isMach ? 'Vous avez une machine ?' : 'Vous produisez ou vendez ?'}</b>
          <span>{isMach ? 'Mettez-la en vente ou en location sur BioMarket' : 'Ouvrez votre boutique sur BioMarket'} ›</span>
        </Link>
      )}
    </div>
  );
}
