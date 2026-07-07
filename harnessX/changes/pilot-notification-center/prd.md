# PRD: 消息通知中心

## Overview

为会员门户提供站内消息通知中心，支持未读/已读管理与消息列表查看。

## Features

| ID | Feature | Priority | Acceptance Criteria |
|----|---------|----------|---------------------|
| F-001 | 消息列表 | P0 | 登录用户可查看最近 50 条通知，按时间倒序 |
| F-002 | 未读标记 | P0 | 未读消息显示角标，点击后标记已读 |
| F-003 | 空状态 | P1 | 无消息时显示引导文案 |

## Pages

| Page ID | Name | Route | Description | Priority |
|---------|------|-------|-------------|----------|
| P-001 | 通知列表 | /member/notifications | 消息列表页 | P0 |
| P-002 | 通知详情 | /member/notifications/:id | 单条消息详情 | P0 |

## Non-Functional Requirements

- Performance: 列表首屏加载 < 2s
- Security: 仅本人可见自己的通知
- Accessibility: 列表支持键盘导航

## Out of Scope

- 邮件/短信推送通道
- 消息模板管理后台
