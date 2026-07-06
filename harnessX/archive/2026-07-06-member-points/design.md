# Design: member-points

## Context

本 change 落地 PRD《会员积分中心 v1》的 **P0 子集**：会员门户查余额/明细、运营后台配置赚取规则，以及供两端共用的积分读 API 与赚取规则写 API。完整 PRD 见 `docs/prd/member-points-v1.md`；行为契约见 delta specs：

- `harnessX/changes/member-points/specs/member/spec.md` — 门户路由、登录门禁、概览与明细页
- `harnessX/changes/member-points/specs/points/spec.md` — 积分汇总/流水/赚取规则 REST API

**范围边界（本 change 不做）**：积分商城、任务中心、结算抵扣、消息提醒、人工调整审批、报表与风控引擎（见 `proposal.md` Out of Scope）。

**外部依赖（只读，本 change 不新增域 API）**：

| 依赖 | 用途 | 集成方式 |
|------|------|---------|
| 会员认证服务 | Bearer JWT，`token.sub` = `memberId` | 中间件校验 |
| 会员档案服务 | 账号状态 `frozen` / `banned` 影响汇总展示 | `GET /internal/members/{id}` 或本地缓存副本 |
| 订单服务 | 流水 `relatedOrderId` 展示；未来 `ORDER_PAID` 触发发分 | 事件消费（后续 change） |

**非功能目标（来自 PRD §6.5）**：读 API P95 < 300ms；核心读接口可用性 ≥ 99.9%；账本强一致、不允许负余额；错误体 RFC 7807。

---

## Information Architecture

### 会员门户（C 端 Web）

```
会员中心 (/member)
└── 积分中心
    ├── 积分概览          /member/points
    │   ├── 资产卡片（可用 / 冻结 / 30 天内过期）
    │   ├── 状态条（frozen / banned 时展示说明）
    │   ├── 下拉刷新
    │   └── 快捷入口 → 「积分明细」
    └── 积分明细          /member/points/ledger
        ├── 默认近 90 天流水（倒序）
        ├── 筛选：类型、日期范围（≤ 24 个月）
        ├── cursor 分页加载更多
        └── 行内展开 → 单条流水详情（含 relatedOrderId）
```

| 路由 | 页面组件 | 数据来源 | 懒加载边界 |
|------|---------|---------|-----------|
| `/member/points` | `src/pages/member/points/OverviewPage.tsx` | `GET /api/member/points/summary` | `React.lazy(() => import('.../OverviewPage'))` |
| `/member/points/ledger` | `src/pages/member/points/LedgerPage.tsx` | `GET /api/member/points/ledger`、`GET .../ledger/{id}` | 同上，独立 chunk |

**导航与入口**：

- 「我的」页宫格/列表项「积分中心」→ `/member/points`
- 概览页「积分明细」链接 → `/member/points/ledger`
- 明细空状态「返回积分中心」→ `/member/points`
- 未登录访问上述路由 → 重定向登录页，`returnUrl` 为原路径（spec: **Member points portal login gate**）

**页面组合（UI Architecture）**：

```
pages/member/points/
  OverviewPage.tsx      # 仅组合 sections + hooks
  LedgerPage.tsx
sections/member/points/
  PointsAssetCard.tsx
  PointsStatusBanner.tsx
  LedgerTable.tsx
  LedgerFilters.tsx
  LedgerEntryDetail.tsx
hooks/
  usePointsSummary.ts
  usePointsLedger.ts
components/
  EmptyState.tsx, ErrorRetry.tsx, CursorPager.tsx
```

Pages **不得**直接 `fetch`；数据经 `hooks` 调用 `src/shared/api/pointsClient.ts`。

**SEO / 2C 约束**（登录后页面 `noindex`）：

| 路由 | title | description | robots |
|------|-------|-------------|--------|
| `/member/points` | 积分中心 \| {品牌名} | 查看可用积分、冻结积分与即将过期积分 | `noindex, nofollow` |
| `/member/points/ledger` | 积分明细 \| {品牌名} | 查询积分收支流水与变动详情 | `noindex, nofollow` |

