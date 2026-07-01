#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DBT_DIR="$ROOT_DIR/dbt"

if ! command -v dbt >/dev/null 2>&1; then
  echo "dbt is not installed or not on PATH." >&2
  exit 1
fi

if [[ ! -f "${DBT_PROFILES_DIR:-$HOME/.dbt}/profiles.yml" ]]; then
  echo "dbt profiles.yml not found. Copy dbt/profiles.yml.example into \$HOME/.dbt/profiles.yml first." >&2
  exit 1
fi

cd "$DBT_DIR"
dbt seed
dbt run
dbt test
