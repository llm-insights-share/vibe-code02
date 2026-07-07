# Design: pilot-notification-center

## Context

来自 discover.md 与 prd.md：为会员提供站内通知列表与已读管理。复用 member 认证。

## API Surface

| Method | Path | Purpose | Auth |
|--------|------|---------|------|
| GET | /api/member/notifications | 通知列表 | Bearer |
| GET | /api/member/notifications/:id | 通知详情 | Bearer |
| PATCH | /api/member/notifications/:id/read | 标记已读 | Bearer |

## Data Model

- notifications 表：id, member_id, title, body, read_at, created_at
- 索引：member_id + created_at DESC

## Decisions (ADR)

### ADR-1: 站内信仅存储不推送
- Status: accepted
- Decision: MVP 仅站内信，不做邮件/短信
- Alternatives considered: 接入推送服务（复杂度高）
- Consequences: 用户需主动查看

## Architecture Constraints

- Layering: routes → services → repositories
- 门户页面遵循 ui-architecture skill

## Observability

- Metrics: notification_list_latency_ms
- Log fields: memberId, notificationId

## Rollback Plan

- 功能开关 NOTIFICATIONS_ENABLED=false 隐藏入口
