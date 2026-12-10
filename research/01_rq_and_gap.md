# 1. Research Question, Literature Review & Gap

## Research Question (RQ)

> **RQ:** Does an AI-assisted, server-filtered agricultural marketplace with real-time mandi price transparency reduce information asymmetry and improve price awareness for smallholder farmers compared to informal selling channels?

## Sub-questions
- **RQ1:** How does server-side filtering (PostgREST + indexed columns) affect query latency and client-side data transfer vs. client-side filtering?
- **RQ2:** Does real-time APMC mandi price display improve farmer price awareness (measured via pre/post quiz)?
- **RQ3:** How does an RLS-secured inquiry workflow protect seller privacy while enabling direct buyer contact?

## Literature Review (5 key papers/platforms)

| # | Work | Contribution | Limitation / Gap |
|---|---|---|---|
| 1 | eNAM (National Agriculture Market) | Unified national mandi platform | Buyer-centric, poor UX for smallholders, no AI advisory |
| 2 | AgriMarket / Kisan Suvidha | Price info + advisory | Static data, no marketplace, no filtering |
| 3 | Rekha et al. (2021) — AI in agri supply chains | ML for price prediction | No deployed marketplace, no RLS/security layer |
| 4 | PostgREST / Supabase RLS (Browne, 2020) | Row-level security for multi-tenant apps | Not applied to agricultural domain |
| 5 | Design Science Research (Hevner et al., 2004) | DSR methodology for IT artifacts | Generic; not instantiated for agri marketplace |

## Identified Gap

Existing agricultural platforms are **buyer-centric, static, and lack (a) AI-assisted decision support, (b) server-side filtered search for low-bandwidth rural devices, and (c) privacy-preserving direct buyer-seller contact.** No prior work combines these three in a single deployable artifact evaluated for both performance and usability. KisanMarket AI fills this gap.

## Novelty Claim
1. **First** integration of APMC mandi price intelligence + AI advisory + RLS-secured marketplace in one artifact.
2. **Server-side PostgREST filtering with facets** (vs. client-side) — measurable latency/data-transfer benefit on low-end devices.
3. **Privacy-preserving inquiry workflow** — sellers never expose phone/email publicly; inquiries routed via RLS.

## Keywords
Agricultural marketplace, mandi price transparency, information asymmetry, design science research, Row-Level Security, server-side filtering, AI advisory, smallholder farmers.
EOF