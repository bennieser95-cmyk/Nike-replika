import { createClerkClient } from "@clerk/nextjs/server"
import { db } from "../src/prisma/db"
import { isRecord, lockSubject, processWebhook, type EventReceipt, type Transaction } from "./webhooks"

export type UserProfile = {
    clerkId: string
    email: string | null
    name: string | null
    firstName: string | null
    lastName: string | null
    imageUrl: string | null
    clerkUpdatedAt: string
}

function optionalString(value: unknown) {
    if (value === undefined || value === null) return null
    if (typeof value !== "string") throw new Error("Invalid Clerk profile field")
    return value
}

export function parseClerkProfile(value: unknown): UserProfile {
    if (!isRecord(value) || typeof value.id !== "string" || !value.id ||
        typeof value.updated_at !== "number" || !Number.isFinite(value.updated_at) ||
        !Array.isArray(value.email_addresses)) {
        throw new Error("Invalid Clerk profile")
    }
    const emails = value.email_addresses.map((email: unknown) => {
        if (!isRecord(email) || typeof email.id !== "string" || typeof email.email_address !== "string") {
            throw new Error("Invalid Clerk email")
        }
        return { id: email.id, address: email.email_address }
    })
    const firstName = optionalString(value.first_name)
    const lastName = optionalString(value.last_name)
    return {
        clerkId: value.id,
        email: (emails.find((email) => email.id === value.primary_email_address_id) ?? emails[0])?.address ?? null,
        name: [firstName, lastName].filter(Boolean).join(" ").trim() || null,
        firstName,
        lastName,
        imageUrl: optionalString(value.image_url),
        clerkUpdatedAt: new Date(value.updated_at).toISOString(),
    }
}

export function shouldUpdateProfile(stored: string | null, incoming: string) {
    return stored === null || Date.parse(incoming) > Date.parse(stored)
}

async function saveProfile(transaction: Transaction, profile: UserProfile) {
    const deleted = await transaction.orm.public.WebhookEvent.where({
        provider: "clerk", subjectId: profile.clerkId, eventType: "user.deleted",
    }).first()
    if (deleted) return null
    const existing = await transaction.orm.public.User.where({ clerkId: profile.clerkId }).first()
    if (existing) {
        if (shouldUpdateProfile(existing.clerkUpdatedAt, profile.clerkUpdatedAt)) {
            await transaction.orm.public.User.where({ id: existing.id }).update({
                ...profile, updatedAt: new Date().toISOString(),
            })
        }
        return existing.id
    }
    const created = await transaction.orm.public.User.create(profile)
    return created.id
}

export async function syncUserProfile(profile: UserProfile) {
    return db.transaction(async (transaction) => {
        await lockSubject(transaction, `clerk:${profile.clerkId}`)
        return saveProfile(transaction, profile)
    })
}

export async function applyClerkEvent(receipt: EventReceipt, profile: UserProfile | null) {
    return processWebhook(receipt, async (transaction) => {
        if (receipt.eventType === "user.deleted") {
            await transaction.orm.public.User.where({ clerkId: receipt.subjectId }).delete()
        } else if (profile) {
            await saveProfile(transaction, profile)
        }
    })
}

export function getClerkBackend() {
    const secretKey = process.env.CLERK_SECRET_KEY
    if (!secretKey) throw new Error("CLERK_SECRET_KEY is not configured")
    return createClerkClient({ secretKey })
}

export async function getOrSyncUser(clerkId: string) {
    const existing = await db.orm.public.User.where({ clerkId }).select("id").first()
    if (existing) return existing.id
    const deleted = await db.orm.public.WebhookEvent.where({
        provider: "clerk", subjectId: clerkId, eventType: "user.deleted",
    }).select("id").first()
    if (deleted) return null
    try {
        const user = await getClerkBackend().users.getUser(clerkId)
        return syncUserProfile(parseClerkProfile(user.raw))
    } catch (error) {
        if (isRecord(error) && error.status === 404) return null
        throw error
    }
}