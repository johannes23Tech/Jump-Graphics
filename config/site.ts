export const navigation = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Rate Card", href: "/rate-card" },
  { label: "Contact", href: "/contact" },
] as const;

export const footerLinks = {
  services: [
    { label: "Services", href: "/services" },
    { label: "Rate Card", href: "/rate-card" },
  ],
  company: [
    { label: "Home", href: "/" },
    { label: "Contact", href: "/contact" },
    { label: "My account", href: "/account" },
  ],
  // Placeholder legal pages until final policy text is supplied.
  legal: [
    { label: "Terms", href: "/policies/terms" },
    { label: "Privacy", href: "/policies/privacy" },
  ],
} as const;
