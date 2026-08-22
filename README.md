# ZeroHourClock

Converts local time into Zero Hour Time — an alternative time convention where 00:00 is the moment of sunrise at a given location, so the length of a "day" varies with the actual sunrise-to-sunrise interval.

Full setup and usage documentation will be written in the Build phase (see `.prodready/`). For now:

```bash
npm install
npm run dev        # start the dev server
docker compose up --build   # or run it in a container
```

See `.prodready/define/vision.md` for the product vision and `.prodready/design/` for the architecture (this is a static, client-only app — no backend, no database).
