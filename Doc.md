# Warenkorb & Bezahlsystem mit Stripe – Dokumentation

Diese Datei erklärt, **was gebaut wurde**, **was jede Datei macht** und **wie du Stripe einrichtest und verbindest**.

---

## 1. Überblick – was wurde gemacht?

| Funktion | Beschreibung |
|---|---|
| **Zentraler Produktkatalog** | Alle Produkte (Schuhe im Shop und die Studio-Motion-Collection) stehen jetzt an **einer** Stelle: `lib/products.ts`. Preise werden in **Cent** gespeichert (z. B. `21999` = 219,99 €), so wie Stripe es erwartet. |
| **Warenkorb** | Ein globaler Warenkorb (React Context) speichert die Artikel im `localStorage` des Browsers. Er bleibt beim Neuladen und beim Seitenwechsel erhalten. |
| **„In den Warenkorb“-Button** | Jede Produktkarte (`Card`) in **/shop** und **/collections** hat einen Button „In den Warenkorb“. Nach dem Klick steht dort kurz „✓ Hinzugefügt“. |
| **Warenkorb-Icon in der Navbar** | Rechts in der Navbar gibt es ein Tüten-Icon mit einem schwarzen Zähler (Anzahl der Artikel). Ein Klick darauf öffnet **/cart**. |
| **Warenkorb-Seite `/cart`** | Liste aller Artikel mit Bild, Stückpreis und Zeilenpreis, Menge `+`/`−`, „Entfernen“, „Warenkorb leeren“, Zusammenfassung mit Gesamtpreis und dem Button **„Zur Kasse“**. |
| **Stripe Checkout** | „Zur Kasse“ ruft die API-Route `/api/checkout` auf. Sie erstellt eine **Stripe Checkout Session** und leitet auf die Bezahlseite von Stripe weiter (Karte, Apple Pay, Google Pay, Klarna usw. – je nachdem, was im Stripe-Dashboard aktiviert ist). |
| **Erfolgsseite `/checkout/success`** | Nach einer erfolgreichen Zahlung leitet Stripe hierher zurück. Die Seite fragt bei Stripe nach, ob wirklich bezahlt wurde, zeigt Betrag und E-Mail an und **leert dann den Warenkorb**. |
| **Abbruchseite `/checkout/cancel`** | Klickt der Kunde auf der Stripe-Seite auf „Zurück“, landet er hier. Der Warenkorb bleibt erhalten. |

### Ablauf

```
/shop oder /collections
   │  Klick auf „In den Warenkorb“
   ▼
CartProvider (localStorage)  ──►  Zähler in der Navbar zeigt die Anzahl
   │
   ▼
/cart  ── Klick auf „Zur Kasse“ ──►  POST /api/checkout  { items: [{productId, quantity}] }
                                      │  Preise werden auf dem SERVER aus lib/products.ts gelesen
                                      │  stripe.checkout.sessions.create(...)
                                      ▼
                             Stripe-Bezahlseite (checkout.stripe.com)
                              │                       │
                          bezahlt                abgebrochen
                              ▼                       ▼
        /checkout/success?session_id=cs_...     /checkout/cancel
        (Zahlung prüfen, Warenkorb leeren)      (Warenkorb bleibt)
```

### Sicherheit

- Der Browser schickt **nur Produkt-IDs und Mengen** an den Server – **niemals Preise**. Die API-Route liest Name und Preis aus `lib/products.ts`. So kann niemand im Browser den Preis manipulieren.
- Ungültige Produkt-IDs sowie Mengen unter 1 oder über 10 werden mit dem Fehler `400` abgelehnt.
- Der **geheime Stripe-Schlüssel** (`STRIPE_SECRET_KEY`) wird nur auf dem Server verwendet (`lib/stripe.ts`). Er steht in `.env.local` und landet **nicht** im Git-Repository.
- Die Erfolgsseite leert den Warenkorb nur, wenn Stripe `payment_status === "paid"` zurückgibt.

---

## 2. Neue und geänderte Dateien – kurz zusammengefasst

### Neue Dateien

