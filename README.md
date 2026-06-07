# Perfumes Store (backend + landing)

## Run
1) Install dependencies
   ```bash
   npm install
   ```
2) (Optional) configure MongoDB
   - create a `.env` file with `MONGODB_URI=...`

3) Start the server
   ```bash
   npm run dev
   ```

Open in:
- `http://localhost:3001`

## API
- `GET /api/products?category=&search=&maxPrice=`
- `POST /api/admin/products` (requires admin + JWT auth; uses MongoDB if configured)

## Local catalog (fallback)
- `data/products.json`


