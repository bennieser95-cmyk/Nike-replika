import type { NextRequest } from "next/server"
import type Stripe from "stripe"
import { auth } from "@clerk/nextjs/server"
import { CURRENCY, MAX_QUANTITY_PER_ITEM, getProductById } from "../../../lib/products"
import { getStripe } from "../../../lib/stripe"
import { CHECKOUT_APP } from "../../../lib/orders"

type CheckoutRequestBody = {
    items?: { productId?: unknown; quantity?: unknown }[]
}

export async function POST(request: NextRequest) {
    let body: CheckoutRequestBody
    try {
        body = await request.json()
    } catch {
        return Response.json({ error: "Ungültige Anfrage." }, { status: 400 })
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
        return Response.json({ error: "Der Warenkorb ist leer." }, { status: 400 })
    }

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin).replace(/\/$/, "")
    const isPublicUrl = siteUrl.startsWith("https://")

    // Preise und Namen werden NUR aus dem Server-Katalog genommen,
    // damit niemand im Browser den Preis manipulieren kann.
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = []
    for (const item of body.items) {
        const product = typeof item?.productId === "string" ? getProductById(item.productId) : undefined
        const quantity = item?.quantity
        if (
            !product ||
            typeof quantity !== "number" ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > MAX_QUANTITY_PER_ITEM
        ) {
            return Response.json({ error: "Der Warenkorb enthält ungültige Artikel." }, { status: 400 })
        }

        lineItems.push({
            quantity,
            price_data: {
                currency: CURRENCY,
                unit_amount: product.priceInCents,
                product_data: {
                    name: product.name,
                    metadata: { productId: product.id },
                    // Stripe kann Bilder nur von öffentlich erreichbaren https-URLs laden
                    ...(isPublicUrl ? { images: [`${siteUrl}${encodeURI(product.image)}`] } : {}),
                },
            },
        })
    }

    const { userId } = await auth()
    const metadata = { app: CHECKOUT_APP, ...(userId ? { userId } : {}) }

    try {
        const session = await getStripe().checkout.sessions.create({
            mode: "payment",
            line_items: lineItems,
            success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${siteUrl}/checkout/cancel`,
            shipping_address_collection: { allowed_countries: ["DE", "AT", "CH"] },
            locale: "de",
            metadata,
            payment_intent_data: { metadata },
        })

        if (!session.url) {
            return Response.json({ error: "Stripe hat keine Checkout-URL geliefert." }, { status: 502 })
        }

        return Response.json({ url: session.url })
    } catch (error) {
        console.error("Stripe Checkout Fehler:", error)
        return Response.json(
            { error: "Die Bezahlung konnte nicht gestartet werden. Bitte später erneut versuchen." },
            { status: 500 }
        )
    }
}
