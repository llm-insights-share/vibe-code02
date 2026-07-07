## ADDED Requirements

### Requirement: Member notification list

WHEN an authenticated member requests their notifications, THE SYSTEM SHALL return up to 50 notifications ordered by created_at descending with title, body preview, read status, and created_at.

#### Scenario: lists notifications for logged-in member
- GIVEN a member with 3 notifications
- WHEN GET /api/member/notifications
- THEN response status is 200 and items length is 3

#### Scenario: rejects unauthenticated request
- GIVEN no auth token
- WHEN GET /api/member/notifications
- THEN response status is 401

### Requirement: Mark notification as read

WHEN an authenticated member marks a notification as read, THE SYSTEM SHALL set read_at to current timestamp and return 204.

#### Scenario: marks own notification as read
- GIVEN a member owns an unread notification
- WHEN PATCH /api/member/notifications/:id/read
- THEN response status is 204 and read_at is set
