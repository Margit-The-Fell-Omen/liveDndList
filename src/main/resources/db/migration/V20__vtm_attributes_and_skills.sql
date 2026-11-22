-- ============================================================
-- VtM 5e attributes and skills on vtm_characters
-- ============================================================

ALTER TABLE vtm_characters
    ADD COLUMN strength       INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN dexterity      INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN stamina        INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN charisma       INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN manipulation   INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN composure      INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN intelligence   INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN wits           INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN resolve        INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN athletics      INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN brawl          INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN craft          INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN drive          INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN firearms       INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN larceny        INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN melee          INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN stealth        INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN survival       INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN animal_ken     INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN etiquette      INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN insight        INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN intimidation   INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN leadership     INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN performance    INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN persuasion     INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN streetwise     INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN subterfuge     INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN academics      INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN awareness      INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN finance        INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN investigation  INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN medicine       INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN occult         INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN politics       INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN science        INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN technology     INTEGER NOT NULL DEFAULT 0;

ALTER TABLE vtm_characters
    ADD CONSTRAINT chk_vtm_attributes_range CHECK (
        strength BETWEEN 0 AND 5 AND dexterity BETWEEN 0 AND 5 AND stamina BETWEEN 0 AND 5
        AND charisma BETWEEN 0 AND 5 AND manipulation BETWEEN 0 AND 5 AND composure BETWEEN 0 AND 5
        AND intelligence BETWEEN 0 AND 5 AND wits BETWEEN 0 AND 5 AND resolve BETWEEN 0 AND 5
    ),
    ADD CONSTRAINT chk_vtm_skills_range CHECK (
        athletics BETWEEN 0 AND 5 AND brawl BETWEEN 0 AND 5 AND craft BETWEEN 0 AND 5
        AND drive BETWEEN 0 AND 5 AND firearms BETWEEN 0 AND 5 AND larceny BETWEEN 0 AND 5
        AND melee BETWEEN 0 AND 5 AND stealth BETWEEN 0 AND 5 AND survival BETWEEN 0 AND 5
        AND animal_ken BETWEEN 0 AND 5 AND etiquette BETWEEN 0 AND 5 AND insight BETWEEN 0 AND 5
        AND intimidation BETWEEN 0 AND 5 AND leadership BETWEEN 0 AND 5 AND performance BETWEEN 0 AND 5
        AND persuasion BETWEEN 0 AND 5 AND streetwise BETWEEN 0 AND 5 AND subterfuge BETWEEN 0 AND 5
        AND academics BETWEEN 0 AND 5 AND awareness BETWEEN 0 AND 5 AND finance BETWEEN 0 AND 5
        AND investigation BETWEEN 0 AND 5 AND medicine BETWEEN 0 AND 5 AND occult BETWEEN 0 AND 5
        AND politics BETWEEN 0 AND 5 AND science BETWEEN 0 AND 5 AND technology BETWEEN 0 AND 5
    );
