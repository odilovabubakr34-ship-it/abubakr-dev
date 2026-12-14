import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Admin login — ABUBAKR.DEV",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return <LoginForm supabaseConfigured={isSupabaseConfigured()} />;
}
