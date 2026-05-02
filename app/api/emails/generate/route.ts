import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { generateBulkEmails } from "@/lib/ai/gemini";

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
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { contactIds, templateId, customInstructions, campaignId } = await req.json();

  const [
    { data: template },
    { data: senderProfile },
    { data: contacts }
  ] = await Promise.all([
    supabase.from("email_templates").select("*").eq("id", templateId).single(),
    supabase.from("sender_profiles").select("*").eq("id", session.user.id).single(),
    supabase.from("contacts").select("*").in("id", contactIds).eq("user_id", session.user.id)
  ]);

  if (!template || !senderProfile || !contacts) {
    return NextResponse.json({ error: "Missing required data" }, { status: 400 });
  }

  try {
    const generatedEmails = await generateBulkEmails(contacts, template, senderProfile);
    
    const emailDrafts = generatedEmails.map(email => ({
      user_id: session.user.id,
      contact_id: email.contactId,
      template_id: templateId,
      campaign_id: campaignId || null,
      subject: email.subject,
      body: email.body,
      status: 'draft'
    }));

    const { data: savedEmails, error: saveError } = await supabase
      .from("emails")
      .insert(emailDrafts)
      .select();

    if (saveError) throw saveError;

    return NextResponse.json({ generated: savedEmails, errors: [] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
