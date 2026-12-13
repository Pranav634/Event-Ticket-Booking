import "dotenv/config";
import pg from "pg";
import bcrypt from "bcryptjs";

const DATABASE_URL = process.env["DATABASE_URL"]!;
const pool = new pg.Pool({ connectionString: DATABASE_URL });

async function seed() {
  const client = await pool.connect();
  try {
    const adminHash = await bcrypt.hash("admin1234", 10);
    const userHash = await bcrypt.hash("user1234", 10);

    await client.query(
      `INSERT INTO "User" (id, email, "passwordHash", role)
       VALUES (gen_random_uuid(), 'admin@eventhub.com', $1, 'ADMIN')
       ON CONFLICT (email) DO NOTHING`,
      [adminHash],
    );

    await client.query(
      `INSERT INTO "User" (id, email, "passwordHash", role)
       VALUES (gen_random_uuid(), 'user@eventhub.com', $1, 'USER')
       ON CONFLICT (email) DO NOTHING`,
      [userHash],
    );

    const events = [
      { code: "ROCK-2027", name: "Rock Night 2027", venue: "National Stadium", category: "CONCERT", startsAt: "2027-03-15T19:30:00Z", priceMinor: 150000, seats: 500 },
      { code: "JSCONF-27", name: "JSConf India 2027", venue: "Bangalore International Centre", category: "CONFERENCE", startsAt: "2027-04-10T09:00:00Z", priceMinor: 250000, seats: 300 },
      { code: "IPL-MUM-27", name: "IPL: Mumbai vs Chennai", venue: "Wankhede Stadium", category: "SPORTS", startsAt: "2027-05-01T16:00:00Z", priceMinor: 80000, seats: 1000 },
      { code: "HAM-BOM", name: "Hamilton — The Musical", venue: "NCPA Mumbai", category: "THEATRE", startsAt: "2027-06-20T18:00:00Z", priceMinor: 350000, seats: 200 },
      { code: "EDM-GOA", name: "Sunburn Goa 2027", venue: "Vagator Beach", category: "CONCERT", startsAt: "2027-12-28T17:00:00Z", priceMinor: 500000, seats: 2000 },
      { code: "PYCON-27", name: "PyCon India 2027", venue: "Hyderabad Convention Centre", category: "CONFERENCE", startsAt: "2027-09-20T10:00:00Z", priceMinor: 120000, seats: 400 },
    ];

    for (const ev of events) {
      await client.query(
        `INSERT INTO "Event" (id, code, name, venue, category, "startsAt", "priceMinor", "seatsAvailable")
         VALUES (gen_random_uuid(), $1, $2, $3, $4::\"Category\", $5::timestamptz, $6, $7)
         ON CONFLICT (code) DO NOTHING`,
        [ev.code, ev.name, ev.venue, ev.category, ev.startsAt, ev.priceMinor, ev.seats],
      );
    }

    console.log("Seeded: admin@eventhub.com / admin1234 (ADMIN)");
    console.log("Seeded: user@eventhub.com / user1234 (USER)");
    console.log(`Seeded: ${events.length} events`);
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
