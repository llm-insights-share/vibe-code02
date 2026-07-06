# Branch protection & CODEOWNERS setup (FR-012 / FR-051)

1. Protect `main`: require the `harness-verify` status check and >=1 review.
2. Add a CODEOWNERS entry so spec changes always get human review:

```
# .github/CODEOWNERS
harnessX/specs/            @your-org/spec-owners
harnessX/changes/**/specs/ @your-org/spec-owners
harnessX/constitution.md   @your-org/architects
tests/fixtures/            @your-org/qa
```

3. Disallow force-pushes to `main`; the meta.yaml logHash chain relies on history.
