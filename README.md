# 🌸 Perfumes Store (Landing + Backend)

Welcome to **Perfumes Store** — an e-commerce with an elegant landing page, product catalog, product details page, a shopping cart (saved in the browser), and a backend API to serve products.

---

## ✨ Features
- 🛍️ Perfume catalog with product cards
- 🔍 Search and filtering (frontend)
- 📦 Product details page (photo + description)
- 🛒 Cart stored in `localStorage`
- 🔐 Backend API ready for authentication/admin flows
- 🗂️ Local catalog fallback using `data/products.json`

---

## 🚀 How to run

### 1) Install dependencies
```bash
npm install
```

### 2) (Optional) Configure MongoDB
If you want to use a database, create a `.env` file in the project root:

```env
MONGODB_URI=your_mongodb_connection_string
```

### 3) Start the server
```bash
npm run dev
```

Open the app at:
- `http://localhost:3001`

---

## 🧠 API (main routes)
- **GET** `/api/products?category=&search=&maxPrice=`
  - Returns products filtered by category/search/maxPrice.

- **POST** `/api/admin/products`
  - (Requires admin + JWT)
  - Adds products to the database.

---

## 🗂️ Local catalog fallback
If the backend is unavailable, the frontend can fall back to:
- `data/products.json`

---

## 📁 Project structure
- `public/` → Landing + pages (index, cart, product)
- `data/products.json` → Local product dataset
- `server.js` → Backend server

---

## ⭐ Pro tip
If you run this project with the backend, products should load via `/api/products`.

---

## 💝 If you liked it
Give this repo a ⭐ and feel free to suggest improvements!
<img width="1875" height="917" alt="print landing page " src="https://github.com/user-attachments/assets/597acdb5-74fa-4228-9be5-124b68adb4f9" />
<img width="1886" height="917" alt="print landing page 2 " src="https://github.com/user-attachments/assets/7352951e-c123-4eb7-ab64-8e14f15fd554" />
<img width="1876" height="905" alt="print landing page 3 " src="https://github.com/user-attachments/assets/93f3c3ae-03bf-4c83-b6cd-385cb9a268d6" />
<img width="1901" height="911" alt="print landing page 4 " src="https://github.com/user-attachments/assets/b949eddb-a603-4c0b-8d57-219f0c2120e7" />


