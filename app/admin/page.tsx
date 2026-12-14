import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getAdminContext } from "@/lib/supabase/admin";
import { DEFAULT_PROFILE, DEFAULT_SOCIAL_LINKS } from "@/lib/constants";

export const dynamic = "force-dynamic";

const resources = ["profiles", "projects", "skills", "experiences", "education", "achievements", "creative_works", "social_links", "site_settings"] as const;

export default async function AdminPage() {
  if (!isSupabaseConfigured()) redirect("/admin/login?setup=supabase");
  const context = await getAdminContext();
  if (!context) redirect("/admin/login?error=unauthorized");

  const entries = await Promise.all(resources.map(async (resource) => {
    const query = context.supabase.from(resource).select("*");
    const result = resource === "profiles" || resource === "site_settings"
      ? await query.limit(1)
      : await query.order("display_order", { ascending: true }).limit(500);
    return [resource, result.data || []] as const;
  }));
  const content = Object.fromEntries(entries) as Record<string, Record<string, unknown>[]>;
  const { data: messages } = await context.supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(300);
  if (!content.profiles?.length) content.profiles = [DEFAULT_PROFILE as unknown as Record<string, unknown>];
  if (!content.social_links?.length) content.social_links = DEFAULT_SOCIAL_LINKS as unknown as Record<string, unknown>[];
  return <AdminDashboard initialContent={content} initialMessages={messages || []} email={context.user.email || "Admin"} />;
}
