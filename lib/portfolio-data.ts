import { DEFAULT_PROFILE, DEFAULT_SOCIAL_LINKS } from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { PortfolioData } from "@/lib/types";

export async function getPortfolioData(): Promise<PortfolioData> {
  const empty: PortfolioData = {
    profile: DEFAULT_PROFILE,
    projects: [],
    skills: [],
    experiences: [],
    education: [],
    achievements: [],
    creativeWorks: [],
    socialLinks: DEFAULT_SOCIAL_LINKS,
    siteSettings: null,
  };

  if (!isSupabaseConfigured()) return empty;

  try {
    const supabase = await createServerSupabaseClient();
    const [profile, projects, skills, experiences, education, achievements, creativeWorks, socialLinks, settings] = await Promise.all([
      supabase.from("profiles").select("id,name,title,bio,location,avatar_url,availability_label").limit(1).maybeSingle(),
      supabase.from("projects").select("*").eq("is_public", true).order("display_order", { ascending: true }),
      supabase.from("skills").select("*").eq("is_public", true).order("display_order", { ascending: true }),
      supabase.from("experiences").select("*").eq("is_public", true).order("display_order", { ascending: true }),
      supabase.from("education").select("*").eq("is_public", true).order("display_order", { ascending: true }),
      supabase.from("achievements").select("*").eq("is_public", true).order("display_order", { ascending: true }),
      supabase.from("creative_works").select("*").eq("is_public", true).order("display_order", { ascending: true }),
      supabase.from("social_links").select("*").eq("is_public", true).order("display_order", { ascending: true }),
      supabase.from("site_settings").select("*").limit(1).maybeSingle(),
    ]);

    return {
      profile: profile.data ?? DEFAULT_PROFILE,
      projects: projects.data ?? [],
      skills: skills.data ?? [],
      experiences: experiences.data ?? [],
      education: education.data ?? [],
      achievements: achievements.data ?? [],
      creativeWorks: creativeWorks.data ?? [],
      socialLinks: socialLinks.data?.length ? socialLinks.data : DEFAULT_SOCIAL_LINKS,
      siteSettings: settings.data ?? null,
    };
  } catch (error) {
    console.error("Portfolio data fallback:", error);
    return empty;
  }
}
