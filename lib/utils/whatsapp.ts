export const DEFAULT_WHATSAPP_MESSAGE =
  "Hi JUMP GRAPHICS, I'd like to enquire about a design project. Here's what I have in mind:";

export function whatsappUrl(phoneNumber: string, message?: string): string {
  const digits = phoneNumber.replace(/\D/g, "");
  const base = `https://wa.me/${digits}`;

  if (!message) {
    return base;
  }

  return `${base}?text=${encodeURIComponent(message)}`;
}

export function whatsappInquiryUrl(phoneNumber: string): string {
  return whatsappUrl(phoneNumber, DEFAULT_WHATSAPP_MESSAGE);
}
