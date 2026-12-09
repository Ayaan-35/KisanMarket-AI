import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient, getSupabaseServerEnv, isSupabaseServerConfigured } from "@/lib/supabase-server";

const isDev = process.env.NODE_ENV === "development";

export async function POST(request: NextRequest) {
  try {
    const serverEnv = getSupabaseServerEnv();
    if (isDev) {
      console.debug("[Signup API Debug] Incoming request:", {
        url: request.url,
        method: request.method,
        supabaseConfigured: Boolean(serverEnv),
        supabaseHost: serverEnv ? new URL(serverEnv.url).host : "NOT_CONFIGURED_OR_PLACEHOLDER",
      });
    }

    if (!isSupabaseServerConfigured()) {
      const errorPayload = {
        success: false,
        error:
          "Supabase is not configured. Please add valid NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.",
      };
      if (isDev) {
        console.warn("[Signup API Debug] Response 503:", errorPayload);
      }
      return NextResponse.json(errorPayload, { status: 503 });
    }

    const body = await request.json();
    const {
      email,
      password,
      full_name,
      mobile,
      state,
      district,
      village,
      preferred_language,
      crops,
      farm_size,
    } = body;

    if (isDev) {
      console.debug("[Signup API Debug] Sanitized payload:", {
        email: typeof email === "string" ? email.toLowerCase().trim() : undefined,
        password: "[REDACTED]",
        full_name,
        mobile,
        state,
        district,
        village,
        preferred_language,
        crops,
        farm_size,
      });
    }

    const cleanName = typeof full_name === "string" ? full_name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.toLowerCase().trim() : "";
    const cleanDistrict = typeof district === "string" ? district.trim() : "";
    const cleanMobile = typeof mobile === "string" ? mobile.trim() : "";
    const cleanState = typeof state === "string" && state.trim() ? state.trim() : "Maharashtra";
    const cleanVillage = typeof village === "string" ? village.trim() : "";
    const cleanLanguage =
      typeof preferred_language === "string" && preferred_language.trim()
        ? preferred_language.trim()
        : "HI";
    const cleanCrops = typeof crops === "string" && crops.trim() ? crops.trim() : "Red Onion, Tomato";
    const cleanFarmSize =
      typeof farm_size === "string" && farm_size.trim() ? farm_size.trim() : "5 Acres";

    // Validate required fields
    if (!cleanEmail || !password || !cleanName || !cleanDistrict) {
      return NextResponse.json(
        { success: false, error: "Please fill in all required fields (Full Name, Email, Password, District)." },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Validate password length
    if (typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();

    // Sign up with Supabase Auth, passing full farmer metadata for the DB trigger
    const origin = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback?next=/`,
        data: {
          full_name: cleanName,
          mobile: cleanMobile,
          state: cleanState,
          district: cleanDistrict,
          village: cleanVillage,
          preferred_language: cleanLanguage,
          crops: cleanCrops,
          farm_size: cleanFarmSize,
        },
      },
    });

    if (authError) {
      const msg = authError.message || "Registration failed";
      const lower = msg.toLowerCase();
      const authErrCode = (authError as { code?: string }).code || "";
      const authStatus = (authError as { status?: number }).status;

      const isRateLimit =
        authErrCode === "over_email_send_rate_limit" ||
        authStatus === 429 ||
        lower.includes("rate limit") ||
        lower.includes("too many requests") ||
        lower.includes("only request this after");

      if (isRateLimit) {
        return NextResponse.json(
          {
            success: false,
            code: "rate_limit",
            retryAfterSeconds: 60,
            error:
              "Email confirmation rate limit reached. Please wait at least 60 seconds before trying again, or configure custom SMTP (Resend) in Supabase.",
          },
          { status: 429 }
        );
      }

      const isDuplicate =
        authErrCode === "user_already_exists" ||
        lower.includes("already registered") ||
        lower.includes("already exists");

      return NextResponse.json(
        {
          success: false,
          code: isDuplicate ? "duplicate_email" : "auth_error",
          error: isDuplicate
            ? "An account with this email already exists. Please log in instead."
            : msg,
        },
        { status: isDuplicate ? 409 : 400 }
      );
    }

    if (!authData.user) {
      return NextResponse.json(
        { success: false, error: "Failed to create user account." },
        { status: 500 }
      );
    }

    // When email confirmation is enabled, Supabase returns an empty identities array for existing emails
    if (Array.isArray(authData.user.identities) && authData.user.identities.length === 0) {
      return NextResponse.json(
        {
          success: false,
          code: "duplicate_email",
          error:
            "An account with this email already exists. Please log in, or resend the confirmation email if you have not verified yet.",
        },
        { status: 409 }
      );
    }

    const requiresEmailConfirmation = !authData.session;
    let savedProfile = null;

    // Only upsert from the user-scoped client when we have an authenticated session
    // (When email confirmation is required, the handle_new_user trigger persists the metadata.)
    if (authData.session) {
      const { data: upsertedProfile, error: profileError } = await supabase
        .from("farmer_profiles")
        .upsert(
          {
            user_id: authData.user.id,
            full_name: cleanName,
            email: cleanEmail,
            mobile: cleanMobile,
            state: cleanState,
            district: cleanDistrict,
            village: cleanVillage,
            preferred_language: cleanLanguage,
            crops: cleanCrops,
            farm_size: cleanFarmSize,
          },
          { onConflict: "user_id" }
        )
        .select()
        .single();

      if (profileError) {
        console.error("Profile upsert error during signup:", profileError.message);
        const { data: fetchedProfile } = await supabase
          .from("farmer_profiles")
          .select("*")
          .eq("user_id", authData.user.id)
          .single();
        savedProfile = fetchedProfile;
      } else {
        savedProfile = upsertedProfile;
      }
    }

    const responseBody = {
      success: true,
      requiresEmailConfirmation,
      message: requiresEmailConfirmation
        ? "Account created! Please check your email inbox to confirm your account before logging in."
        : "Account created successfully! Redirecting to dashboard...",
      user: savedProfile || {
        id: authData.user.id,
        user_id: authData.user.id,
        email: authData.user.email || cleanEmail,
        full_name: cleanName,
        mobile: cleanMobile,
        state: cleanState,
        district: cleanDistrict,
        village: cleanVillage,
        preferred_language: cleanLanguage,
        crops: cleanCrops,
        farm_size: cleanFarmSize,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    };
    if (isDev) {
      console.debug("[Signup API Debug] Response 200:", responseBody);
    }
    return NextResponse.json(responseBody);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("Signup API error:", message);
    const isNetwork =
      message.toLowerCase().includes("fetch") || message.toLowerCase().includes("network");
    const errPayload = {
      success: false,
      error: isNetwork
        ? "Unable to reach authentication server. Please verify Supabase URL and connection."
        : message,
    };
    if (isDev) {
      console.error("[Signup API Debug] Exception:", { status: isNetwork ? 502 : 500, body: errPayload });
    }
    return NextResponse.json(errPayload, { status: isNetwork ? 502 : 500 });
  }
}
