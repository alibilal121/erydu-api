SET NAMES utf8mb4;
START TRANSACTION;
UPDATE courses SET name='Spanish A1 — Acceso', name_target=NULL
WHERE id='spanish-explorer' AND name='Spanish A1 — Beginner' AND name_target='Español A1 — Acceso';
COMMIT;
