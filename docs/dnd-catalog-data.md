# D&D Catalog Data

The D&D catalog is bundled with the application and seeded into PostgreSQL on startup.
There are no runtime calls to the Open5e API.

## Layout

```text
src/main/resources/dnd/
  documents.json              # source documents, publishers, game systems
  classes/<key>.json          # class + class features
  races/<key>.json            # race + traits
  backgrounds/<key>.json      # background + benefits
  feats/<key>.json            # feat
  spells.json                 # all spells
  features/<type>/<key>.json  # feature, feature effect and choice definitions
```

`features/<type>` uses the same shape as the previous feature loader:

```json
{
  "sourceType": "CLASS",
  "sourceKey": "srd-2024_fighter",
  "features": [
    {
      "key": "srd-2024_fighter_second-wind",
      "name": "Second Wind",
      "description": "...",
      "gainedAtLevel": 1,
      "prerequisite": null,
      "displayOrder": 0,
      "documentKey": "srd-2024",
      "effects": [],
      "choices": []
    }
  ]
}
```

## Startup flow

1. Flyway creates/updates the schema.
2. `DndCatalogLoader` runs (controlled by `dnd.catalog-loader.enabled`, default `true`).
3. Documents are seeded first.
4. Classes, races, backgrounds, feats and spells are seeded idempotently by key/name.
5. Feature files are processed last so their optional `documentKey` references can resolve.
6. Relevant caches are invalidated.

Every seeder finds an existing row by its natural key and updates it, or creates it when
missing. Nothing is deleted. The JSON files are the source of truth, so a fresh database is
fully populated from these resources without an internet connection.

## Updating catalog content

- Edit the relevant JSON file.
- Keep keys stable: character rows, class levels, features and share links refer to them.
- Restart the application (or trigger a full catalog reload in development).
- Run `DndCatalogSeedIntegrationTest` to verify an empty database still reaches the
  expected table counts.

## Provenance

The catalog was migrated from the previously synchronized database and is kept locally
from that point onward. Source-document metadata and stable content keys are retained for
attribution and compatibility. Review the license of each source document before
redistributing content.
