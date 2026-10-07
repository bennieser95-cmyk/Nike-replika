import { db } from "../src/prisma/db"

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

export type EventReceipt = {
    id: string
    provider: "clerk" | "stripe"
    eventType: string
    subjectId: string
    occurredAt: string
}

export async function lockSubject(transaction: Transaction, key: string) {
    await transaction.execute(
        db.raw.sql`SELECT pg_advisory_xact_lock(hashtextextended(${key}::text, 0))`
            .affectedCount().build(),
    )
}

export async function processWebhook(
    receipt: EventReceipt,
    apply: (transaction: Transaction) => Promise<void>,
) {
    return db.transaction(async (transaction) => {
        await lockSubject(transaction, `${receipt.provider}:${receipt.subjectId}`)
        if (await transaction.orm.public.WebhookEvent.first({ id: receipt.id })) return "duplicate"
        await apply(transaction)
        await transaction.orm.public.WebhookEvent.create(receipt)
        return "processed"
    })
}

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}