# Storefront, Merkliste & Checkout – Dokumentation

## Design und Seiten

- **Farben:** Weiß als Hintergrund, Schwarz für Text und Flächen, Orange für Akzente, Fokus und aktive Herzen. Die gemeinsamen Styles liegen in `app/globals.css`; responsive Raster erhalten das Kacheldesign auch auf kleinen Displays.
- **Home `/`:** große Studio-Motion-Kampagne, Sneaker-/Outfit-Kacheln, ausgewählte Produkte und Links zu Shop, Collections und Explore.
- **Shop `/shop`:** alle 13 vorhandenen Produkte, Kategorieauswahl, inklusive Preisgrenzen, Sortierung und redaktionelle Kachel. Die Anzahl wird aus dem tatsächlichen Ergebnis berechnet; keine erfundene Produktzahl oder funktionslose „Mehr laden“-Schaltfläche.
- **Collections `/collections`:** Kampagnen und Studio-Motion-Produkte; **Explore `/explore`:** redaktionelle Kacheln und Inhalte mit passenden Shop-Verknüpfungen.
- **Liked `/liked`:** eigene Merkliste mit Herzen zum Entfernen und „In den Warenkorb“-Aktionen. Eine leere Liste verlinkt zurück zum Shop.
- Navigation und Footer kommen genau einmal aus `app/layout.tsx`. Frauen-, Kinder-, Sale-, Größen- und Technologieangebote ohne Katalogdaten sowie Schein-Newsletter werden nicht angeboten.
- Die sichtbare Shop-Vorlage dient als Layoutreferenz. Die weiteren verlinkten Referenzen waren nicht abrufbar; Home, Collections und Explore führen deshalb dieselbe Gestaltungssprache fort, ohne eine pixelgenaue Übereinstimmung zu behaupten.

## Bilder und Austausch

Alle Homepage-Bilder liegen lokal unter `public/Home/`, einschließlich eigener, verkleinerter Produktkopien. Die übrigen Seiten verwenden `public/products/`. Die Original-Produktfotos bleiben unverändert. Ergänzte Kampagnenbilder in `public/products/editorial/` und Home-Kacheln sind optimierte Ausschnitte vorhandener Katalogbilder, keine neuen Produktvarianten.

Externe Fotodownloads waren in der Arbeitsumgebung nicht erreichbar. Deshalb wurden ausschließlich vorhandene Repository-Bilder verwendet. Neue freigegebene Kampagnenfotos können später die lokalen Dateien ersetzen. Aufnahmen für die Homepage nach `public/Home/`, für alle anderen Seiten nach `public/products/` legen, Pfade und Alternativtexte anpassen; keine externen Bildserver notwendig.

## Preisfilter und Erweiterungspunkte

