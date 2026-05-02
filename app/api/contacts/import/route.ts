import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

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

  const { contacts, listId } = await req.json();
  
  const validContacts = [];
  const errors = [];
  let failed = 0;

  for (const contact of contacts) {
    if (!contact.first_name || !contact.email) {
      failed++;
      errors.push(`Missing first_name or email for contact: ${JSON.stringify(contact)}`);
      continue;
    }
    validContacts.push({
      ...contact,
      list_id: listId || contact.list_id || null,
      user_id: session.user.id,
    });
  }

  if (validContacts.length === 0) {
    return NextResponse.json({ imported: 0, failed, errors });
  }

  const { error } = await supabase.from("contacts").insert(validContacts);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (listId) {
    await supabase.rpc("update_list_contact_count", { list_id_param: listId });
  }

  return NextResponse.json({
    imported: validContacts.length,
    failed,
    errors,
  });
}