| Datei | Was sie macht |
|---|---|
| `lib/products.ts` | Produktkatalog (ID, Name, Preis in Cent, Bild, Kategorie `shop`/`collections`) Währung `eur` und die maximale Menge pro Artikel (`MAX_QUANTITY_PER_ITEM`). Enthält die Hilfsfunktionen `getProductById`, `getProductsByCategory` und `formatPrice` (formatiert Cent als „219,99 €“). |
| `lib/stripe.ts` | Erstellt den Stripe-Client mit `STRIPE_SECRET_KEY` (nur auf dem Server). Fehlt der Schlüssel, gibt es eine verständliche Fehlermeldung. |
| `components/CartProvider.tsx` | Globaler Warenkorb (React Context). Der Hook `useCart()` liefert: `items`, `lines` (Artikel mit Produktdaten), `totalQuantity`, `totalInCents`, `addItem`, `removeItem`, `updateQuantity` und `clearCart`. Alles wird im `localStorage` gespeichert (Schlüssel `nike-replika-cart`). Pro Artikel sind maximal 10 Stück möglich. |
| `app/cart/page.tsx` | Die Warenkorb-Seite `/cart` mit Mengensteuerung, Zusammenfassung und „Zur Kasse“-Button (ruft `/api/checkout` auf und leitet zu Stripe weiter). |
| `app/api/checkout/route.ts` | API-Route `POST /api/checkout`. Prüft den Warenkorb, baut die Stripe-`line_items` mit den Preisen vom Server und erstellt die Checkout Session. Gibt `{ url }` zurück. Fragt eine Lieferadresse ab (DE, AT, CH); die Bezahlseite ist auf Deutsch. |
| `app/checkout/success/page.tsx` | Erfolgsseite. Lädt die Session von Stripe und zeigt Betrag und E-Mail an. |
| `app/checkout/success/ClearCart.tsx` | Kleine Client-Komponente, die den Warenkorb leert, wenn die Zahlung bestätigt ist. |
| `app/checkout/cancel/page.tsx` | Seite für abgebrochene Zahlungen (mit Link zurück zum Warenkorb). |
| `.env.example` | Vorlage für die Umgebungsvariablen (`STRIPE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`). |
| `Doc.md` | Diese Dokumentation. |

### Geänderte Dateien

| Datei | Änderung |
|---|---|
| `app/layout.tsx` | Umschließt die ganze App mit `<CartProvider>`, damit jede Seite auf den Warenkorb zugreifen kann. |
| `components/Navbar.tsx` | Ist jetzt eine Client-Komponente und zeigt **rechts** das Warenkorb-Icon mit dem Zähler (Link auf `/cart`). |
| `components/Card.tsx` | Neues optionales Prop `productId` und neuer Button „In den Warenkorb“ (fügt über `useCart().addItem` hinzu). Das bisherige Prop `onAddToCart` funktioniert weiterhin und hat Vorrang. Ein Klick auf die ganze Karte fügt nichts mehr hinzu – nur noch der Button. |
| `app/shop/page.tsx` | Nutzt jetzt die Produkte aus `lib/products.ts` (Kategorie `shop`) und übergibt `productId` an die Card. |
| `app/collections/page.tsx` | Nutzt jetzt die Produkte aus `lib/products.ts` (Kategorie `collections`) und übergibt `productId` an die Card. |
| `package.json` / `bun.lock` | Neue Abhängigkeit `stripe` (offizielles Node-SDK). |
| `.gitignore` | `!.env.example` ergänzt, damit die Vorlage committet werden kann. Echte `.env*`-Dateien bleiben ignoriert. |

---

## 3. Stripe einrichten und verbinden (Schritt für Schritt)

### Schritt 1 – Stripe-Konto erstellen
1. Registriere dich auf <https://dashboard.stripe.com/register>.
2. Für den **Testmodus** brauchst du noch keine Firmendaten. Oben im Dashboard gibt es den Schalter **„Testmodus“** – lass ihn während der Entwicklung **eingeschaltet**.