首屏：概览页在数据到达前渲染**固定高度骨架屏**（非 client-only 空白），避免 CLS；文案 key 置于 `src/shared/i18n/zh-CN/points.json`。

### 运营后台（Admin Dashboard）

```
运营后台 (/admin)
└── 会员运营
    └── 积分管理
        └── 赚取规则          /admin/points/earn-rules
            ├── 规则列表（分页、启用状态筛选）
            ├── 新建规则      /admin/points/earn-rules/new
            └── 编辑规则      /admin/points/earn-rules/:ruleId/edit
```

| 路由 | 页面组件 | 数据来源 | 权限 |
|------|---------|---------|------|
| `/admin/points/earn-rules` | `src/admin/points/EarnRulesListPage.tsx` | `GET /api/admin/points/earn-rules` | `points:read` |
| `/admin/points/earn-rules/new` | `src/admin/points/EarnRuleFormPage.tsx` | `POST /api/admin/points/earn-rules` | `points:write` |
| `/admin/points/earn-rules/:ruleId/edit` | `src/admin/points/EarnRuleFormPage.tsx` | `PATCH /api/admin/points/earn-rules/{ruleId}` | `points:write` |

**后台 IA 说明**：

- 侧边栏一级「会员运营」→ 二级「积分管理」→ 三级「赚取规则」（v1 仅此子页；商城/人工调整留占位 disabled）
- 列表列：规则名称、`triggerType`、奖励方式（固定分 / 倍率）、生效区间、启用开关、操作（编辑）
- 表单校验：`rewardPoints` 与 `accrualRate` 二选一；`effectiveTo` ≥ `effectiveFrom`；停用需二次确认

Admin 页面遵循 dashboard layering：`src/admin/**` 视作 `pages` 层，经 `hooks` 访问 API，禁止 page 内嵌业务规则。

---

## API Surface

错误响应统一：`Content-Type: application/problem+json`，体 `{ type, title, status, detail }`。

### 会员读 API（`points:member` 域）

| Method | Path | Purpose | Auth |
|--------|------|---------|------|
| GET | `/api/member/points/summary` | 积分汇总 | Member Bearer JWT |
| GET | `/api/member/points/ledger` | 流水分页列表 | Member Bearer JWT |
| GET | `/api/member/points/ledger/{ledgerEntryId}` | 单条流水详情 | Member Bearer JWT |

#### `GET /api/member/points/summary`

**Response 200**

```json
{
  "availableBalance": 1500,
  "frozenBalance": 200,
  "expiringWithin30Days": 300,
  "updatedAt": "2026-07-06T06:00:00Z",
  "accountStatus": "active"
}
```

- `accountStatus` 仅当 `frozen` 或 `banned` 时返回；`frozen` 时 `availableBalance` 强制为 `0`（spec 场景）。
- 所有余额字段：整数 ≥ 0。

#### `GET /api/member/points/ledger`

**Query**

| 参数 | 类型 | 默认 | 约束 |
|------|------|------|------|
| `cursor` | string | — | 不透明，上一页 `nextCursor` |
| `limit` | int | 50 | 1–200 |
| `type` | enum | — | `EARN` \| `SPEND` \| `EXPIRE` \| `ADJUST` \| `FREEZE` \| `UNFREEZE` |
| `fromDate` | date | 今天−90 天 | ISO `YYYY-MM-DD` |
| `toDate` | date | 今天 | `toDate − fromDate` ≤ 24 个自然月，否则 **400** |

**Response 200**

```json
{
  "items": [
    {
      "ledgerEntryId": "LE-100",
      "type": "EARN",
      "delta": 120,
      "balanceAfter": 1500,
      "summary": "订单消费返积分",
      "occurredAt": "2026-07-01T10:00:00Z"
    }
  ],
  "nextCursor": "eyJvY2N1cnJlZEF0IjoiLi4uIn0="
}
```

