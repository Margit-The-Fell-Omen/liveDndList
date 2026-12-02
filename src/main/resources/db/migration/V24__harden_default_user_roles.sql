-- Registration previously assigned ROLE_ADMIN to every new account. Keep the
-- bootstrap account (oldest user) as administrator and demote all other accounts.
-- Additional administrators can be promoted explicitly, e.g.:
--   UPDATE users SET role = 'ROLE_ADMIN' WHERE username = 'admin';
UPDATE users
SET role = 'ROLE_USER'
WHERE id <> (SELECT id FROM users ORDER BY id ASC LIMIT 1);
