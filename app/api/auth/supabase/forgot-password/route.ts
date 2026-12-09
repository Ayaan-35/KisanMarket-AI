import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase-server";

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Supabase is not configured. Please add valid NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const cleanEmail = typeof body?.email === "string" ? body.email.toLowerCase().trim() : "";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const origin = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
    const redirectTo = `${origin}/auth/callback?next=/reset-password`;

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo,
    });

    if (error) {
      const lower = error.message.toLowerCase();
      if (lower.includes("rate limit") || lower.includes("too many requests") || lower.includes("seconds")) {
        return NextResponse.json(
          { success: false, error: "Too many reset requests. Please wait a minute and try again." },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Password reset link sent! Please check your email inbox (and spam folder).",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to send reset link.";
    console.error("Forgot password API error:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
