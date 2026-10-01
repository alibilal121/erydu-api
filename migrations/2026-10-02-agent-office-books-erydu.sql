-- Register the Grade 12 Physics book agent (GitHub account books-erydu) in the Agent Office.
-- Safe to run twice: descriptive columns refresh, owner-edited login/setup/pause/notes are kept.
SET NAMES utf8mb4;
INSERT INTO agent_office_registry (agent, name, tier, class, room, emoji, color, repos, github_login, setup, sort) VALUES
('books-erydu','Books: Grade 12 Physics','books','B','Book Room','⚛️','#8a5bb0','["erydu-api"]','books-erydu','{"account": true, "invited": false, "connector": false, "identity": false, "prompted": false, "scheduled": false, "verified": false}',64)
ON DUPLICATE KEY UPDATE name=VALUES(name), tier=VALUES(tier), class=VALUES(class), room=VALUES(room), emoji=VALUES(emoji), color=VALUES(color), repos=VALUES(repos), sort=VALUES(sort);
