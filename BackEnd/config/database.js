import { Pool } from "pg";
import env from "dotenv";

env.config();

// Use correct Postgres vars
const { PGHOST, PGDATABASE, PGUSER, PGPASSWORD, PGPORT } = process.env;

const db = new Pool({
  host: PGHOST,
  database: PGDATABASE,
  user: PGUSER,
  password: PGPASSWORD,
  port: PGPORT || 5432,  // default to 5432
  ssl: {
    rejectUnauthorized: false, // good for dev / staging
  },
});

// Optional: check connection once
db.connect()
  .then(() => console.log("✅ PostgreSQL connected"))
  .catch((err) => console.error("❌ DB connection error:", err));

export default db;