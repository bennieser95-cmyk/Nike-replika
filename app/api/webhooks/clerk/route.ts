import { Webhook } from "svix"
import { applyClerkEvent, parseClerkProfile, type UserProfile } from "@/lib/users"
import { isRecord } from "@/lib/webhooks"

export const runtime = "nodejs"

export async function POST(request: Request) {
    const secret = process.env.CLERK_WEBHOOK_SECRET
    if (!secret) {
        console.error("CLERK_WEBHOOK_SECRET ist nicht gesetzt.")
        return Response.json({ error: "Server nicht konfiguriert." }, { status: 500 })
    }

    const eventId = request.headers.get("svix-id") ?? ""
    let event: unknown
    try {
        const payload = await request.text()
        new Webhook(secret).verify(payload, {
            "svix-id": eventId,
            "svix-timestamp": request.headers.get("svix-timestamp") ?? "",
            "svix-signature": request.headers.get("svix-signature") ?? "",
        })
        event = JSON.parse(payload)
    } catch {
        return Response.json({ error: "Ungültige Signatur." }, { status: 400 })
    }

    if (!isRecord(event) || typeof event.type !== "string") {
        return Response.json({ error: "Ungültiges Ereignis." }, { status: 400 })
    }
    if (!["user.created", "user.updated", "user.deleted"].includes(event.type)) {
        return Response.json({ received: true })
    }

    let profile: UserProfile | null = null
    let clerkId: string
    let occurredAt: string
    try {
        if (!isRecord(event.data) || typeof event.data.id !== "string" || !event.data.id ||
            typeof event.timestamp !== "number" || !Number.isFinite(event.timestamp)) {
            throw new Error("Invalid Clerk event")
        }
        clerkId = event.data.id
        occurredAt = new Date(event.timestamp).toISOString()
        if (event.type !== "user.deleted") profile = parseClerkProfile(event.data)
    } catch {
        return Response.json({ error: "Ungültiges Benutzerprofil." }, { status: 400 })
    }

    try {
        await applyClerkEvent({
            id: `clerk:${eventId}`, provider: "clerk", eventType: event.type,
            subjectId: clerkId, occurredAt,
        }, profile)
    } catch {
        console.error("Clerk-Synchronisierung fehlgeschlagen:", eventId)
        return Response.json({ error: "Synchronisierung fehlgeschlagen." }, { status: 500 })
    }

    return Response.json({ received: true })
}
