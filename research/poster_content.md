# Poster Layout Guide (1m x 1m)

**REMINDER: DO NOT INCLUDE NAME, COLLEGE, OR DEPARTMENT. USE SLOT NUMBER ONLY.**

---

## 1. Title (Top Center, Large Font)
**KisanMarket AI: A Digital Marketplace for Mandi-Price Discovery and Buyer Matching**

---

## 2. Introduction & Research Question (Left Column)
*   **The Problem:** Smallholder farmers face information asymmetry regarding mandi prices, listing produce, and finding buyers across fragmented channels.
*   **Research Question:** Can an AI-assisted, server-filtered agricultural marketplace provide a practical and privacy-preserving way for smallholder farmers to compare mandi prices and discover buyers?
*   **Novelty:** Integration of mandi-price discovery, buyer matching, and AI advisory in a single privacy-preserving (RLS-protected) workflow.

---

## 3. Methodology (Center, DSR 6-Phase Framework)
*   **Approach:** Design Science Research (DSR).
*   **Architecture Diagram:** [Insert Diagram: Next.js Frontend -> FastAPI Service -> Supabase DB]
*   **Table:** 6-Phase Framework (Based on `research/02_methodology.md`).

---

## 4. Implementation (Right Column)
*   **Tech Stack:** Next.js, Supabase PostgreSQL (RLS), FastAPI (mandi-data pipeline), Gemini AI (advisory layer).
*   **Key Features:** Debounced multi-facet search, price-range controls, location-based matching, real-time mandi-price updates.

---

## 5. Evaluation & Results (Bottom)
*   **Method:** k6 Load Testing (100 concurrent users).
*   **Performance:**
    | Metric | Result |
    | :--- | :--- |
    | Total Requests | 3,753 |
    | Error Rate | 0.00% |
    | p95 Latency | 2.15s |
*   **Findings:** The platform is functional and robust under heavy load, though performance optimization is identified for future scaling.

---

## 6. Conclusion & Future Work (Bottom)
*   **Conclusion:** KisanMarket AI offers a scalable, privacy-preserving digital solution for market information access.
*   **Future Work:** Large-scale field usability studies and impact assessment with active farmer cohorts.
