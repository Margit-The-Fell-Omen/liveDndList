-- ============================================================
-- VtM character extended schema: merits, flaws, touchstones,
-- blood-derived traits, and additional vitals.
-- ============================================================

-- ------------------------------------------------------------
-- Enum types
-- ------------------------------------------------------------
CREATE TYPE trait_category_type AS ENUM (
    'MENTAL', 'PHYSICAL', 'SOCIAL'
    );

CREATE TYPE blood_surge_type AS ENUM (
    'ONE_DIE', 'TWO_DICE', 'THREE_DICE', 'FOUR_DICE', 'FIVE_DICE',
    'SIX_DICE', 'SEVEN_DICE', 'EIGHT_DICE', 'NINE_DICE', 'TEN_DICE'
    );

CREATE TYPE blood_severity_type AS ENUM (
    'ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'
    );

CREATE TYPE feeding_penalty_type AS ENUM (
    'NONE', 'ANIMAL_BLOOD', 'ANIMAL_AND_BAGGED', 'ANIMAL_BAGGED_AND_COLD', 'ALL_BLOOD'
    );

CREATE TYPE power_bonus_type AS ENUM (
    'ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'
    );

CREATE TYPE mend_amount_type AS ENUM (
    'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'
    );

CREATE TYPE rouse_reroll_type AS ENUM (
    'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'
    );

-- ------------------------------------------------------------
-- Reusable merit and flaw catalogs
-- ------------------------------------------------------------
CREATE TABLE vtm_merits
(
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255)        NOT NULL UNIQUE,
    category    trait_category_type NOT NULL,
    points      INTEGER             NOT NULL CHECK (points BETWEEN 1 AND 5),
    description TEXT,
    sourcebook  VARCHAR(255)
);

CREATE TABLE vtm_flaws
(
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255)        NOT NULL UNIQUE,
    category    trait_category_type NOT NULL,
    points      INTEGER             NOT NULL CHECK (points BETWEEN 1 AND 5),
    description TEXT,
    sourcebook  VARCHAR(255)
);

-- ------------------------------------------------------------
-- Character-specific relationships to reusable merits/flaws
-- ------------------------------------------------------------
CREATE TABLE vtm_character_merits
(
    character_id BIGINT  NOT NULL REFERENCES vtm_characters (id) ON DELETE CASCADE,
    merit_id     BIGINT  NOT NULL REFERENCES vtm_merits (id) ON DELETE CASCADE,
    dots         INTEGER CHECK (dots BETWEEN 1 AND 5),
    details      TEXT,

    PRIMARY KEY (character_id, merit_id)
);

CREATE INDEX idx_vtm_character_merits_merit ON vtm_character_merits (merit_id);

CREATE TABLE vtm_character_flaws
(
    character_id BIGINT  NOT NULL REFERENCES vtm_characters (id) ON DELETE CASCADE,
    flaw_id      BIGINT  NOT NULL REFERENCES vtm_flaws (id) ON DELETE CASCADE,
    dots         INTEGER CHECK (dots BETWEEN 1 AND 5),
    details      TEXT,

    PRIMARY KEY (character_id, flaw_id)
);

CREATE INDEX idx_vtm_character_flaws_flaw ON vtm_character_flaws (flaw_id);

-- ------------------------------------------------------------
-- Character touchstones
-- ------------------------------------------------------------
CREATE TABLE vtm_touchstones
(
    id           BIGSERIAL PRIMARY KEY,
    character_id BIGINT       NOT NULL REFERENCES vtm_characters (id) ON DELETE CASCADE,
    name         VARCHAR(255) NOT NULL,
    conviction   TEXT,
    description  TEXT
);

CREATE INDEX idx_vtm_touchstones_character ON vtm_touchstones (character_id);

-- ------------------------------------------------------------
-- New character columns
-- ------------------------------------------------------------
ALTER TABLE vtm_characters
    ADD COLUMN sire            VARCHAR(255),
    ADD COLUMN experience      INTEGER,
    ADD COLUMN health          INTEGER,
    ADD COLUMN willpower       INTEGER,
    ADD COLUMN hunger          INTEGER CHECK (hunger BETWEEN 0 AND 5),
    ADD COLUMN blood_surge     blood_surge_type,
    ADD COLUMN blood_severity  blood_severity_type,
    ADD COLUMN feeding_penalty feeding_penalty_type,
    ADD COLUMN power_bonus     power_bonus_type,
    ADD COLUMN mend_amount     mend_amount_type,
    ADD COLUMN rouse_reroll    rouse_reroll_type;