- `lib/products.ts` bleibt die einzige Produkt- und Preisquelle für Anzeige und serverseitigen Checkout. Bestehende IDs und Preise sind unverändert.
- `lib/catalog.ts` bündelt die verfügbaren Kategorien, ihre URL-Auswertung, die Sortiertypen und die reine Funktion `filterProducts`. `components/ShopCatalog.tsx` enthält die interaktive Oberfläche.
- Zwei beschriftete, per Tastatur bedienbare Slider und zwei Euro-Eingaben begrenzen Mindest- und Höchstpreis. Intern wird in ganzen Cent gerechnet und **inklusive** beider Grenzen gefiltert. Werte werden auf die Kataloggrenzen begrenzt; die Grenzen können sich nicht kreuzen. Die Obergrenze wird automatisch aus dem höchsten Katalogpreis auf volle zehn Euro aufgerundet.
- Kategorien und Preisbereich wirken gemeinsam. „Filter zurücksetzen“ setzt beides zurück. „Empfohlen“ behält die Katalogreihenfolge; auf- und absteigende Preise verändern den Originalkatalog nicht.
- Slider filtern sofort. Euro-Eingaben übernehmen den fertig getippten Wert erst beim Verlassen des Feldes oder mit Enter, damit mehrstellige Beträge nicht während des Tippens abgeschnitten werden. Leere oder ungültige Eingaben fallen auf den zuletzt gültigen Wert zurück.
- `/shop?category=shop` öffnet die Sneaker-Auswahl, `/shop?category=collections` Studio Motion. Unbekannte Kategorien öffnen alle Produkte. Interaktive Änderungen bleiben lokal auf der Seite, sie werden nicht in der URL oder im Browser-Speicher persistiert.
- Für neue Produkte einen Eintrag in `lib/products.ts` mit stabiler ID, Centpreis, Bildpfad und Kategorie ergänzen. Die Produkte erscheinen automatisch im Shop, Filter, Likes und Checkout. Kuratierte Homepage-Kacheln und ihre Bildkopien werden separat gepflegt.
- Zusätzliche Filter erst aktivieren, wenn verlässliche Produktdaten vorliegen: den Typ `Product` erweitern (z. B. Größen, Farben oder Sportart), Daten eintragen, `CatalogFilters` und `filterProducts` ergänzen, danach die zugehörigen beschrifteten Controls in `ShopCatalog` hinzufügen. Bis dahin gibt es keine scheinbar funktionierenden Filter.

## Merkliste und Warenkorb

`LikedProvider` ist global eingebunden. `Card` zeigt den aktuellen Zustand mit `aria-pressed` und deaktiviert das Herz bis nach der Hydration. Gespeichert werden ausschließlich gültige, eindeutige Produkt-IDs unter `nike-replika-liked` im `localStorage`; gelöschte Produkte und beschädigte Daten werden beim Laden ignoriert. Änderungen werden zwischen Tabs über Storage-Events synchronisiert. Es handelt sich um eine **browserlokale Merkliste**, nicht um Benutzerkonten oder eine geräteübergreifende Speicherung.

`/liked` verwendet dieselbe Produktkarte wie der Shop. „In den Warenkorb“ nutzt den bestehenden `CartProvider`, zeigt eine Bestätigung und respektiert das Limit von zehn Stück pro Produkt. Das Produkt bleibt dabei gemerkt. Herzen und Navbar-Zähler aktualisieren sich direkt. Blockierter Browser-Speicher führt zu einem Hinweis auf der Merkliste bzw. im Warenkorb; die Funktionen bleiben bis zum Neuladen im Arbeitsspeicher nutzbar.

Ein späterer Account-/Backend-Anschluss kann die Persistenz in den Providern ersetzen, ohne Karten oder Seiten umzubauen. Checkout-Preise weiterhin ausschließlich serverseitig aus dem Katalog lesen.

## Prüfungen

Vorhandene Befehle: `npm run lint` und `npm run build` (alternativ die entsprechenden Bun-Scripts). Ein automatisiertes Testframework ist derzeit nicht eingerichtet. Für Funktionsprüfungen: Kategorie-Links, beide Preisgrenzen einschließlich exakter Centwerte, leere Trefferliste und Reset, Sortierung, Likes auf mehreren Seiten, Neuladen/Tab-Synchronisierung, Entfernung und Übernahme in den Warenkorb prüfen. Zusätzlich Mobilansicht, Tastaturbedienung und blockierten Browser-Speicher prüfen.

Bei dieser Umsetzung im installierten Headless-Chrome geprüft: alle 13 Produkte, sechs Treffer bis 75 €, vier Treffer im inklusiven Bereich 64,99–75 €, Kategorie-Links (sieben Sneaker/sechs Studio-Motion-Produkte), keine Treffer/Reset, beide Preissortierungen, Likes nach Neuladen und Entfernen, Warenkorb-Übernahme, ungültige/duplizierte gespeicherte IDs und blockierter Speicher. Die mobile Shop-Ansicht mit 390 px hat zwei Produktspalten ohne horizontalen Überlauf; die Filter lassen sich ein- und ausblenden. Eine echte Stripe-Zahlung wurde nicht ausgelöst.

