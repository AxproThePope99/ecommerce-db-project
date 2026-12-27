# ShopHub frontend (Phase 4)

React + TypeScript + Vite + Tailwind CSS client for the FastAPI backend in `backend/`.

## Run

Start the backend on `:8001` first (see `backend/README.md`), then:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. To use another API address, copy `.env.example` to `.env.local` and edit `VITE_API_BASE_URL`.

`npm run build` type-checks and builds; `npm run lint` runs oxlint.

## Status

| Portal | Route | Status |
| :--- | :--- | :--- |
| Shared: persona switcher, schema badges, live SQL trace | all | Done |
| Buyer storefront | `/` | Done |
| Seller Center | `/seller` | Not built |
| Admin Console | `/admin` | Not built |

## Structure

- `src/api/`: fetch client (persona headers, `{ data, trace }` envelope, errors), response types, trace log
- `src/context/`: current persona and toasts
- `src/lib/`: `useApi` / `useAction` hooks, formatting, checkout price preview
- `src/components/`: shared UI
- `src/portals/<portal>/`: pages for each portal

## Known limits

- The search API has no category-attribute filter and returns no total, so there is no RAM/fabric facet and the list uses "Show more".
- The project has no image files. `ProductArt` draws an illustration for each `*_img_key`.
- `src/lib/pricing.ts` previews the totals of `Ordering.usp_Checkout`. Update it if the procedure's voucher or shipping rules change.
