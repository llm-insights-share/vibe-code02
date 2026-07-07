# Proposal: 消息通知中心

## Why

会员门户缺少站内消息能力，用户无法及时获知积分变动与活动信息，导致投诉率上升。

## What Changes

- 新增通知列表与详情页（映射 F-001、F-002、F-003）
- 新增通知 REST API（列表、详情、标记已读）
- 门户导航增加通知入口与未读角标

## Impact

- Affected capabilities: notifications
- Affected code: apps/portal-web, apps/api
- Breaking change: no

## Out of Scope

- 邮件/短信推送
- 管理后台消息模板配置
