import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { improveEmail } from "@/lib/ai/gemini";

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

  const { emailId, instruction } = await req.json();

  const { data: email, error: fetchError } = await supabase
    .from("emails")
    .select("*")
    .eq("id", emailId)
    .eq("user_id", session.user.id)
    .single();

  if (fetchError || !email) {
    return NextResponse.json({ error: fetchError?.message || "Email not found" }, { status: 404 });
  }

  try {
    const improved = await improveEmail(email.subject, email.body, instruction);
    
    const { data: updatedEmail, error: updateError } = await supabase
      .from("emails")
      .update({
        subject: improved.subject,
        body: improved.body,
      })
      .eq("id", emailId)
      .select()
      .single();

    if (updateError) throw updateError;

    return NextResponse.json(updatedEmail);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