**Cursor 编码**：`base64url(JSON({ occurredAt, ledgerEntryId }))`，排序 `occurredAt DESC, ledgerEntryId DESC`。

#### `GET /api/member/points/ledger/{ledgerEntryId}`

**Response 200**：`ledgerEntryId`, `type`, `delta`, `balanceAfter`, `summary`, `occurredAt`, `relatedOrderId` (string \| null), `ruleSnapshotId` (string \| null)。

**Errors**：401 无 token；403 非本人流水；404 不存在。

### 运营后台 API（`points:admin` 域）

| Method | Path | Purpose | Auth |
|--------|------|---------|------|
| GET | `/api/admin/points/earn-rules` | 赚取规则列表 | Admin JWT + `points:read` |
| POST | `/api/admin/points/earn-rules` | 创建赚取规则 | Admin JWT + `points:write` |
| PATCH | `/api/admin/points/earn-rules/{ruleId}` | 更新/启停规则 | Admin JWT + `points:write` |

#### `POST /api/admin/points/earn-rules`

**Request**

```json
{
  "name": "Purchase 1%",
  "triggerType": "ORDER_PAID",
  "accrualRate": 1.0,
  "effectiveFrom": "2026-07-01T00:00:00Z",
  "effectiveTo": null,
  "enabled": true
}
```

- `rewardPoints` (int > 0) **或** `accrualRate` (decimal > 0) 必填其一，不可同时为空或同时有值。
- `triggerType` v1 枚举：`ORDER_PAID`（后续 change 扩展任务类触发器）。

**Response 201**：完整规则体 + `ruleId` + `createdAt`。

#### `PATCH /api/admin/points/earn-rules/{ruleId}`

**Request**（部分更新）：`enabled`, `name`, `rewardPoints`, `accrualRate`, `effectiveFrom`, `effectiveTo`。

**Response 200**：更新后规则体。`enabled=false` 持久化后，新触发事件不再匹配该规则；已写入流水不变。

#### `GET /api/admin/points/earn-rules`

**Query**：`cursor`, `limit`（默认 50，最大 200）。

**Response 200**：`items[]` 含 `ruleId`, `name`, `triggerType`, `enabled`, `effectiveFrom`, `effectiveTo`；`nextCursor`。

**Errors**：403 非 admin / 缺角色。

### 本 change 不暴露的 API（PRD 预留）

`GET /api/member/points/rules`、商城、抵扣试算、任务等 — 见 proposal Out of Scope，不在 v1 路由表注册。

---

## Data Model

### ER 概览

```
points_accounts (1) ──< points_ledger_entries
        │
        └──< points_balance_lots

points_earn_rules (独立配置表，流水通过 rule_snapshot_id 关联历史快照)
```

### 表：`points_accounts`

会员积分账户汇总（读优化；与流水最终一致）。

| 列 | 类型 | 约束 | 说明 |
|----|------|------|------|
| `member_id` | VARCHAR(64) | PK | 与 `token.sub` 一致 |
| `available_balance` | BIGINT | NOT NULL, ≥ 0 | 可用积分 |
| `frozen_balance` | BIGINT | NOT NULL, ≥ 0 | 冻结积分 |
| `account_status` | VARCHAR(16) | NOT NULL, DEFAULT `active` | `active` \| `frozen` \| `banned` |
| `updated_at` | TIMESTAMPTZ | NOT NULL | 汇总更新时间 |

索引：`PRIMARY KEY (member_id)`。

### 表：`points_ledger_entries`

不可变 append-only 流水。

