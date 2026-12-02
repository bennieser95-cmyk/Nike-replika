export default function PrivacyPage() {
    return (
        <main className="page-shell py-12">
            <article className="mx-auto max-w-3xl">
                <p className="eyebrow">Rechtliches</p>
                <h1 className="mt-4 text-4xl font-bold">Datenschutzerklärung</h1>
                <p className="mt-5 text-sm leading-7 text-neutral-700">
                    Diese Erklärung beschreibt die Datenverarbeitung in diesem Demo-Shop. Sie enthält bewusst
                    Platzhalter und muss vor einer produktiven Nutzung an den tatsächlichen Betreiber, die eingesetzten
                    Dienstleister und deren Einstellungen angepasst werden.
                </p>

                <div className="mt-10 space-y-8 text-sm leading-7 text-neutral-700">
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">1. Verantwortliche Stelle</h2>
                        <p>
                            [Vollständiger Name oder Firma]<br />
                            [Anschrift]<br />
                            E-Mail: [Kontakt-E-Mail]
                        </p>
                    </section>
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">2. Warenkorb und Merkliste</h2>
                        <p>
                            Warenkorb und Merkliste werden im lokalen Speicher (localStorage) deines Browsers abgelegt.
                            Diese Einträge enthalten Produktkennungen und Mengen beziehungsweise gemerkte
                            Produktkennungen. Du kannst sie über die Shop-Funktionen oder durch Löschen der
                            Website-Daten in deinem Browser entfernen.
                        </p>
                    </section>
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">3. Kundenkonto</h2>
                        <p>
                            Wenn du dich anmeldest, wird die Anmeldung über Clerk bereitgestellt. Dabei verarbeitet
                            Clerk Kontodaten und Sitzungsinformationen. Für die Kontoverwaltung können Name,
                            E-Mail-Adresse, Profilbild und eine interne Nutzerkennung mit der Anwendungsdatenbank
                            synchronisiert werden. Weitere Informationen findest du in der{" "}
                            <a className="underline" href="https://clerk.com/legal/privacy">
                                Datenschutzerklärung von Clerk
                            </a>.
                        </p>
                    </section>
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">4. Stripe-Test-Checkout</h2>
                        <p>
                            Beim Start des Checkouts werden die ausgewählten Produkte und Mengen an Stripe übermittelt.
                            Die gehostete Stripe-Seite verarbeitet die für den Test-Checkout eingegebenen Angaben,
                            darunter Liefer- und Zahlungsinformationen. In der Anwendungsdatenbank werden
                            Bestellinformationen und der Zahlungsstatus sowie technische Stripe-Kennungen gespeichert;
                            gegebenenfalls auch Kartenmarke und die letzten vier Ziffern. Vollständige Kartendaten
                            werden von dieser Anwendung nicht gespeichert.
                        </p>
                        <p className="mt-3">
                            Der Checkout ist nur für den Stripe-Testmodus bestimmt. Verwende keine echten
                            Zahlungsdaten. Informationen zur Datenverarbeitung durch Stripe findest du in der{" "}
                            <a className="underline" href="https://stripe.com/privacy">
                                Datenschutzerklärung von Stripe
                            </a>.
                        </p>
                    </section>
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">5. Empfänger und Speicherdauer</h2>
                        <p>
                            Daten können von Clerk, Stripe sowie den für Hosting und Datenbankbetrieb konfigurierten
                            Anbietern verarbeitet werden. Die konkreten Anbieter, Speicherfristen und
                            Löschmöglichkeiten müssen vor einem produktiven Betrieb ergänzt und geprüft werden.
                        </p>
                    </section>
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">6. Deine Rechte</h2>
                        <p>
                            Nach den anwendbaren Datenschutzvorschriften kannst du insbesondere Auskunft über
                            personenbezogene Daten, deren Berichtigung oder Löschung sowie eine Einschränkung der
                            Verarbeitung verlangen. Für Anfragen wende dich an die verantwortliche Stelle unter den
                            oben genannten Kontaktdaten. Außerdem kannst du dich bei einer Datenschutzaufsichtsbehörde
                            beschweren.
                        </p>
                    </section>
                </div>
            </article>
        </main>
    )
}
