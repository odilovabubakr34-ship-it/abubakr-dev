import { NextRequest, NextResponse } from "next/server";
import { getAdminContext } from "@/lib/supabase/admin";

export async function DELETE(request: NextRequest) {
  const context = await getAdminContext();
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { path?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const path = body.path;
  if (typeof path !== "string" || !/^(profiles|projects|skills|experiences|education|achievements|creative_works)\/[A-Za-z0-9_-]+\.[A-Za-z0-9]+$/.test(path)) {
    return NextResponse.json({ error: "Invalid media path." }, { status: 400 });
  }

  const { error } = await context.supabase.storage.from("portfolio-media").remove([path]);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
