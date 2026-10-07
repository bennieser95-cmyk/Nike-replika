import Stripe from "stripe"

let stripeClient: Stripe | null = null

/**
 * Liefert einen Stripe-Client. Wird erst beim ersten Aufruf erstellt, damit
 * `next build` auch ohne gesetzten STRIPE_SECRET_KEY funktioniert.
 */
export const getStripe = () => {
    const secretKey = process.env.STRIPE_SECRET_KEY
    if (!secretKey) {
        throw new Error("STRIPE_SECRET_KEY ist nicht gesetzt. Siehe Doc.md -> Stripe einrichten.")
    }
    if (!stripeClient) {
        stripeClient = new Stripe(secretKey, { timeout: 15000, maxNetworkRetries: 2 })
    }
    return stripeClient
}
