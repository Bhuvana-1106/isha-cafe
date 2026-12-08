# Isha Café

Responsive café website with a blue-forward visual identity and a small Express + SQLite backend for pickup-order requests and membership signups.

## Run locally

Requires Node.js 20 or later.

```bash
npm install
npm start
```

Open http://localhost:3000. The backend serves the API at `/api`; the static website is hosted separately on GitHub Pages, so local API requests work when running the server.

## API

- `GET /api/health` — service status
- `GET /api/menu` — current menu and prices
- `POST /api/orders` — create a pickup request. JSON body: `{ "customerName": "Asha", "item": "Isha Signature Latte", "quantity": 1 }`
- `POST /api/memberships` — join the membership. JSON body: `{ "name": "Asha", "email": "asha@example.com" }`

Orders are pickup requests only; this project does not process payments. Membership records and orders are stored in SQLite. Protect the database with a persistent disk when deploying to a host whose filesystem is temporary.

## Deploying the API

GitHub Pages hosts static files only; it cannot run this Node backend. Deploy this repository's Node service to a Node-compatible host (for example Render or Railway), configure a persistent volume and `DATA_DIR` for SQLite, and set `ALLOWED_ORIGINS` to the exact GitHub Pages origin, such as `https://bhuvana-1106.github.io` (no trailing slash). Set the API service root to the repository root and its start command to `npm start`.

After deployment, set `window.ISHA_API_BASE` in `config.js` to the backend's HTTPS origin (for example `https://your-service.example.com`), then commit the change. Do not put database credentials or private secrets in `config.js`.
