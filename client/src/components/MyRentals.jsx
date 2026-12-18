import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useApp } from '../store.jsx';
import { fmt, RENTAL_STATUS } from '../constants.js';

// Suivi des demandes de location du client : devis du vendeur, acceptation ou annulation.
export default function MyRentals() {
  const { notify } = useApp();
  const [list, setList] = useState(null);
  const load = () => api('/rentals/mine').then(setList).catch(() => setList([]));
  useEffect(() => { load(); }, []);
  if (!list?.length) return null;
  const act = async (id, status) => {
    try { await api(`/rentals/${id}/status`, { method: 'POST', body: { status } }); notify(status === 'acceptee' ? 'Devis accepté' : 'Demande annulée'); load(); }
    catch { notify('Action impossible'); }
  };
  return (
    <>
      <h2>Mes locations</h2>
      {list.map((r) => (
        <div className="order" key={r.id}>
          <div className="oh"><b>{r.products?.name}</b><span className={`st rent-${r.status}`}>{RENTAL_STATUS[r.status]}</span></div>
          <small>Du {new Date(r.start_date).toLocaleDateString('fr-FR')} · {r.days} jour{r.days > 1 ? 's' : ''} · {r.place}</small>
          <div className="sum total"><span>{r.quote_pi ? 'Devis du vendeur' : 'Estimation indicative'}</span><b>{fmt(r.quote_pi || r.estimate_pi)}</b></div>
          {r.seller_note && <p className="muted">Vendeur : {r.seller_note}</p>}
          {r.status === 'devis_envoye' && (
            <div className="two">
              <button className="btn sm" onClick={() => act(r.id, 'acceptee')}>Accepter le devis</button>
              <button className="btn sm ghost" onClick={() => act(r.id, 'annulee')}>Refuser</button>
            </div>
          )}
          {r.status === 'demandee' && <button className="btn sm ghost" onClick={() => act(r.id, 'annulee')}>Annuler la demande</button>}
          {r.status === 'acceptee' && <p className="muted">Location confirmée : le vendeur vous contacte pour la remise de la machine et le règlement.</p>}
        </div>
      ))}
    </>
  );
}
