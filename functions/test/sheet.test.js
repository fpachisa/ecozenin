import test from 'node:test';
import assert from 'node:assert/strict';
import { appendRegistration, toRow } from '../sheet.js';

const registration = {
  name: '=IMPORTXML("https://example.com")',
  email: 'test@example.com',
  productName: 'Marble Vase',
  purchaseDate: '2026-12-01',
  warrantyExpires: '2027-12-01',
  marketingOptIn: false,
  source: 'insert',
  createdAt: { toDate: () => new Date('2026-12-30T17:05:00Z') },
};

function fakeSheet(ids) {
  const calls = [];
  const request = async (options) => {
    calls.push(options);
    return { data: { values: [['Record ID'], ...ids.map((id) => [id])] } };
  };
  return { calls, request };
}

test('a row has the columns of the sheet, in Singapore time', () => {
  assert.deepEqual(toRow('abc', registration), [
    '2026-12-31 01:05', registration.name, 'test@example.com', 'Marble Vase',
    '2026-12-01', '2027-12-01', 'No', 'QR code', 'abc',
  ]);
});

test('customer text is sent as plain text, never as a formula', async () => {
  const { calls, request } = fakeSheet([]);
  assert.equal(await appendRegistration('sheet', 'abc', registration, request), true);
  assert.match(calls[1].url, /valueInputOption=RAW/);
});

test('a retry does not add the same registration twice', async () => {
  const { calls, request } = fakeSheet(['abc']);
  assert.equal(await appendRegistration('sheet', 'abc', registration, request), false);
  assert.equal(calls.length, 1);
});

test('an empty sheet is not an error', async () => {
  const calls = [];
  const request = async (options) => (calls.push(options), { data: {} });
  assert.equal(await appendRegistration('sheet', 'abc', registration, request), true);
  assert.equal(calls.length, 2);
});
