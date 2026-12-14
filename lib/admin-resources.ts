export type FieldConfig = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "url" | "date" | "number" | "checkbox" | "image" | "tags";
  required?: boolean;
  placeholder?: string;
};

export const ADMIN_RESOURCES = {
  profiles: {
    label: "Profile",
    singular: "profile",
    description: "Your public identity and introduction.",
    fields: [
      { key: "name", label: "Full name", required: true },
      { key: "title", label: "Professional title", required: true },
      { key: "bio", label: "Biography", type: "textarea", required: true },
      { key: "location", label: "Location", placeholder: "Optional" },
      { key: "avatar_url", label: "Profile image", type: "image" },
      { key: "availability_label", label: "Small status label", placeholder: "Optional" },
    ] as FieldConfig[],
  },
  projects: {
    label: "Projects",
    singular: "project",
    description: "Publish real work, case studies and demos.",
    fields: [
      { key: "title", label: "Project title", required: true },
      { key: "slug", label: "URL slug", placeholder: "my-project" },
      { key: "short_description", label: "Short description", type: "textarea", required: true },
      { key: "description", label: "Full description", type: "textarea" },
      { key: "category", label: "Category", placeholder: "Web Development / AI / Creative" },
      { key: "image_url", label: "Cover image", type: "image" },
      { key: "gallery", label: "Gallery image URLs", type: "tags", placeholder: "Optional image URLs separated by commas" },
      { key: "technologies", label: "Technologies", type: "tags", placeholder: "Separate with commas" },
      { key: "github_url", label: "GitHub URL", type: "url" },
      { key: "live_url", label: "Live demo URL", type: "url" },
      { key: "project_date", label: "Project date", type: "date" },
      { key: "featured", label: "Featured project", type: "checkbox" },
      { key: "is_public", label: "Visible on portfolio", type: "checkbox" },
      { key: "display_order", label: "Display order", type: "number" },
    ] as FieldConfig[],
  },
  skills: {
    label: "Skills",
    singular: "skill",
    description: "Only add technologies and skills you can genuinely stand behind.",
    fields: [
      { key: "name", label: "Skill name", required: true },
      { key: "category", label: "Category" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "icon", label: "Icon name", placeholder: "Optional Lucide icon name" },
      { key: "level", label: "Level", placeholder: "Optional" },
      { key: "years", label: "Years", type: "number" },
      { key: "is_public", label: "Visible on portfolio", type: "checkbox" },
      { key: "display_order", label: "Display order", type: "number" },
    ] as FieldConfig[],
  },
  experiences: {
    label: "Experience",
    singular: "experience entry",
    description: "Professional and personal experience entries.",
    fields: [
      { key: "company", label: "Company / organization", required: true },
      { key: "role", label: "Role", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "start_date", label: "Start date", type: "date" },
      { key: "end_date", label: "End date", type: "date" },
      { key: "is_current", label: "Currently active", type: "checkbox" },
      { key: "technologies", label: "Technologies", type: "tags" },
      { key: "is_public", label: "Visible on portfolio", type: "checkbox" },
      { key: "display_order", label: "Display order", type: "number" },
    ] as FieldConfig[],
  },
  education: {
    label: "Education",
    singular: "education entry",
    description: "Add only confirmed institutions and programs.",
    fields: [
      { key: "institution", label: "Institution", required: true },
      { key: "program", label: "Degree / program", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "start_date", label: "Start date", type: "date" },
      { key: "end_date", label: "End date", type: "date" },
      { key: "status", label: "Status" },
      { key: "is_public", label: "Visible on portfolio", type: "checkbox" },
      { key: "display_order", label: "Display order", type: "number" },
    ] as FieldConfig[],
  },
  achievements: {
    label: "Achievements",
    singular: "achievement",
    description: "Awards, milestones and verified achievements.",
    fields: [
      { key: "title", label: "Title", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "date", label: "Date", type: "date" },
      { key: "category", label: "Category" },
      { key: "image_url", label: "Image", type: "image" },
      { key: "link", label: "Related link", type: "url" },
      { key: "is_public", label: "Visible on portfolio", type: "checkbox" },
      { key: "display_order", label: "Display order", type: "number" },
    ] as FieldConfig[],
  },
  creative_works: {
    label: "Creative work",
    singular: "creative work",
    description: "AI-assisted artwork, visual experiments and creative projects.",
    fields: [
      { key: "title", label: "Title", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "category", label: "Category" },
      { key: "image_url", label: "Artwork image", type: "image" },
      { key: "link", label: "Related link", type: "url" },
      { key: "is_public", label: "Visible on portfolio", type: "checkbox" },
      { key: "display_order", label: "Display order", type: "number" },
    ] as FieldConfig[],
  },
  social_links: {
    label: "Social links",
    singular: "social link",
    description: "Public links shown around the portfolio.",
    fields: [
      { key: "platform", label: "Platform", required: true },
      { key: "label", label: "Display label", required: true },
      { key: "url", label: "URL", type: "url", required: true },
      { key: "icon", label: "Icon", placeholder: "github / instagram / telegram" },
      { key: "is_public", label: "Visible on portfolio", type: "checkbox" },
      { key: "display_order", label: "Display order", type: "number" },
    ] as FieldConfig[],
  },
  site_settings: {
    label: "SEO & site settings",
    singular: "setting",
    description: "Public search and social preview metadata. Never place secrets here.",
    fields: [
      { key: "site_title", label: "SEO title", required: true },
      { key: "site_description", label: "SEO description", type: "textarea", required: true },
      { key: "canonical_url", label: "Canonical URL", type: "url" },
      { key: "og_image_url", label: "Social preview image", type: "image" },
    ] as FieldConfig[],
  },
} as const;

export type ResourceName = keyof typeof ADMIN_RESOURCES;
