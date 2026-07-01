# dbt Layer

This folder will hold the transformation and quality layer.

Model layers:

- `staging`: source-shaped cleaned models
- `intermediate`: canonical transformations
- `marts`: dashboard-ready outputs

Execution notes:

- copy `dbt/profiles.yml.example` to `$HOME/.dbt/profiles.yml`
- export the Postgres environment variables from `.env`
- run `bash scripts/dev/run_dbt.sh`