| 列 | 类型 | 约束 | 说明 |
|----|------|------|------|
| `ledger_entry_id` | VARCHAR(64) | PK | 如 `LE-{ulid}` |
| `member_id` | VARCHAR(64) | NOT NULL, FK → accounts | 所有者 |
| `type` | VARCHAR(16) | NOT NULL | 枚举见 spec |
| `delta` | BIGINT | NOT NULL | 有符号变动值 |
| `balance_after` | BIGINT | NOT NULL, ≥ 0 | 变动后可用余额快照 |
| `summary` | VARCHAR(256) | NOT NULL | 用户可见摘要 |
| `occurred_at` | TIMESTAMPTZ | NOT NULL | 业务发生时间 |
| `related_order_id` | VARCHAR(64) | NULL | 关联订单 |
| `rule_snapshot_id` | VARCHAR(64) | NULL | 发分规则快照 ID |
| `created_at` | TIMESTAMPTZ | NOT NULL | 入账时间 |

索引：

- `idx_ledger_member_occurred` (`member_id`, `occurred_at DESC`, `ledger_entry_id DESC`) — 列表 + cursor
- `idx_ledger_member_type_occurred` (`member_id`, `type`, `occurred_at DESC`) — 类型筛选

**纪律**：禁止 UPDATE/DELETE；纠错仅通过反向 `ADJUST` 流水（后续 change）。

### 表：`points_balance_lots`

FIFO 过期批次，支撑 `expiringWithin30Days` 聚合。

| 列 | 类型 | 约束 | 说明 |
|----|------|------|------|
| `lot_id` | VARCHAR(64) | PK | |
| `member_id` | VARCHAR(64) | NOT NULL | |
| `remaining_amount` | BIGINT | NOT NULL, ≥ 0 | 剩余可消耗 |
| `expires_at` | DATE | NOT NULL | 过期日（当日 00:00 失效） |
| `source_ledger_entry_id` | VARCHAR(64) | NOT NULL | 来源赚取流水 |
| `created_at` | TIMESTAMPTZ | NOT NULL | |

索引：`idx_lots_member_expires` (`member_id`, `expires_at`) WHERE `remaining_amount` > 0`。

`expiringWithin30Days` = `SUM(remaining_amount)` WHERE `expires_at` BETWEEN today AND today+30`。

### 表：`points_earn_rules`（赚取规则）

| 列 | 类型 | 约束 | 说明 |
|----|------|------|------|
| `rule_id` | VARCHAR(64) | PK | 如 `ER-{ulid}` |
| `name` | VARCHAR(128) | NOT NULL | 运营可见名称 |
| `trigger_type` | VARCHAR(32) | NOT NULL | v1: `ORDER_PAID` |
| `reward_points` | BIGINT | NULL | 固定奖励分；与 `accrual_rate` 互斥 |
| `accrual_rate` | DECIMAL(10,4) | NULL | 按订单金额百分比；与 `reward_points` 互斥 |
| `effective_from` | TIMESTAMPTZ | NOT NULL | 生效起始 |
| `effective_to` | TIMESTAMPTZ | NULL | 失效时间；NULL = 长期 |
| `enabled` | BOOLEAN | NOT NULL, DEFAULT true | 启用开关 |
| `created_at` | TIMESTAMPTZ | NOT NULL | |
| `updated_at` | TIMESTAMPTZ | NOT NULL | |

**CHECK 约束**：

```sql
CHECK (
  (reward_points IS NOT NULL AND accrual_rate IS NULL AND reward_points > 0)
  OR (accrual_rate IS NOT NULL AND reward_points IS NULL AND accrual_rate > 0)
)
CHECK (effective_to IS NULL OR effective_to >= effective_from)
```

索引：

- `idx_earn_rules_list` (`enabled`, `effective_from` DESC) — 后台列表
- `idx_earn_rules_active_trigger` (`trigger_type`, `enabled`, `effective_from`, `effective_to`) — 未来发分引擎匹配

### 迁移策略

1. **Forward**：`migrations/20260706_001_points_core.sql` 按序建四表 + 索引 + CHECK。
2. **Seed**（仅 dev/staging）：示例账户、流水、一条 `ORDER_PAID` 规则。
3. **Backward**：`migrations/20260706_001_points_core_down.sql` `DROP TABLE` 逆序；**生产回滚见 Rollback Plan**（优先功能开关，表保留）。

---

## Decisions (ADR)

