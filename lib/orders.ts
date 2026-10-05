import type Stripe from "stripe"
import { db } from "../src/prisma/db"
import { CURRENCY, getProductById } from "./products"
import { getStripe } from "./stripe"
import { getOrSyncUser } from "./users"
import { lockSubject, processWebhook, type EventReceipt } from "./webhooks"

export const CHECKOUT_APP = "studio-motion"
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded"

function objectId(value: string | { id: string } | null | undefined) {
    return typeof value === "string" ? value : value?.id ?? null
}

function amount(value: number | null | undefined) {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0 || value > 2147483647) {
        throw new Error("Invalid Stripe amount")
    }
    return value
}

function signedAmount(value: number | null | undefined) {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || Math.abs(value) > 2147483647) return null
    return value
}

export function paymentDetails(intent: Stripe.PaymentIntent | null, charge: Stripe.Charge | null) {
    const method = charge?.payment_method_details
    const balance = charge?.balance_transaction && typeof charge.balance_transaction !== "string"
        ? charge.balance_transaction : null
    return {
        paymentMethodType: method?.type ?? intent?.last_payment_error?.payment_method?.type ?? null,
        cardBrand: method?.card?.brand ?? null,
        cardLast4: method?.card?.last4 ?? null,
        receiptUrl: charge?.receipt_url ?? null,
        receiptNumber: charge?.receipt_number ?? null,
        failureCode: charge?.failure_code ?? intent?.last_payment_error?.code ?? null,
        failureMessage: charge?.failure_message ?? intent?.last_payment_error?.message ?? null,
        feeInCents: balance ? signedAmount(balance.fee) : null,
        netInCents: balance ? signedAmount(balance.net) : null,
        balanceCurrency: balance?.currency ?? null,
    }
}

function productId(item: Stripe.LineItem) {
    const product = item.price?.product
    return product && typeof product !== "string" && !product.deleted ? product.metadata.productId : undefined
}

export function isShopSession(session: Stripe.Checkout.Session, items: Stripe.LineItem[]) {
    if (session.mode !== "payment") return false
    if (session.metadata?.app) return session.metadata.app === CHECKOUT_APP
    return items.length > 0 && items.every((item) => {
        const id = productId(item)
        return id !== undefined && getProductById(id) !== undefined
    })
}

export function normalizeStripeOrder(
    session: Stripe.Checkout.Session,
    lineItems: Stripe.LineItem[],
    intent: Stripe.PaymentIntent | null,
    charge: Stripe.Charge | null,
    refundedInCents: number,
    eventType: string,
) {
    const total = amount(session.amount_total)
    if (session.currency !== CURRENCY || lineItems.length === 0) throw new Error("Invalid shop checkout")
    const paid = session.payment_status === "paid" || intent?.status === "succeeded" ||
        (session.payment_status === "no_payment_required" && session.status === "complete" && total === 0)
    const received = amount(intent?.amount_received ?? (paid ? total : 0))
    const refunded = amount(refundedInCents)
    if (refunded > received || (paid && received < total)) throw new Error("Inconsistent Stripe payment")
    let status: PaymentStatus = paid ? "paid" : "pending"
    if (!paid && (session.status === "expired" || intent?.status === "canceled" ||
        eventType === "checkout.session.async_payment_failed")) status = "failed"
    if (received > 0 && refunded === received) status = "refunded"
    const shipping = session.collected_information?.shipping_details
    const address = shipping?.address
    const items = lineItems.map((item) => {
        const id = productId(item)
        if (!id || !item.description || item.currency !== session.currency || !item.quantity ||
            !Number.isSafeInteger(item.quantity) || item.quantity < 1) throw new Error("Invalid Stripe line item")
        return {
            stripeLineItemId: item.id,
            productId: id,
            name: item.description,
            quantity: item.quantity,
            unitPriceInCents: amount(item.price?.unit_amount),
            subtotalInCents: amount(item.amount_subtotal),
            totalInCents: amount(item.amount_total),
        }
    })
    return {
        clerkId: session.metadata?.userId || null,
        order: {
            email: session.customer_details?.email ?? session.customer_email ?? null,
            customerName: session.customer_details?.name ?? null,
            customerPhone: session.customer_details?.phone ?? null,
            status,
            subtotalInCents: amount(session.amount_subtotal),
            discountInCents: amount(session.total_details?.amount_discount ?? 0),
            shippingInCents: amount(session.total_details?.amount_shipping ?? 0),
            taxInCents: amount(session.total_details?.amount_tax ?? 0),
            totalInCents: total,
            currency: session.currency,
            shippingName: shipping?.name ?? null,
            shippingLine1: address?.line1 ?? null,
            shippingLine2: address?.line2 ?? null,
            shippingCity: address?.city ?? null,
            shippingState: address?.state ?? null,
            shippingPostalCode: address?.postal_code ?? null,
            shippingCountry: address?.country ?? null,
            createdAt: new Date(session.created * 1000).toISOString(),
        },
        items,
        payment: {
            stripeSessionId: session.id,
            stripePaymentIntentId: intent?.id ?? null,
            stripeChargeId: charge?.id ?? null,
            stripeCustomerId: objectId(session.customer),
            stripeBalanceTransactionId: objectId(charge?.balance_transaction),
            status,
            stripeStatus: intent?.status ?? session.payment_status,
            amountTotalInCents: total,
            amountReceivedInCents: received,
            amountRefundedInCents: refunded,
            currency: session.currency,
            ...paymentDetails(intent, charge),
            livemode: session.livemode,
        },
    }
}

