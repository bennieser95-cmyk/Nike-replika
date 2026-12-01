export default function ImprintPage() {
    return (
        <main className="page-shell py-12">
            <article className="mx-auto max-w-3xl">
                <p className="eyebrow">Rechtliches</p>
                <h1 className="mt-4 text-4xl font-bold">Impressum</h1>
                <p className="mt-5 text-sm leading-7 text-neutral-700">
                    Angaben gemäß § 5 DDG. NIKE REPLIKA ist ein Demo-Shop und kein offizieller Nike-Shop. Die
                    folgenden Angaben sind vor einer öffentlichen oder geschäftlichen Nutzung durch die tatsächlichen
                    Betreiberangaben zu ersetzen.
                </p>

                <div className="mt-10 space-y-8 text-sm leading-7 text-neutral-700">
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">Betreiber</h2>
                        <address className="not-italic">
                            [Vollständiger Name oder Firma]<br />
                            [Straße und Hausnummer]<br />
                            [Postleitzahl und Ort]<br />
                            [Land]
                        </address>
                    </section>
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">Kontakt</h2>
                        <p>
                            E-Mail: [Kontakt-E-Mail]<br />
                            Telefon: [Telefonnummer, sofern vorhanden]
                        </p>
                    </section>
                    <section>
                        <h2 className="mb-2 text-xl font-bold text-neutral-900">Verantwortlich für den Inhalt</h2>
                        <p>
                            [Name und ladungsfähige Anschrift der verantwortlichen Person]
                        </p>
                    </section>
                    <p>
                        Bitte veröffentliche diese Seite erst, nachdem alle Platzhalter geprüft und durch zutreffende
                        Angaben ersetzt wurden.
                    </p>
                </div>
            </article>
        </main>
    )
}