### Schritt 2 – API-Schlüssel kopieren
1. Im Dashboard: **Entwickler → API-Schlüssel** (<https://dashboard.stripe.com/test/apikeys>).
2. Kopiere den **Geheimschlüssel** (`sk_test_...`).
   - Den *veröffentlichbaren Schlüssel* (`pk_test_...`) brauchst du hier **nicht**, weil das Projekt die von Stripe gehostete Checkout-Seite verwendet.
3. **Gib den Geheimschlüssel niemals weiter und committe ihn nie ins Git-Repository!**

### Schritt 3 – `.env.local` anlegen
Im Projektordner (neben `package.json`):

```bash
cp .env.example .env.local
```

Öffne danach `.env.local` und fülle sie aus:

```env
STRIPE_SECRET_KEY=sk_test_DEIN_ECHTER_SCHLUESSEL
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

- `STRIPE_SECRET_KEY` – dein Geheimschlüssel aus Schritt 2.
- `NEXT_PUBLIC_SITE_URL` – die Adresse deiner Seite. Stripe leitet nach der Zahlung dorthin zurück. Lokal ist das `http://localhost:3000`, später z. B. `https://deine-domain.de`. Bleibt der Wert leer, wird automatisch die Adresse der aktuellen Anfrage verwendet.

> Nach jeder Änderung an `.env.local` musst du den Dev-Server **neu starten**.

### Schritt 4 – Abhängigkeiten installieren und starten
```bash
bun install
bun run dev
```
Öffne <http://localhost:3000/shop>, lege Artikel in den Warenkorb, klicke oben rechts auf das Tüten-Icon und dann auf **„Zur Kasse“**.

### Schritt 5 – Mit Testkarten bezahlen
Im Testmodus kannst du auf der Stripe-Seite diese Karten verwenden (Ablaufdatum in der Zukunft, CVC und PLZ beliebig):

| Kartennummer | Ergebnis |
|---|---|
| `4242 4242 4242 4242` | Zahlung erfolgreich |
| `4000 0025 0000 3155` | Erfordert eine 3D-Secure-Bestätigung |
| `4000 0000 0000 9995` | Abgelehnt (nicht genug Guthaben) |

Weitere Testkarten findest du unter <https://docs.stripe.com/testing>.

### Schritt 6 – Zahlungen im Dashboard ansehen
Unter **Zahlungen** (<https://dashboard.stripe.com/test/payments>) siehst du alle Testzahlungen. In den Details einer Zahlung findest du Artikel, Mengen und die Lieferadresse.

### Schritt 7 – Zahlungsmethoden aktivieren (optional)
Unter **Einstellungen → Zahlungen → Zahlungsmethoden** (<https://dashboard.stripe.com/test/settings/payment_methods>) kannst du z. B. PayPal, Klarna, SEPA-Lastschrift, Apple Pay oder Google Pay aktivieren. Stripe Checkout zeigt dann automatisch alle aktiven Methoden an – **im Code musst du dafür nichts ändern**.

### Schritt 8 – Live gehen (echtes Geld)
1. Aktiviere dein Konto im Stripe-Dashboard (Firmen- und Bankdaten angeben).
2. Schalte den Testmodus **aus** und kopiere unter **Entwickler → API-Schlüssel** den **Live**-Geheimschlüssel (`sk_live_...`).
3. Trage bei deinem Hoster die Variablen ein (z. B. Vercel → Project → Settings → Environment Variables):
   - `STRIPE_SECRET_KEY=sk_live_...`
   - `NEXT_PUBLIC_SITE_URL=https://deine-domain.de`
4. Deploye die Seite neu.

> Hinweis: Ist `NEXT_PUBLIC_SITE_URL` eine öffentliche `https://`-Adresse, zeigt die Stripe-Bezahlseite automatisch auch die **Produktbilder** an. Lokal über `http://localhost` geht das nicht, weil Stripe die Bilder dort nicht abrufen kann.

---

## 4. Wie erweitere ich das System?

### Neues Produkt hinzufügen
1. Lege das Bild in `public/products/...` ab.
2. Ergänze in `lib/products.ts` einen Eintrag, z. B.:
   ```ts
   { id: "shoe-8", name: "Nike Dunk Low", priceInCents: 11999, image: "/products/shoes/8.jpg", category: "shop" },
   ```
   - `id` muss **eindeutig** sein.
   - `priceInCents` = Preis × 100.
   - `category` legt fest, ob das Produkt in `/shop` oder in `/collections` erscheint.
3. Fertig – Shop, Warenkorb und Stripe verwenden den Eintrag automatisch.

### Warenkorb in einer anderen Komponente verwenden
```tsx
"use client"
import { useCart } from "../components/CartProvider"

const { addItem, totalQuantity } = useCart()
addItem("shoe-1")        // 1 Stück hinzufügen
addItem("shoe-1", 3)     // 3 Stück hinzufügen
```
`useCart()` funktioniert nur in Client-Komponenten (`"use client"`).

### Versandkosten und Lieferländer ändern
In `app/api/checkout/route.ts`:
- `shipping_address_collection.allowed_countries` enthält die Liste der Lieferländer.
- Für Versandkosten kannst du `shipping_options` ergänzen (siehe <https://docs.stripe.com/payments/checkout/shipping>).

### Maximale Menge pro Artikel
Ändere `MAX_QUANTITY_PER_ITEM` in `lib/products.ts`. Der Wert gilt dann automatisch für den Warenkorb und für die Prüfung in der API.

---

## 5. Optional: nächste Schritte

- **Webhooks** (für echte Shops empfohlen): Damit dein Server auch dann von einer Zahlung erfährt, wenn der Kunde den Browser vor der Weiterleitung schließt, kannst du eine Route `app/api/webhook/route.ts` anlegen. Sie verarbeitet das Event `checkout.session.completed` (z. B. Bestellung speichern, E-Mail senden). Anleitung: <https://docs.stripe.com/checkout/fulfillment>. Lokal testest du das mit der Stripe CLI: `stripe listen --forward-to localhost:3000/api/webhook`.
- **Bestellungen speichern**: Aktuell gibt es keine Datenbank – deine Bestellungen findest du im Stripe-Dashboard.

---

## 6. Fehlerbehebung

| Problem | Lösung |
|---|---|
| „Die Bezahlung konnte nicht gestartet werden“ | Prüfe die Server-Konsole. Meist fehlt `STRIPE_SECRET_KEY` in `.env.local` oder der Schlüssel ist falsch. Starte danach den Dev-Server neu. |
| Nach der Zahlung falsche Weiterleitungsadresse | Prüfe `NEXT_PUBLIC_SITE_URL` (mit `http://` bzw. `https://`, ohne `/` am Ende). |
| „Zahlung nicht bestätigt“ auf der Erfolgsseite | Die Zahlung wurde nicht abgeschlossen, oder der Schlüssel gehört zu einem anderen Stripe-Konto bzw. Modus (Test oder Live). |
| Der Zähler im Warenkorb zeigt alte Artikel | Der Warenkorb liegt im `localStorage`. Leere ihn über „Warenkorb leeren“ oder lösche in den DevTools unter *Application → Local Storage* den Eintrag `nike-replika-cart`. |
