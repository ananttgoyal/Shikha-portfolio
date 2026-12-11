# Shikha Solutions — conversion measurement and SEO QA
Updated: 11 December 2026

## Objective
Measure qualified client conversations from the homepage and three published execution case studies. Report real counts only; do not show fabricated dashboard numbers.

## Existing setup
- Consent-aware GA4: `G-TTPKSFHKHH`
- Consent-aware Meta Pixel: configured in `site-tracking.js`
- UTM attribution captured for on-site forms when present.
- Business Growth Score on `/business-health.html`; call booking uses `calendar.app.google`.

## GA4 event definitions
| Funnel stage | Event | Meaning |
|---|---|---|
| Landing | page_view | Only when optional measurement is accepted |
| Interest | home_scroll_25 / home_scroll_50 / home_scroll_75 | Page depth, not a lead |
| Assessment interest | growth_score_click | Click-through to diagnostic, not completion |
| Contact intent | whatsapp_website_click | Click to WhatsApp, not a confirmed conversation |
| Booking intent | discovery_booking_click | Click to calendar, not a completed booking |
| Case-study intent | case_study_click | Click into a case study |
| Case-study lead intent | case_study_call_click / case_study_whatsapp_click | CTA click from a detailed case study |
| Project media | project_reel_click | Click to Instagram reel from case study |
| Qualified enquiry | generate_lead | Fire only on successful, deduplicated form submission where consent allows |
| ERP enquiry | erp_enquiry_success | Successful ERP form submission |
| Sur & Samvad | samvad_signup_success | Successful form submission |

## Dashboard KPI definitions (weekly; use 7- and 28-day windows)
1. Sessions / users by landing page, with optional consent caveat.
2. Growth Score landing-page visits → starts → completions → results shown. Do not infer completion from a click.
3. Calendar booking clicks → **confirmed bookings** (calendar source, not GA click count).
4. WhatsApp clicks → **qualified conversations** (CRM/manual lead dispositions).
5. Case-study views → project reel clicks → discovery intent clicks.
6. New qualified leads → discovery calls attended → paid clients. Calculate rates with accurate denominators.
7. Break down by UTM source/medium and service interest where available.

## Outstanding integrations needed for a complete numerical dashboard
- Verify the Growth Score completion event is emitted after successful result generation; add it at the form's successful outcome location if missing.
- Connect confirmed Google Calendar bookings to pipeline tracking or reconcile each week.
- Track actual WhatsApp conversations separately from link clicks.
- Access GA4 reporting or Looker Studio to build a live dashboard. No credentials or verified analytics data are stored in the repository.

## Technical QA checklist
- Homepage four problem cards: four across on wide desktop, horizontal scroll under 1000px.
- Ensure all case-study links and published reel URLs open; do not show unpublished reel as published.
- Audit desktop + mobile Core Web Vitals with PageSpeed Insights, especially LCP hero image.
- Inspect large third-party photographs/video posters for byte size; optimise only where image rights permit.
- Check sitemap.xml and robots.txt production response and Google Search Console indexed page count.
- Validate page canonical/description/structured data and social preview images.
- Check keyboard, focus, contrast, alt text, reduced-motion and privacy consent on mobile.
- Compare latest production deploy SHA against GitHub main before calling changes live.

## What counts as success
Increase verified discovery calls and qualified leads, not just page views or social-media plays. Observe at least two comparable reporting windows before crediting a redesign with performance improvements.
