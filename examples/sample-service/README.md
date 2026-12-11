# sample-service

Minimal monorepo service slice used to exercise the Shared Standards Pack.

Pretend this lives beside dozens of other packages in a creative-cloud monorepo (asset upload, render jobs, catalog). The code is intentionally small: enough surface for Rules (logger/`AppError`, `legacy/`, `generated/`) and for the triage / standards-review agent templates.

## Layout

```
src/
  index.ts           # entry — uses logger + AppError
  logger.ts          # structured logger helper
  errors.ts          # AppError wrapper
  legacy/compat.ts   # protected legacy shim
  generated/api-types.ts  # protected generated types
```

## Try it

```bash
cd examples/sample-service
npm start
```
