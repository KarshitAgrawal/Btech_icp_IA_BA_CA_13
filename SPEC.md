# PS13 · Custom Occasion Page Generator
Keepsake turns one creator-owned MongoDB document into a public animated birthday, anniversary, wedding, farewell, congratulations, friendship or custom page. The common renderer serves the wizard preview, template gallery and public route.

## Acceptance criteria
- AUTH-1/2: real email registration/login/logout, protected studio, demo admin.
- FORM-1/2/3: six ordered steps, per-step validation, browser recovery, server autosave, phone preview.
- LANG-1: switch all story interface copy between English, Hindi and Hinglish. Preserve personal messages as written.
- MEDIA-1/2: direct signed Cloudinary uploads, image compression when decodable, progress, captions, deletion and ordering; 15 images at 8 MiB, 2 MP4 videos at 50 MiB and 60 seconds.
- TPL-1/2: three palettes, layouts, motion treatments and occasion-aware symbols.
- GEN-1/2/3: stable slug, downloadable QR PNG, copy, WhatsApp and Instagram handoff; server-rendered metadata and PNG.
- PAGE-1/2/3/4/5/6: name intro, layered hero, word reveal, gallery/lightbox, dated memories, muted video, optional music, countdown, password, wishes and interactive gift ending.
- DASH-1/2 and ADM-1: owner CRUD, duplication, unpublish, counts and chart; admin pages, users, wishes, templates and statistics.
- PERF-1: responsive layout, lazy media, transform/opacity motion, reduced-motion support. Verify mobile Lighthouse on the running build.
- Bonus AI suggestions, provider-level auto-deploy, microphone and 3D are outside the baseline. The app hosts every generated page at /w/:slug.

## Contract
Public time lock precedes password verification. Both gates protect wishes, views and OG imagery. Drafts and unpublished pages have no public read path. Personal text is plain text. Publication requires an occasion, recipient name, one or more nonempty messages, an image and an enabled template. The final link survives edits and re-publication. Deletion must preserve any media still referenced by duplicates.
