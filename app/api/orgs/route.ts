/* GET /api/orgs — list organizations, optional ?category= filter.
   GET /api/orgs/categories — distinct categories. */
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const categoriesOnly = searchParams.get("categories") === "1";

  if (categoriesOnly) {
    const [rows] = await db.query(
      "SELECT DISTINCT category FROM organizations ORDER BY category",
    );
    return NextResponse.json((rows as { category: string }[]).map((r) => r.category));
  }

  let sql = "SELECT * FROM organizations";
  const params: any[] = [];
  if (category && category !== "all") {
    sql += " WHERE category = ?";
    params.push(category);
  }
  sql += " ORDER BY name";

  const [rows] = await db.query(sql, params);
  return NextResponse.json(rows);
}
