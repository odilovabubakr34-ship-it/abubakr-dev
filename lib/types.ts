export type Profile = {
  id?: string;
  name: string;
  title: string;
  bio: string;
  location?: string | null;
  avatar_url?: string | null;
  availability_label?: string | null;
};

export type Project = {
  id: string;
  title: string;
  slug?: string | null;
  short_description?: string | null;
  description?: string | null;
  category?: string | null;
  image_url?: string | null;
  gallery?: string[] | null;
  technologies?: string[] | null;
  github_url?: string | null;
  live_url?: string | null;
  project_date?: string | null;
  featured?: boolean;
  is_public?: boolean;
  display_order?: number;
};

export type Skill = {
  id: string;
  name: string;
  category?: string | null;
  description?: string | null;
  icon?: string | null;
  level?: string | null;
  years?: number | null;
  is_public?: boolean;
  display_order?: number;
};

export type PortfolioData = {
  profile: Profile;
  projects: Project[];
  skills: Skill[];
  experiences: Record<string, unknown>[];
  education: Record<string, unknown>[];
  achievements: Record<string, unknown>[];
  creativeWorks: Record<string, unknown>[];
  socialLinks: { id?: string; platform: string; label: string; url: string; icon?: string; is_public?: boolean; display_order?: number }[];
  siteSettings?: Record<string, unknown> | null;
};

export type AdminResource =
  | "profiles"
  | "projects"
  | "skills"
  | "experiences"
  | "education"
  | "achievements"
  | "creative_works"
  | "social_links"
  | "site_settings";
