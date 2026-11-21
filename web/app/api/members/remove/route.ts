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
        { error: "Only chamber administrators or owners can remove team members." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { user_id: targetUserId } = body;

    if (!targetUserId) {
      return NextResponse.json({ error: "Target member ID is required." }, { status: 400 });
    }

    if (targetUserId === callerUser.id) {
      return NextResponse.json({ error: "You cannot remove your own account from the chamber." }, { status: 400 });
    }

    // 3. Verify target member belongs to the same firm
    const { data: targetProfile } = await admin
      .from("profiles")
      .select("id, firm_id, is_owner, full_name, email")
      .eq("id", targetUserId)
      .single();

    if (!targetProfile || targetProfile.firm_id !== callerProfile.firm_id) {
      return NextResponse.json({ error: "Member not found in your chamber." }, { status: 404 });
    }

    if (targetProfile.is_owner) {
      return NextResponse.json({ error: "Cannot remove the primary chamber owner." }, { status: 403 });
    }

    // 4. Soft-delete or remove member from chamber
    await admin.from("profiles").update({ is_active: false }).eq("id", targetUserId);

    // Revoke any active user devices
    await admin.from("user_devices").delete().eq("user_id", targetUserId);

    // Best-effort audit log
    try {
      await admin.from("billing_events").insert({
        firm_id: callerProfile.firm_id,
        actor_id: callerUser.id,
        event_type: "member_removed",
        payload: {
          user_id: targetUserId,
          email: targetProfile.email,
        },
      });
    } catch {
      // Non-critical audit log
    }

    return NextResponse.json({ success: true, message: "Member removed successfully." });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
