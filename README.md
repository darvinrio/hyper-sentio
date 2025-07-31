# Swell Hyper Liquid Sentio

This repository contains Sentio Processors tracking yields of various HyperEVM vaults and Hyperwave positions
It uses `@swell-network/swentio-utils`: a shared utility package providing Sentio functions, constants, and oracle helpers as the single source of truth for Ecosystem partners.

## 🔧 Repo Structure

```sh
repo-root/
│
├── dashboards/          \# Standalone processors
│   └── glueX/...
├── portfolio/           \# Hyperwave portfolio processors
│   └── balancer/...
├── yield/               \# Dimensional yield processors
│   └── upshift/...
├── swentio-utils/       \# Reusable helpers, constants, types
│
├── upload.sh            \# Script to build/upload indexers
├── package.json, yarn.lock, README.md, Makefile, etc.

```

## 🚀 Instructions

### 🧑💻 Initial Setup

1. `yarn install` — install all dependencies.
2. `yarn format` — auto-format codebase.
3. `make swentio-utils` — build the shared utilities package.
4. Run the upload script for any processor:

   ```sh
   ./upload.sh <project> <deployment_id1> [deployment_id2] ...
   ```

   - `<project>`: The processor’s folder name (e.g., `balancer` or `dim-upshift`; auto-detects in `portfolio` and `yield`).
   - `<deployment_id>`: The deployment key, defined in that processor’s `src/config.ts`.

### 🏗️ Creating a New Processor

1. **Create processor using Sentio CLI:**

```sh
yarn sentio create <project> -p -d portfolio
```

- or use `yield` as directory as appropriate.

1. **Add sentio-utils as a dependency:**

- In `portfolio/<project>/package.json` or `yield/<project>/package.json`, add:

  ```json
  "dependencies": {
     "@swell-network/swentio-utils": "*"
  }
  ```

1. **Install new dependencies:**

```sh
yarn install
```

1. **Add your ABIs and schemas, then generate Sentio types:**

```sh
yarn sentio gen
```

1. **Register with Swell’s Sentio registry:**

- Add the processor path under `swell-network/` in your `sentio.yml`.

### ⚡️ Using swentio-utils

Package contains: [needs updating]

| Directory      | Purpose                                                                   |
|----------------|---------------------------------------------------------------------------|
| `utils/`       | General-purpose helpers for calculations                                  |
| `oracle/`      | Price-fetching functions (by context, scenario)                           |
| `constants/`   | Token addresses, block numbers, contracts, oracle config                  |
| `types/`       | Standard types for configs, balances, deployments                         |
| `apr/`         | APR formulas and types for tokens                                         |

- **To rebuild after changes:**  
Run `make swentio-utils` to propagate updates for all processors.

---
**Note:**  

- All subproject builds and the upload script now work for both `portfolio/` and `yield/` processors.
- Use absolute imports for utilities, e.g.:
  
```js
import { getEthUsdPrice } from "@swell-network/swentio-utils/oracle/helpers";
```
