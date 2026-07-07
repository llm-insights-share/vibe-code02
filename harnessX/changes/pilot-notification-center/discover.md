# Discover: 消息通知中心

## Business Context

会员系统需要统一的消息通知能力，让用户及时收到积分变动、活动提醒等消息。当前 portal 无站内信功能，用户错过重要信息导致投诉。

## Competitive Landscape

| Competitor | Strengths | Weaknesses | Differentiation |
|------------|-----------|------------|-----------------|
| 竞品A | 推送+站内信双通道 | 配置复杂 | 聚焦积分场景轻量通知 |
| 竞品B | 消息模板丰富 | 无已读状态 | 简洁已读/未读管理 |

## User Personas

### Persona 1: 活跃会员
- Role: 频繁使用积分商城的会员
- Goals: 及时获知积分到账与活动
- Pain points: 错过限时活动
- Key scenarios: 查看未读通知、标记已读

## Constraints

- Technical: 复用现有 member 认证体系
- Compliance: 通知内容不含敏感个人信息
- Timeline: 2 周 MVP

## Open Questions

- Q1: 是否需要邮件/短信通道？（当前 Out of Scope）
