# Delta for points

## ADDED Requirements

### Requirement: Member points summary endpoint
WHEN an authenticated member requests `GET /api/member/points/summary`, THE SYSTEM SHALL respond with HTTP 200 and a JSON body containing `availableBalance` (integer ≥ 0), `frozenBalance` (integer ≥ 0), `expiringWithin30Days` (integer ≥ 0), and `updatedAt` (ISO-8601 datetime).

#### Scenario: authenticated member reads summary
- GIVEN a member with `memberId=M1` is authenticated with `token.sub=M1`
- WHEN the client sends `GET /api/member/points/summary` with a valid bearer token
- THEN the response status is 200
- THEN the body includes `availableBalance`, `frozenBalance`, `expiringWithin30Days`, and `updatedAt`
- THEN each balance field is an integer greater than or equal to 0

#### Scenario: frozen member sees zero available balance
- GIVEN member `M2` has account status `frozen` and ledger `availableBalance=1200`
- WHEN `M2` requests `GET /api/member/points/summary`
- THEN the response status is 200
- THEN `availableBalance` is 0
- THEN the body includes `accountStatus` with value `frozen`

### Requirement: Member points ledger list endpoint
WHEN an authenticated member requests `GET /api/member/points/ledger` with optional `cursor`, `limit`, `type`, `fromDate`, and `toDate` query parameters, THE SYSTEM SHALL respond with HTTP 200 and a JSON body containing `items` (array ordered by `occurredAt` descending) and `nextCursor` (string or null).

#### Scenario: default ledger page
- GIVEN member `M1` has ledger entries within the last 90 days
- WHEN the client sends `GET /api/member/points/ledger` without query parameters
- THEN the response status is 200
- THEN `items` contains at most 50 entries
- THEN each item includes `ledgerEntryId`, `type`, `delta`, `balanceAfter`, `summary`, and `occurredAt`
- THEN each item `balanceAfter` is an integer greater than or equal to 0

#### Scenario: cursor pagination returns next page
- GIVEN member `M1` has more than 50 ledger entries in range
- WHEN the client requests `GET /api/member/points/ledger?limit=50` and then follows `nextCursor` on the next request
- THEN the second response status is 200
- THEN the second page `items` do not duplicate `ledgerEntryId` values from the first page

#### Scenario: empty ledger returns empty items
- GIVEN member `M3` has no ledger entries in the requested range
- WHEN the client sends `GET /api/member/points/ledger`
- THEN the response status is 200
- THEN `items` is an empty array
- THEN `nextCursor` is null

#### Scenario: ledger list rejects limit above maximum
- GIVEN member `M1` is authenticated
- WHEN the client sends `GET /api/member/points/ledger?limit=201`
- THEN the response status is 400
- THEN `Content-Type` is `application/problem+json`

### Requirement: Member points ledger filter validation
WHEN an authenticated member requests `GET /api/member/points/ledger` with `fromDate` and `toDate` spanning more than 24 calendar months, THE SYSTEM SHALL respond with HTTP 400 and `application/problem+json` containing `status` 400 and a `detail` field stating the maximum range is 24 months.

#### Scenario: date range exceeds 24 months
- GIVEN member `M1` is authenticated
- WHEN the client sends `GET /api/member/points/ledger?fromDate=2022-01-01&toDate=2026-07-06`
- THEN the response status is 400
- THEN `Content-Type` is `application/problem+json`
- THEN the body `detail` states the maximum date range is 24 months

#### Scenario: valid type filter applied
- GIVEN member `M1` has ledger entries of types `EARN` and `SPEND`
- WHEN the client sends `GET /api/member/points/ledger?type=EARN`
- THEN the response status is 200
- THEN every item in `items` has `type` equal to `EARN`

### Requirement: Member points ledger entry detail endpoint
WHEN an authenticated member requests `GET /api/member/points/ledger/{ledgerEntryId}` for an entry owned by that member, THE SYSTEM SHALL respond with HTTP 200 and a JSON body containing `ledgerEntryId`, `type`, `delta`, `balanceAfter`, `summary`, `occurredAt`, `relatedOrderId` (string or null), and `ruleSnapshotId` (string or null).

