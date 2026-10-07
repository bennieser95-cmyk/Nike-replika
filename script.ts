import { db } from "./src/prisma/db";

async function main() {
  try {
    await db.orm.public.User.select("id").limit(1).all();
    console.log("Datenbankverbindung erfolgreich.");
  } finally {
    await db.close();
  }
}

main().catch(() => {
  console.error("Datenbankverbindung fehlgeschlagen.");
  process.exitCode = 1;
});