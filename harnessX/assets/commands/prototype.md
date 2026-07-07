# /hx-prototype — 原型设计

你正在执行 **prototype** 阶段。产出 `prototype/` 目录下的交互原型与页面说明。

## 步骤

1. 前置：discover.md 与 prd.md 草稿或提纲已存在。
2. 生成脚手架：`hx prototype <change>`。
3. 在 `harnessX/changes/<change>/prototype/` 下产出：
   - 每个页面的 `.drawio` 或 `.png` 原型图；
   - `pages.json` — 页面清单与导航关系；
   - `interactions.md` — 关键交互说明。
4. 运行门禁：`hx gate check <change> --phase prototype`（`prototype-coverage` sensor 为 warn）。
5. 通过后：`hx gate advance <change>`。

## 护栏

- 原型须覆盖 prd.md 中列出的每个页面（coverage sensor 会检查）。
- 使用 drawio 或 ui-to-drawio skill 生成管理后台原型时遵循 Ant Design Pro 视觉规范。
- 本阶段不写实现代码。

## 完成标准

prototype/ 目录完整，pages.json 与 prd.md 页面列表一一对应。
