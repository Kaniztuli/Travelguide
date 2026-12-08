// One-time setup:   npm run setup        (inside the "server" folder)
//   1. creates the database and the 3 tables
//   2. copies the 10 starting destinations into the destinations table
//   3. creates (or updates) the admin account from the .env file
//
// To restore the original 10 destinations later:   npm run reset

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

import { config } from "../config.js";
import { hashPassword } from "../auth.js";
import seedDestinations from "../data/seedDestinations.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const reset = process.argv.includes("--reset");

function stop(message) {
  console.error("\nSETUP STOPPED: " + message + "\n");
  process.exit(1);
}

if (!/^[A-Za-z0-9_]+$/.test(config.db.name)) {
  stop("DB_NAME may only contain letters, numbers and underscores.");
}
if (!config.admin.password || config.admin.password.length < 8) {
  stop("Open server/.env and set ADMIN_PASSWORD (at least 8 characters), then run again.");
}
if (!config.admin.username || config.admin.username.length > 50) {
  stop("ADMIN_USERNAME in server/.env must be 1 to 50 characters.");
}

let connection;
try {
  connection = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    charset: "utf8mb4",
    ssl: config.db.ssl ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
    multipleStatements: true,
  });
} catch (error) {
  console.error("Could not connect to MySQL: " + error.message);
  stop(
    "Is MySQL started in the XAMPP Control Panel? " +
      "Also check DB_HOST, DB_PORT, DB_USER and DB_PASSWORD in server/.env."
  );
}

try {
  // 1. Database and tables
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${config.db.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await connection.query(`USE \`${config.db.name}\``);
  await connection.query(fs.readFileSync(path.join(here, "..", "schema.sql"), "utf8"));
  console.log(`Database "${config.db.name}" and tables are ready.`);

  // 2. Starting destinations
  if (reset) {
    await connection.query("DELETE FROM destinations");
    console.log("Old destinations removed (reset).");
  }
  const [countRows] = await connection.query("SELECT COUNT(*) AS total FROM destinations");
  if (Number(countRows[0].total) === 0) {
    for (const d of seedDestinations) {
      await connection.execute(
        `INSERT INTO destinations
          (id, name, location, description, image, wiki_title, lat, lng,
           best_time, how_to_go, highlights, cost_per_day)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          d.id,
          d.name,
          d.location,
          d.description,
          d.image,
          d.wikiTitle || "",
          d.lat,
          d.lng,
          d.bestTime,
          d.howToGo,
          JSON.stringify(d.highlights),
          d.costPerDay,
        ]
      );
    }
    console.log(`${seedDestinations.length} destinations added.`);
  } else {
    console.log(
      `Destinations table already has ${countRows[0].total} rows (nothing added). ` +
        "Use  npm run reset  to restore the original 10."
    );
  }

  // 3. Admin account (the password is stored as a hash)
  const passwordHash = await hashPassword(config.admin.password);
  const [admins] = await connection.execute("SELECT id FROM admins WHERE username = ?", [
    config.admin.username,
  ]);
  if (admins.length === 0) {
    await connection.execute("INSERT INTO admins (username, password_hash) VALUES (?, ?)", [
      config.admin.username,
      passwordHash,
    ]);
    console.log(`Admin account "${config.admin.username}" created.`);
  } else {
    await connection.execute("UPDATE admins SET password_hash = ? WHERE username = ?", [
      passwordHash,
      config.admin.username,
    ]);
    console.log(`Admin "${config.admin.username}" already existed: password updated from .env.`);
  }

  console.log("\nSetup finished. Now run:  npm start\n");
} catch (error) {
  console.error(error);
  stop("Something failed while setting up the database (see the message above).");
} finally {
  await connection.end();
}
