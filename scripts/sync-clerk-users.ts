import nextEnv from "@next/env"

nextEnv.loadEnvConfig(process.cwd())

const { db } = await import("../src/prisma/db")
const { getClerkBackend, parseClerkProfile, syncUserProfile } = await import("../lib/users")

try {
    const client = getClerkBackend()
    let synced = 0
    let offset = 0
    for (; ;) {
        const page = await client.users.getUserList({ limit: 100, offset, orderBy: "+created_at" })
        for (const user of page.data) {
            if (await syncUserProfile(parseClerkProfile(user.raw))) synced += 1
        }
        offset += page.data.length
        if (page.data.length === 0 || offset >= page.totalCount) break
    }
    console.log(`Clerk-Abgleich abgeschlossen: ${synced} Benutzer.`)
} catch {
    console.error("Clerk-Abgleich fehlgeschlagen. Datenbank und Clerk-Konfiguration pruefen.")
    process.exitCode = 1
} finally {
    await db.close()
}