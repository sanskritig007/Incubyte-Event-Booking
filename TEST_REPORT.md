# Test Report

**Test Runner:** Jest + Supertest (`npm test -- --coverage`)  
**Test Database:** Isolated PostgreSQL (`event_booking_test`)  
**Execution Date:** 2026-12-13  

## Summary

- **Test Suites:** 4 passed, 4 total
- **Tests:** 39 passed, 39 total
- **Execution Time:** 1.85 s

## Test Suites Covered

1. `tests/health.test.ts` — API health check (`GET /api/health`)
2. `tests/auth.test.ts` — User registration, duplicate email rejection, input validation, login, password hiding, invalid credentials
3. `tests/events.test.ts` — JWT protection (`401`), Admin role guard (`403`), Event CRUD (`POST`, `GET`, `PUT`, `DELETE`), unique `eventCode` enforcement (`409`), upcoming-only filtering, multi-parameter search (`name`, `venue`, `category`, `startDate`/`endDate`, `minPrice`/`maxPrice`)
4. `tests/bookings.test.ts` — Atomic ticket booking (`POST /api/events/:id/book`), concurrent simultaneous booking oversell prevention (`Promise.all`), ticket count & seat availability validation, past-event rejection, Admin add-seats (`POST /api/events/:id/add-seats`), user booking history (`GET /api/bookings/me`), booking cancellation ownership/timing/double-cancel guards & seat restoration (`POST /api/bookings/:id/cancel`)

## Code Coverage

| File / Module | % Stmts | % Branch | % Funcs | % Lines |
|---|---:|---:|---:|---:|
| **All files** | **94.41%** | **81.13%** | **100%** | **95.45%** |
| `src/app.ts` | 100% | 100% | 100% | 100% |
| `src/config/db.ts` | 100% | 100% | 100% | 100% |
| `src/middlewares` | 87.5% | 100% | 100% | 87.5% |
| `src/modules/auth` | 94.64% | 85% | 100% | 94.64% |
| `src/modules/bookings` | 97.43% | 91.66% | 100% | 97.43% |
| `src/modules/events` | 92.41% | 76.92% | 100% | 94.81% |
| `src/utils` | 100% | 50% | 100% | 100% |