type PaymentProgress = {
    status: PaymentStatus
    amountReceivedInCents: number
    amountRefundedInCents: number
}

export function mergePaymentProgress(previous: PaymentProgress, incoming: PaymentProgress): PaymentProgress {
    const received = Math.max(previous.amountReceivedInCents, incoming.amountReceivedInCents)
    const refunded = Math.max(previous.amountRefundedInCents, incoming.amountRefundedInCents)
    let status = incoming.status
    if (previous.status === "failed" && status === "pending") status = "failed"
    if (previous.status === "paid" && (status === "pending" || status === "failed")) status = "paid"
    if (previous.status === "refunded" || (received > 0 && refunded === received)) status = "refunded"
    return { status, amountReceivedInCents: received, amountRefundedInCents: refunded }
}

async function readSnapshot(stripe: Stripe, sessionId: string, eventType: string) {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ["payment_intent.latest_charge.balance_transaction"],
    })
    if (session.metadata?.app && session.metadata.app !== CHECKOUT_APP) return null
    if (session.mode !== "payment") return null
    const items: Stripe.LineItem[] = []
    for await (const item of stripe.checkout.sessions.listLineItems(sessionId, {
        limit: 100, expand: ["data.price.product"],
    })) items.push(item)
    if (!isShopSession(session, items)) return null
    const intent = typeof session.payment_intent === "string"
        ? await stripe.paymentIntents.retrieve(session.payment_intent, { expand: ["latest_charge.balance_transaction"] })
        : session.payment_intent
    const charge = typeof intent?.latest_charge === "string"
        ? await stripe.charges.retrieve(intent.latest_charge, { expand: ["balance_transaction"] })
        : intent?.latest_charge ?? null
    if (charge && typeof charge.balance_transaction === "string") {
        charge.balance_transaction = await stripe.balanceTransactions.retrieve(charge.balance_transaction)
    }
    let refunded = 0
    if (charge) {
        for await (const refund of stripe.refunds.list({ charge: charge.id, limit: 100 })) {
            if (refund.status === "succeeded") refunded += refund.amount
        }
    }
    return normalizeStripeOrder(session, items, intent, charge, refunded, eventType)
}

class SnapshotConflict extends Error { }

