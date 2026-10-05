import { strict as assert } from "node:assert"
import { after, test } from "node:test"
import Stripe from "stripe"
import { db } from "../src/prisma/db"
import { applyClerkEvent, syncUserProfile, type UserProfile } from "./users"
import { CHECKOUT_APP, handleStripeEvent, isShopSession, mergePaymentProgress, normalizeStripeOrder, paymentDetails, persistStripeSnapshot } from "./orders"
import { POST } from "../app/api/webhooks/stripe/route"
import type { EventReceipt } from "./webhooks"

function checkout(overrides: Partial<Stripe.Checkout.Session> = {}): Stripe.Checkout.Session {
    return {
        id: "cs_test_example", object: "checkout.session", mode: "payment", status: "complete",
        payment_status: "paid", amount_subtotal: 1000, amount_total: 1000, currency: "eur",
        created: 1791115200, livemode: false, customer: null, payment_intent: null,
        metadata: { app: CHECKOUT_APP }, total_details: { amount_discount: 0, amount_shipping: 0, amount_tax: 0 },
        ...overrides,
    } as Stripe.Checkout.Session
}

function lineItem(overrides: Partial<Stripe.LineItem> = {}): Stripe.LineItem {
    return {
        id: "li_test_example", object: "item", description: "Original product name", quantity: 2,
        amount_subtotal: 1000, amount_total: 1000, amount_discount: 0, amount_tax: 0, currency: "eur",
        price: { unit_amount: 500, product: { id: "prod_test", metadata: { productId: "shoe-1" } } },
        ...overrides,
    } as Stripe.LineItem
}

test("Stripe snapshots preserve purchased names, prices and shipping without repricing", () => {
    const snapshot = normalizeStripeOrder(checkout({
        metadata: { app: CHECKOUT_APP, userId: "user_example" },
        collected_information: {
            business_name: null,
            individual_name: null,
            shipping_details: {
                name: "Test Buyer", address: {
                    line1: "Teststrasse 1", line2: null, city: "Berlin", state: null, postal_code: "10115", country: "DE",
                }
            }
        },
    }), [lineItem()], null, null, 0, "checkout.session.completed")
    assert.equal(snapshot.items[0].unitPriceInCents, 500)
    assert.equal(snapshot.items[0].name, "Original product name")
    assert.equal(snapshot.order.shippingCity, "Berlin")
    assert.equal(snapshot.clerkId, "user_example")
    assert.equal(snapshot.payment.status, "paid")
})

test("Stripe payment details store method, card, receipt, failure and fees", () => {
    const charge = {
        id: "ch_test_example", object: "charge", balance_transaction: {
            id: "txn_test_example", object: "balance_transaction", fee: 45, net: 955, currency: "eur",
        },
        payment_method_details: { type: "card", card: { brand: "visa", last4: "4242" } },
        receipt_url: "https://pay.stripe.com/receipts/example", receipt_number: "1234-5678",
        failure_code: null, failure_message: null,
    } as unknown as Stripe.Charge
    const intent = { id: "pi_test_example", status: "succeeded", amount_received: 1000, last_payment_error: null } as unknown as Stripe.PaymentIntent
    const snapshot = normalizeStripeOrder(checkout({
        customer_details: { name: "Test Buyer", phone: "+49123", email: "buyer@example.com" } as Stripe.Checkout.Session.CustomerDetails,
    }), [lineItem()], intent, charge, 0, "checkout.session.completed")
    assert.equal(snapshot.order.customerName, "Test Buyer")
    assert.equal(snapshot.order.customerPhone, "+49123")
    assert.equal(snapshot.payment.stripeBalanceTransactionId, "txn_test_example")
    assert.equal(snapshot.payment.paymentMethodType, "card")
    assert.equal(snapshot.payment.cardBrand, "visa")
    assert.equal(snapshot.payment.cardLast4, "4242")
    assert.equal(snapshot.payment.receiptUrl, "https://pay.stripe.com/receipts/example")
    assert.equal(snapshot.payment.feeInCents, 45)
    assert.equal(snapshot.payment.netInCents, 955)
    assert.equal(snapshot.payment.balanceCurrency, "eur")

    const failed = paymentDetails({
        last_payment_error: { code: "card_declined", message: "Your card was declined.", payment_method: { type: "card" } },
    } as unknown as Stripe.PaymentIntent, null)
    assert.equal(failed.failureCode, "card_declined")
    assert.equal(failed.failureMessage, "Your card was declined.")
    assert.equal(failed.feeInCents, null)
})

