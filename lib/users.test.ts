import { strict as assert } from "node:assert"
import { test } from "node:test"
import { parseClerkProfile, shouldUpdateProfile } from "./users"
import { POST } from "../app/api/webhooks/clerk/route"
import { Webhook } from "svix"

test("Clerk profile selects primary email and preserves optional fields", () => {
    const profile = parseClerkProfile({
        id: "user_test", updated_at: 1700000000000, first_name: "Ada", last_name: "Lovelace",
        primary_email_address_id: "primary",
        email_addresses: [
            { id: "other", email_address: "other@example.test" },
            { id: "primary", email_address: "ada@example.test" },
        ],
    })
    assert.equal(profile.email, "ada@example.test")
    assert.equal(profile.name, "Ada Lovelace")
    assert.equal(profile.imageUrl, null)
})

test("Clerk users without email remain valid users", () => {
    const profile = parseClerkProfile({ id: "user_test", updated_at: 1700000000000, email_addresses: [] })
    assert.equal(profile.email, null)
    assert.equal(profile.name, null)
    assert.throws(() => parseClerkProfile({ id: "user_test", email_addresses: [] }))
    assert.throws(() => parseClerkProfile(null))
})

test("Older and identical profile snapshots cannot overwrite newer data", () => {
    assert.equal(shouldUpdateProfile(null, "2026-10-04T12:00:00Z"), true)
    assert.equal(shouldUpdateProfile("2026-10-04T12:00:00Z", "2026-10-04T11:00:00Z"), false)
    assert.equal(shouldUpdateProfile("2026-10-04T12:00:00Z", "2026-10-04T12:00:00Z"), false)
    assert.equal(shouldUpdateProfile("2026-10-04T12:00:00Z", "2026-10-04T13:00:00Z"), true)
})

test("Clerk webhook rejects invalid signatures and acknowledges signed unrelated events", async () => {
    const previous = process.env.CLERK_WEBHOOK_SECRET
    const secret = `whsec_${Buffer.from("local-test-secret-not-a-credential").toString("base64")}`
    process.env.CLERK_WEBHOOK_SECRET = secret
    try {
        const invalid = await POST(new Request("http://localhost/api/webhooks/clerk", { method: "POST", body: "{}" }))
        assert.equal(invalid.status, 400)
        const payload = JSON.stringify({ type: "session.created", data: {} })
        const now = new Date()
        const response = await POST(new Request("http://localhost/api/webhooks/clerk", {
            method: "POST", body: payload,
            headers: {
                "svix-id": "msg_test",
                "svix-timestamp": String(Math.floor(now.getTime() / 1000)),
                "svix-signature": new Webhook(secret).sign("msg_test", now, payload),
            },
        }))
        assert.equal(response.status, 200)
    } finally {
        if (previous === undefined) delete process.env.CLERK_WEBHOOK_SECRET
        else process.env.CLERK_WEBHOOK_SECRET = previous
    }
})