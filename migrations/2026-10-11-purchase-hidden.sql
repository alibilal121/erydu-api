-- A learner can remove a book from their library. The purchase stays (so they still own it and can bring it back);
-- hidden_at only hides it from their shelf. Safe to run twice.
ALTER TABLE marketplace_purchases ADD COLUMN IF NOT EXISTS hidden_at TIMESTAMP NULL DEFAULT NULL;
