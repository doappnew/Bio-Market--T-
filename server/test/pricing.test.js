import test from 'node:test';
import assert from 'node:assert/strict';
import { convertQty, amount, packagingBaseQty, packagingPrice, buildLine, weighLine, checkFreeQty, priceExpired } from '../pricing.js';

const tomate = { price_pi: 4, unit: 'kg', min_qty: 0.25, step_qty: 0.25, pricing_mode: 'fixe' };

test('exemples du cahier des charges : 4 π/kg', () => {
  assert.equal(amount(4, 500, 'g', 'kg'), 2);
  assert.equal(amount(4, 2, 'kg', 'kg'), 8);
  assert.equal(amount(4, 250, 'g', 'kg'), 1);
});

test('conversions g/kg et ml/litre, refus des unités incompatibles', () => {
  assert.equal(convertQty(1500, 'g', 'kg'), 1.5);
  assert.equal(convertQty(2, 'kg', 'g'), 2000);
  assert.equal(convertQty(500, 'ml', 'litre'), 0.5);
  assert.throws(() => convertQty(1, 'kg', 'litre'));
});

test('conditionnement : prix automatique = prix unitaire x quantité', () => {
  const p250 = { label: '250 g', base_qty: 0.25 };
  assert.equal(packagingPrice(tomate, p250), 1);
  assert.equal(packagingPrice(tomate, { label: 'tas', base_qty: 0.3, price_pi: 1.5 }), 1.5); // prix fixé par le vendeur
});

test('poids de référence converti en quantité de stock', () => {
  assert.equal(packagingBaseQty('kg', { reference_weight_g: 250 }), 0.25);
  assert.equal(packagingBaseQty('g', { reference_weight_g: 250 }), 250);
  assert.equal(packagingBaseQty('piece', { reference_weight_g: 250 }), null);
});

test('ligne préconditionnée : montant et stock consommé', () => {
  const l = buildLine(tomate, { label: '500 g', base_qty: 0.5 }, 3);
  assert.equal(l.total, 6);
  assert.equal(l.stock_qty, 1.5);
  assert.equal(l.weigh_status, 'fixe');
});

test('promotion appliquée sur le prix unitaire', () => {
  const l = buildLine(tomate, null, 2, 25);
  assert.equal(l.unit_price, 3);
  assert.equal(l.total, 6);
});

test('stock 100 kg, achat de 2 kg => 98 kg', () => {
  const l = buildLine(tomate, null, 2);
  assert.equal(100 - l.stock_qty, 98);
});

test('quantités invalides refusées', () => {
  assert.equal(buildLine(tomate, null, 0.1).error, 'quantite_minimale');
  assert.equal(buildLine(tomate, null, 0.3).error, 'quantite_invalide');
  assert.equal(buildLine(tomate, { label: 'x', base_qty: 1 }, 1.5).error, 'quantite_invalide');
  assert.equal(buildLine(tomate, { label: 'x', base_qty: 1 }, 0).error, 'quantite_invalide');
  assert.equal(checkFreeQty(tomate, -1), 'quantite_minimale');
});

test('poids variable : aucun montant définitif avant la pesée', () => {
  const v = { ...tomate, pricing_mode: 'poids_variable' };
  const l = buildLine(v, null, 2);
  assert.equal(l.weigh_status, 'a_peser');
  assert.equal(l.total, 0);
  assert.equal(l.requested_qty, 2);
  assert.equal(buildLine(v, { label: '1 kg', base_qty: 1 }, 1).error, 'conditionnement_interdit');
});

test('pesée : montant final selon le poids exact, en g ou en kg', () => {
  const item = { unit: 'kg', unit_price_pi: 4 };
  assert.deepEqual(weighLine(item, 1850, 'g'), { qty: 1.85, total: 7.4 });
  assert.deepEqual(weighLine(item, 2, 'kg'), { qty: 2, total: 8 });
  assert.equal(weighLine(item, 0, 'kg').error, 'poids_invalide');
  assert.equal(weighLine(item, 1, 'litre').error, 'unite_incompatible');
});

test('validité du prix', () => {
  const now = new Date('2026-12-08T12:00:00Z');
  assert.equal(priceExpired(null, now), false);
  assert.equal(priceExpired('2026-12-07T00:00:00Z', now), true);
  assert.equal(priceExpired('2026-12-09T00:00:00Z', now), false);
});

import { cleanRental, rentalEstimate, canSell, canRent, SECTIONS } from '../pricing.js';

test('rayons BioMarket', () => assert.deepEqual(SECTIONS, ['vivriers', 'bio', 'engrais', 'machines']));

test('vente et location : une machine en location seule ne s\'achète pas', () => {
  assert.equal(canSell({ listing: 'location' }), false);
  assert.equal(canSell({ listing: 'les_deux' }), true);
  assert.equal(canSell({}), true);
  assert.equal(canRent({ listing: 'vente' }), false);
  assert.equal(canRent({ listing: 'location' }), true);
  assert.equal(canRent({ listing: 'les_deux' }), true);
});

test('estimation de location = prix par jour x jours, calculée par le serveur', () => {
  assert.equal(rentalEstimate({ rent_price_pi: 1.5 }, 4), 6);
  assert.equal(rentalEstimate({ rent_price_pi: 0.1 }, 3), 0.3);
});

test('demande de location : validation des champs', () => {
  const today = new Date('2026-12-18T10:00:00Z');
  const ok = { start_date: '2026-12-20', days: 3, place: 'Parakou, champ de maïs', phone: '+229 01 23 45 67' };
  assert.deepEqual(cleanRental(ok, today).value, { start_date: '2026-12-20', days: 3, place: 'Parakou, champ de maïs', phone: '+229 01 23 45 67', note: null });
  assert.equal(cleanRental({ ...ok, start_date: '2026-12-17' }, today).error, 'date_invalide');
  assert.equal(cleanRental({ ...ok, start_date: '2028-12-20' }, today).error, 'date_invalide');
  assert.equal(cleanRental({ ...ok, start_date: 'demain' }, today).error, 'date_invalide');
  assert.equal(cleanRental({ ...ok, days: 0 }, today).error, 'duree_invalide');
  assert.equal(cleanRental({ ...ok, days: 91 }, today).error, 'duree_invalide');
  assert.equal(cleanRental({ ...ok, days: 1.5 }, today).error, 'duree_invalide');
  assert.equal(cleanRental({ ...ok, place: 'ab' }, today).error, 'lieu_invalide');
  assert.equal(cleanRental({ ...ok, phone: 'abc' }, today).error, 'telephone_invalide');
  assert.equal(cleanRental({ ...ok, start_date: '2026-12-18' }, today).value.days, 3); // aujourd'hui est accepté
});
