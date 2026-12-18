// Calculs de prix et de stock du module vivriers. Fonctions pures : aucune dépendance base de données.
// Le serveur est seul juge des montants ; le navigateur ne fait qu'afficher.

export const round7 = (n) => Math.round(n * 1e7) / 1e7;

export const SALE_MODES = ['kilogramme', 'gramme', 'litre', 'piece', 'botte', 'tas', 'sachet', 'filet', 'panier', 'sac', 'carton', 'caisse', 'lot'];
export const UNITS = ['kg', 'g', 'litre', 'piece', 'botte', 'tas', 'sachet', 'filet', 'panier', 'sac', 'carton', 'caisse', 'lot'];
export const PRICING_MODES = ['fixe', 'poids_variable'];

const FACTORS = { g: ['poids', 1], kg: ['poids', 1000], ml: ['volume', 1], litre: ['volume', 1000] };

// Conversion g <-> kg et ml <-> litre ; toute autre unité n'est convertible qu'en elle-même.
export function convertQty(qty, from, to) {
  if (from === to) return Number(qty);
  const a = FACTORS[from];
  const b = FACTORS[to];
  if (!a || !b || a[0] !== b[0]) throw new Error('conversion_impossible');
  return (Number(qty) * a[1]) / b[1];
}

// Prix unitaire x quantité = montant. qtyUnit/priceUnit permettent ex. 500 g à 4 π/kg = 2 π.
export function amount(unitPrice, qty, qtyUnit, priceUnit) {
  return round7(Number(unitPrice) * convertQty(qty, qtyUnit || priceUnit, priceUnit));
}

// Quantité de stock consommée par UN conditionnement, dans l'unité du produit.
export function packagingBaseQty(unit, { base_qty, reference_weight_g }) {
  if (Number(base_qty) > 0) return Number(base_qty);
  if (Number(reference_weight_g) > 0 && (unit === 'kg' || unit === 'g')) {
    return convertQty(reference_weight_g, 'g', unit);
  }
  return null;
}

// Prix d'un conditionnement : prix explicite, sinon prix unitaire x quantité consommée.
export function packagingPrice(product, pack) {
  if (pack.price_pi != null && Number(pack.price_pi) > 0) return round7(Number(pack.price_pi));
  return round7(Number(product.price_pi) * Number(pack.base_qty));
}

export const priceExpired = (validUntil, now = new Date()) => !!validUntil && new Date(validUntil) < now;

const near = (x) => Math.abs(x - Math.round(x)) < 1e-6;

// Quantité libre (sans conditionnement) : minimum et pas respectés.
export function checkFreeQty(product, qty) {
  const q = Number(qty);
  const min = Number(product.min_qty) || 0;
  const step = Number(product.step_qty) || 0;
  if (!(q > 0) || q < min) return 'quantite_minimale';
  if (step > 0 && !near(q / step)) return 'quantite_invalide';
  return null;
}

// Nombre de conditionnements : entier de 1 à 99.
export const checkPackCount = (n) => (Number.isInteger(Number(n)) && Number(n) >= 1 && Number(n) <= 99 ? null : 'quantite_invalide');

/**
 * Ligne de commande calculée côté serveur.
 * - pack : conditionnement choisi (quantity = nombre de conditionnements)
 * - sinon quantité libre dans l'unité du produit
 * - poids variable : montant non définitif (weigh_status = 'a_peser'), stock réservé sur la quantité demandée
 */
export function buildLine(product, pack, quantity, promoPercent = 0) {
  const k = 1 - Number(promoPercent || 0) / 100;
  const variable = product.pricing_mode === 'poids_variable';
  if (variable && pack) return { error: 'conditionnement_interdit' };

  if (pack) {
    const err = checkPackCount(quantity);
    if (err) return { error: err };
    const base = Number(pack.base_qty);
    const unit = round7(packagingPrice(product, pack) * k);
    const qty = Number(quantity);
    return {
      unit_price: unit, quantity: qty, total: round7(unit * qty), stock_qty: round7(base * qty),
      weigh_status: 'fixe', packaging_label: pack.label, reference_weight_g: pack.reference_weight_g ?? null
    };
  }
  const err = checkFreeQty(product, quantity);
  if (err) return { error: err };
  const unit = round7(Number(product.price_pi) * k);
  const qty = Number(quantity);
  return {
    unit_price: unit, quantity: qty, total: variable ? 0 : round7(unit * qty), stock_qty: qty,
    weigh_status: variable ? 'a_peser' : 'fixe', requested_qty: variable ? qty : null,
    packaging_label: null, reference_weight_g: null
  };
}

// Pesée : le vendeur donne le poids exact (en g, kg, ml ou litre) ; montant final = prix unitaire x poids converti.
export function weighLine(item, weight, weightUnit) {
  const w = Number(weight);
  if (!(w > 0)) return { error: 'poids_invalide' };
  let qty;
  try { qty = convertQty(w, weightUnit || item.unit, item.unit); } catch { return { error: 'unite_incompatible' }; }
  qty = Math.round(qty * 1000) / 1000;
  if (!(qty > 0)) return { error: 'poids_invalide' };
  return { qty, total: round7(Number(item.unit_price_pi) * qty) };
}

/* ===== BioMarket : rayons, vente / location de machines ===== */
export const SECTIONS = ['vivriers', 'bio', 'engrais', 'machines'];
export const LISTINGS = ['vente', 'location', 'les_deux'];
export const canSell = (p) => (p.listing || 'vente') !== 'location';
export const canRent = (p) => p.listing === 'location' || p.listing === 'les_deux';
export const RENTAL_STATUS = ['demandee', 'devis_envoye', 'acceptee', 'refusee', 'annulee', 'terminee'];
// Transitions autorisées côté personnel (vendeur / admin) et côté client.
export const RENTAL_STAFF_FLOW = { demandee: ['devis_envoye', 'acceptee', 'refusee'], devis_envoye: ['acceptee', 'refusee'], acceptee: ['terminee', 'refusee'] };
export const RENTAL_CLIENT_FLOW = { demandee: ['annulee'], devis_envoye: ['acceptee', 'annulee'], acceptee: ['annulee'] };

// Estimation de location : prix par jour x nombre de jours. La caution est indiquée à part.
export const rentalEstimate = (product, days) => round7(Number(product.rent_price_pi) * Number(days));

// Valide une demande de location. Le serveur calcule l'estimation ; le navigateur n'envoie ni prix ni total.
export function cleanRental(b = {}, today = new Date()) {
  const days = Number(b.days);
  if (!Number.isInteger(days) || days < 1 || days > 90) return { error: 'duree_invalide' };
  const start = String(b.start_date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || Number.isNaN(Date.parse(start))) return { error: 'date_invalide' };
  const t0 = new Date(today.toISOString().slice(0, 10));
  const d = new Date(start);
  if (d < t0 || d - t0 > 366 * 864e5) return { error: 'date_invalide' };
  const place = String(b.place || '').trim();
  if (place.length < 3 || place.length > 200) return { error: 'lieu_invalide' };
  const phone = String(b.phone || '').trim();
  if (phone && !/^[0-9+() .-]{6,30}$/.test(phone)) return { error: 'telephone_invalide' };
  const note = String(b.note || '').trim().slice(0, 500);
  return { value: { start_date: start, days, place, phone: phone || null, note: note || null } };
}
