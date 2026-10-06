-- Where exactly the reader stopped in a chapter or file (scroll position, PDF page, EPUB location). Safe to run twice.
ALTER TABLE marketplace_book_progress ADD COLUMN IF NOT EXISTS position VARCHAR(400) NULL;
