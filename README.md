# Pulse service usage dashboard

Run the full stack with `docker compose up --build`, then open [http://localhost:3000](http://localhost:3000). The Spring Boot API also listens on port 8080. Data is read from the bundled `backend/src/main/resources/service-usage.json`; no database is used.

The `UsageDataNormalizer` removes exact duplicate date/service rows, converts negative costs with `Math.abs()` and flags them, preserves missing p95 values as null, lowercases service names, remaps the anomalous Oct 19 Payments-API row to web-gateway with a quality flag, and sorts by date then service. Summary health compares the most recent seven dates with earlier records to detect degradation.

Run backend unit tests with `cd backend && mvn test`.

With more time, I’d add time-series charts and configurable alert thresholds so operators can inspect when a regression began.