test("Unpaid completed checkout remains pending; asynchronous failure and expiry fail", () => {
    const session = checkout({ payment_status: "unpaid" })
    assert.equal(normalizeStripeOrder(session, [lineItem()], null, null, 0, "checkout.session.completed").payment.status, "pending")
    assert.equal(normalizeStripeOrder(session, [lineItem()], null, null, 0, "checkout.session.async_payment_failed").payment.status, "failed")
    assert.equal(normalizeStripeOrder({ ...session, status: "expired" }, [lineItem()], null, null, 0, "checkout.session.expired").payment.status, "failed")
})

test("Partial and full refunds have distinct statuses", () => {
    assert.equal(normalizeStripeOrder(checkout(), [lineItem()], null, null, 400, "charge.refunded").payment.status, "paid")
    assert.equal(normalizeStripeOrder(checkout(), [lineItem()], null, null, 1000, "charge.refunded").payment.status, "refunded")
    assert.throws(() => normalizeStripeOrder(checkout(), [lineItem()], null, null, 1001, "charge.refunded"))
})

test("Free completed checkout needs no PaymentIntent; guests and missing shipping remain null", () => {
    const snapshot = normalizeStripeOrder(checkout({ amount_total: 0, payment_status: "no_payment_required" }),
        [lineItem({ amount_total: 0 })], null, null, 0, "checkout.session.completed")
    assert.equal(snapshot.payment.status, "paid")
    assert.equal(snapshot.payment.stripePaymentIntentId, null)
    assert.equal(snapshot.clerkId, null)
    assert.equal(snapshot.order.shippingName, null)
})

test("Foreign sessions are ignored; legacy shop sessions remain supported", () => {
    assert.equal(isShopSession(checkout({ metadata: { app: "another-shop" } }), [lineItem()]), false)
    assert.equal(isShopSession(checkout({ metadata: {} }), [lineItem()]), true)
    assert.equal(isShopSession(checkout({ metadata: {} }), [lineItem({ price: null })]), false)
    assert.equal(isShopSession(checkout({ mode: "subscription" }), [lineItem()]), false)
})

test("Invalid or incomplete Stripe purchase data fails before writes", () => {
    assert.throws(() => normalizeStripeOrder(checkout({ amount_total: -1 }), [lineItem()], null, null, 0, "test"))
    assert.throws(() => normalizeStripeOrder(checkout(), [lineItem({ quantity: 0 })], null, null, 0, "test"))
    assert.throws(() => normalizeStripeOrder(checkout(), [lineItem({ description: null })], null, null, 0, "test"))
    assert.throws(() => normalizeStripeOrder(checkout(), [lineItem({ price: null })], null, null, 0, "test"))
})

test("Delayed events cannot reverse paid/refunded states or successful refund totals", () => {
    const paid = { status: "paid" as const, amountReceivedInCents: 1000, amountRefundedInCents: 400 }
    const pending = { status: "pending" as const, amountReceivedInCents: 0, amountRefundedInCents: 0 }
    assert.deepEqual(mergePaymentProgress(paid, pending), paid)
    const refunded = { ...paid, status: "refunded" as const, amountRefundedInCents: 1000 }
    assert.deepEqual(mergePaymentProgress(refunded, paid), refunded)
    assert.equal(mergePaymentProgress({ ...pending, status: "failed" }, paid).status, "paid")
})

