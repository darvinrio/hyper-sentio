#!/bin/bash

# SPEC START
# given user input required <project_name> and optional <indexer_name1> <indexer_name2> ...
# first, cd projects/<project_name>
# if no indexer names are provided, or src/deployment.ts file doesn't exist, run `yarn upload`
# otherwise, for each indexer name:
#   override the deployment.ts as `export const deploymentID = "<indexer_name>"`, then run `yarn upload --name <indexer_name>`
# SPEC END

# Check for minimum number of arguments
if [ "$#" -lt 1 ]; then
    echo "Usage: $0 <project_name> [indexer_name1] [indexer_name2] ..."
    exit 1
fi

project_name=$1
shift
indexer_names=("$@")
deployment_file="src/deployment.ts"

# Run yarn format to format the codebase
echo "Running 'yarn format'..."
yarn format || { echo "Failed to run 'yarn format'"; exit 1; }

# # Run the 'make swentio-utils' command to prepare necessary utilities
# echo "Running 'make swentio-utils' command..."
# make swentio-utils || { echo "Failed to run 'make swentio-utils'"; exit 1; }

# Change directory to the project's directory
cd "projects/${project_name}" || { echo "Project directory does not exist"; exit 1; }

# Check if indexer names are provided and deployment.ts exists
if [[ ${#indexer_names[@]} -gt 0 && -f "$deployment_file" ]]; then
    for indexer_name in "${indexer_names[@]}"; do
        # Override the deployment.ts file
        echo "import { Id } from \"./types.js\";
export const deploymentID: Id = \"${indexer_name}\";" > "$deployment_file"
        # Run yarn upload with --name option
        yarn upload --name "$indexer_name" --owner swell-network
    done
else
    # Run yarn upload without --name option
    yarn upload
fi