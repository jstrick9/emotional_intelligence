# Attune — Emotional Intelligence OS

A privacy-first, individual-focused MVP for emotional self-awareness and gentle, evidence-informed reflection.

> **Prototype notice:** This app is a wellness experience—not a medical device, therapy, diagnosis, treatment, or emergency service. It intentionally uses simulated signals and stores user-created prototype data locally in the browser.

## What’s included

- Daily emotional check-in with locally saved history
- Private reflection journal, stored only in browser local storage
- Simulated wellbeing-pattern dashboard with transparent explanations
- A bounded AI-companion interaction prototype with safety language
- Support circle and crisis-resource guidance
- Privacy Center with consent controls, local data export, and deletion
- Responsive, dependency-free UI

## Product principles embedded in the MVP

1. **Agency by default** — Individual data is private; every optional use is visible and controllable.
2. **No covert surveillance** — No real wearable, calendar, communication, employer, or clinician connection is implemented.
3. **Explainable insights** — Pattern language is tentative and includes rationale; users can dismiss suggestions.
4. **Clear clinical boundaries** — The interface states it is not care or crisis response, and points to 988 for immediate U.S./Canada support.
5. **Minimize data** — This static MVP has no backend and uses browser `localStorage` only.

## Run locally

No installation is required. Open `index.html` in a browser, or serve the directory:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Quality and safety audit

See [QA_AUDIT.md](QA_AUDIT.md) for the module-by-module review, implemented hardening work, deliberate scope boundaries, and prioritized production requirements.

## Suggested production roadmap

Before real-world deployment, do **not** treat this prototype as a production mental-health product. Prioritize:

- Independent clinical and legal review; safety policy, audit process, and incident response
- Crisis detection/escalation design validated by licensed clinicians
- Threat modeling, encryption, data minimization, retention/deletion, consent records, and access controls
- Applicable privacy, consumer-protection, health-data, accessibility, and state AI-therapy requirements
- Explicit integration consent and a user-controlled data vault—not passive collection by default
- Rigorous evaluation for bias, harmful outputs, and outcomes before any AI companion is presented as therapeutic

## Repository

The requested remote is: `https://github.com/jstrick9/emotional_intelligence`
