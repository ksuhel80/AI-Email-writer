import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: any) {
          cookieStore.set({ name, value, ...options });
        },
        remove(name: string, options: any) {
          cookieStore.set({ name, value: "", ...options });
        },
      },
    }
  );
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [
      { count: totalContacts },
      { count: totalEmailsSent },
      { count: totalCampaigns },
      { count: emailsThisWeek }
    ] = await Promise.all([
      supabase.from("contacts").select("*", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("emails").select("*", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "sent"),
      supabase.from("campaigns").select("*", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("emails").select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("status", "sent")
        .gte("sent_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
    ]);

    // Calculate rates from campaigns
    const { data: campaigns } = await supabase
      .from("campaigns")
      .select("sent_count, opened_count, replied_count")
      .eq("user_id", user.id);

    let totalSent = 0;
    let totalOpened = 0;
    let totalReplied = 0;

    campaigns?.forEach(c => {
      totalSent += c.sent_count || 0;
      totalOpened += c.opened_count || 0;
      totalReplied += c.replied_count || 0;
    });

    const openRate = totalSent > 0 ? (totalOpened / totalSent) * 100 : 0;
    const replyRate = totalSent > 0 ? (totalReplied / totalSent) * 100 : 0;

    return NextResponse.json({
      total_contacts: totalContacts || 0,
      total_emails_sent: totalEmailsSent || 0,
      total_campaigns: totalCampaigns || 0,
      emails_this_week: emailsThisWeek || 0,
      open_rate: Math.round(openRate * 10) / 10,
      reply_rate: Math.round(replyRate * 10) / 10,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
