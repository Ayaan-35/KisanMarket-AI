# Reproducibility Notes

## Scope

This project is a prototype evaluation. Marketplace records are seeded test data unless separately identified as collected field data. The results do not establish farmer income improvement, adoption, or usability outcomes.

## Prerequisites

- Node.js 20 or later
- Project dependencies installed with `npm install`
- A deployed application or local application exposing `/api/marketplace`
- k6 installed separately for the performance test

## Repeat the API checks

```bash
node research/filter_correctness.mjs
```

The script checks category filtering, price-range filtering, an empty result, and page separation against the deployed marketplace API.

## Repeat the k6 performance run

```bash
k6 run research/k6_marketplace.js
```

Save the raw console output, the date and time, deployment URL, k6 version, and any generated summary before reporting a result in a paper or poster.

## Current limitations

- The present dataset is seeded prototype data.
- The usability questionnaire has not yet been administered.
- The reported k6 result is preliminary and should be reproduced with a saved raw output file.
- External AI availability may vary; the advisory flow has a rule-based fallback.
