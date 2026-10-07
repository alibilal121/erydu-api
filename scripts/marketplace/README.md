# Marketplace library scripts

Run on the server from `~/apps/erydu-api` (after a database backup). Everything is safe to repeat.

| Step | Command |
|---|---|
| 1. Books from a list of direct PDF/EPUB links | `node scripts/marketplace/import_library.js --catalog scripts/marketplace/catalog.json` |
| 1. Public-domain books from Project Gutenberg | `node scripts/marketplace/import_library.js --gutenberg --topic "computer science" --limit 20` (or `--ids 1342,2680`) |
| 2. Free human-read audiobooks (LibriVox) for the books that have a recording | `node scripts/marketplace/import_audio.js --limit 50` |

Add `--dry-run` to the importer to preview without writing (the audio dry run needs `--title "Exact Title" --author Surname`).

Rules the scripts enforce: only public domain / CC0 / CC BY / CC BY-SA (NonCommercial and NoDerivatives are refused);
the downloaded file must really be a PDF/EPUB (magic bytes) and at most 80 MB; a book that already exists is skipped;
each book gets an intro chapter, the file chapter and a licence chapter; audiobooks are streamed from archive.org,
only the list of recordings is stored. Covers: Gutenberg's own cover when it has one; otherwise add
`scripts/marketplace/covers/gen.js` entries. Files go to `private-books/` and are only served to the owner of the book.
