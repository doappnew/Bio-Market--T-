import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useApp } from '../store.jsx';
import ImagePicker from './ImagePicker.jsx';

const KINDS = { accroche: 'Accroche (bannière)', pensee: 'Pensée marketing', promo: 'Mise en avant' };
const EMPTY = { kind: 'accroche', title: '', body: '', image_url: '', link: '/categories', position: 10 };

// Admin : publier les accroches, pensées et mises en avant affichées sur l'Esplanade.
export default function MarketingAdmin() {
  const { notify } = useApp();
  const [list, setList] = useState([]);
  const [f, setF] = useState(EMPTY);
  const load = () => api('/admin/marketing').then(setList).catch(() => {});
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const add = async (e) => {
    e.preventDefault();
    try { await api('/admin/marketing', { method: 'POST', body: f }); setF(EMPTY); notify('Publié sur l\'Esplanade'); load(); }
    catch { notify('Vérifiez le titre, le lien (ex. /categories?s=bio) et la photo'); }
  };
  const toggle = async (m) => { await api('/admin/marketing/' + m.id, { method: 'PATCH', body: { active: !m.active } }); load(); };
  const del = async (m) => { await api('/admin/marketing/' + m.id, { method: 'DELETE' }); load(); };
  return (
    <>
      <h3>📣 Marketing de l'Esplanade</h3>
      <form className="form" onSubmit={add}>
        <select value={f.kind} onChange={set('kind')}>{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <input value={f.title} onChange={set('title')} placeholder="Titre / phrase d'accroche" maxLength={120} required />
        {f.kind !== 'pensee' && <>
          <input value={f.body} onChange={set('body')} placeholder="Texte court (facultatif)" maxLength={300} />
          <ImagePicker value={f.image_url} onChange={(u) => setF({ ...f, image_url: u })} label="Image" />
          <input value={f.link} onChange={set('link')} placeholder="Lien interne, ex. /categories?s=machines" />
        </>}
        <input type="number" value={f.position} onChange={set('position')} placeholder="Ordre" min="0" max="999" />
        <button className="btn">Publier</button>
      </form>
      {list.map((m) => (
        <div className="line" key={m.id}>
          <div className="li"><b>{m.title}</b><small>{KINDS[m.kind]} · ordre {m.position}{m.active ? '' : ' · masqué'}</small></div>
          <div className="lp">
            <button className="btn sm ghost" onClick={() => toggle(m)}>{m.active ? 'Masquer' : 'Afficher'}</button>
            <button className="btn sm ghost" onClick={() => del(m)}>Supprimer</button>
          </div>
        </div>
      ))}
    </>
  );
}
