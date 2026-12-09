import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase-server";

export async function PUT(request: NextRequest) {
  try {
    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        { success: false, error: "Supabase is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { full_name, mobile, state, district, village, preferred_language, crops, farm_size } = body;

    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from("farmer_profiles")
      .upsert(
        {
          user_id: user.id,
          email: user.email || "",
          full_name: full_name || user.user_metadata?.full_name || "Farmer",
          mobile: mobile || "",
          state: state || "Maharashtra",
          district: district || "Nashik",
          village: village || "",
          preferred_language: preferred_language || "HI",
          crops: crops || "Red Onion, Tomato",
          farm_size: farm_size || "5 Acres",
        },
        { onConflict: "user_id" }
      )
      .select()
      .single();

    if (profileError) {
      return NextResponse.json(
        { success: false, error: profileError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      user: profile,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("Update profile API error:", message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
