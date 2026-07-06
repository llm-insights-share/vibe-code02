# Delta for member

## ADDED Requirements

### Requirement: Member points overview portal
WHEN an authenticated member navigates to `/member/points`, THE SYSTEM SHALL render an overview page showing `availableBalance`, `frozenBalance`, and `expiringWithin30Days` sourced from `GET /api/member/points/summary`, with a visible link to `/member/points/ledger`.

#### Scenario: member opens points overview
- GIVEN member `M1` is logged in and summary API returns `availableBalance=1500`, `frozenBalance=200`, `expiringWithin30Days=300`
- WHEN the member opens `/member/points`
- THEN the page displays `1500` as available points
- THEN the page displays `200` as frozen points
- THEN the page displays `300` as expiring within 30 days
- THEN a navigation control links to `/member/points/ledger`

#### Scenario: summary API failure shows retry
- GIVEN member `M1` is logged in
- WHEN `GET /api/member/points/summary` returns HTTP 503
- THEN the page shows an error state with a retry control
- THEN previously loaded balances are not shown as current data

#### Scenario: summary API unauthorized redirects to login
- GIVEN member `M1` session has expired
- WHEN the member opens `/member/points` and `GET /api/member/points/summary` returns HTTP 401
- THEN the application redirects to the login page
- THEN the login page URL includes `returnUrl=%2Fmember%2Fpoints`

### Requirement: Member points ledger portal
WHEN an authenticated member navigates to `/member/points/ledger`, THE SYSTEM SHALL render a paginated ledger list from `GET /api/member/points/ledger` with default range of the last 90 days, filters for `type` and date range, and expandable row detail from `GET /api/member/points/ledger/{ledgerEntryId}`.

#### Scenario: member views default ledger list
- GIVEN member `M1` is logged in with ledger entries in the last 90 days
- WHEN the member opens `/member/points/ledger`
- THEN the page lists entries ordered by time descending
- THEN each row shows `type`, signed `delta`, `balanceAfter`, `summary`, and `occurredAt`
- THEN each row `balanceAfter` is displayed as a non-negative integer

#### Scenario: member applies type filter
- GIVEN member `M1` is logged in
- WHEN the member selects filter `type=EARN` and submits
- THEN the page requests `GET /api/member/points/ledger` with query `type=EARN`
- THEN only `EARN` entries are rendered

#### Scenario: member expands ledger entry detail
- GIVEN member `M1` is logged in and row `LE-100` is visible
- WHEN the member activates the detail control for `LE-100`
- THEN the page requests `GET /api/member/points/ledger/LE-100`
- THEN the detail panel shows `relatedOrderId` when present in the API response

#### Scenario: empty ledger shows guidance
- GIVEN member `M3` is logged in and the ledger API returns an empty `items` array
- WHEN the member opens `/member/points/ledger`
- THEN the page shows an empty state message
- THEN the empty state includes a link back to `/member/points`

#### Scenario: ledger entry detail not found shows error
- GIVEN member `M1` is logged in and row `LE-100` is visible
- WHEN the member activates the detail control for `LE-100` and `GET /api/member/points/ledger/LE-100` returns HTTP 404
- THEN the detail panel shows an error message stating the entry was not found
- THEN the list rows remain visible

#### Scenario: ledger list API failure shows retry
- GIVEN member `M1` is logged in
- WHEN the member opens `/member/points/ledger` and `GET /api/member/points/ledger` returns HTTP 503
- THEN the page shows an error state with a retry control
- THEN no ledger rows are rendered as current data

### Requirement: Member points portal login gate
IF an unauthenticated visitor requests `/member/points` or `/member/points/ledger`, THEN THE SYSTEM SHALL redirect to the login page with a `returnUrl` query parameter set to the originally requested path.

#### Scenario: unauthenticated overview redirect
- GIVEN no active member session exists
- WHEN the visitor opens `/member/points`
- THEN the browser location changes to the login page
- THEN the login page URL includes `returnUrl=%2Fmember%2Fpoints`

#### Scenario: unauthenticated ledger redirect
- GIVEN no active member session exists
- WHEN the visitor opens `/member/points/ledger`
- THEN the browser location changes to the login page
- THEN the login page URL includes `returnUrl=%2Fmember%2Fpoints%2Fledger`

#### Scenario: post-login returns to ledger
- GIVEN the visitor was redirected from `/member/points/ledger` with `returnUrl` preserved
- WHEN the visitor completes login successfully
- THEN the application navigates to `/member/points/ledger`
