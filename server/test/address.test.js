import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanAddress, normalizePhone } from '../address.js';
import { CI } from '../ci.js';

const ok = { name: 'Awa Koffi', phone: '+225 07 08 09 10 11', departement: 'Abidjan', commune: 'Cocody', quartier: 'Angré', repere: 'Derrière la pharmacie centrale' };

test('14 districts ivoiriens, Abidjan et ses communes', () => {
  assert.equal(Object.keys(CI).length, 14);
  assert.ok(CI.Abidjan.includes('Yopougon') && CI.Abidjan.includes('Cocody'));
});
test('téléphones ivoiriens', () => {
  assert.equal(normalizePhone('0708091011'), '+2250708091011');
  assert.equal(normalizePhone('+225 05 44 55 66 77'), '+2250544556677');
  assert.equal(normalizePhone('00225 27 22 33 44 55'), '+2252722334455');
  assert.equal(normalizePhone('97000000'), null);
  assert.equal(normalizePhone('0397000000'), null);
  assert.equal(normalizePhone('abc'), null);
});
test('adresse valide', () => {
  const r = cleanAddress(ok);
  assert.ok(r.address); assert.equal(r.address.commune, 'Cocody'); assert.equal(r.address.city, 'Cocody'); assert.equal(r.address.pays, "Côte d'Ivoire");
});
test('commune hors district refusée', () => {
  assert.equal(cleanAddress({ ...ok, commune: 'Korhogo' }).error, 'adresse_commune');
});
test('autre localité acceptée', () => {
  assert.ok(cleanAddress({ ...ok, departement: 'Zanzan', commune: 'Autre localité (à préciser)' }).address);
});
test('champs obligatoires', () => {
  assert.equal(cleanAddress({ ...ok, name: '' }).error, 'adresse_nom');
  assert.equal(cleanAddress({ ...ok, phone: '1' }).error, 'adresse_telephone');
  assert.equal(cleanAddress({ ...ok, quartier: '' }).error, 'adresse_quartier');
  assert.equal(cleanAddress({ ...ok, repere: 'a' }).error, 'adresse_repere');
  assert.equal(cleanAddress({ ...ok, departement: 'Paris' }).error, 'adresse_departement');
  assert.equal(cleanAddress(null).error, 'adresse_requise');
});
test('GPS facultatif et nettoyage', () => {
  const r = cleanAddress({ ...ok, lat: 6.3654321, lng: 2.4183456, repere: '<b>Près</b> du marché' });
  assert.equal(r.address.lat, 6.365432); assert.ok(!r.address.repere.includes('<'));
  assert.equal(cleanAddress({ ...ok, lat: 999, lng: 1 }).address.lat, undefined);
});

import { periodKeys, periodOf } from '../periods.js';
test('périodes mensuelles et semestrielles', () => {
  const now = new Date('2026-12-10T10:00:00Z');
  const m = periodKeys('month', now); assert.equal(m.length, 12); assert.equal(m.at(-1), '2026-12'); assert.equal(m[0], '2026-01');
  const s = periodKeys('semester', now); assert.deepEqual(s.slice(-2), ['2026-S1', '2026-S2']); assert.equal(s[0], '2024-S1');
  assert.equal(periodOf('semester', '2026-03-01T00:00:00Z'), '2026-S1');
  assert.equal(periodOf('month', '2026-03-01T00:00:00Z'), '2026-03');
});