export async function persistStripeSnapshot(
    receipt: EventReceipt,
    snapshot: NonNullable<Awaited<ReturnType<typeof readSnapshot>>>,
    expectedRevision: number | null,
) {
    return processWebhook(receipt, async (transaction) => {
        const existing = await transaction.orm.public.Payment.where({ stripeSessionId: receipt.subjectId }).first()
        if ((existing?.revision ?? null) !== expectedRevision) throw new SnapshotConflict()
        let userId: string | null = null
        if (snapshot.clerkId) {
            await lockSubject(transaction, `clerk:${snapshot.clerkId}`)
            userId = (await transaction.orm.public.User.where({ clerkId: snapshot.clerkId }).select("id").first())?.id ?? null
        }
        const now = new Date().toISOString()
        if (existing) {
            if (existing.amountTotalInCents !== snapshot.payment.amountTotalInCents ||
                existing.currency !== snapshot.payment.currency || existing.livemode !== snapshot.payment.livemode) {
                throw new Error("Checkout snapshot changed after persistence")
            }
            const progress = mergePaymentProgress(existing, snapshot.payment)
            const fresh = progress.status === snapshot.payment.status
            await transaction.orm.public.Order.where({ id: existing.orderId }).update({
                status: progress.status,
                ...(snapshot.order.customerName ? { customerName: snapshot.order.customerName } : {}),
                ...(snapshot.order.customerPhone ? { customerPhone: snapshot.order.customerPhone } : {}),
                updatedAt: now,
            })
            await transaction.orm.public.Payment.where({ id: existing.id }).update({
                ...snapshot.payment,
                ...progress,
                stripePaymentIntentId: snapshot.payment.stripePaymentIntentId ?? existing.stripePaymentIntentId,
                stripeChargeId: snapshot.payment.stripeChargeId ?? existing.stripeChargeId,
                stripeBalanceTransactionId: snapshot.payment.stripeBalanceTransactionId ?? existing.stripeBalanceTransactionId,
                stripeStatus: fresh ? snapshot.payment.stripeStatus : existing.stripeStatus,
                paymentMethodType: snapshot.payment.paymentMethodType ?? existing.paymentMethodType,
                cardBrand: snapshot.payment.cardBrand ?? existing.cardBrand,
                cardLast4: snapshot.payment.cardLast4 ?? existing.cardLast4,
                receiptUrl: snapshot.payment.receiptUrl ?? existing.receiptUrl,
                receiptNumber: snapshot.payment.receiptNumber ?? existing.receiptNumber,
                failureCode: fresh ? snapshot.payment.failureCode : existing.failureCode,
                failureMessage: fresh ? snapshot.payment.failureMessage : existing.failureMessage,
                feeInCents: snapshot.payment.feeInCents ?? existing.feeInCents,
                netInCents: snapshot.payment.netInCents ?? existing.netInCents,
                balanceCurrency: snapshot.payment.balanceCurrency ?? existing.balanceCurrency,
                paidAt: existing.paidAt ?? (["paid", "refunded"].includes(progress.status) ? receipt.occurredAt : null),
                revision: existing.revision + 1,
                updatedAt: now,
            })
        } else {
            const order = await transaction.orm.public.Order.create({ ...snapshot.order, userId })
            for (const item of snapshot.items) {
                await transaction.orm.public.OrderItem.create({ ...item, orderId: order.id })
            }
            await transaction.orm.public.Payment.create({
                ...snapshot.payment, orderId: order.id,
                paidAt: ["paid", "refunded"].includes(snapshot.payment.status) ? receipt.occurredAt : null,
            })
        }
    })
}

async function syncStripeSession(stripe: Stripe, sessionId: string, event: Stripe.Event) {
    const receipt: EventReceipt = {
        id: `stripe:${event.id}`, provider: "stripe", eventType: event.type,
        subjectId: sessionId, occurredAt: new Date(event.created * 1000).toISOString(),
    }
    for (let attempt = 0; attempt < 3; attempt += 1) {
        const previous = await db.orm.public.Payment.where({ stripeSessionId: sessionId }).select("revision").first()
        const snapshot = await readSnapshot(stripe, sessionId, event.type)
        if (!snapshot) return "ignored"
        if (snapshot.clerkId) await getOrSyncUser(snapshot.clerkId)
        try {
            return await persistStripeSnapshot(receipt, snapshot, previous?.revision ?? null)
        } catch (error) {
            if (!(error instanceof SnapshotConflict) || attempt === 2) throw error
        }
    }
    throw new Error("Concurrent checkout updates could not be reconciled")
}

export async function handleStripeEvent(event: Stripe.Event, stripe = getStripe()) {
    if (!["checkout.session.completed", "checkout.session.async_payment_succeeded",
        "checkout.session.async_payment_failed", "checkout.session.expired", "charge.refunded",
        "refund.updated", "refund.failed"].includes(event.type)) return "ignored"
    if (await db.orm.public.WebhookEvent.first({ id: `stripe:${event.id}` })) return "duplicate"
    switch (event.type) {
        case "checkout.session.completed":
        case "checkout.session.async_payment_succeeded":
        case "checkout.session.async_payment_failed":
        case "checkout.session.expired":
            return syncStripeSession(stripe, event.data.object.id, event)
        case "charge.refunded":
        case "refund.updated":
        case "refund.failed": {
            const payment = event.data.object
            let intentId = objectId(payment.payment_intent)
            if (!intentId && payment.object === "refund" && payment.charge) {
                intentId = objectId((await stripe.charges.retrieve(objectId(payment.charge)!)).payment_intent)
            }
            if (!intentId) return "ignored"
            const intent = await stripe.paymentIntents.retrieve(intentId)
            if (intent.metadata.app && intent.metadata.app !== CHECKOUT_APP) return "ignored"
            for await (const session of stripe.checkout.sessions.list({ payment_intent: intentId, limit: 100 })) {
                const result = await syncStripeSession(stripe, session.id, event)
                if (result !== "ignored") return result
            }
            if (intent.metadata.app === CHECKOUT_APP) throw new Error("Shop payment has no checkout session yet")
            return "ignored"
        }
        default:
            return "ignored"
    }
}