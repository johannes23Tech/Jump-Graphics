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
    { label: "Contact", href: "/contact" },
    { label: "Client portal", href: "/login?next=%2Faccount" },
  ],
  // Placeholder legal pages until final policy text is supplied.
  legal: [
    { label: "Terms", href: "/policies/terms" },
    { label: "Privacy", href: "/policies/privacy" },
  ],
} as const;
