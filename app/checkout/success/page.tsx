import ClearCart from "./ClearCart"
import { formatPrice } from "../../../lib/products"
import { getStripe } from "../../../lib/stripe"

const SuccessPage = async ({ searchParams }: PageProps<"/checkout/success">) => {
    const { session_id } = await searchParams

    let paid = false
    let pending = false
    let totalInCents: number | null = null

    if (typeof session_id === "string" && session_id.startsWith("cs_")) {
        try {
            const session = await getStripe().checkout.sessions.retrieve(session_id, { expand: ["payment_intent"] })
            paid = session.payment_status === "paid" ||
                (session.payment_status === "no_payment_required" && session.status === "complete" && session.amount_total === 0)
            const intent = typeof session.payment_intent === "object" ? session.payment_intent : null
            pending = !paid && session.status === "complete" &&
                intent?.status !== "requires_payment_method" && intent?.status !== "canceled"
            totalInCents = session.amount_total
        } catch (error) {
            console.error("Stripe Session konnte nicht geladen werden:", error)
        }
    }

    return (
        <div>
            <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 px-4 py-16 text-center">
                {paid ? (
                    <>
                        <ClearCart />
                        <h1 className="text-3xl font-bold">Danke für deine Bestellung!</h1>
                        <p>
                            Deine Zahlung
                            {totalInCents !== null && <> über <strong>{formatPrice(totalInCents)}</strong></>} war
                            erfolgreich.
                        </p>
                    </>
                ) : pending ? (
                    <>
                        <h1 className="text-3xl font-bold">Zahlung wird verarbeitet</h1>
                        <p>Deine Zahlung ist noch ausstehend. Bitte starte keine zweite Zahlung.</p>
                    </>
                ) : (
                    <>
                        <h1 className="text-3xl font-bold">Zahlung nicht bestätigt</h1>
                        <p>Wir konnten deine Zahlung nicht bestätigen. Dein Warenkorb wurde nicht geleert.</p>
                    </>
                )}
                <a href="/shop" className="text-white bg-black hover:bg-gray-800 px-4 py-2 rounded-4xl">
                    Weiter shoppen
                </a>
            </div>
        </div>
    )
}

export default SuccessPage
