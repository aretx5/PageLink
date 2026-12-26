import { currentUser } from "@/lib/auth";
import { apiError, hasDatabase } from "@/lib/db";
export const runtime = "nodejs";
export async function GET() {
  try {
    if (!hasDatabase()) return Response.json({ user: null, setup: true });
    const user = await currentUser();
    return Response.json({ user });
  } catch (e) { return apiError(e); }
}