#### Scenario: member opens ledger entry detail
- GIVEN member `M1` owns ledger entry `LE-100` linked to order `ORD-9`
- WHEN the client sends `GET /api/member/points/ledger/LE-100`
- THEN the response status is 200
- THEN the body `ledgerEntryId` is `LE-100`
- THEN the body `relatedOrderId` is `ORD-9`
- THEN the body `balanceAfter` is an integer greater than or equal to 0

#### Scenario: ledger entry not found
- GIVEN no ledger entry exists with id `LE-missing` for member `M1`
- WHEN the client sends `GET /api/member/points/ledger/LE-missing`
- THEN the response status is 404
- THEN `Content-Type` is `application/problem+json`
- THEN the body includes `status` 404 and a non-empty `detail` field

### Requirement: Member points access authorization
IF a request to a member points read endpoint lacks a valid bearer token, THEN THE SYSTEM SHALL respond with HTTP 401 and `application/problem+json`. IF the authenticated `token.sub` does not equal the requested member's ledger owner, THEN THE SYSTEM SHALL respond with HTTP 403 and `application/problem+json`.

#### Scenario: missing bearer token on summary
- GIVEN no `Authorization` header is present
- WHEN the client sends `GET /api/member/points/summary`
- THEN the response status is 401
- THEN `Content-Type` is `application/problem+json`
- THEN the body includes `type`, `title`, `status`, and `detail`

#### Scenario: cross-member ledger access denied
- GIVEN member `M1` is authenticated with `token.sub=M1`
- WHEN the client sends `GET /api/member/points/ledger/LE-owned-by-M2`
- THEN the response status is 403
- THEN `Content-Type` is `application/problem+json`
- THEN the body includes `status` 403

#### Scenario: missing bearer token on ledger list
- GIVEN no `Authorization` header is present
- WHEN the client sends `GET /api/member/points/ledger`
- THEN the response status is 401
- THEN `Content-Type` is `application/problem+json`

### Requirement: Admin earn rule create endpoint
WHEN an authenticated admin sends `POST /api/admin/points/earn-rules` with JSON body containing `name`, `triggerType`, `rewardPoints` (integer > 0) or `accrualRate` (positive decimal), `effectiveFrom`, `effectiveTo` (optional), and `enabled` (boolean), THE SYSTEM SHALL respond with HTTP 201 and a JSON body containing the created `ruleId`, all submitted fields, and `createdAt`. IF `rewardPoints` or `accrualRate` is zero or negative, THEN THE SYSTEM SHALL respond with HTTP 400 and `application/problem+json`.

#### Scenario: admin creates purchase accrual rule
- GIVEN an admin bearer token with role `points:write`
- WHEN the client posts `{ "name": "Purchase 1%", "triggerType": "ORDER_PAID", "accrualRate": 1.0, "effectiveFrom": "2026-07-01T00:00:00Z", "enabled": true }`
- THEN the response status is 201
- THEN the body includes a non-empty `ruleId`
- THEN the body `triggerType` is `ORDER_PAID`

#### Scenario: invalid reward payload rejected
- GIVEN an admin bearer token with role `points:write`
- WHEN the client posts a body with neither `rewardPoints` nor `accrualRate`
- THEN the response status is 400
- THEN `Content-Type` is `application/problem+json`

#### Scenario: negative reward points rejected
- GIVEN an admin bearer token with role `points:write`
- WHEN the client posts `{ "name": "Bad Rule", "triggerType": "ORDER_PAID", "rewardPoints": -100, "effectiveFrom": "2026-07-01T00:00:00Z", "enabled": true }`
- THEN the response status is 400
- THEN `Content-Type` is `application/problem+json`
- THEN the body `detail` states `rewardPoints` must be greater than 0

