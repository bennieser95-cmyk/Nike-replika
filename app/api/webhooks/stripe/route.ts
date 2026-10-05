import type Stripe from "stripe"
import { getStripe } from "../../../../lib/stripe"
import { handleStripeEvent } from "../../../../lib/orders"

export const runtime = "nodejs"

export async function POST(request: Request) {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
    if (!webhookSecret) {
        console.error("STRIPE_WEBHOOK_SECRET ist nicht gesetzt.")
        return Response.json({ error: "Server nicht konfiguriert." }, { status: 500 })
    }

    const signature = request.headers.get("stripe-signature")
    if (!signature) {
        return Response.json({ error: "Signatur fehlt." }, { status: 400 })
    }

    const payload = await request.text()
    let event: Stripe.Event
    try {
        event = await getStripe().webhooks.constructEventAsync(payload, signature, webhookSecret)
    } catch {
        return Response.json({ error: "Ungültige Signatur." }, { status: 400 })
    }

    try {
        await handleStripeEvent(event)
    } catch {
        console.error("Stripe-Synchronisierung fehlgeschlagen:", event.id, event.type)
        return Response.json({ error: "Synchronisierung fehlgeschlagen." }, { status: 500 })
    }
    return Response.json({ received: true })
}