---

# Warenkorb & Bezahlsystem mit Stripe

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
| **Erfolgsseite `/checkout/success`** | Fragt den Zahlungsstatus bei Stripe ab und leert den Warenkorb nur nach bestätigter Zahlung. Ausstehende Zahlungen werden gesondert angezeigt. Die Speicherung erfolgt unabhängig davon im Webhook. |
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
- Die Erfolgsseite leert den Warenkorb nur bei bezahlten oder abgeschlossenen kostenlosen Checkouts. Signierte Webhooks speichern die Bestellung auch ohne Rückkehr zur Erfolgsseite.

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
| `app/checkout/success/page.tsx` | Erfolgsseite. Lädt die Session von Stripe und zeigt Betrag und Zahlungsstatus an. |
| `app/checkout/success/ClearCart.tsx` | Kleine Client-Komponente, die den Warenkorb leert, wenn die Zahlung bestätigt ist. |
| `app/checkout/cancel/page.tsx` | Seite für abgebrochene Zahlungen (mit Link zurück zum Warenkorb). |
| `doc.md` | Diese Dokumentation. |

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
Ergänze die Variablen in `.env.local` im Projektordner (bestehende Werte nicht überschreiben):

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

## 5. Clerk, Stripe und Neon

Prisma 8 speichert `User`, `Order`, `OrderItem`, `Payment` und `WebhookEvent` in Neon PostgreSQL. Jede Checkout-Session hat genau eine Bestellung und eine separate Zahlung. Positionen, Cent-Beträge, Kontakt-E-Mail und Lieferadresse sind Kauf-Snapshots. Gastbestellungen bleiben erlaubt. Beim Löschen eines Clerk-Benutzers bleiben Bestellungen erhalten, ohne Verknüpfung zum gelöschten Profil.

### Welche Stripe-Daten gespeichert werden

Der Stripe-Webhook (`app/api/webhooks/stripe/route.ts` → `lib/orders.ts`) liest bei jedem relevanten Event die aktuelle Checkout-Session samt PaymentIntent, Charge, Erstattungen und Balance-Transaktion direkt bei Stripe nach und schreibt sie in die DB. Schema: `src/prisma/contract.prisma`, Migration: `migrations/app/20261005T0958_add_stripe_payment_details` (nur neue, optionale Spalten; bestehende Daten bleiben unverändert).

**Tabelle `orders`** – die Bestellung

| Spalte | Inhalt |
|---|---|
| `id` | Interne Bestellnummer (UUID) |
| `userId` | Verknüpfter Clerk-Benutzer (oder leer bei Gast) |
| `email`, `customerName`, `customerPhone` | Kundendaten aus dem Stripe-Checkout |
| `status` | `pending`, `paid`, `failed` oder `refunded` |
| `subtotalInCents`, `discountInCents`, `shippingInCents`, `taxInCents`, `totalInCents`, `currency` | Beträge in Cent |
| `shipping*` | Lieferadresse (Name, Straße, Ort, PLZ, Land …) |
| `createdAt`, `updatedAt` | Zeitpunkte |

**Tabelle `order_items`** – gekaufte Artikel (Name, Produkt-ID, Menge, Einzelpreis, Summen, Stripe-Line-Item-ID).

**Tabelle `payments`** – die Stripe-Zahlung zur Bestellung

