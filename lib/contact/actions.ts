"use server";

import type { ContactFormState } from "@/lib/contact/action-state";
import { contactFormSchema } from "@/lib/contact/schemas";
import { createClient } from "@/lib/supabase/server";

export async function submitContactMessage(
  _previousState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  // Honeypot field for simple spam filtering.
  if (String(formData.get("website") ?? "").trim().length > 0) {
    return {
      status: "success",
      message: "Thanks! Your message has been sent.",
    };
  }

  const parsed = contactFormSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Check your message and try again.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone ? parsed.data.phone : null,
    message: parsed.data.message,
  });

  if (error) {
    return {
      status: "error",
      message:
        "Could not send your message right now. Please try again or contact us directly.",
    };
  }

  return {
    status: "success",
    message: "Thanks! Your message has been sent. We will get back to you soon.",
  };
}
