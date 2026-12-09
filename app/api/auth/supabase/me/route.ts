import { NextResponse } from "next/server";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase-server";

export async function GET() {
  try {
    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        { success: false, error: "Supabase is not configured." },
        { status: 503 }
      );
    }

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
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (profileError) {
      if (profileError.code === "PGRST116") {
        const meta = user.user_metadata || {};
        const { data: newProfile } = await supabase
          .from("farmer_profiles")
          .upsert(
            {
              user_id: user.id,
              full_name: meta.full_name || "Farmer",
              email: user.email || "",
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
      return NextResponse.json(
        { success: false, error: "Failed to fetch profile" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      user: profile,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("Get profile API error:", message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
