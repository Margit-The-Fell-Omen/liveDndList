-- ============================================================
-- Temporary VTM database administration utility
--
-- The two tables below back the lab 7-8 helper. They are kept
-- separate from the game tables and are excluded from the normal
-- table browser and from whole-database backups.
-- ============================================================

CREATE TABLE vtm_admin_saved_queries
(
    id           BIGSERIAL PRIMARY KEY,
    name         VARCHAR(255) NOT NULL UNIQUE,
    lab          VARCHAR(20)  NOT NULL CHECK (lab IN ('LAB5', 'LAB6', 'CUSTOM')),
    description  TEXT,
    sql_text     TEXT         NOT NULL,
    system_query BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_vtm_admin_saved_queries_lab ON vtm_admin_saved_queries (lab, name);

CREATE TABLE vtm_admin_backups
(
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    backup_type VARCHAR(20)  NOT NULL CHECK (backup_type IN ('TABLE', 'ROW', 'DATABASE')),
    table_name  VARCHAR(255),
    payload     JSONB        NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_vtm_admin_backups_created ON vtm_admin_backups (created_at DESC);

-- ============================================================
-- Lab 5 — simple SELECT queries (no subqueries / grouping)
-- ============================================================

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L5.01 Characters with clan and predator type', 'LAB5',
        'Inner joins across characters, clans and predator types, ordered by character name.',
        $$SELECT c.name AS character_name,
       cl.name AS clan,
       pt.name AS predator_type,
       c.generation,
       c.humanity,
       c.blood_potency
FROM vtm_characters c
JOIN vtm_clans cl ON cl.id = c.clan_id
JOIN vtm_predator_types pt ON pt.id = c.predator_type_id
ORDER BY c.name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L5.02 Active chronicle roster', 'LAB5',
        'Joins characters, chronicles and users; shows the storyteller for active chronicles.',
        $$SELECT ch.title AS chronicle,
       u.username AS storyteller,
       c.name AS character_name,
       c.concept,
       ch.status
FROM vtm_characters c
JOIN vtm_chronicles ch ON ch.id = c.chronicle_id
JOIN users u ON u.id = ch.player_id
WHERE ch.status = 'ACTIVE'
ORDER BY ch.title, c.name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L5.03 Discipline powers up to level 3', 'LAB5',
        'Discipline/power join with a WHERE filter and scalar columns.',
        $$SELECT d.name AS discipline,
       d.discipline_type,
       p.level,
       p.name AS power,
       p.amalgam,
       p.prerequisite
FROM vtm_disciplines d
JOIN vtm_powers p ON p.discipline_id = d.id
WHERE p.level <= 3
ORDER BY d.name, p.level, p.name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L5.04 Merits by category and points', 'LAB5',
        'Uses UPPER, CONCAT and COALESCE scalar functions with a points filter.',
        $$SELECT UPPER(m.category::text) AS category,
       m.name AS merit,
       m.points,
       CONCAT(m.points, ' pt') AS point_label,
       COALESCE(m.sourcebook, 'Core') AS source
FROM vtm_merits m
WHERE m.points >= 2
ORDER BY m.category, m.name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L5.05 Characters and mortal masks', 'LAB5',
        'LEFT JOIN example: characters are listed even when they have no mortal mask.',
        $$SELECT c.name AS character_name,
       cl.name AS clan,
       mm.mortal_name,
       mm.occupation,
       COALESCE(mm.mortal_name, 'No mask') AS mask_status
FROM vtm_characters c
JOIN vtm_clans cl ON cl.id = c.clan_id
LEFT JOIN vtm_mortal_masks mm ON mm.character_id = c.id
ORDER BY c.name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L5.06 Touchstones with character and clan', 'LAB5',
        'Three-table join ordered by character and touchstone name.',
        $$SELECT c.name AS character_name,
       cl.name AS clan,
       t.name AS touchstone,
       t.conviction
FROM vtm_touchstones t
JOIN vtm_characters c ON c.id = t.character_id
JOIN vtm_clans cl ON cl.id = c.clan_id
ORDER BY c.name, t.name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L5.07 Predator types formatted', 'LAB5',
        'Scalar functions INITCAP, COALESCE and LENGTH over the predator type catalog.',
        $$SELECT pt.name AS predator_type,
       INITCAP(COALESCE(pt.granted_specialty, 'none')) AS granted_specialty,
       LENGTH(pt.description) AS description_length,
       COALESCE(pt.sourcebook, 'Core') AS sourcebook
FROM vtm_predator_types pt
ORDER BY pt.name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L5.08 Character disciplines with dot labels', 'LAB5',
        'Join of characters, disciplines and the relationship table, with a REPEAT scalar expression.',
        $$SELECT c.name AS character_name,
       d.name AS discipline,
       d.discipline_type,
       cd.dots,
       REPEAT('*', cd.dots) AS dot_rating
FROM vtm_character_disciplines cd
JOIN vtm_characters c ON c.id = cd.character_id
JOIN vtm_disciplines d ON d.id = cd.discipline_id
ORDER BY c.name, d.name$$, TRUE);

-- ============================================================
-- Lab 6 — subqueries, aggregates, GROUP BY, set operations
-- ============================================================

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L6.01 Characters per clan including empty clans', 'LAB6',
        'LEFT JOIN plus GROUP BY and COUNT.',
        $$SELECT cl.name AS clan,
       COUNT(c.id) AS character_count
FROM vtm_clans cl
LEFT JOIN vtm_characters c ON c.clan_id = cl.id
GROUP BY cl.id, cl.name
ORDER BY character_count DESC, cl.name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L6.02 Average humanity and blood potency by predator type', 'LAB6',
        'Aggregate functions AVG/ROUND with GROUP BY and HAVING.',
        $$SELECT pt.name AS predator_type,
       COUNT(c.id) AS characters,
       ROUND(AVG(c.humanity), 2) AS avg_humanity,
       ROUND(AVG(c.blood_potency), 2) AS avg_blood_potency
FROM vtm_predator_types pt
JOIN vtm_characters c ON c.predator_type_id = pt.id
GROUP BY pt.id, pt.name
HAVING COUNT(c.id) >= 1
ORDER BY characters DESC, pt.name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L6.03 Characters with at least two disciplines', 'LAB6',
        'GROUP BY with HAVING COUNT over the character/discipline relationship.',
        $$SELECT c.name AS character_name,
       COUNT(cd.discipline_id) AS disciplines
FROM vtm_characters c
JOIN vtm_character_disciplines cd ON cd.character_id = c.id
GROUP BY c.id, c.name
HAVING COUNT(cd.discipline_id) >= 2
ORDER BY disciplines DESC, c.name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L6.04 Clans above the average character count', 'LAB6',
        'Correlated comparison using a derived table and AVG subquery.',
        $$SELECT cl.name AS clan,
       COUNT(c.id) AS character_count
FROM vtm_clans cl
LEFT JOIN vtm_characters c ON c.clan_id = cl.id
GROUP BY cl.id, cl.name
HAVING COUNT(c.id) > (
    SELECT AVG(clan_count)
    FROM (
        SELECT COUNT(*) AS clan_count
        FROM vtm_characters
        GROUP BY clan_id
    ) counts
)
ORDER BY character_count DESC, cl.name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L6.05 Union of clan and discipline names', 'LAB6',
        'UNION of two catalog projections.',
        $$SELECT 'Clan' AS entry_type, name FROM vtm_clans
UNION
SELECT 'Discipline' AS entry_type, name FROM vtm_disciplines
ORDER BY entry_type, name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L6.06 Disciplines no character knows', 'LAB6',
        'EXCEPT set difference between the discipline catalog and learned disciplines.',
        $$SELECT id, name FROM vtm_disciplines
EXCEPT
SELECT d.id, d.name
FROM vtm_disciplines d
JOIN vtm_character_disciplines cd ON cd.discipline_id = d.id
ORDER BY name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L6.07 Characters with both merits and flaws', 'LAB6',
        'INTERSECT of character ids that have at least one merit and one flaw.',
        $$SELECT c.id, c.name
FROM vtm_characters c
JOIN vtm_character_merits cm ON cm.character_id = c.id
INTERSECT
SELECT c.id, c.name
FROM vtm_characters c
JOIN vtm_character_flaws cf ON cf.character_id = c.id
ORDER BY name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L6.08 Predator type popularity', 'LAB6',
        'Aggregation with a scalar subquery for the percentage.',
        $$SELECT pt.name AS predator_type,
       COUNT(c.id) AS characters,
       ROUND(100.0 * COUNT(c.id) / (SELECT COUNT(*) FROM vtm_characters), 2) AS pct
FROM vtm_predator_types pt
LEFT JOIN vtm_characters c ON c.predator_type_id = pt.id
GROUP BY pt.id, pt.name
ORDER BY characters DESC, pt.name$$, TRUE);

INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
VALUES ('L6.09 Characters above average blood potency', 'LAB6',
        'Scalar subquery comparison against the average blood potency.',
        $$SELECT c.name AS character_name,
       c.blood_potency
FROM vtm_characters c
WHERE c.blood_potency > (SELECT AVG(blood_potency) FROM vtm_characters)
ORDER BY c.blood_potency DESC, c.name$$, TRUE);
