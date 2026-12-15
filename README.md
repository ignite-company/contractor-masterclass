# Ignite Co. | Contractor Growth Masterclass

A white, responsive landing page built with HTML, CSS and vanilla JavaScript. No build dependencies. Designed for Vercel with a serverless registration API.

## Preview
Open index.html in a browser, or deploy to Vercel and visit /?preview=1. Preview mode runs both form steps and the confirmation screen without transmitting or storing contact details. When the endpoint is not configured, the page clearly shows that registration is not open.

## Activate a real masterclass
1. Import ignite-company/contractor-masterclass into Vercel as an Other framework project (no build command).
2. Confirm the event date and time. The displayed draft is Tuesday, December 22, 2026 at 7 PM Eastern, not a booked event.
3. Create the Google Meet event and set up a dedicated GoHighLevel incoming-webhook workflow for this masterclass. Save/upsert the contact by email and register them for the event; deduplicate repeated registrations and send the event confirmation email containing the Meet joining link. Configure reminder emails; do not send automated SMS without separately obtaining appropriate consent.
4. Set these Vercel environment variables server-side:
   - MASTERCLASS_START: confirmed event start as ISO 8601 with timezone offset (e.g. 2026-12-22T19:00:00-05:00).
   - MASTERCLASS_REGISTRATION_WEBHOOK: HTTPS URL of the dedicated registration workflow. Do not use the existing estimate funnel webhook or expose this URL to the browser.
   - MASTERCLASS_REGISTRATION_OPEN: true only when the event and workflow are ready.
5. Verify the real registration, persistence, confirmation email, reminder timing, calendar add link and deduplication with a controlled test before running ads.
6. Configure a webinar-specific Meta event separately if desired. No marketing pixel has been installed and preview mode sends no ad events.

The server validates required business and contact fields, requires email consent, does not request automated SMS consent, and forwards the investment readiness and qualification status to the registration workflow. Both investment answers can register for the educational event; the readiness field can be used to segment later sales follow-up. No leads are saved until an actual webhook is configured and accepts the submission. A webhook HTTP success is not independent proof of CRM persistence or confirmation email delivery; verify the workflow before launch.

The page uses a temporary text/bolt brand mark and no fabricated testimonials, attendance figures or guarantees. Replace the mark with official brand assets and add approved case studies as needed.
