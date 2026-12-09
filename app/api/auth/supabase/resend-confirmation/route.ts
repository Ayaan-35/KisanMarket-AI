import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase-server";

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        {
          success: false,
          code: "config_error",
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
        { success: false, code: "validation_error", error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const origin = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
    const supabase = await createSupabaseServerClient();

    const { error } = await supabase.auth.resend({
      type: "signup",
      email: cleanEmail,
      options: {
        emailRedirectTo: `${origin}/auth/callback?next=/`,
      },
    });

    if (error) {
      const lower = (error.message || "").toLowerCase();
      const errCode = (error as { code?: string }).code || "";
      const isRateLimit =
        errCode === "over_email_send_rate_limit" ||
        lower.includes("rate limit") ||
        lower.includes("too many requests") ||
        lower.includes("only request this after") ||
        (error as { status?: number }).status === 429;

      if (isRateLimit) {
        return NextResponse.json(
          {
            success: false,
            code: "rate_limit",
            retryAfterSeconds: 60,
            error:
              "Email send rate limit reached. Please wait 60 seconds before requesting another confirmation email (or configure custom SMTP in Supabase).",
          },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { success: false, code: "resend_error", error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      retryAfterSeconds: 60,
      message:
        "If an unconfirmed account exists for this email, a new confirmation link has been sent. Please check your inbox and spam folder.",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to resend confirmation email.";
    console.error("Resend confirmation API error:", message);
    return NextResponse.json(
      { success: false, code: "server_error", error: message },
      { status: 500 }
    );
  }
}
