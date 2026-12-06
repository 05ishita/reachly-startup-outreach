# Architecture notes

```text
React (Vite)
  ├── Overview / Discover / Profile / Email Studio / Outreach
  └── fetch() -> Express REST API
                   ├── profile + resume parser
                   ├── deterministic match scoring
                   ├── draft persistence
                   ├── safe test-send event log
                   └── JSON files (prototype persistence)
```

## API
- `GET /api/health`
- `GET /api/dashboard`
- `GET|PUT /api/profile`
- `POST /api/profile/resume`
- `GET /api/startups?q=&sector=`
- `GET /api/startups/:id`
- `GET|PUT /api/drafts/:id`
- `POST /api/outreach/test-send`
- `GET /api/outreach`
- `PATCH /api/outreach/:id`

The test-send endpoint validates the recipient and rejects addresses that do not contain `test` or `example`. It only writes a local record.
