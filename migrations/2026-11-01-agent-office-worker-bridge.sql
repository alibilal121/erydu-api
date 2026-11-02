-- Private task bridge. Admin queues; a Mac worker claims; results require review.
CREATE TABLE IF NOT EXISTS agent_office_worker_jobs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  task_id INT NOT NULL,
  agent VARCHAR(64) NOT NULL,
  repo VARCHAR(64) NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'queued',
  worker_id VARCHAR(64) DEFAULT NULL,
  claim_hash CHAR(64) DEFAULT NULL,
  attempts INT NOT NULL DEFAULT 0,
  summary TEXT DEFAULT NULL,
  pr_url VARCHAR(300) DEFAULT NULL,
  started_at DATETIME DEFAULT NULL,
  heartbeat_at DATETIME DEFAULT NULL,
  finished_at DATETIME DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_worker_task (task_id),
  KEY idx_worker_status (status,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
