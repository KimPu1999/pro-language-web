# Performance Report

Date: 2026-12-09

This document is generated from the Phase 10 repository audit. It reports verified repository evidence only; browser, production, and live-database claims are not inferred.

The clean build reports a 103KB shared First Load JS baseline; the search page is 4.56KB and loads its 16.7MB static summary index only when opened. The index contains summaries only and is not loaded by other pages. Actual LCP/INP/CLS, mobile bandwidth behavior, and bundle budgets remain to be measured in a browser.
