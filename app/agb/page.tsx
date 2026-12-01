export default function TermsPage() {
    return (
        <main className="page-shell py-12">
            <article className="mx-auto max-w-3xl">
                <p className="eyebrow">Rechtliches</p>
                <h1 className="mt-4 text-4xl font-bold">Allgemeine Geschäftsbedingungen</h1>
                <p className="mt-5 text-sm leading-7 text-neutral-700">
                    Diese Website ist ein Demonstrationsprojekt und kein offizieller Nike-Shop. Produkte, Preise und
                    Bestellfunktionen dienen ausschließlich Testzwecken. Es werden keine echten Bestellungen
                    angenommen, Waren versandt oder echten Zahlungen abgewickelt.
                </p>

                <div className="mt-10 space-y-8 text-sm leading-7 text-neutral-700">
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">1. Geltungsbereich</h2>
                        <p>
                            Diese Hinweise beschreiben die Nutzung des Demo-Shops NIKE REPLIKA. Das Projekt ist
                            unabhängig und steht in keiner Verbindung zu Nike oder dessen Markeninhabern. Die
                            dargestellten Artikel und Preise sind nicht als verbindliches Verkaufsangebot zu verstehen.
                        </p>
                    </section>
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">2. Test-Checkout</h2>
                        <p>
                            Der Checkout ist ausschließlich für Tests im Stripe-Testmodus vorgesehen. Verwende nur
                            Stripe-Testschlüssel mit dem Präfix <code>sk_test_</code> und die von Stripe bereitgestellten
                            Testkartendaten. Nutze keine Live-Schlüssel und gib keine echten Zahlungsdaten ein.
                            Testbestellungen begründen keinen Kaufvertrag und führen nicht zu einer Lieferung.
                        </p>
                    </section>
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">3. Verfügbarkeit und Änderungen</h2>
                        <p>
                            Der Demo-Shop wird ohne Zusicherung einer ständigen Verfügbarkeit oder Fehlerfreiheit
                            bereitgestellt. Funktionen und Inhalte können zu Test- und Entwicklungszwecken jederzeit
                            geändert oder entfernt werden.
                        </p>
                    </section>
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">4. Hinweise für eine produktive Nutzung</h2>
                        <p>
                            Diese Seite ist ein Projektbeispiel und keine Rechtsberatung. Vor einem echten Verkauf
                            müssen die Bedingungen an das konkrete Angebot und den Betreiber angepasst und rechtlich
                            geprüft werden.
                        </p>
                    </section>
                </div>
            </article>
        </main>
    )
}
