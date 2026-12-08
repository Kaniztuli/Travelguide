// Database layer: the ONLY file that talks to MySQL.
// Every query uses "?" placeholders (prepared statements), which stops SQL injection.

// Creates a connection pool (a few ready connections that are reused)
export async function createPool(db) {
  const { default: mysql } = await import("mysql2/promise");

  return mysql.createPool({
    host: db.host,
    port: db.port,
    user: db.user,
    password: db.password,
    database: db.name,
    charset: "utf8mb4",
    ssl: db.ssl ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
    waitForConnections: true,
    connectionLimit: 5,
    connectTimeout: 5000,
  });
}

// Turns a database row (best_time, how_to_go ...) into the object the website uses
function rowToDestination(row) {
  let highlights = [];
  try {
    highlights = JSON.parse(row.highlights);
  } catch {
    highlights = [];
  }

  return {
    id: row.id,
    name: row.name,
    location: row.location,
    description: row.description,
    image: row.image,
    wikiTitle: row.wiki_title,
    lat: Number(row.lat),
    lng: Number(row.lng),
    bestTime: row.best_time,
    howToGo: row.how_to_go,
    highlights,
    costPerDay: Number(row.cost_per_day),
  };
}

// Makes % and _ in a search word safe to use inside LIKE
const escapeLike = (text) => text.replace(/[\\%_]/g, (char) => "\\" + char);

// The "store" has one small function for each thing the API needs to do
export function createStore(pool) {
  const getDestination = async (id) => {
    const [rows] = await pool.execute("SELECT * FROM destinations WHERE id = ?", [id]);
    return rows.length ? rowToDestination(rows[0]) : null;
  };

  const valuesOf = (d) => [
    d.name,
    d.location,
    d.description,
    d.image,
    d.wikiTitle,
    d.lat,
    d.lng,
    d.bestTime,
    d.howToGo,
    JSON.stringify(d.highlights),
    d.costPerDay,
  ];

  return {
    // Is the database reachable?
    async ping() {
      try {
        await pool.query("SELECT 1");
        return true;
      } catch {
        return false;
      }
    },

    // ----- Destinations -----
    async listDestinations(search = "") {
      const term = String(search).trim();
      if (term) {
        const [rows] = await pool.execute(
          "SELECT * FROM destinations WHERE name LIKE ? ORDER BY id",
          [`%${escapeLike(term)}%`]
        );
        return rows.map(rowToDestination);
      }
      const [rows] = await pool.query("SELECT * FROM destinations ORDER BY id");
      return rows.map(rowToDestination);
    },

    getDestination,

    async createDestination(data) {
      const [result] = await pool.execute(
        `INSERT INTO destinations
          (name, location, description, image, wiki_title, lat, lng,
           best_time, how_to_go, highlights, cost_per_day)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        valuesOf(data)
      );
      return getDestination(result.insertId);
    },

    async updateDestination(id, data) {
      await pool.execute(
        `UPDATE destinations SET
          name = ?, location = ?, description = ?, image = ?, wiki_title = ?,
          lat = ?, lng = ?, best_time = ?, how_to_go = ?, highlights = ?,
          cost_per_day = ?
         WHERE id = ?`,
        [...valuesOf(data), id]
      );
      return getDestination(id);
    },

    async deleteDestination(id) {
      await pool.execute("DELETE FROM destinations WHERE id = ?", [id]);
    },

    // ----- Admin -----
    async findAdminByUsername(username) {
      const [rows] = await pool.execute(
        "SELECT id, username, password_hash FROM admins WHERE username = ?",
        [username]
      );
      if (!rows.length) return null;
      return {
        id: rows[0].id,
        username: rows[0].username,
        passwordHash: rows[0].password_hash,
      };
    },

    // ----- Contact messages -----
    async createMessage(data) {
      const [result] = await pool.execute(
        "INSERT INTO messages (name, email, message) VALUES (?, ?, ?)",
        [data.name, data.email, data.message]
      );
      return result.insertId;
    },

    async listMessages() {
      const [rows] = await pool.query(
        "SELECT id, name, email, message, created_at FROM messages ORDER BY id DESC LIMIT 200"
      );
      return rows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        message: row.message,
        createdAt: new Date(row.created_at).toISOString(),
      }));
    },

    async deleteMessage(id) {
      const [result] = await pool.execute("DELETE FROM messages WHERE id = ?", [id]);
      return result.affectedRows > 0;
    },
  };
}
