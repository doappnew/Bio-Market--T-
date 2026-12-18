import { Link } from 'react-router-dom';
import { useApp } from '../store.jsx';
import { fmt, cartItem, UNIT_LABEL, canSell, canRent } from '../constants.js';

// mode : 'buy' (liste « À acheter »), 'rent' (liste « À louer »), sinon affichage mixte.
export default function ProductCard({ p, mode }) {
  const { addToCart } = useApp();
  const sell = canSell(p);
  const rent = canRent(p);
  const asRent = mode === 'rent' || (!mode && !sell);
  const needsChoice = p.packagings?.length > 0 || p.pricing_mode === 'poids_variable' || rent;
  const ok = p.stock > 0 && p.purchasable !== false;
  const quick = !asRent && sell && ok && !needsChoice;
  return (
    <article className="card">
      <div className="pimg">
        <Link to={`/produit/${p.id}`} className="thumb" aria-label={p.name}>
          {p.images?.[0] ? <img src={p.images[0]} alt={p.name} loading="lazy" decoding="async" /> : <span>🛒</span>}
        </Link>
        {p.promo_percent > 0 && !asRent && <em className="promo">-{p.promo_percent}%</em>}
        {rent && !mode && <em className="rentb">{sell ? 'Vente · Location' : 'À louer'}</em>}
        {mode === 'rent' && <em className="rentb">À louer</em>}
        {mode === 'buy' && <em className="rentb sale">À vendre</em>}
        {p.featured && <em className="starb">★</em>}
        {quick && <button className="addb" aria-label={`Ajouter ${p.name} au panier`} onClick={() => addToCart(cartItem(p, null, Number(p.min_qty) || 1))}>+</button>}
      </div>
      <h4>{p.name}</h4>
      <p className="price">
        {asRent ? <>{fmt(p.rent_price_pi)} <small>/ jour</small></> : <>{fmt(p.final_price_pi)} <small>/ {UNIT_LABEL[p.unit] || p.unit}</small></>}
        {!asRent && p.promo_percent > 0 && <s>{fmt(p.price_pi)}</s>}
      </p>
      {!mode && rent && sell && <p className="muted rentl">ou {fmt(p.rent_price_pi)} / jour</p>}
      {asRent ? <Link className="btn sm tl" to={`/produit/${p.id}`}>Demander un devis</Link>
      : !ok ? <span className="out">{p.stock > 0 ? 'Indisponible' : 'Épuisé'}</span>
      : !quick && <Link className="btn sm tl" to={`/produit/${p.id}`}>{rent ? 'Voir' : 'Choisir'}</Link>}
    </article>
  );
}
