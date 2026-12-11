# Abstract - Final (ShodhVedh 2026, Agriculture and Animal Husbandry)

**Title:** KisanMarket AI: A Digital Marketplace for Mandi-Price Discovery and Buyer Matching

Farmers often do not know the right mandi price for their crop and also struggle to find a suitable buyer. Mandi information and buyer contacts are spread across many places, so small farmers cannot take a fair decision easily. This project tries to solve this problem by bringing mandi prices, crop listing, and buyer enquiry on one website.

We built the system step-by-step using the Design Science Research method. It uses Next.js, a FastAPI service for mandi data, and a Supabase database. For privacy, we used Row-Level Security so seller phone numbers and emails are not shown openly. A farmer can search crops by category, price, and location, and can see mandi prices in the same flow. The system also suggests buyers. If the AI service stops, a simple rule-based reply is given so work does not stop.

We tested the live website with a k6 load test. With 100 simulated users, it handled 3,753 requests with no HTTP errors. The p95 response time was 2.15 seconds, which shows the platform works well but needs speed improvement under heavy load. This testing is only on seeded sample data. Real farmer testing will be done in future work.

Word count: 197. The abstract body is unstructured and contains no references.
