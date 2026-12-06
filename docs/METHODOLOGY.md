# Reachly — Methodology

> Working note for the Proofr assignment. Update the hours spent, exact sources checked, and any changes you make before sharing this as your own submission.

## Approach
I interpreted the brief as a workflow problem: a candidate needs to explain who they are, identify relevant Indian startups, understand why a company is a fit, write a short credible introduction, and remember what happened next. I built Reachly around that sequence rather than around bulk email sending.

The prototype includes a profile editor, resume text extraction, searchable startup discovery, explainable match scores, company snapshots, editable personalised drafts, a safe simulated test-send and a simple outreach tracker. The user remains in control of profile facts and email copy. No real founder is contacted.

## Data sourcing
The starter dataset contains 18 Indian technology companies across fintech, commerce, SaaS, developer tools, HR tech, aerospace, EV, edtech, logistics and AI. The sample records use each company's official website as the starting point for research. The list is an initial manually curated sample, not a claim that every company is currently hiring or suitable for every candidate.

Before submission, I will re-open each official site and record the exact page and date checked. For a production-quality database I would add company stage, location, product area, careers page, public leadership source, evidence URL, last-checked date and a confidence label. I would prioritise companies by product/engineering relevance, stage, location, and the candidate's own preferences.

## Email-finding method
This demo deliberately does not invent founder names or addresses. The interface marks founder contact information as research-needed. A compliant research workflow would:
1. Check the company's official leadership/about page, press releases and public contact page.
2. Prefer an explicitly published professional contact address or a role-based company contact channel.
3. If a founder address is not published, use a public company contact route or a professional networking channel rather than guessing.
4. If a permitted email-enrichment provider is used, retain its source and timestamp and follow its terms.
5. Verify syntax and domain/MX first; use a reputable verification service only where permitted, and treat catch-all/unknown results as uncertain. Do not send unsolicited verification messages.
6. Keep a suppression list, respect opt-outs and applicable anti-spam/privacy rules, and never email anyone during this assignment.

Cost per 1,000 founders: the prototype itself costs ₹0 in API/enrichment fees because it uses public company websites and does not buy or verify private contact data. Human research time is not free; at an assumed 3–5 minutes per company, 1,000 records would take roughly 50–83 hours. A paid verifier/enrichment provider would add its current per-credit fee; I have not hard-coded a vendor price because plans and credit rules change. The honest production estimate is therefore **₹0 software spend for manual public-source research + researcher time + provider credits if chosen**, not a fabricated fixed price.

## Matching and personalisation
The current score is a transparent heuristic: interest overlap contributes up to 22 points, skill/tag overlap up to 12 points, and a small location bonus may apply, on top of a baseline. It is a prioritisation aid, not an AI prediction. The detail panel explains the overlap. Draft generation uses the user's saved profile and the company's stored description. It avoids invented founder names, personal connections, company news or claims about hiring. The user must review and edit every draft.

## Tools and AI used
- React and Vite for the client.
- Express for the REST API.
- Node.js JSON persistence for a low-cost prototype.
- Multer and pdf-parse for local PDF/TXT resume extraction.
- Lucide icons and custom CSS for the interface.
- No external LLM or paid API is required by this build. The draft generator is template-based and deterministic. This keeps the demo reproducible and avoids sending personal CV data to an external model.

## Tech stack and architecture
The browser UI calls an Express API. The API reads/writes a small JSON database containing one profile, draft records and outreach events; the startup research sample is stored separately. Resume uploads are parsed on the server and skill keywords are suggested for review. A matching function scores every company from the current profile. Drafts are saved by startup ID. Test-send writes a local outreach event and never transmits email.

## Costs
Local development and the included sample database have no per-email or model API cost. Hosting may be free within provider limits, but free tiers can sleep, impose bandwidth/build limits or change. A production deployment needs a database, file storage, authentication, monitoring and email verification; these costs depend on usage and provider pricing. The next cost decision should be driven by actual weekly active users and verified contact volume, not speculative scale.

## Limitations and trade-offs
- The startup list is a small starter sample and needs source-by-source validation.
- Founder names and emails are not populated; this is intentional to avoid fabricated personal data.
- Match scoring is a transparent keyword heuristic, not semantic ranking.
- Resume extraction is text-based and keyword detection can miss context or misread PDFs.
- Drafts are deterministic templates, not generated by an LLM.
- Outreach tracking is manual; there is no mailbox sync, open tracking or reply detection.
- JSON storage is suitable for a local prototype, not concurrent production users.
- Authentication, roles, rate limits, audit logs and unsubscribe management are not implemented.

## Beyond the product (brownie points)
I would evolve Reachly from a one-off cold-email generator into a relationship workspace for early-career builders:
- Evidence-backed company and people records with provenance, freshness and confidence.
- Candidate-controlled preferences (team size, domain, city, remote policy, role and learning goals).
- A match explanation that shows which profile facts influenced each recommendation.
- Human-in-the-loop email review with a factuality checklist and a personalisation quality score.
- Follow-up reminders and a lightweight conversation timeline.
- Privacy-first CV processing, deletion controls and clear retention settings.
- PostgreSQL, background jobs, deduplication, caching, observability and per-user access controls for scale.
- Compliant contact discovery: public sources first, provider terms respected, opt-out/suppression controls, and no bulk sending by default.