| Spalte | Inhalt |
|---|---|
| `status` | Unser Status: `pending`, `paid`, `failed`, `refunded` |
| `stripeStatus` | Originalstatus von Stripe (z. B. `succeeded`, `requires_payment_method`, `unpaid`) |
| `stripeSessionId` | Checkout-Session (`cs_…`) |
| `stripePaymentIntentId` | **Transaktionsnummer** der Zahlung (`pi_…`) |
| `stripeChargeId` | Belastung (`ch_…` bzw. `py_…`) |
| `stripeBalanceTransactionId` | Buchung im Stripe-Guthaben (`txn_…`) |
| `stripeCustomerId` | Stripe-Kunde (`cus_…`), falls vorhanden |
| `paymentMethodType` | Zahlungsart, z. B. `card`, `paypal`, `sepa_debit`, `klarna` |
| `cardBrand`, `cardLast4` | Kartenmarke und letzte 4 Ziffern (nur bei Karte; keine vollständigen Kartendaten) |
| `receiptUrl`, `receiptNumber` | Link zum Stripe-Beleg und Belegnummer |
| `failureCode`, `failureMessage` | Fehlergrund bei fehlgeschlagener Zahlung (z. B. `card_declined`) |
| `amountTotalInCents`, `amountReceivedInCents`, `amountRefundedInCents`, `currency` | Bezahlter, erhaltener und erstatteter Betrag |
| `feeInCents`, `netInCents`, `balanceCurrency` | Stripe-Gebühr und Nettobetrag (in der Auszahlungswährung) |
| `livemode` | `true` = echtes Geld, `false` = Testmodus |
| `paidAt`, `createdAt`, `updatedAt` | Zeitpunkte |

**Tabelle `webhook_events`** – jedes verarbeitete Stripe-/Clerk-Event (verhindert doppelte Verarbeitung).

Felder, die Stripe (noch) nicht liefert, bleiben leer (`NULL`) und werden bei späteren Events ergänzt, ohne vorhandene Werte zu überschreiben. Gebühr/Netto sind z. B. bei verzögerten Zahlungsarten (SEPA) erst nach Zahlungseingang verfügbar.

Beispielabfrage in der Neon-SQL-Konsole:

```sql
SELECT o.id, o.email, o.status, p."stripePaymentIntentId", p."paymentMethodType",
       p."cardBrand", p."cardLast4", p."amountReceivedInCents", p."feeInCents", p."receiptUrl"
FROM orders o JOIN payments p ON p."orderId" = o.id
ORDER BY o."createdAt" DESC;
```

### Servervariablen

`DATABASE_URL` ist die gepoolte Neon-Verbindung. Für Migrationen `DATABASE_URL_UNPOOLED` mit der direkten Verbindung setzen. Außerdem erforderlich: `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` und `NEXT_PUBLIC_SITE_URL`. Clerk benötigt im Frontend `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`. Lokal werden `.env.local` und `.env` geladen; beim Deployment die Variablen beim Hoster hinterlegen. Secrets niemals veröffentlichen. Test- und Live-Schlüssel sowie zugehörige Webhook-Secrets müssen zum selben Modus gehören.

### Webhook-Endpunkte

Clerk: `https://DEINE-DOMAIN/api/webhooks/clerk`

- `user.created`
- `user.updated`
- `user.deleted`

Stripe: `https://DEINE-DOMAIN/api/webhooks/stripe`

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `checkout.session.async_payment_failed`
- `checkout.session.expired`
- `charge.refunded`
- `refund.updated`
- `refund.failed`

