# 1. Research Question and Project Gap

## Research Question (RQ)

> **RQ:** Can an AI-assisted, server-filtered agricultural marketplace provide a practical and privacy-preserving way for smallholder farmers to compare mandi prices and discover buyers?

## Sub-questions
- **RQ1:** Does server-side filtering return the expected marketplace results for category, price, location, and pagination queries?
- **RQ2:** Can the platform present mandi-price information and crop listings in one understandable workflow?
- **RQ3:** Can a Row-Level Security (RLS) inquiry workflow avoid exposing a seller's phone number or email in public marketplace responses?

## Background Review

| # | Work | Contribution | Limitation / Gap |
|---|---|---|---|
| 1 | eNAM (National Agriculture Market) | National electronic trading and market-information initiative | Project focuses on a simpler farmer-facing discovery workflow |
| 2 | AgriMarket / Kisan Suvidha | Crop-price information and advisory services | Project combines price viewing with produce listings and inquiries |
| 3 | AI in agricultural supply chains | Shows potential for data-driven agricultural decisions | Practical prototype needs transparent fallbacks and clear limitations |
| 4 | Supabase Row-Level Security documentation | Access-control model for multi-tenant applications | Applied here to marketplace listings and inquiries |
| 5 | Hevner et al. (2004), Design Science Research | Framework for building and evaluating an IT artifact | Used to structure this prototype study |

## Identified Gap

Farmers may need to switch between different channels to view mandi rates, advertise produce, and contact potential buyers. KisanMarket AI explores whether a single prototype can combine price viewing, server-side marketplace filtering, and privacy-aware buyer inquiries. The work is presented as a design-and-evaluation project, not as proof of farmer income improvement.

## Project Contribution
1. A deployable prototype that brings mandi-price viewing, produce listings, buyer discovery, and advisory support into one workflow.
2. Server-side filtering with facets and pagination, so the client does not need to load the full marketplace catalogue before filtering.
3. A privacy-aware inquiry workflow designed to keep seller contact details out of public marketplace responses.

## Keywords
Agricultural marketplace, mandi-price information, design science research, Row-Level Security, server-side filtering, AI-assisted advisory, smallholder farmers.
