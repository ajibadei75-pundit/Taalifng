# Research: school data, AI providers and what is still needed

Checked: December 2026. Re-check every quarter, because free limits and school status change.

## 1. Nigerian institutions: where to verify
| Type | Official source | Notes |
|---|---|---|
| Universities (federal, state, private) | National Universities Commission, nuc.edu.ng (approved universities list) | Recently withdrawn institutions appear in NUC notices. Check status on the day you publish. |
| Programme accreditation | NUC accreditation reports (nuc.edu.ng) | A university on the list does not mean every programme is accredited. Check each programme. |
| Polytechnics | National Board for Technical Education (nbte.gov.ng) | Confirm before listing. |
| Colleges of education | National Commission for Colleges of Education (ncce.gov.ng) | Confirm before listing. |
| Admission entry rules and subject combinations | JAMB brochure and JAMB CAPS for the current year | Cut-offs and combinations change each year. |
| Fees and hostel information | The institution's official website or admissions office | Record the date you checked. |

Taalif rule: a school is marked verified only after its status is confirmed on an official source, and the source and date are recorded in the admin School directory.

Findings that matter for the product:
- The NUC list had 198 approved universities at the time of its last published full list (45 federal, 54 state, 99 private, as reported by Legit.ng). Figures change, so pull the current list from nuc.edu.ng rather than copying this number.
- In December 2026 the NUC withdrew the provisional licences of two private universities (Duke Medical University, Calabar; AMAJ University, Kwali). This is why the directory needs dated checks.
- Warn students about unrecognised institutions. The NUC has repeatedly shut down illegal universities and says their certificates are not recognised.

## 2. Free AI options
| Provider | Free access | Limits (verify in the console) | Notes |
|---|---|---|---|
| Google Gemini API (Google AI Studio) | Get a key at aistudio.google.com/apikey. Do not link a billing account to stay on the free tier. | Google no longer publishes a fixed free daily table for the main models. Limits are shown in AI Studio. | Developers have reported 429 and 403 errors in 2026. Free-tier prompts may be used by Google to improve its products, so send only anonymised data (the app does this). |
| Groq (console.groq.com) | Free key with no card. OpenAI-compatible endpoint. | Example free limits published by third parties: about 30 requests per minute and 1,000 per day on some models. Confirm on your console's limits page. Limits are per organisation. | Fast. Good backup. |
| OpenRouter (openrouter.ai) | Models ending in :free | Small daily allowance without credit; more with a credit balance. | Free models change often. Good for testing. |

Recommendation: start with **Gemini** (AI_PROVIDER=gemini, model gemini-2.5-flash or the current free Flash model shown in AI Studio). Keep **Groq** as the backup (AI_PROVIDER=groq, a current free model such as llama-3.3-70b-versatile, confirmed in the Groq console). Switching is a secret change only, no code change.

## 3. Setup for the AI key (you do this, not the website)
In the Supabase dashboard for project xnptrtdmcpwihyhwvavh, go to Edge Functions, then Secrets, and add:
- AI_PROVIDER = gemini (or groq)
- AI_API_KEY = your key
- AI_MODEL = the model name from the provider's free list
Never paste the key into the website files, GitHub or a chat. The function allows 10 AI requests per student per day.

## 4. Salaries and career outcomes
No verified source has been added. Options that need a decision and verification before publishing:
- National Bureau of Statistics wage surveys (nbs.gov.ng).
- Professional bodies' published salary scales (for example civil service scales from the Federal Civil Service Commission).
- Graduate tracer studies from universities (ask the institution).
Show ranges only with the source and year beside them.

## 5. What students think about courses
Not added. Real views need consented student feedback collected through the platform, moderated before publication. Nothing has been invented.

## 6. Open items
1. Add the AI key (section 3).
2. Verify the first 20 schools against nuc.edu.ng and JAMB and enter them in the admin School directory with sources.
3. Choose a salary source and verify it.
4. Have a counsellor review every course entry each year.