#### Scenario: negative accrual rate rejected
- GIVEN an admin bearer token with role `points:write`
- WHEN the client posts `{ "name": "Bad Rate", "triggerType": "ORDER_PAID", "accrualRate": -0.5, "effectiveFrom": "2026-07-01T00:00:00Z", "enabled": true }`
- THEN the response status is 400
- THEN `Content-Type` is `application/problem+json`
- THEN the body `detail` states `accrualRate` must be greater than 0

#### Scenario: unauthenticated admin create denied
- GIVEN no `Authorization` header is present
- WHEN the client sends `POST /api/admin/points/earn-rules` with a syntactically valid JSON body
- THEN the response status is 401
- THEN `Content-Type` is `application/problem+json`

#### Scenario: member token cannot create earn rule
- GIVEN a member bearer token without admin role is used
- WHEN the client sends `POST /api/admin/points/earn-rules` with a syntactically valid JSON body
- THEN the response status is 403
- THEN `Content-Type` is `application/problem+json`

### Requirement: Admin earn rule update endpoint
WHEN an authenticated admin sends `PATCH /api/admin/points/earn-rules/{ruleId}` with `enabled`, `name`, `rewardPoints`, `accrualRate`, `effectiveFrom`, or `effectiveTo`, THE SYSTEM SHALL respond with HTTP 200 and the updated rule representation. WHEN `enabled` is set to `false`, THE SYSTEM SHALL stop applying that rule to new trigger events after the update is persisted. IF no earn rule exists with the given `ruleId`, THEN THE SYSTEM SHALL respond with HTTP 404 and `application/problem+json`.

#### Scenario: admin disables earn rule
- GIVEN earn rule `ER-1` exists with `enabled=true`
- WHEN the admin sends `PATCH /api/admin/points/earn-rules/ER-1` with body `{ "enabled": false }`
- THEN the response status is 200
- THEN the body `enabled` is false

#### Scenario: update unknown rule returns 404
- GIVEN no earn rule exists with id `ER-missing`
- WHEN the admin sends `PATCH /api/admin/points/earn-rules/ER-missing` with body `{ "enabled": false }`
- THEN the response status is 404
- THEN `Content-Type` is `application/problem+json`
- THEN the body includes `status` 404 and a non-empty `detail` field

#### Scenario: negative reward points on update rejected
- GIVEN earn rule `ER-1` exists with `enabled=true`
- WHEN the admin sends `PATCH /api/admin/points/earn-rules/ER-1` with body `{ "rewardPoints": -50 }`
- THEN the response status is 400
- THEN `Content-Type` is `application/problem+json`

#### Scenario: unauthenticated admin update denied
- GIVEN no `Authorization` header is present
- WHEN the client sends `PATCH /api/admin/points/earn-rules/ER-1` with body `{ "enabled": false }`
- THEN the response status is 401
- THEN `Content-Type` is `application/problem+json`

### Requirement: Admin earn rule list endpoint
WHEN an authenticated admin requests `GET /api/admin/points/earn-rules` with optional `cursor` and `limit`, THE SYSTEM SHALL respond with HTTP 200 and a JSON body containing `items` and `nextCursor`, where each item includes `ruleId`, `name`, `triggerType`, `enabled`, `effectiveFrom`, and `effectiveTo`.

#### Scenario: admin lists earn rules with default page size
- GIVEN at least one earn rule exists
- WHEN the admin sends `GET /api/admin/points/earn-rules` without query parameters
- THEN the response status is 200
- THEN `items` contains at most 50 rules

#### Scenario: non-admin denied earn rule list
- GIVEN a member bearer token without admin role is used
- WHEN the client sends `GET /api/admin/points/earn-rules`
- THEN the response status is 403
- THEN `Content-Type` is `application/problem+json`

#### Scenario: unauthenticated admin list denied
- GIVEN no `Authorization` header is present
- WHEN the client sends `GET /api/admin/points/earn-rules`
- THEN the response status is 401
- THEN `Content-Type` is `application/problem+json`
