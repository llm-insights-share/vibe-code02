# Proposal: Add member points center v1

## Why

品牌会员体系缺少统一的积分资产查询与赚取规则配置能力：会员无法在门户自助查看余额与收支明细，运营也无法灵活配置消费返积分等赚取规则。本 change 依据 PRD《会员积分中心 v1》落地核心 P0——门户查余额/明细、后台配置赚取规则，以及供 C 端门户与运营后台共用的 REST API。

## What Changes

- 已登录会员调用 `GET /api/member/points/summary` 可获取 `availableBalance`、`frozenBalance`、`expiringWithin30Days` 及数据更新时间（→ **Member points summary endpoint**）。
- 已登录会员调用 `GET /api/member/points/ledger` 可按 cursor 分页查询本人近 24 个月内流水，默认 `limit=50`，最大 `limit=200`（→ **Member points ledger list endpoint**）。
- 流水列表支持按类型（`EARN`、`SPEND`、`EXPIRE`、`ADJUST`、`FREEZE`、`UNFREEZE`）与日期范围筛选；日期跨度超过 24 个月时返回 HTTP 400（→ **Member points ledger filter validation**）。
- 已登录会员调用 `GET /api/member/points/ledger/{ledgerEntryId}` 可查看单条流水详情，含变动值、余额快照、摘要与关联订单号（→ **Member points ledger entry detail endpoint**）。
- 未鉴权或 `memberId` 与 token 主体不一致的请求返回 HTTP 401/403，响应体为 RFC 7807 `application/problem+json`（→ **Member points access authorization**）。
- 运营人员通过后台 API 创建赚取规则，配置规则名称、触发类型、奖励积分或倍率、生效时间与启用状态（→ **Admin earn rule create endpoint**）。
- 运营人员可更新、启用或停用已有赚取规则；停用后新触发不再发分，已记账流水不受影响（→ **Admin earn rule update endpoint**）。
- 运营人员调用 `GET /api/admin/points/earn-rules` 分页查询赚取规则列表，默认 `limit=50`，最大 `limit=200`（→ **Admin earn rule list endpoint**）。
- 会员门户 `/member/points` 展示积分概览（可用/冻结/30 天内过期）及跳转明细入口（→ **Member points overview portal**）。
- 会员门户 `/member/points/ledger` 展示收支流水列表、筛选控件与单条详情展开（→ **Member points ledger portal**）。
- 未登录访问积分门户路由时重定向至登录页，并在登录后回跳原路径（→ **Member points portal login gate**）。

## Impact

- Affected capabilities: `member`（C 端门户）、`points`（积分账本与赚取规则 API）
- Affected code: `src/api`（points 路由与服务）、`src/pages/member/points`（门户页面）、`src/admin/points`（运营后台赚取规则配置）
- Breaking change: no（全新能力）

## Out of Scope

- 积分商城兑换、兑换记录、库存与幂等兑换（模块 D）
- 赚积分任务中心（签到、浏览、分享等，模块 E）
- 结算页积分抵扣试算与冻结/解冻（模块 F）
- 到期提醒、兑换通知等消息能力（模块 G）
- 人工调整与双人审批、数据报表、风控规则引擎（模块 H 非赚取规则部分）
- 微信小程序独立端、公域平台订单同步、积分+现金混合兑换
- 会员等级倍率展示（只读查询会员服务，本 change 不新增等级域 API）
