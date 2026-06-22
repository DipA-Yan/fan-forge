# FanForge - Creator Economy Platform 🚀🎨✨

FanForge is a high-performance, premium creator economy platform where creators can share content, get subscribers and receive tips—all powered by **Stripe** and **Cloudinary**.

## 🏗️ Tech Stack
- **Frontend**: Next.js 14+, Tailwind CSS, Framer Motion, React Query
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL (via Prisma ORM)
- **Asset Storage**: Cloudinary (Secure uploads & deletion)
- **Payments**: Stripe (Checkout Sessions, Subscriptions, Tips)

---

## 🚀 Quick Setup Guide (Local Development)

### **1. Prerequisites**
- Node.js (v18+)
- PostgreSQL Database
- Stripe Account (Test Mode)
- Cloudinary Account (Free Tier)

### **2. Cloning the Repo**
```bash
git clone https://github.com/DipA-Yan/fan-forge.git
cd fan-forge
```

### **3. Backend Setup**
Navigate to the `/backend` folder and create a `.env` file:
```bash
cd backend
npm install
```

**Required `.env` Variables**:
```env
DATABASE_URL=postgresql://your-db-url
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
PORT=5000

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
CLIENT_URL=http://localhost:3000

# Admin
ADMIN_ID=your_admin_id
ADMIN_PASSWORD=your_admin_password
```

**Initialize Database**:
```bash
npx prisma generate
npx prisma db push
npx prisma db seed  # Sets up initial categories (Digital Art, Music, etc.)
```

**Run Backend**:
```bash
npm run dev
```

---

### **4. Frontend Setup**
Navigate to the `/frontend` folder and create a `.env.local` file:
```bash
cd ../frontend
npm install
```

**Required `.env.local` Variables**:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

**Run Frontend**:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the platform!

---

## 🛡️ Key Features
- **Instant Verified Subscriptions**: Instant UI updates for fans after successful Stripe payments.
- **Creator Dashboard**: Real-time stats on subscribers, tips and monthly revenue.
- **Privacy First**: Locked usernames to prevent confusion across the network.
- **Secure Hosting**: All media served via Cloudinary with automatic deletion of replaced assets.

---

## 🤝 Contributing
Feel free to open issues or pull requests. Let's build the best creator forge! 💎⚒️✨
