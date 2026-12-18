import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import { SECTIONS } from '../constants.js';

export default function Categories() {
  const [sp, setSp] = useSearchParams();
  const c = sp.get('c') || '';
  const q = sp.get('q') || '';
  const sec = sp.get('s') || '';
  const listing = sp.get('l') || '';
  const shop = sp.get('shop') || '';
  const featured = sp.get('featured') || '';
  const [cats, setCats] = useState([]);
  const [list, setList] = useState(null);
  const [sort, setSort] = useState('recent');
  const [wholesale, setWholesale] = useState(false);
  const [shops, setShops] = useState([]);
  useEffect(() => { setShops([]); if (sec) api('/shops?section=' + sec).then(setShops).catch(() => {}); }, [sec]);

  useEffect(() => { api('/categories').then(setCats).catch(() => {}); }, []);
  useEffect(() => {
    setList(null);
    const p = new URLSearchParams({ sort, ...(c && { category: c }), ...(q && { q }), ...(sec && { section: sec }), ...(listing && { listing }), ...(shop && { shop }), ...(featured && { featured }), ...(wholesale && { wholesale: 'true' }) });
    api('/products?' + p).then(setList).catch(() => setList([]));
  }, [c, q, sec, listing, shop, featured, sort, wholesale]);

  return (
    <>
      <div className="chips rayonchips">
        <button className={!sec ? 'on' : ''} onClick={() => setSp({})}>Tout</button>
        {Object.entries(SECTIONS).map(([k, x]) => (
          <button key={k} className={sec === k ? 'on' : ''} onClick={() => setSp({ s: k })}>{x.icon} {x.name}</button>
        ))}
      </div>
      {sec && (
        <div className="chips">
          <button className={!c ? 'on' : ''} onClick={() => setSp({ s: sec })}>Toutes</button>
          {cats.filter((x) => x.section === sec).map((x) => (
            <button key={x.id} className={c === x.slug ? 'on' : ''} onClick={() => setSp({ s: sec, c: x.slug })}>{x.icon} {x.name}</button>
          ))}
        </div>
      )}
      {sec === 'machines' && (
        <div className="chips">
          <button className={!listing ? 'on' : ''} onClick={() => setSp({ s: sec, ...(c && { c }) })}>Achat et location</button>
          <button className={listing === 'vente' ? 'on' : ''} onClick={() => setSp({ s: sec, l: 'vente', ...(c && { c }) })}>À acheter</button>
          <button className={listing === 'location' ? 'on' : ''} onClick={() => setSp({ s: sec, l: 'location', ...(c && { c }) })}>À louer</button>
        </div>
      )}
      {sec && shops.length > 0 && (
        <div className="chips shopchips"><span className="muted">🏪 Boutiques :</span>
          {shops.map((x) => <button key={x.id} className={shop === x.id ? 'on' : ''} onClick={() => setSp({ s: sec, shop: x.id })}>{x.shop_name}</button>)}
        </div>
      )}
      {(shop || featured) && <p className="muted">{shop ? 'Produits de cette boutique' : 'Sélection à la une'} · <button className="linkb" onClick={() => setSp({})}>Tout afficher</button></p>}
      <div className="filters">
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Trier">
          <option value="recent">Plus récents</option>
          <option value="price">Prix croissant</option>
        </select>
        <label><input type="checkbox" checked={wholesale} onChange={(e) => setWholesale(e.target.checked)} /> Gros uniquement</label>
      </div>
      {q && <p className="muted">Résultats pour « {q} »</p>}
      {list === null && <p className="muted">Chargement…</p>}
      <div className="grid">{(list || []).map((p) => <ProductCard key={p.id} p={p} />)}</div>
      {list && !list.length && <p className="muted">Aucun produit trouvé.</p>}
    </>
  );
}
