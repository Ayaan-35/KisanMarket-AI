import { NextRequest, NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase-server";

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/";
  }
  return rawNext;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const nextPath = getSafeNextPath(searchParams.get("next"));
  const errorParam = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  if (errorParam) {
    const target = nextPath === "/reset-password" ? "/reset-password" : "/login";
    const errUrl = new URL(target, origin);
    errUrl.searchParams.set("error", errorDescription || errorParam);
    return NextResponse.redirect(errUrl);
  }

  if (!isSupabaseServerConfigured()) {
    return NextResponse.redirect(new URL("/login?error=Supabase+is+not+configured", origin));
  }

  const supabase = await createSupabaseServerClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(nextPath, origin));
    }
    const target = nextPath === "/reset-password" ? "/reset-password" : "/login";
    const errUrl = new URL(target, origin);
    errUrl.searchParams.set(
      "error",
      error.message || "Recovery or confirmation link is invalid or has expired."
    );
    return NextResponse.redirect(errUrl);
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      const target = type === "recovery" ? "/reset-password" : nextPath;
      return NextResponse.redirect(new URL(target, origin));
    }
    const target = type === "recovery" ? "/reset-password" : "/login";
    const errUrl = new URL(target, origin);
    errUrl.searchParams.set(
      "error",
      error.message || "Verification link is invalid or has expired."
    );
    return NextResponse.redirect(errUrl);
  }

  return NextResponse.redirect(new URL(nextPath, origin));
}
