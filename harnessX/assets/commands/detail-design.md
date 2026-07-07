# /hx-detail-design — 模块详细设计

你正在执行 **detail-design** 阶段。在 design.md 概要设计基础上，产出模块级详细设计。

## 步骤

1. 前置：design.md 已完成并通过 design gate。
2. 生成脚手架：`hx detail-design <change>`。
3. 在 `harnessX/changes/<change>/detail-design/` 下为每个 capability/模块创建 `<module>.md`：
   - **Module Scope** — 模块边界与职责；
   - **API Contract** — 请求/响应 schema、错误码；
   - **State Machine** — 状态流转（若适用）；
   - **Data Model** — 表/字段/索引细节；
   - **Error Handling** — RFC 7807 problem+json 映射。
4. 校验：`hx gate check <change> --phase detail-design`（`detail-design-coverage` sensor）。
5. 若详细设计隐含规格变更，同步更新 delta spec 并重新跑 spec gate。
6. 通过后：`hx gate advance <change>`。

## 护栏

- 每个 touched capability 须有对应 detail-design 文档。
- 模块边界须可被 `arch-boundary` sensor 检查。
- 本阶段不写实现代码。

## 完成标准

detail-design/ 覆盖所有 touched capabilities；apply 阶段无未决设计问题。
