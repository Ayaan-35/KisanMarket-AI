import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase-server";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        { success: false, error: "Supabase is not configured." },
        { status: 503 }
      );
    }

    const { id } = await context.params;
    const cleanId = (id || "").trim();

    if (!cleanId) {
      return NextResponse.json({ success: false, error: "Invalid product ID." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();

    const { data: product, error } = await supabase
      .from("marketplace_products")
      .select(
        "id, seller_id, seller_name, name, crop_name, category, variety, description, price_per_unit, unit, quantity_available, quality_grade, freshness, is_organic, state, district, city_village, mandi_reference, harvest_date, image_url, is_featured, views_count, status, created_at, updated_at"
      )
      .eq("id", cleanId)
      .single();

    if (error || !product) {
      return NextResponse.json(
        { success: false, error: "Product listing not found." },
        { status: 404 }
      );
    }

    const { data: related } = await supabase
      .from("marketplace_products")
      .select(
        "id, seller_id, seller_name, name, crop_name, category, variety, price_per_unit, unit, quantity_available, quality_grade, freshness, is_organic, state, district, city_village, mandi_reference, harvest_date, image_url, is_featured, status, created_at"
      )
      .eq("status", "active")
      .eq("category", product.category)
      .neq("id", product.id)
      .order("created_at", { ascending: false })
      .limit(3);

    return NextResponse.json({
      success: true,
      product,
      related: related || [],
    });
  } catch (err) {
    console.error("Marketplace detail GET error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load product details." },
      { status: 500 }
    );
  }
}