test("Stripe webhook verifies raw signatures without contacting Stripe for unrelated events", async () => {
    const oldSecret = process.env.STRIPE_WEBHOOK_SECRET
    const oldKey = process.env.STRIPE_SECRET_KEY
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_local_test_only"
    process.env.STRIPE_SECRET_KEY = "sk_test_local_test_only"
    try {
        const invalid = await POST(new Request("http://localhost/api/webhooks/stripe", {
            method: "POST", body: "{}", headers: { "stripe-signature": "invalid" },
        }))
        assert.equal(invalid.status, 400)
        const payload = JSON.stringify({ id: "evt_test_ignored", type: "customer.created", data: { object: {} } })
        const signature = await Stripe.webhooks.generateTestHeaderStringAsync({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET })
        const response = await POST(new Request("http://localhost/api/webhooks/stripe", {
            method: "POST", body: payload, headers: { "stripe-signature": signature },
        }))
        assert.equal(response.status, 200)
    } finally {
        if (oldSecret === undefined) delete process.env.STRIPE_WEBHOOK_SECRET
        else process.env.STRIPE_WEBHOOK_SECRET = oldSecret
        if (oldKey === undefined) delete process.env.STRIPE_SECRET_KEY
        else process.env.STRIPE_SECRET_KEY = oldKey
    }
})

test("Database: replay, concurrency, rollback, refunds, Clerk ordering and user deletion", {
    skip: !process.env.TEST_DATABASE_URL,
}, async () => {
    assert.equal(process.env.DATABASE_URL, process.env.TEST_DATABASE_URL, "Tests require an explicitly isolated database")
    const suffix = crypto.randomUUID()
    const session = checkout({ id: `cs_test_${suffix}` })
    const snapshot = normalizeStripeOrder(session, [lineItem()], null, null, 0, "checkout.session.completed")
    const receipt: EventReceipt = {
        id: `stripe:evt_${suffix}`, provider: "stripe", subjectId: session.id,
        eventType: "checkout.session.completed", occurredAt: new Date().toISOString(),
    }
    const profile: UserProfile = {
        clerkId: `user_${suffix}`, email: null, name: "Current", firstName: "Current", lastName: null,
        imageUrl: null, clerkUpdatedAt: "2026-10-04T12:00:00Z",
    }
    const ids = await Promise.all([syncUserProfile(profile), syncUserProfile(profile)])
    assert.equal(ids[0], ids[1])
    await syncUserProfile({ ...profile, name: "Stale", clerkUpdatedAt: "2026-10-04T11:00:00Z" })
    assert.equal((await db.orm.public.User.where({ clerkId: profile.clerkId }).first())?.name, "Current")
    snapshot.clerkId = profile.clerkId
    const results = await Promise.all([
        persistStripeSnapshot(receipt, snapshot, null), persistStripeSnapshot(receipt, snapshot, null),
    ])
    assert.deepEqual(results.sort(), ["duplicate", "processed"])
    const payment = await db.orm.public.Payment.where({ stripeSessionId: session.id }).first()
    assert.ok(payment)
    assert.equal((await db.orm.public.OrderItem.where({ orderId: payment.orderId }).all()).length, 1)
    assert.equal((await db.orm.public.Order.first({ id: payment.orderId }))?.userId, ids[0])

    const failedReceipt = { ...receipt, id: `${receipt.id}_rollback`, subjectId: `${session.id}_rollback` }
    const invalidSnapshot = {
        ...snapshot, payment: { ...snapshot.payment, stripeSessionId: failedReceipt.subjectId },
        items: [{ ...snapshot.items[0], quantity: 0 }],
    }
    await assert.rejects(() => persistStripeSnapshot(failedReceipt, invalidSnapshot, null))
    assert.equal(await db.orm.public.WebhookEvent.first({ id: failedReceipt.id }), null)
    assert.equal(await db.orm.public.Payment.where({ stripeSessionId: failedReceipt.subjectId }).first(), null)
    assert.equal((await db.orm.public.Order.where({ userId: ids[0]! }).all()).length, 1)
    await persistStripeSnapshot(failedReceipt, { ...invalidSnapshot, items: snapshot.items }, null)

    const refundReceipt = { ...receipt, id: `${receipt.id}_refund`, eventType: "charge.refunded" }
    const refunded = { ...snapshot, payment: { ...snapshot.payment, status: "refunded" as const, amountRefundedInCents: 1000 } }
    await persistStripeSnapshot(refundReceipt, refunded, payment.revision)
    await assert.rejects(() => persistStripeSnapshot({ ...receipt, id: `${receipt.id}_conflict` }, snapshot, payment.revision))
    await persistStripeSnapshot({ ...receipt, id: `${receipt.id}_late` }, snapshot, payment.revision + 1)
    assert.equal((await db.orm.public.Payment.where({ stripeSessionId: session.id }).first())?.status, "refunded")
    assert.equal((await db.orm.public.Order.first({ id: payment.orderId }))?.status, "refunded")

    await applyClerkEvent({ ...receipt, id: `clerk:msg_${suffix}`, provider: "clerk", subjectId: profile.clerkId, eventType: "user.deleted" }, null)
    assert.equal((await db.orm.public.Order.first({ id: payment.orderId }))?.userId, null)
    assert.equal(await syncUserProfile({ ...profile, clerkUpdatedAt: "2026-10-05T12:00:00Z" }), null)
    assert.equal(await db.orm.public.User.where({ clerkId: profile.clerkId }).first(), null)
})

