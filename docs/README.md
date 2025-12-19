# Documentation

Welcome to the Swell Hyper Sentio documentation.

## 📚 Guides

### Core Utilities

For detailed documentation on `swentio-utils`, please see the **[swentio-utils docs](../swentio-utils/Readme.MD)** directly. This includes guides on adding strategies, constants, and components.

## 🔧 Best Practices

- **Imports**: Always use absolute imports from the package (e.g., `import { ... } from "@swell-network/swentio-utils"`).
- **Linting**: Run `yarn format` before committing to ensure code style consistency.
- **Testing**: Run tests for your specific processor before deploying.
- **Deployment**: Use `upload.sh` for deployments and ensure you have the correct `deployment_id`.

## 📝 Development Nuances

- **`swentio-utils` updates**: If you modify `swentio-utils`, you **MUST** run `make swentio-utils` to rebuild the package before it can be used by other processors.
- **Data Consistency**: The `swentio-utils` package is the single source of truth. Avoid hardcoding addresses or logic in individual processors if it can be shared.
