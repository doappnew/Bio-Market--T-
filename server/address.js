import { CI } from './ci.js';

const txt = (v, max) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

// Numéros ivoiriens : 10 chiffres (depuis 2021 : 01, 05, 07 mobiles ; 21, 25, 27 fixes), avec ou sans +225.
export function normalizePhone(v) {
  let s = String(v ?? '').replace(/[\s.\-()]/g, '');
  s = s.replace(/^\+?225/, '').replace(/^00225/, '');
  if (!/^(01|05|07|21|25|27)\d{8}$/.test(s)) return null;
  return '+225' + s;
}

// Renvoie { address } nettoyée ou { error }. Le serveur ne fait confiance à rien venant du navigateur.
export function cleanAddress(a) {
  if (!a || typeof a !== 'object') return { error: 'adresse_requise' };
  const name = txt(a.name, 80);
  const phone = normalizePhone(a.phone);
  const whatsapp = a.whatsapp ? normalizePhone(a.whatsapp) : null;
  const departement = txt(a.departement, 40);
  const commune = txt(a.commune, 60);
  const quartier = txt(a.quartier, 80);
  const repere = txt(a.repere, 160);
  if (name.length < 2) return { error: 'adresse_nom' };
  if (!phone) return { error: 'adresse_telephone' };
  if (a.whatsapp && !whatsapp) return { error: 'adresse_telephone' };
  if (!CI[departement]) return { error: 'adresse_departement' };
  if (!CI[departement].includes(commune)) return { error: 'adresse_commune' };
  if (quartier.length < 2) return { error: 'adresse_quartier' };
  if (repere.length < 3) return { error: 'adresse_repere' };
  const lat = Number(a.lat), lng = Number(a.lng);
  const gps = Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat || lng) ? { lat: +lat.toFixed(6), lng: +lng.toFixed(6) } : null;
  return {
    address: {
      name, phone, whatsapp, pays: 'Côte d\'Ivoire', departement, commune,
      arrondissement: txt(a.arrondissement, 60), quartier, rue: txt(a.rue, 120), repere,
      instructions: txt(a.instructions, 300), ...(gps || {}),
      // champs historiques conservés pour l'affichage existant
      city: commune, neighborhood: quartier, details: repere
    }
  };
}
