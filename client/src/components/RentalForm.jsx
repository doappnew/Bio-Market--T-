import { useState } from 'react';
import { api } from '../api.js';
import { useApp } from '../store.jsx';
import { fmt } from '../constants.js';

const today = () => new Date().toISOString().slice(0, 10);

// Demande de location : le client indique dates, durée et lieu ; le vendeur répond par un devis. Le total affiché est indicatif.
export default function RentalForm({ p }) {
  const { user, login, notify } = useApp();
  const [f, setF] = useState({ start_date: '', days: 1, place: '', phone: '', note: '' });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const days = Math.max(1, Math.min(90, Number(f.days) || 1));
  const ready = f.start_date >= today() && f.place.trim().length >= 3 && Number.isInteger(Number(f.days)) && Number(f.days) >= 1 && Number(f.days) <= 90;

  const send = async (e) => {
    e.preventDefault();
    if (!user) return login();
    setBusy(true);
    try {
      await api('/rentals', { method: 'POST', body: { product_id: p.id, ...f, days: Number(f.days) } });
      setSent(true); notify('Demande de location envoyée');
    } catch (x) {
      notify(x.message === 'trop_de_demandes' ? 'Trop de demandes en cours' : x.message === 'date_invalide' ? 'Choisissez une date à venir' : 'Vérifiez les champs de la demande');
    } finally { setBusy(false); }
  };

  if (sent) return <div className="notice ok">✅ Demande envoyée. Le vendeur vous répond avec un devis : suivez-le dans « Commandes ».</div>;
  return (
    <form className="form rental" onSubmit={send}>
      <h3>🚜 Louer cette machine</h3>
      <p className="price big">{fmt(p.rent_price_pi)} <small>par jour</small></p>
      {p.rent_deposit_pi > 0 && <p className="muted">Caution indicative : {fmt(p.rent_deposit_pi)}, précisée par le vendeur dans son devis.</p>}
      <label>Date de début<input type="date" min={today()} value={f.start_date} onChange={set('start_date')} required /></label>
      <label>Nombre de jours<input type="number" min="1" max="90" step="1" value={f.days} onChange={set('days')} required /></label>
      <input placeholder="Lieu d'utilisation (village, commune) *" value={f.place} onChange={set('place')} required minLength={3} />
      <input placeholder="Téléphone pour vous joindre" inputMode="tel" value={f.phone} onChange={set('phone')} />
      <textarea placeholder="Précisions (terrain, travail à faire, avec chauffeur ou non…)" value={f.note} onChange={set('note')} maxLength={500} />
      <div className="sum total"><span>Estimation indicative · {days} jour{days > 1 ? 's' : ''}</span><b>{fmt(Number(p.rent_price_pi) * days)}</b></div>
      <p className="muted">Ce montant n'est pas un prix final : le vendeur confirme sa disponibilité et vous envoie un devis. Vous ne payez rien à cette étape.</p>
      <button className="btn full" disabled={busy || !ready}>{user ? (busy ? 'Envoi…' : 'Envoyer la demande') : 'Connexion Pi pour envoyer'}</button>
    </form>
  );
}
