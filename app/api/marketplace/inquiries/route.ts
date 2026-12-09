import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase-server";

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        { success: false, error: "Supabase is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const productId = String(body.product_id || "").trim();
    const buyerName = String(body.buyer_name || "").trim();
    const buyerContact = String(body.buyer_contact || "").trim();
    const message = String(body.message || "").trim();
    const requestedQuantity =
      body.requested_quantity !== undefined && body.requested_quantity !== ""
        ? Number(body.requested_quantity)
        : null;
    const unit = String(body.unit || "kg").trim();

    if (!productId || !buyerName || !buyerContact || !message) {
      return NextResponse.json(
        {
          success: false,
          error: "Please provide your name, phone or email contact, and inquiry message.",
        },
        { status: 400 }
      );
    }

    if (requestedQuantity !== null && (!Number.isFinite(requestedQuantity) || requestedQuantity <= 0)) {
      return NextResponse.json(
        { success: false, error: "Requested quantity must be a positive number." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();

    const { data: product, error: prodErr } = await supabase
      .from("marketplace_products")
      .select("id, seller_id, status")
      .eq("id", productId)
      .single();

    if (prodErr || !product || product.status !== "active") {
      return NextResponse.json(
        { success: false, error: "This produce listing is no longer active." },
        { status: 404 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error: insertError } = await supabase.from("product_inquiries").insert({
      product_id: product.id,
      seller_id: product.seller_id,
      requester_user_id: user?.id || null,
      buyer_name: buyerName,
      buyer_contact: buyerContact,
      requested_quantity: requestedQuantity,
      unit,
      message,
      status: "pending",
    });

    if (insertError) {
      console.error("Product inquiry insert error:", insertError.message);
      return NextResponse.json(
        { success: false, error: "Failed to submit inquiry. Please try again." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your inquiry has been sent securely to the seller without exposing private contact details.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Product inquiry POST error:", err);
    return NextResponse.json(
      { success: false, error: "Unexpected error submitting inquiry." },
      { status: 500 }
    );
  }
}
