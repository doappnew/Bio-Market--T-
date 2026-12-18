import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useApp } from '../store.jsx';
import { fmt, RENTAL_STATUS } from '../constants.js';

function Row({ r, reload }) {
  const { notify } = useApp();
  const [quote, setQuote] = useState(r.quote_pi ?? '');
  const [note, setNote] = useState(r.seller_note ?? '');
  const patch = async (body, ok) => {
    try { await api('/seller/rentals/' + r.id, { method: 'PATCH', body }); notify(ok); reload(); }
    catch (e) { notify(e.message === 'devis_requis' ? 'Saisissez un montant de devis' : 'Action impossible'); }
  };
  const open = ['demandee', 'devis_envoye'].includes(r.status);
  return (
    <div className="order">
      <div className="oh"><b>{r.products?.name}</b><span className={`st rent-${r.status}`}>{RENTAL_STATUS[r.status]}</span></div>
      <small>{r.users?.username} · du {new Date(r.start_date).toLocaleDateString('fr-FR')} · {r.days} j · {r.place}{r.phone ? ` · ${r.phone}` : ''}</small>
      {r.note && <p className="muted">« {r.note} »</p>}
      <div className="sum total"><span>Estimation ({fmt(r.daily_price_pi)} / jour)</span><b>{fmt(r.estimate_pi)}</b></div>
      {open && (
        <>
          <div className="two">
            <input type="number" min="0" step="0.0001" placeholder="Devis en π" value={quote} onChange={(e) => setQuote(e.target.value)} />
            <input placeholder="Message au client" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <div className="two">
            <button className="btn sm" onClick={() => patch({ quote_pi: Number(quote) || undefined, seller_note: note, status: 'devis_envoye' }, 'Devis envoyé')}>Envoyer le devis</button>
            <button className="btn sm ghost" onClick={() => patch({ seller_note: note, status: 'refusee' }, 'Demande refusée')}>Refuser</button>
          </div>
        </>
      )}
      {r.status === 'acceptee' && <button className="btn sm" onClick={() => patch({ status: 'terminee' }, 'Location clôturée')}>Marquer comme terminée</button>}
    </div>
  );
}

export default function SellerRentals() {
  const [list, setList] = useState(null);
  const load = () => api('/seller/rentals').then(setList).catch(() => setList([]));
  useEffect(() => { load(); }, []);
  if (!list?.length) return null;
  return (
    <>
      <h3>🚜 Demandes de location</h3>
      {list.map((r) => <Row key={r.id} r={r} reload={load} />)}
    </>
  );
}
