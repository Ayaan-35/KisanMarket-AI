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

    if (!cleanEmail || !password || !cleanName || !cleanDistrict) {
      return NextResponse.json(
        { success: false, error: "Please fill in all required fields (Full Name, Email, Password, District)." },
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

    if (typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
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

      if (
        authErrCode === "over_email_send_rate_limit" ||
        authStatus === 429 ||
        lower.includes("rate limit")
      ) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Supabase email confirmation is currently rate-limited. Disable 'Confirm email' in Supabase Dashboard (Authentication -> Providers -> Email) and try again.",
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

    if (Array.isArray(authData.user.identities) && authData.user.identities.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "An account with this email already exists. Please log in instead.",
        },
        { status: 409 }
      );
    }

    if (!authData.session) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Account created, but email confirmation is still enabled in Supabase Dashboard. Please disable 'Confirm email' under Authentication -> Providers -> Email so new farmers log in immediately.",
        },
        { status: 400 }
      );
    }

    const { data: savedProfile, error: profileError } = await supabase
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

      return NextResponse.json({
        success: true,
        user: fetchedProfile,
      });
    }

    return NextResponse.json({
      success: true,
      user: savedProfile,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("Signup API error:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
