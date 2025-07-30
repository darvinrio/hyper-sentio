#!/bin/bash

# ===================================================================
# SPECIFICATION (SPEC)
#
# Purpose:
#   Automate the upload process for any indexer project located under
#   either portfolio/ or yield/ directories.
#
# Behavior:
#   - Accepts at least one argument: the project name (subdirectory name).
#   - All additional arguments are treated as deployment IDs (optional).
#   - If project exists in portfolio/ or yield/, script enters that directory.
#   - If no deployment IDs are given, or src/deployment.ts is missing,
#     runs `yarn upload` directly for the project.
#   - If deployment IDs are provided and src/deployment.ts exists:
#       - For each deployment ID:
#           * Overwrite src/deployment.ts with that deployment ID.
#           * Run `yarn upload --name <deploymentID> --owner swell-network`
#             for each ID.
#   - Script first formats the repo and builds swentio-utils dependencies.
#
# Usage:
#   ./upload.sh <project_name> [deployment_id1] [deployment_id2] ...
#
# Example:
#   ./upload.sh balancer mainnet arbitrum
#   ./upload.sh dim-upshift upshift-base upshift-arb
#
# Error handling:
#   - Exits if no arguments are given or if the project is not found.
#
# Requirements:
#   - Must be run from repo root.
#   - Assumes project lay in either portfolio/<project_name>/ or yield/<project_name>/
#   - Assumes `src/deployment.ts` exists if deployment selection is required.
# ===================================================================

# Check for minimum number of arguments
if [ "$#" -lt 1 ]; then
    echo "Usage: $0 [project_name] [deployment_id1] [deployment_id2] ..."
    exit 1
fi

project_name=$1
shift
indexer_names=("$@")
deployment_file="src/deployment.ts"

# Format codebase and build utils
echo "Running 'yarn format'..."
yarn format || { echo "Failed to run 'yarn format'"; exit 1; }

echo "Running 'make swentio-utils' command..."
make swentio-utils || { echo "Failed to run 'make swentio-utils'"; exit 1; }

# Locate the project directory (portfolio/ or yield/)
if [ -d "portfolio/${project_name}" ]; then
    project_dir="portfolio/${project_name}"
elif [ -d "yield/${project_name}" ]; then
    project_dir="yield/${project_name}"
else
    echo "Project directory '$project_name' not found under portfolio/ or yield/"
    exit 1
fi

cd "${project_dir}" || { echo "Project directory does not exist"; exit 1; }

if [[ ${#indexer_names[@]} -gt 0 && -f "$deployment_file" ]]; then
    for indexer_name in "${indexer_names[@]}"; do
        echo "import { Id } from \"./types.js\";
export const deploymentID: Id = \"${indexer_name}\";" > "$deployment_file"
        yarn upload --name "$indexer_name" --owner swell-network
    done
else
    yarn upload
fi
