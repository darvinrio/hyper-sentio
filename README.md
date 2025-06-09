# Swell Hyper Liquid Yields

Repo contains Sentio Processors tracking yields of different HyperEVM vaults
Has `@swell-network/swentio-utils`, which provides sentio function and contants that can be reused, and act as source of truth for Swell ecosystem partners.

## Instructions

### Inits

1. `yarn install` - install dependencies
2. `yarn format` - format code
3. `make projects/swentio-utils` - build utilities package
4. `./upload.sh <project> <config_id>` - build specific processor
   1. `project` is the processor type
   2. `config_id` is the config defined in `config.ts`

### Creating a processor

1. `make projects/swentio-utils` - build utilities package
2. `yarn sentio create <project> -p -d projects` - creates `project` folder within `/projects` with sentio defaults
3. `cd /projects/<project>` and add following snippet to `package.json`

   ```json
   "dependencies": {
      "@swell-network/swentio-utils": "^1.0.0"
   }
   ```

   - adds sentio utils to new processor

4. run `yarn install` to add the sentio utils
5. add necessary abis and schema and run `yarn sentio gen` to generate types for these
6. add `swell-network/` to project in `sentio.yml`

### Swentio utils

Package containing:

1. `utils` - functions that are required for various calculations
2. `oracle` - functions that return prices for a sentio `ctx`, for different scenarios
3. `constants` - constants like token address, block numbers, deployed contracts, oracles
4. `types` - standard types for token balances and token config
5. `apr` - apr of tokens (TBA)

rebuild `swentio-utils` by running `make projects/swentio-utils` after changes, inorder to make it available for other processors.
