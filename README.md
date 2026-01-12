# Swell Hyper Sentio

This repository contains Sentio Processors for tracking yields, prices, and analytics across the Swell Network ecosystem.

For detailed documentation, please visit the **[docs/](./docs/README.md)** directory.

## 🚀 Quick Start

### Main Commands

```bash
# Create a new processor
yarn sentio create <project> -p -d <directory> (e.g. portfolio, yield)

# Upload/Deploy a processor
./upload.sh <project> <deployment_id>

# Format codebase
yarn format

# Generate Sentio code
yarn sentio gen

# Build utility package (required after modifying swentio-utils)
make swentio-utils
```

### GitHub Helper Commands

```bash
# Delete local merged branches
git branch --merged | grep -v '\*' | xargs -n 1 git branch -d

# Prune origin deleted branches
git remote prune origin
```

## 🏗️ Repository Structure

```sh
hyper-sentio/
│
├── swentio-utils/           # Core utilities package (Prices, APR, Shared)
├── docs/                    # Detailed documentation & guides
├── dashboards/              # Analytics & monitoring processors
├── portfolio/               # DeFi portfolio tracking processors
├── yield/                   # Yield farming & staking processors
├── mv/                      # Database migration scripts
├── upload.sh                # Deployment script
├── Makefile                 # Build automation
└── package.json             # Project configuration
```
