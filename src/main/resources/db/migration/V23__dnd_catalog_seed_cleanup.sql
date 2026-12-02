-- The D&D catalog is now seeded from bundled JSON resources, so feature rows
-- previously created by the remote sync are owned by the local file loader.
UPDATE features
SET effects_annotated_by = 'FILE_LOADER'
WHERE effects_annotated_by = 'OPEN5E_SYNC';

-- Remove the old remote-sync label from the enum while keeping a neutral
-- catalog-owned label available for future seed sources.
ALTER TYPE annotation_source RENAME VALUE 'OPEN5E_SYNC' TO 'CATALOG';