Lokal: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`. Das dabei ausgegebene Signing Secret gilt für die lokale Weiterleitung, nicht für den Dashboard-Endpunkt. Für Clerk lokal einen öffentlichen HTTPS-Tunnel verwenden; private VS-Code-Tunnel blockieren die Zustellung.

Die Routen prüfen Signaturen auf dem unveränderten Request-Body. Fachliche Änderungen und Ereignisbelege werden gemeinsam committed. Bei Verarbeitungsfehlern folgt HTTP 500 für erneute Zustellung; bereits gespeicherte Duplikate erzeugen keine zweite Bestellung. Ausstehende Zahlungen bleiben `pending`, erfolgreiche `paid`, abgelaufene oder endgültig fehlgeschlagene `failed`. Erfolgreiche Teilerstattungen behalten `paid`; vollständige Erstattungen sind `refunded`. E-Mails und Rückzahlungen werden dadurch nicht ausgelöst.

### Befehle und Prüfung

```bash
bun run contract:emit
bunx prisma db migrate --show
bun run db:migrate
bun run db:verify
bun run users:sync
bun run test
bun run build
```

Falls `prisma migration plan` vom Baseline-Stand aus plant (es würden alle Tabellen neu angelegt), immer mit `--from <letzte-migration>` aufrufen, z. B. `bunx prisma migration plan --name xyz --from 20261005T0958_add_stripe_payment_details`. Migrationen zuerst auf einer Neon-Testbranch anwenden und prüfen.

`users:sync` importiert vorhandene Clerk-Profile wiederholbar und gibt nur Anzahlen aus. Die Datenbanktests laufen nur, wenn `DATABASE_URL` und `TEST_DATABASE_URL` explizit auf dieselbe isolierte Testbranch zeigen. Niemals Produktionszugangsdaten als `TEST_DATABASE_URL` setzen. Tests verwenden simulierte Stripe-Antworten und belasten keine Karte. Nach Einrichtung einen Stripe-Testkauf und eine erneute Webhook-Zustellung prüfen. Frühere Stripe-Checkouts werden durch erneutes Zustellen ihrer Events importiert; es gibt keinen automatischen historischen Bestellimport.

### Checkliste: Was du noch tun musst

- Migration ist auf der Neon-Hauptbranch bereits angewendet (`bun run db:verify` zeigt „match“). Bei weiteren Umgebungen: `bun run db:migrate`.
- Stripe-Dashboard → Entwickler → Webhooks → Endpoint `https://DEINE-DOMAIN/api/webhooks/stripe` anlegen.
- Dort diese Events auswählen: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`, `refund.updated`, `refund.failed`.
- Signing Secret (`whsec_…`) als `STRIPE_WEBHOOK_SECRET` beim Hoster eintragen (lokal in `.env.local`).
- Beim Hoster außerdem setzen: `DATABASE_URL`, `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`, Clerk-Variablen.
- Lokal testen: `stripe listen --forward-to localhost:3000/api/webhooks/stripe` starten und das angezeigte `whsec_…` in `.env.local` eintragen, dann `bun dev`.
- Testkauf mit Karte `4242 4242 4242 4242` machen.
- In Neon (SQL-Editor) prüfen: neue Zeile in `orders` und `payments` mit Status `paid`, `stripePaymentIntentId`, Karte, Gebühr, Beleg-Link.
- Alte Bestellungen nachholen: im Stripe-Dashboard beim Webhook die alten Events „erneut senden“.
- Live gehen: Live-Schlüssel und eigenes Live-Webhook-Secret verwenden (Test und Live nicht mischen).
- Optional: Neon-Testbranch `test-stripe-payment-details` löschen, wenn nicht mehr gebraucht.

---

## 6. Fehlerbehebung

| Problem | Lösung |
|---|---|
| „Die Bezahlung konnte nicht gestartet werden“ | Prüfe die Server-Konsole. Meist fehlt `STRIPE_SECRET_KEY` in `.env.local` oder der Schlüssel ist falsch. Starte danach den Dev-Server neu. |
| Nach der Zahlung falsche Weiterleitungsadresse | Prüfe `NEXT_PUBLIC_SITE_URL` (mit `http://` bzw. `https://`, ohne `/` am Ende). |
| „Zahlung nicht bestätigt“ auf der Erfolgsseite | Die Zahlung wurde nicht abgeschlossen, oder der Schlüssel gehört zu einem anderen Stripe-Konto bzw. Modus (Test oder Live). |
| Der Zähler im Warenkorb zeigt alte Artikel | Der Warenkorb liegt im `localStorage`. Leere ihn über „Warenkorb leeren“ oder lösche in den DevTools unter *Application → Local Storage* den Eintrag `nike-replika-cart`. |
