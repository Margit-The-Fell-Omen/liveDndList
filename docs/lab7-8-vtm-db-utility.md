# Lab 7-8 — Temporary VTM Database Utility

This document describes the temporary database administration utility added for the
Vampire: The Masquerade part of the project. It is intentionally separate from the normal
character APIs and can be removed later without touching the game features.

## Access

1. Log in to the application.
2. Open **VTM DB Admin** at the bottom of the sidebar, or navigate to `/vtm/admin`.
3. The endpoints are available only to users with the `ROLE_ADMIN` authority.

The utility never touches D&D tables. Managed tables must match `^vtm_[a-z0-9_]+$`, and the
internal `vtm_admin_*` utility tables are excluded.

## Features

### Tables tab

- Browse every managed VTM table with its row count.
- View columns, data types, primary keys and `NOT NULL` flags.
- Page through rows.
- Add, edit and delete rows. Editing and deletion use the table primary key.
- Add columns, rename columns, change column types and drop columns.
- Create a new `vtm_*` table with dynamic column definitions.
- Drop a table. A table backup is created automatically before the drop.
- Delete a row. A row backup is created automatically before the delete.
- Create a manual table backup.
- Export the whole table to `.xlsx`.

Supported column types for new/edited columns: `BIGSERIAL` (create only), `BIGINT`,
`INTEGER`, `SMALLINT`, `TEXT`, `VARCHAR(255)`, `BOOLEAN`, `DATE`, `TIMESTAMPTZ`,
`NUMERIC(10,2)` and `JSONB`.

### Lab 5 tab

The catalog contains eight stored queries using only simple `SELECT`, `FROM`/`JOIN`,
`WHERE`, `ORDER BY` and scalar functions. The SQL is shown read-only; the user selects a
query, runs it and can export the result to `.xlsx`.

### Lab 6 tab

The catalog contains nine stored queries using subqueries, aggregate functions, `GROUP BY`,
`HAVING`, `UNION`, `INTERSECT` and `EXCEPT`. The SQL is shown read-only; the user selects a
query, runs it and can export the result to `.xlsx`.

### Custom queries tab

Additional read-only `SELECT`/`WITH` queries can be saved in the database, edited later and
deleted. Multi-statement input and data-modifying keywords are rejected. Seeded lab queries
are protected from editing and deletion.

### Backups tab

- Create a backup of the whole VTM database (all `vtm_*` tables except `vtm_admin_*`).
- Lists automatic table backups, automatic row backups and manual database backups.
- Restore a backup.
- Download the stored JSON backup.
- Delete a backup record.

Backups are stored as JSONB in `vtm_admin_backups`; their JSON payload can be downloaded
for external storage.

## Lab query catalog

### Lab 5 — simple selection

1. `L5.01` Characters with clan and predator type
2. `L5.02` Active chronicle roster
3. `L5.03` Discipline powers up to level 3
4. `L5.04` Merits by category and points
5. `L5.05` Characters and mortal masks (LEFT JOIN)
6. `L5.06` Touchstones with character and clan
7. `L5.07` Predator types formatted (scalar functions)
8. `L5.08` Character disciplines with dot labels

### Lab 6 — subqueries, aggregates, grouping and sets

1. `L6.01` Characters per clan including empty clans
2. `L6.02` Average humanity and blood potency by predator type
3. `L6.03` Characters with at least two disciplines
4. `L6.04` Clans above the average character count
5. `L6.05` Union of clan and discipline names
6. `L6.06` Disciplines no character knows (`EXCEPT`)
7. `L6.07` Characters with both merits and flaws (`INTERSECT`)
8. `L6.08` Predator type popularity
9. `L6.09` Characters above average blood potency

The catalog is stored in `vtm_admin_saved_queries`. The migrations seed the 17 queries with
`system_query = TRUE`; the UI only displays them for execution/export.

## API summary

All paths are under `/api/v1/vtm/admin` and require `ROLE_ADMIN`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/tables` | List managed VTM tables |
| GET | `/tables/{table}` | Read columns and paged rows |
| POST | `/tables` | Create a table |
| DELETE | `/tables/{table}` | Drop a table (auto backup) |
| POST | `/tables/{table}/columns` | Add a column |
| PUT | `/tables/{table}/columns/{column}` | Rename/change a column |
| DELETE | `/tables/{table}/columns/{column}` | Drop a column |
| POST | `/tables/{table}/rows` | Insert a row |
| PUT | `/tables/{table}/rows` | Update a row by PK |
| DELETE | `/tables/{table}/rows` | Delete a row (auto backup) |
| GET | `/tables/{table}/export` | Export a table to XLSX |
| POST | `/tables/{table}/backup` | Back up a table |
| GET | `/backups` | List backups |
| POST | `/backups/database` | Back up the whole VTM database |
| POST | `/backups/{id}/restore` | Restore a backup |
| DELETE | `/backups/{id}` | Delete a backup |
| GET | `/backups/{id}/download` | Download backup JSON |
| GET | `/queries?lab=LAB5` | List saved queries |
| POST | `/queries` | Save a custom query |
| PUT | `/queries/{id}` | Update a custom query |
| DELETE | `/queries/{id}` | Delete a custom query |
| POST | `/queries/{id}/run` | Run a stored query (max 1000 rows) |
| GET | `/queries/{id}/export` | Export a query result to XLSX |

## Safety notes

- Table and column identifiers are validated against a strict pattern and quoted.
- Column types are whitelisted.
- Query execution accepts only read-only `SELECT`/`WITH` statements without multiple
  statements; seeded queries are protected from modification.
- Dropping a table uses `CASCADE`, so dependent foreign keys must be considered. A table
  backup is created first.
- A single-table restore recreates the table from the backup columns and primary key and
  restores its rows. Foreign-key constraints and secondary indexes are not recreated
  automatically.
- A whole-database restore drops the current managed VTM tables and recreates them from the
  backup. The backup contains columns, primary keys and rows, not foreign keys/indexes.
- The utility invalidates the VTM catalog cache after changes.
