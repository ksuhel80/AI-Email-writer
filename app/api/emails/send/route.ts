import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(req: Request) {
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

  const { emailId, emailIds } = await req.json();
  const targetIds = emailIds || [emailId];

  const { data: emails, error: fetchError } = await supabase
    .from("emails")
    .select("*, contact:contacts(*)")
    .in("id", targetIds)
    .eq("user_id", user.id);

  if (fetchError || !emails) {
    return NextResponse.json({ error: fetchError?.message || "Emails not found" }, { status: 404 });
  }

  const { data: senderProfile } = await supabase
    .from("sender_profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const resend = new Resend(process.env.RESEND_API_KEY);
  let sent = 0;
  let failed = 0;

  for (const email of emails) {
    try {
      const { data, error } = await resend.emails.send({
        from: 'MailAI <onboarding@resend.dev>', // Use from: 'onboarding@resend.dev' for testing
        to: email.contact.email,
        subject: email.subject,
        text: email.body,
        replyTo: user.email,
      });

      if (error) throw error;

      await supabase
        .from("emails")
        .update({ status: 'sent', sent_at: new Date().toISOString() })
        .eq("id", email.id);

      if (email.campaign_id) {
        await supabase.rpc("increment_campaign_sent_count", { campaign_id_param: email.campaign_id });
      }

      sent++;
    } catch (error) {
      console.error(`Failed to send email ${email.id}:`, error);
      failed++;
    }
  }

  return NextResponse.json({ sent, failed });
}