### ADR-1: 流水 append-only + 账户汇总表双写
- **Status**: accepted
- **Decision**: 写路径在同一事务内插入 `points_ledger_entries` 并更新 `points_accounts`；读汇总 O(1)，读明细走流水索引。
- **Alternatives considered**: 仅流水、汇总实时聚合（拒绝：汇总 P95 难达标）；可变流水行（拒绝：审计与 spec 不可变要求冲突）。
- **Consequences**: 写路径须事务与乐观锁；账户行 `updated_at` 可与汇总 API 对齐。

### ADR-2: 赚取规则配置与发分执行解耦
- **Status**: accepted
- **Decision**: v1 仅 CRUD `points_earn_rules` + 门户/流水只读；`ORDER_PAID` 消费者由后续 change 实现，匹配 `enabled=true` 且处于生效窗口的规则。
- **Alternatives considered**: 本 change 同步实现订单发分（拒绝：超出 proposal 范围，增加订单域耦合）。
- **Consequences**: 后台可预配规则；集成测试需 mock 流水数据；规则变更不影响历史 `rule_snapshot_id`。

### ADR-3: Cursor 分页基于 `(occurredAt, ledgerEntryId)`
- **Status**: accepted
- **Decision**: 不透明 cursor 编码末行排序键，保证稳定分页无重复/遗漏。
- **Alternatives considered**: offset 分页（拒绝：深页性能差）；仅 `occurredAt`（拒绝：同秒多笔冲突）。
- **Consequences**: 客户端不得解析 cursor；单页 max 200 限制深扫。

### ADR-4: 门户路由懒加载 + 骨架屏首屏
- **Status**: accepted
- **Decision**: `/member/points*` 独立 async chunk；概览首屏静态骨架（高度预留），数据经 `usePointsSummary` 客户端填充；登录页 `noindex`。
- **Alternatives considered**: SSR 汇总（可选优化，非 v1 阻断）；portal 与 admin 同 bundle（拒绝：超 perf 预算）。
- **Consequences**: LCP 元素为骨架/数字容器；verify 阶段 `perf-budget` 需记录 chunk 名。

### ADR-5: 功能开关灰度发布
- **Status**: accepted
- **Decision**: `FEATURE_MEMBER_POINTS_PORTAL`、`FEATURE_ADMIN_EARN_RULES` 环境变量/配置中心开关，默认 `false`，按环境逐步打开。
- **Alternatives considered**: 一次性全量（拒绝：回滚成本高）。
- **Consequences**: 路由注册与菜单项受开关联动；监控按开关维度打标签。

---

## Architecture Constraints

**API 服务**（`arch-boundary` / `layering-rules`）：

- `src/routes/points/*` → `src/services/points/*` → `src/repositories/points/*` → DB
- 禁止 `repositories` / `services` import `routes`
- 单文件 ≤ 400 行；鉴权中间件在 route 层，会员 ID 只从 token 注入，禁止信任 query/body 中的 `memberId`

**会员门户**（`frontend-2c` layering）：

- `src/pages/member/points/*` → `sections` / `components` / `shared`；禁止 `shared` → `pages`
- 单文件 ≤ 280 行；页面 JS chunk gzip < 250KB（`performance-budget`）

**运营后台**（`frontend-dashboard` layering）：

- `src/admin/points/*` → `hooks` / `components`；单文件 ≤ 300 行

**依赖方向**：

- 门户 / 后台 UI → `shared/api/pointsClient` → HTTP；UI 不得 import `repositories`
- 积分服务不得 import 订单服务 HTTP 客户端（发分消费者后续独立 worker）

**数据纪律**：

- 余额不允许为负；`points_ledger_entries` 无 UPDATE/DELETE
- 赚取规则 `reward_points` XOR `accrual_rate`

---

## Observability

### Metrics