test("Database: Stripe pagination, concurrent events, pending refunds and refund-before-checkout", {
    skip: !process.env.TEST_DATABASE_URL,
}, async () => {
    assert.equal(process.env.DATABASE_URL, process.env.TEST_DATABASE_URL)
    const suffix = crypto.randomUUID()
    const session = checkout({ id: `cs_test_pages_${suffix}`, amount_total: 2000, amount_subtotal: 2000 })
    const intent = {
        id: `pi_${suffix}`, object: "payment_intent", status: "succeeded", amount_received: 2000,
        metadata: { app: CHECKOUT_APP }, latest_charge: { id: `ch_${suffix}`, object: "charge", balance_transaction: "txn_test" },
    }
    let linePages = 0
    const stripe = new Stripe("sk_test_local_only", {
        httpClient: Stripe.createFetchHttpClient(async (input) => {
            const url = new URL(String(input))
            let response: unknown
            if (url.pathname.endsWith("/line_items")) {
                linePages += 1
                const last = url.searchParams.has("starting_after")
                response = { object: "list", url: url.pathname, has_more: !last, data: [lineItem({ id: last ? "li_second" : "li_first" })] }
            } else if (url.pathname.endsWith("/refunds")) {
                response = {
                    object: "list", url: url.pathname, has_more: false, data: [
                        { id: "re_ok", status: "succeeded", amount: 400 },
                        { id: "re_pending", status: "pending", amount: 500 },
                        { id: "re_failed", status: "failed", amount: 600 },
                    ]
                }
            } else if (url.pathname.endsWith("/balance_transactions/txn_test")) {
                response = { id: "txn_test", object: "balance_transaction", fee: 88, net: 1912, currency: "eur" }
            } else if (url.pathname.endsWith("/checkout/sessions")) {
                response = { object: "list", url: url.pathname, has_more: false, data: [session] }
            } else if (url.pathname.includes("/payment_intents/")) response = intent
            else if (url.pathname.includes("/checkout/sessions/")) response = { ...session, payment_intent: intent }
            else throw new Error(`Unexpected mocked Stripe path: ${url.pathname}`)
            return Response.json(response)
        })
    })
    const event = {
        id: `evt_pages_${suffix}`, type: "refund.updated", created: 1791115200,
        data: { object: { id: "re_ok", object: "refund", payment_intent: intent.id } },
    } as Stripe.Event
    await Promise.all([handleStripeEvent(event, stripe), handleStripeEvent({ ...event, id: `${event.id}_other` }, stripe)])
    const payment = await db.orm.public.Payment.where({ stripeSessionId: session.id }).first()
    assert.ok(payment)
    assert.equal(payment.status, "paid")
    assert.equal(payment.amountRefundedInCents, 400)
    assert.equal(payment.stripeBalanceTransactionId, "txn_test")
    assert.equal(payment.feeInCents, 88)
    assert.equal(payment.netInCents, 1912)
    assert.equal(payment.balanceCurrency, "eur")
    assert.equal((await db.orm.public.OrderItem.where({ orderId: payment.orderId }).all()).length, 2)
    assert.ok(linePages >= 4)
    const offlineStripe = new Stripe("sk_test_local_only", {
        httpClient: Stripe.createFetchHttpClient(async () => { throw new Error("Stripe is unavailable") }),
    })
    assert.equal(await handleStripeEvent(event, offlineStripe), "duplicate")
})

after(async () => { await db.close() })