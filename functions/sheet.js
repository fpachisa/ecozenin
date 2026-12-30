import { GoogleAuth } from 'google-auth-library';

const TAB = 'Registrations';
const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/spreadsheets'] });

const singaporeTime = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Singapore',
  dateStyle: 'short',
  timeStyle: 'short',
});

// The columns of the sheet, left to right. The record ID comes last and is what
// stops a retry from adding the same registration twice.
export function toRow(id, registration) {
  return [
    singaporeTime.format(registration.createdAt.toDate()),
    registration.name,
    registration.email,
    registration.productName,
    registration.purchaseDate,
    registration.warrantyExpires,
    registration.marketingOptIn ? 'Yes' : 'No',
    registration.source === 'insert' ? 'QR code' : 'Website',
    id,
  ];
}

export async function appendRegistration(sheetId, id, registration, request = (options) => auth.request(options)) {
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values`;

  const existing = await request({ url: `${base}/${TAB}!I:I` });
  if ((existing.data.values ?? []).some(([value]) => value === id)) return false;

  await request({
    // RAW keeps customer text as text: a name starting with "=" must never run
    // as a formula in a sheet full of personal data.
    url: `${base}/${TAB}!A:I:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    method: 'POST',
    data: { values: [toRow(id, registration)] },
  });
  return true;
}
