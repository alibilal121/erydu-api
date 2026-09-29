# realtime.erydu.com — root redirect and 404 page

Not applied automatically. These are the files to put on the server **if you approve**.

What changes for visitors:
- `https://realtime.erydu.com/` → 302 to `/admin/`
- any other wrong URL → the friendly page in `404.html` (`/api/` keeps its own JSON errors)
- `/admin/`, `/api/`, `/media/`, `/app` (→ erydu.com): unchanged

Apply (on the server):
```bash
cd ~/realtime.erydu.com
cp -a .htaccess .htaccess.bak-$(date +%s)                  # keep the original
cp ~/apps/erydu-api/deploy/realtime.erydu.com/404.html 404.html
cp ~/apps/erydu-api/deploy/realtime.erydu.com/htaccess.proposed .htaccess
```
Check: `curl -sI https://realtime.erydu.com/` (302 → /admin/), `curl -s -o /dev/null -w '%{http_code}\n' https://realtime.erydu.com/nope` (404, page shown),
`curl -s https://realtime.erydu.com/api/nope` (still the API's own JSON).

Undo: `cp -a .htaccess.bak-<time> .htaccess && rm 404.html`.
Needs `mod_headers` for the noindex line; if it is missing, delete the `<Files "404.html">` block.
