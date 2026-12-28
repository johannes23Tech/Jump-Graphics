-- Milestone 4: seed the services catalogue from the current rate card.
-- Prices are in South African cents. Sort order 10-230 follows the Design
-- Services column; 1010-1100 follows the Additional Services column.
--
-- The Restaurant Menu Package shown on the printed poster is intentionally
-- excluded per docs/business-rules/business-rules.md (removed from catalogue).

insert into public.services
  (slug, name, description, price_cents, revisions_included, is_active, sort_order)
values
  -- Design Services
  ('email-signature-design', 'Email Signature Design', 'A professionally designed email signature for your brand or business.', 19900, 2, true, 10),
  ('social-media-post-design', 'Social Media Post Design', 'A custom-designed social media post. Priced per post.', 24900, 2, true, 20),
  ('photo-editing-retouching', 'Photo Editing & Retouching (10 images)', 'Photo editing and retouching for 10 images, supplied as high-resolution, print-ready files.', 24900, 2, true, 30),
  ('3d-product-mockups', '3D Product Mockups', 'A 3D product mockup for showcasing your product. Priced per mockup.', 24900, 2, true, 40),
  ('logo-design', 'Logo Design', 'A custom logo design for your brand.', 29900, 2, true, 50),
  ('business-card-design', 'Business Card Design', 'A print-ready business card design for your brand.', 29900, 2, true, 60),
  ('flyer-poster-design', 'Flyer / Poster Design', 'A custom flyer or poster design for your promotion or event.', 29900, 2, true, 70),
  ('product-label-design', 'Product Label Design', 'A custom product label design for your packaging.', 29900, 2, true, 80),
  ('menu-design', 'Menu Design', 'A custom menu design for restaurants, cafes and other food businesses.', 29900, 2, true, 90),
  ('banner-signage-design', 'Banner & Signage Design', 'A custom banner or signage design for your brand or event.', 29900, 2, true, 100),
  ('brand-style-kit', 'Brand Style Kit', 'A brand style kit covering the core visual elements of your brand.', 69900, 2, true, 110),
  ('stationery-design-suite', 'Stationery Design Suite', 'A coordinated stationery design suite for your business.', 94900, 2, true, 120),
  ('presentation-pitch-deck', 'Presentation / Pitch Deck', 'A professionally designed presentation or pitch deck.', 89900, 2, true, 130),
  ('brochure-design', 'Brochure Design', 'A custom brochure design for your business or organisation.', 89900, 2, true, 140),
  ('instagram-carousel', 'Instagram Carousel (5-10 Slides)', 'An Instagram carousel design with 5 to 10 slides.', 89900, 2, true, 150),
  ('motion-graphics', 'Motion Graphics', 'Custom motion graphics for your brand or campaign.', 149900, 2, true, 160),
  ('social-media-monthly-package', 'Social Media Monthly Package', 'A monthly social media design package for your brand.', 149900, 2, true, 170),
  ('product-catalogue-design', 'Product Catalogue Design', 'A custom product catalogue design for your business.', 149900, 2, true, 180),
  ('packaging-design', 'Packaging Design', 'Custom packaging design for your product.', 199900, 2, true, 190),
  ('brand-identity-package', 'Brand Identity Package', 'A complete brand identity package for your business.', 249900, 2, true, 200),
  ('company-profile-design', 'Company Profile Design', 'A custom company profile design for your business.', 249900, 2, true, 210),
  ('landing-page-design', 'Landing Page Design', 'A custom landing page design for your campaign or product.', 249900, 2, true, 220),
  ('website-ui-design', 'Website UI Design', 'A custom website UI design for your brand.', 349900, 2, true, 230),
  -- Additional Services
  ('cv-resume-design', 'CV / Resume Design', 'A professionally designed CV or resume.', 19900, 2, true, 1010),
  ('invoice-quotation-template', 'Invoice & Quotation Template', 'A custom invoice and quotation template for your business.', 19900, 2, true, 1020),
  ('youtube-thumbnail-design', 'YouTube Thumbnail Design', 'A custom YouTube thumbnail design for your channel.', 19900, 2, true, 1030),
  ('youtube-banner-design', 'YouTube Banner Design', 'A custom YouTube banner design for your channel.', 19900, 2, true, 1040),
  ('linkedin-banner-design', 'LinkedIn Banner Design', 'A custom LinkedIn banner design for your profile or company page.', 19900, 2, true, 1050),
  ('facebook-cover-design', 'Facebook Cover Design', 'A custom Facebook cover design for your page.', 19900, 2, true, 1060),
  ('logo-animation', 'Logo Animation', 'An animated version of your logo for digital use.', 49900, 2, true, 1070),
  ('event-invitation-design', 'Event Invitation Design', 'A custom event invitation design for your occasion.', 29900, 2, true, 1080),
  ('certificate-design', 'Certificate Design', 'A custom certificate design for your programme or event.', 29900, 2, true, 1090),
  ('e-book-pdf-design', 'E-book / PDF Design', 'A custom e-book or PDF design for your content.', 99900, 2, true, 1100)
on conflict (slug) do update
set
  name = excluded.name,
  description = excluded.description,
  price_cents = excluded.price_cents,
  revisions_included = excluded.revisions_included,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;
