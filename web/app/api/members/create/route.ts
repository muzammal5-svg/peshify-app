import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
    if (!authHeader) {
      return NextResponse.json({ error: "Unauthorized: Missing authentication token." }, { status: 401 });
    }
    const token = authHeader.replace(/^Bearer\s+/i, "");

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json({ error: "Server configuration missing." }, { status: 500 });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // 1. Verify caller session
    const {
      data: { user: callerUser },
      error: userError,
    } = await admin.auth.getUser(token);

    if (userError || !callerUser) {
      return NextResponse.json({ error: "Unauthorized: Invalid or expired session." }, { status: 401 });
    }

    // 2. Verify caller profile & chamber permissions
    const { data: callerProfile, error: profError } = await admin
      .from("profiles")
      .select("id, firm_id, role, is_owner")
      .eq("id", callerUser.id)
      .single();

    if (profError || !callerProfile?.firm_id) {
      return NextResponse.json({ error: "Your account is not linked to any active chamber." }, { status: 403 });
    }

    const isAuthorized =
      callerProfile.role === "admin" ||
      callerProfile.role === "super_admin" ||
      callerProfile.is_owner === true;

    if (!isAuthorized) {
      return NextResponse.json(
        { error: "Only chamber administrators or owners can add team members." },
        { status: 403 }
      );
    }

    // 3. Parse and validate body
    const body = await req.json();
    const { email, full_name, role, temp_password } = body;

    const trimmedEmail = (email || "").trim().toLowerCase();
    const trimmedName = (full_name || "").trim();
    const memberRole = role || "lawyer";

    if (!trimmedEmail || !trimmedName) {
      return NextResponse.json({ error: "Full name and email address are required." }, { status: 400 });
    }

    if (!["admin", "lawyer", "clerk"].includes(memberRole)) {
      return NextResponse.json({ error: "Invalid member role selected." }, { status: 400 });
    }

    if (!temp_password || temp_password.length < 8) {
      return NextResponse.json({ error: "Temporary password must be at least 8 characters." }, { status: 400 });
    }

    // 4. Check if a profile with this email already exists
    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id, email, firm_id")
      .eq("email", trimmedEmail)
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json(
        { error: "A member with this email address already exists in the system." },
        { status: 409 }
      );
    }

    // 5. Create user in Supabase Auth
    const { data: newAuthUser, error: createAuthError } = await admin.auth.admin.createUser({
      email: trimmedEmail,
      password: temp_password,
      email_confirm: true,
      user_metadata: {
        full_name: trimmedName,
        firm_id: callerProfile.firm_id,
        role: memberRole,
        is_owner: false,
      },
    });

    if (createAuthError || !newAuthUser.user) {
      return NextResponse.json(
        { error: createAuthError?.message || "Failed to create user account." },
        { status: 400 }
      );
    }

    // 6. Insert / upsert profile record
    const { error: profileError } = await admin.from("profiles").upsert({
      id: newAuthUser.user.id,
      firm_id: callerProfile.firm_id,
      full_name: trimmedName,
      email: trimmedEmail,
      role: memberRole,
      is_owner: false,
      must_change_password: true,
      is_active: true,
    });

    if (profileError) {
      // Rollback auth user creation if profile insert failed
      await admin.auth.admin.deleteUser(newAuthUser.user.id);
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    // 7. Log billing / chamber event (best-effort)
    try {
      await admin.from("billing_events").insert({
        firm_id: callerProfile.firm_id,
        actor_id: callerUser.id,
        event_type: "member_added",
        payload: {
          user_id: newAuthUser.user.id,
          email: trimmedEmail,
          role: memberRole,
        },
      });
    } catch {
      // Non-critical audit event
    }

    return NextResponse.json({
      success: true,
      user_id: newAuthUser.user.id,
      message: "Member added successfully.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
