# /hx-prd — PRD 编写

你正在执行 **prd** 阶段。产出完整 `prd.md` 产品需求文档。

## 步骤

1. 前置：discover.md 已完成，prototype/ 已有初版（可并行迭代）。
2. 生成脚手架：`hx prd <change> --title "<产品/功能名称>"`。
3. 按 `prd-template` 填写 `harnessX/changes/<change>/prd.md`：
   - **Overview** — 产品概述与目标；
   - **Features** — 功能清单（每条须有唯一 ID，如 F-001）；
   - **Pages** — 页面描述与优先级；
   - **Non-Functional** — 性能、安全、可用性要求；
   - **Out of Scope** — 明确不做的事项。
4. 使用 `prd-review` skill 审查完整性与逻辑漏洞。
5. 校验：`hx gate check <change> --phase prd`（`prd-validate` sensor）。
6. 通过后：`hx gate advance <change>`。

## 护栏

- 每条 Feature 须可映射到后续 propose 阶段的 Requirement。
- 禁止模糊表述（尽快、友好、适当等）；须可度量、可验证。
- 本阶段不写实现代码。

## 完成标准

`hx gate check <change> --phase prd` 通过；prd.md 每条 Feature 有明确验收标准。
