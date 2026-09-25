-- Insert an admin user (password = 'admin123' – change it after first login)
-- You can generate a bcrypt hash using online tools or node script.
-- For now, we'll insert using the registration endpoint; this is just a placeholder.
INSERT IGNORE INTO users (username, email, password_hash, role, created_at)
VALUES ('admin', 'admin@yourdomain.com', '$2b$10$QjU4omQh54LtTkwY0uFw7O8DqZ4xY7BcT0U5h2JkM9nPqR3sW6vXy', 'admin', NOW());
