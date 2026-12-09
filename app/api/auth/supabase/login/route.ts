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
    const { email, password, rememberMe = true } = body;

    const cleanEmail = typeof email === "string" ? email.toLowerCase().trim() : "";
    if (!cleanEmail || !password) {
      return NextResponse.json(
        { success: false, error: "Email and password are required." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient({
      sessionOnly: rememberMe === false,
    });

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: String(password),
    });

    if (authError) {
      let errorMessage = authError.message;
      let code = "auth_error";
      let statusCode = 401;
      const lower = authError.message.toLowerCase();
      const authErrCode = (authError as { code?: string }).code || "";

      if (lower.includes("invalid login credentials")) {
        code = "invalid_credentials";
        errorMessage = "Invalid email or password. Please check your credentials and try again.";
      } else if (authErrCode === "email_not_confirmed" || lower.includes("email not confirmed")) {
        code = "email_not_confirmed";
        errorMessage = "Your email is not verified yet. Please verify your email or resend the confirmation link.";
      } else if (lower.includes("too many requests") || lower.includes("rate limit")) {
        code = "rate_limit";
        statusCode = 429;
        errorMessage = "Too many login attempts. Please try again later.";
      }
      return NextResponse.json(
        { success: false, code, error: errorMessage },
        { status: statusCode }
      );
    }

    if (!authData.user) {
      return NextResponse.json(
        { success: false, error: "Login failed." },
        { status: 500 }
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from("farmer_profiles")
      .select("*")
      .eq("user_id", authData.user.id)
      .single();

    if (profileError && profileError.code !== "PGRST116") {
      console.error("Profile fetch error:", profileError.message);
    }

    if (!profile) {
      const meta = authData.user.user_metadata || {};
      const { data: newProfile } = await supabase
        .from("farmer_profiles")
        .upsert(
          {
            user_id: authData.user.id,
            full_name: meta.full_name || "Farmer",
            email: authData.user.email || cleanEmail,
            mobile: meta.mobile || "",
            state: meta.state || "Maharashtra",
            district: meta.district || "Nashik",
            village: meta.village || "",
            preferred_language: meta.preferred_language || "HI",
            crops: meta.crops || "Red Onion, Tomato",
            farm_size: meta.farm_size || "5 Acres",
          },
          { onConflict: "user_id" }
        )
        .select()
        .single();

      return NextResponse.json({
        success: true,
        user: newProfile,
      });
    }

    return NextResponse.json({
      success: true,
      user: profile,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("Login API error:", message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
