# ecozenin.com

Static site for Ecozenin: product pages that send buyers to Amazon, support pages, and a warranty registration form. Built with Astro, hosted on Firebase.

## Run it

```sh
npm install && npm --prefix functions install
npm run dev          # site only, http://localhost:4321
npm run emulators    # built site + warranty function + Firestore, http://127.0.0.1:5050
```

The form only saves when the emulators are running. `npm run dev` forwards it to them if they are.

## Where things live

| To change | Edit |
|---|---|
| Product name, registry code, warranty length | `functions/products.json` |
| Product copy, Amazon link | `src/data/products.ts` |
| Product photos | `products/<slug>/`, imported in `src/data/products.ts` |
| Install guide (or `null` for none) | `install` in `src/data/products.ts` |
| Support email, legal name | `src/data/site.ts` |
| Page copy | `src/pages/` |
| QR code destinations | `redirects` in `firebase.json` |

## QR codes

Print `https://ecozenin.com/r/<code>` on the insert, never a page URL. Each code is a redirect in `firebase.json` and can be pointed somewhere else later without reprinting. Unknown codes fall back to the registration form.

To make the code for a new product, run `python scripts/make_qr.py <code>` (dependencies are listed at the top of the script). It writes SVG, PNG and PDF to `brand/qr/` in the same style as the existing codes and checks that the PNG scans.

## Warranty registrations

The form posts to `/api/register`, which Hosting routes to the `registerWarranty` function. It validates the submission and saves it to the `warrantyRegistrations` collection in Firestore. Browsers have no direct access to Firestore.

Firestore is the main record. The `copyRegistrationToSheet` function then adds each registration to a private Google Sheet, which is the easier place to read them. The sheet's ID goes in `functions/.env.ecozenin-rfz` (see `functions/.env.example`), and the sheet must be shared with the functions' service account as an editor. The emulators have no sheet ID, so they never write to it.

To delete a customer's data, delete it in both Firestore and the sheet. The database has delete protection and daily backups that are kept for four weeks.

Cloud Monitoring emails the owner when a registration is saved, and when saving or copying one fails. It matches the log messages in `functions/index.js`, so keep those texts and the alert policies the same. Customers get no email.

Test the functions with `npm --prefix functions test`.
