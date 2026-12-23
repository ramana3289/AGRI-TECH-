# AgriTech – Smart Digital Agriculture Ecosystem

A full-stack MERN platform connecting **farmers, customers, agricultural shops, juice businesses, goshalas, landowners, and administrators** through one digital agriculture marketplace — featuring **Vercel AI SDK streaming AgriBot (English & తెలుగు)**, **Smart Weather & Crop/Profit Planner**, **UPI Payment & Verification QR Codes**, **Land Leasing with Map Previews**, and **Role-Based Dashboards**.

## Tech Stack

**Frontend** (`frontend/`)
- React 18 + Vite (multi-device LAN `host: true` + Vercel SPA config)
- Tailwind CSS (custom forest green, fresh emerald, natural cream & golden harvest theme)
- React Router DOM v6 + Axios (JWT interceptors + NDJSON streaming reader)
- Lucide React Icons, `qrcode.react`, Three.js (subtle hero particle overlay)

**Backend** (`backend/`)
- Node.js + Express.js + Helmet + CORS + Morgan
- MongoDB + Mongoose (`User`, `Product`, `Order`, `LandListing`, `LeaseRequest`, `Deal`, `Complaint`, `Category`, `ContactMessage`, `Newsletter`)
- **Vercel AI SDK (`ai` v7)** + `@ai-sdk/google`, `@ai-sdk/openai`, `@ai-sdk/groq` (with Smart Catalog fallback engine)
- JWT Authentication, `bcryptjs` password hashing, `express-validator` input validation
- Multer local image upload (`/uploads`) with optional Cloudinary (`config/cloudinary.js`)

---

## Project Structure

```text
agritech/ (workspace root: d:\project)
├── frontend/
│   ├── vercel.json
│   ├── vite.config.js
│   └── src/
│       ├── components/     # Navbar, Footer, GlobalSearch, AgriBotWidget, QRCodeCard, OrderInvoiceModal, CropPlanner, Cards
│       ├── context/        # AuthContext, CartContext, ToastContext
│       ├── dashboards/     # Farmer, Customer, Business (Shop/Juice/Goshala), Landowner, Admin
│       ├── layouts/        # MainLayout, DashboardLayout
│       ├── pages/          # Home, Products, ProductDetail, Deals, LandLeasing, LandDetail, FarmingInfo, About, Contact, Cart, Login, Register, ForgotPassword, ResetPassword
│       ├── services/       # Axios + Streaming API helpers
│       └── utils/          # Role metadata, categories, formatters, constants
├── backend/
│   ├── config/             # db.js, cloudinary.js
│   ├── controllers/        # Auth, Products, Deals, Orders, Lands, LeaseRequests, Complaints, Categories, Users, Stats, Farmer, Admin, AgriService
│   ├── middleware/         # authMiddleware, roleMiddleware, errorMiddleware, uploadMiddleware, validationMiddleware
│   ├── models/             # User, Product, Order, LandListing/Land, LeaseRequest, Deal, Complaint, Category, ContactMessage, Newsletter
│   ├── routes/             # REST API routes
│   ├── scripts/
│   │   ├── createAdmin.js  # Secure CLI admin creation
│   │   ├── seed.js         # Base demo accounts, categories, products, deals, lands
│   │   └── expandCatalog.js# Idempotent 28+ extra agricultural products & 5 land plots
│   ├── utils/              # generateToken, apiResponse, agriBotEngine
│   ├── vercel.json
│   ├── .env.example
│   └── server.js
└── README.md
```

---

## Prerequisites

1. **Node.js** v18+
2. **MongoDB** (`mongodb://127.0.0.1:27017/agritech` or MongoDB Atlas URI)

---

## Setup & Running Locally

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure environment variables
Edit `backend/.env` (copy from `backend/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/agritech
JWT_SECRET=your_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Optional External AI & Weather Keys (built-in smart engines run when omitted)
AI_GATEWAY_API_KEY=
GEMINI_API_KEY=
GROQ_API_KEY=
OPENAI_API_KEY=
OPENWEATHER_API_KEY=

# Optional Cloudinary Image Storage (local /uploads used when omitted)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### 3. Seed & Expand Sample Data
```bash
npm run seed
npm --prefix backend run expand
```

### 4. Start Development Servers
Open two terminals in `d:\project`:
```bash
npm run dev:backend   # http://localhost:5000
```
```bash
npm run dev:frontend  # http://localhost:5173 (accessible on LAN devices too)
```

---

## Demo Accounts (1-Click Sign-In Available on `/login`)

| Role | Email | Password | Dashboard Route |
|---|---|---|---|
| **Administrator** | `admin@agritech.com` | `Admin@123456` | `/dashboard/admin` |
| **Farmer** | `farmer@agritech.com` | `Password@123` | `/dashboard/farmer` |
| **Customer** | `customer@agritech.com` | `Password@123` | `/dashboard/customer` |
| **Agricultural Shop** | `shop@agritech.com` | `Password@123` | `/dashboard/shop` |
| **Juice Business** | `juice@agritech.com` | `Password@123` | `/dashboard/juice-business` |
| **Goshala** | `goshala@agritech.com` | `Password@123` | `/dashboard/goshala` |
| **Landowner** | `landowner@agritech.com` | `Password@123` | `/dashboard/landowner` |

*(Public registration blocks `role: "admin"` with HTTP `403`. Use `npm run create-admin` to provision admins.)*

---

## Unique & Highlighted Capabilities

- **AgriBot AI (Vercel AI SDK Streaming, EN & తెలుగు)**: Available floating on every page and inside `/farming-info`, supporting voice input, conversation history, clickable live product/land results, and optional Gemini/Groq/OpenAI/Vercel AI Gateway keys.
- **Smart Weather & Crop/Profit Planner (`/farming-info`)**: 5-day forecast + weather-based tips alongside an interactive **Smart Crop, Seed & Yield Planner** estimating seed needs and ₹ revenue by soil, season, water source, and acreage.
- **Working UPI Payment & Verification QR Codes**: Live QR codes in Cart Checkout, Order History, Bulk Ordering, and Land Leasing (downloadable as PNG, with UPI payment URI & JSON verification receipt modes).
- **Wishlist, Saved Farmland & Printable Invoices**: Bookmark products and land listings, reset passwords securely, upload profile photos, and print/save PDF invoices.