| 指标名 | 类型 | 标签 | 说明 |
|--------|------|------|------|
| `points_api_request_duration_seconds` | Histogram | `route`, `method`, `status` | 端点延迟；SLO：summary/ledger P95 < 0.3s |
| `points_api_requests_total` | Counter | `route`, `status` | 请求量 |
| `points_ledger_list_items_returned` | Histogram | — | 每页条数分布 |
| `points_summary_balance_mismatch_total` | Counter | — | 账户表与 lots 汇总不一致（应为 0） |
| `points_earn_rule_writes_total` | Counter | `operation` (`create`/`patch`) | 规则变更次数 |
| `points_portal_page_load_seconds` | Histogram | `page` (`overview`/`ledger`) | 前端 RUM 可选 |

### Log fields (structured)

所有积分 API 与规则写操作打 JSON 日志：

- `trace_id`, `member_id`（掩码后四位）, `route`, `latency_ms`, `status`
- 流水读：`ledger_entry_id`（仅 detail）
- 规则写：`rule_id`, `admin_user_id`, `enabled`, `trigger_type`, `operation`

禁止记录完整 JWT、手机号。

### Alerts

| 告警名 | 条件 | 严重级 | 动作 |
|--------|------|--------|------|
| `PointsApiHighLatency` | `points_api_request_duration_seconds` P95 > 0.5s 持续 5m（`route` ∈ summary, ledger） | warning | 查 DB 慢查询、索引 |
| `PointsApiErrorRate` | 5xx 率 > 1% 持续 5m | critical | 回滚功能开关；on-call |
| `PointsAuthAnomaly` | 403 率较 7d 基线 +200% 持续 10m | warning | 查越权尝试 / token 问题 |
| `PointsBalanceMismatch` | `points_summary_balance_mismatch_total` 增量 > 0 | critical | 暂停写路径；人工对账 |
| `PointsEarnRuleWriteFailure` | 规则写 5xx 连续 3 次 / 5m | warning | 查 DB 约束与校验 |

---

## Rollback Plan

### 1. 功能开关（首选，秒级）

| 开关 | 关闭效果 |
|------|---------|
| `FEATURE_MEMBER_POINTS_PORTAL=false` | 隐藏门户入口；`/member/points*` 返回 404 或友好维护页；API 仍可用供内部验证 |
| `FEATURE_ADMIN_EARN_RULES=false` | 隐藏后台菜单；admin API 返回 403 `feature-disabled` |
| 两者皆 false | 完整功能下线，数据保留 |

### 2. 应用回滚

- 回滚至上一版本部署产物（蓝绿 / 滚动）；无状态 API，无需会话迁移。
- 若新版本含破坏性迁移且未执行 forward migration，直接回滚二进制即可。

### 3. 数据库回滚

- **生产默认不回滚表结构**（已有流水则不可 DROP）。
- 若迁移后尚无生产流量：执行 `*_down.sql` 删表。
- 误创建规则：通过 `PATCH enabled=false` 停用，**不物理删除**；必要时运营标记 `name` 前缀 `[ROLLED_BACK]`。

### 4. 数据修复

- 账户与 lots 不一致：运行对账脚本 `scripts/points-reconcile.ts`（只读报告 → 人工确认 → 生成 `ADJUST` 流水，需后续 change 审批流）。
- 错误规则发分：停用规则 + 订单域重放补偿（后续 change）；本 change 仅保证停用后无新匹配。

### 5. 验证回滚成功

- 门户入口不可见；开关关闭后监控 `points_api_requests_total` 下降。
- `hx verify member-points` 在回滚分支仍通过（或 waive 门户 E2E 若整体回退）。

---

## Rollout Checklist

1. 执行 forward migration（staging → prod）
2. 部署 API + 空数据冒烟（summary 404/空账户 → 200 零余额）
3. 打开 `FEATURE_ADMIN_EARN_RULES`，运营录入规则
4. 导入/模拟流水种子数据（staging）
5. 打开 `FEATURE_MEMBER_POINTS_PORTAL` 1% 灰度 → 全量
6. 观察 `PointsApiHighLatency` / `PointsApiErrorRate` 24h
