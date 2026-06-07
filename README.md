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
<img width="1875" height="917" alt="print landing page " src="https://github.com/user-attachments/assets/597acdb5-74fa-4228-9be5-124b68adb4f9" />
<img width="1886" height="917" alt="print landing page 2 " src="https://github.com/user-attachments/assets/7352951e-c123-4eb7-ab64-8e14f15fd554" />
<img width="1876" height="905" alt="print landing page 3 " src="https://github.com/user-attachments/assets/93f3c3ae-03bf-4c83-b6cd-385cb9a268d6" />
<img width="1901" height="911" alt="print landing page 4 " src="https://github.com/user-attachments/assets/b949eddb-a603-4c0b-8d57-219f0c2120e7" />


