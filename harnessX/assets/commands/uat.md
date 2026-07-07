# /hx-uat — 用户验收测试

你正在执行 **uat** 阶段。在 verify 通过后，执行用户验收并收集 sign-off。

## 步骤

1. 前置：`hx verify <change>` 已通过。
2. 生成脚手架：`hx uat <change>`。
3. 按 `uat-checklist` 模版填写 `harnessX/changes/<change>/uat-report.md`：
   - 逐条执行 delta spec 中的 Scenario（含边界与错误路径）；
   - 记录每条场景的 PASS/FAIL/BLOCKED 与证据（截图/日志链接）；
   - BLOCKED 项须注明原因与跟进人。
4. 全部 P0 场景 PASS 后，请求人类 sign-off：
   `hx gate approve --gate uat --by <approver-name>`
5. 校验：`hx gate check <change> --phase uat`（`uat-signoff` sensor）。
6. 通过后：`hx gate advance <change>` 进入 archive。

## 护栏

- Agent 不得自行执行 `hx gate approve`；须人类批准。
- UAT 场景须字面引用 spec 中的 `Scenario: <name>`。
- FAIL 项须修复后重新 verify，不得带 FAIL 进入 archive。

## 完成标准

uat-report.md 完整；meta.yaml 含 uat gate 人工批准记录。
