# hx-hub — 组织内私有资产库

HarnessX 资产注册表，管理 skill、模版、指南、样例与领域 bundle。

## 结构

- `index.json` — 全局资产索引
- `packages/@acme/*` — 资产包
- `policies/approval.yaml` — 发布审批策略

## 使用

```bash
npm run hx -- hub search notification
npm run hx -- hub pull @acme/core,@acme/full-delivery
npm run hx -- hub verify
npm run hx -- asset submit my-skill --from my-change
```

## 审批流

draft → review → enforced → deprecated

详见 `policies/approval.yaml`。
