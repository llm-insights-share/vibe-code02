# Module: notifications

## Module Scope

会员通知的 CRUD 与已读状态管理。边界：仅 member 域，不涉及 admin。

## API Contract

### GET /api/member/notifications
- Query: limit (default 50, max 200), cursor
- Response: { items: Notification[], nextCursor?: string }
- Errors: 401 unauthorized

### PATCH /api/member/notifications/:id/read
- Response: 204
- Errors: 404 not found, 403 not owner

## State Machine

unread → read (on PATCH /read)

## Data Model

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  member_id UUID NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_member_created ON notifications(member_id, created_at DESC);
```

## Error Handling

- 404: { type, title, status: 404, detail }
- 401: 标准 problem+json
