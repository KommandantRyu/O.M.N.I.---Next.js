/* O.M.N.I — MySQL connection, same config as forloop/conn.js.
 * Kept in a separate package (forloop-next) so the Express backend stays untouched.
 */
import "server-only";
import mysql from "mysql2/promise";

export const db = mysql.createPool({
  user: "root",
  host: "localhost",
  password: "",
  database: "fourloop_db",
  dateStrings: true, // DATE columns come back as "YYYY-MM-DD" strings
});

export type Db = typeof db;
