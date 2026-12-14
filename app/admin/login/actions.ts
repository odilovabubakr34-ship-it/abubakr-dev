"use server";

import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type LoginState = { error?: string };

function isRedirectError(error: unknown) {
  return Boolean(error && typeof error === "object" && "digest" in error);
}

export async function signInAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  // Give a precise setup message instead of misleading users into thinking the password is wrong.
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase is not connected yet. Create .env.local in the project root, add your Supabase Project URL and Publishable (or anon) key, then restart the dev server.",
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      const message = signInError.message.toLowerCase();
      if (message.includes("email not confirmed")) {
        return { error: "This email has not been confirmed. Confirm the user in Supabase Authentication → Users or check the email confirmation settings." };
      }
      if (message.includes("fetch") || message.includes("network") || message.includes("url") || message.includes("invalid api key") || message.includes("project not found")) {
        return { error: "Could not connect to Supabase. Check your Project URL and API key." };
      }
      return { error: "Incorrect email or password. The password must be set for this user in Supabase Authentication → Users." };
    }

    // Authentication alone is not enough: explicitly verify this account is on the admin allow-list.
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      await supabase.auth.signOut();
      return { error: "Could not verify the sign-in session. Please try again." };
    }

    const { data: admin, error: adminError } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError) {
      await supabase.auth.signOut();
      if (adminError.code === "PGRST205" || adminError.code === "42P01") {
        return { error: "The admins table was not found. Run the complete supabase/schema.sql file in the Supabase SQL Editor." };
      }
      return { error: "Could not verify admin access. Check that supabase/schema.sql ran successfully and the admins table RLS policies exist." };
    }

    if (!admin) {
      await supabase.auth.signOut();
      return {
        error:
          "Your email and password are correct, but this account is not authorized as an admin. Replace the email in supabase/grant-admin-by-email.sql and run it in the Supabase SQL Editor.",
      };
    }

    redirect("/admin");
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      error:
        "Could not connect to Supabase. Check the URL and key in .env.local, then press Ctrl+C in the terminal and run npm run dev again.",
    };
  }
}

export async function signOutAction() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
