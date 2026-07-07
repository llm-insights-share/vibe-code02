# /hx-discover — 需求调研

你正在执行 **discover** 阶段。本阶段聚焦业务理解，产出 `discover.md`，不写实现代码。

## 步骤

1. 若尚无 change 工作区：`hx change create <kebab-name> --domains <d1,d2>`。
2. 生成脚手架：`hx discover <change> --topic "<调研主题>"`。
3. 按 `discover-template` 填写 `harnessX/changes/<change>/discover.md`：
   - **Business Context** — 业务背景、痛点、目标用户；
   - **Competitive Landscape** — 竞品与差异化；
   - **User Personas** — 用户画像与核心场景；
   - **Constraints** — 技术/合规/时间约束；
   - **Open Questions** — 待人类确认的问题。
4. 引用 `requirements-analysis` skill 进行结构化调研。
5. 完成后：`hx gate advance <change>`（discover 阶段为人工审阅 gate）。

## 护栏

- 不要写代码或 delta spec。
- 每条结论须引用来源（文档路径、访谈记录、竞品链接）。
- 歧义阻碍进展时，列入 Open Questions 并向人类求证。

## 完成标准

discover.md 能支撑后续 prototype 与 prd 阶段；关键假设已标注待确认项。
