import { NextRequest, NextResponse } from "next/server";
import { getAdminContext } from "@/lib/supabase/admin";
import type { ResourceName } from "@/lib/admin-resources";

const allowedColumns: Record<ResourceName, string[]> = {
  profiles: ["name", "title", "bio", "location", "avatar_url", "availability_label"],
  projects: ["title", "slug", "short_description", "description", "category", "image_url", "gallery", "technologies", "github_url", "live_url", "project_date", "featured", "is_public", "display_order"],
  skills: ["name", "category", "description", "icon", "level", "years", "is_public", "display_order"],
  experiences: ["company", "role", "description", "start_date", "end_date", "is_current", "technologies", "is_public", "display_order"],
  education: ["institution", "program", "description", "start_date", "end_date", "status", "is_public", "display_order"],
  achievements: ["title", "description", "date", "category", "image_url", "link", "is_public", "display_order"],
  creative_works: ["title", "description", "category", "image_url", "link", "is_public", "display_order"],
  social_links: ["platform", "label", "url", "icon", "is_public", "display_order"],
  site_settings: ["site_title", "site_description", "canonical_url", "og_image_url"],
};

const tableNames = new Set(Object.keys(allowedColumns));
function isResource(value: unknown): value is ResourceName { return typeof value === "string" && tableNames.has(value); }

function sanitizeValues(resource: ResourceName, input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const source = input as Record<string, unknown>;
  const output: Record<string, unknown> = {};
  for (const column of allowedColumns[resource]) {
    if (!(column in source)) continue;
    let value = source[column];
    if (["technologies", "gallery"].includes(column) && typeof value === "string") {
      value = value.split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
    }
    if (["display_order", "years"].includes(column) && value !== "" && value !== null) {
      value = Number(value);
      if (!Number.isFinite(value) || Number(value) < 0) throw new Error(`${column} must be a valid non-negative number.`);
    }
    if (typeof value === "string") value = value.trim();
    if (typeof value === "string" && ["url", "github_url", "live_url", "link", "canonical_url", "og_image_url", "image_url", "avatar_url"].includes(column) && value) {
      let parsed: URL;
      try { parsed = new URL(value); } catch { throw new Error(`${column} must be a valid URL.`); }
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error(`${column} must use http or https.`);
    }
    output[column] = value === "" ? null : value;
  }
  return output;
}

export async function GET(request: NextRequest) {
  const context = await getAdminContext();
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const resource = request.nextUrl.searchParams.get("resource");
  if (!isResource(resource)) return NextResponse.json({ error: "Unknown resource" }, { status: 400 });
  const query = context.supabase.from(resource).select("*");
  const result = resource === "profiles" || resource === "site_settings"
    ? await query.limit(1)
    : await query.order("display_order", { ascending: true }).limit(500);
  if (result.error) return NextResponse.json({ error: result.error.message }, { status: 500 });
  return NextResponse.json({ data: result.data || [] });
}

export async function POST(request: NextRequest) {
  const context = await getAdminContext();
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const input = body as { resource?: unknown; values?: unknown };
  if (!isResource(input.resource)) return NextResponse.json({ error: "Unknown resource" }, { status: 400 });
  let values: Record<string, unknown> | null;
  try { values = sanitizeValues(input.resource, input.values); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid field value." }, { status: 400 }); }
  if (!values || Object.keys(values).length === 0) return NextResponse.json({ error: "No valid fields were provided." }, { status: 400 });
  if (["profiles", "site_settings"].includes(input.resource)) {
    const { count } = await context.supabase.from(input.resource).select("id", { count: "exact", head: true });
    if ((count || 0) > 0) return NextResponse.json({ error: "This section has one record. Edit the existing record instead." }, { status: 409 });
  }
  const { data, error } = await context.supabase.from(input.resource).insert(values).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const context = await getAdminContext();
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const input = body as { resource?: unknown; id?: unknown; values?: unknown };
  if (!isResource(input.resource) || typeof input.id !== "string") return NextResponse.json({ error: "Invalid resource or record id" }, { status: 400 });
  let values: Record<string, unknown> | null;
  try { values = sanitizeValues(input.resource, input.values); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid field value." }, { status: 400 }); }
  if (!values || Object.keys(values).length === 0) return NextResponse.json({ error: "No valid fields were provided." }, { status: 400 });
  const { data, error } = await context.supabase.from(input.resource).update(values).eq("id", input.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}

export async function DELETE(request: NextRequest) {
  const context = await getAdminContext();
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const resource = request.nextUrl.searchParams.get("resource");
  const id = request.nextUrl.searchParams.get("id");
  if (!isResource(resource) || !id) return NextResponse.json({ error: "Invalid resource or record id" }, { status: 400 });
  if (["profiles", "site_settings"].includes(resource)) return NextResponse.json({ error: "The primary profile/settings row cannot be deleted." }, { status: 400 });
  const { error } = await context.supabase.from(resource).delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
