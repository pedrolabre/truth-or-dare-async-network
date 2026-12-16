<div align="right">
  <a href="./README.md">🇧🇷 Português</a> &nbsp;•&nbsp; 🇺🇸 <b>English</b>
</div>

<div align="center">

# 🎭 Truth or Dare Async Network
*(Asynchronous Truth or Dare Social Network)*

![Truth or Dare Banner](./docs/assets/banner-animated-en.svg)

---
</div>

A social platform based on the classic **"Truth or Dare"** game, built for mobile devices with **React Native**. The goal is to let users create and take part in challenges asynchronously, without everyone needing to be online at the same time.

> [!IMPORTANT]
> **Project Status: Early Stage & Prototype Reference**
> This repository is in active early development. The mobile app is being built from the **static HTML/CSS prototypes** stored in the `/prototype` folder. Those screens represent the target layout and serve as the initial visual specification for the app.

---

## 🔗 Quick Links

Use the links below to jump to the component setup guides and visual previews:

* [**💻 Backend Documentation (API)**](./backend/README.en.md) — Setup guide for the Node.js/Express API, PostgreSQL database with Prisma ORM, migrations, and routes.
* [**📱 Mobile Documentation (App)**](./mobile/README.en.md) — Expo installation guide, running the app via Expo Go or emulators, hooks, camera, and media.
* [**🎨 Prototype Showcase**](./prototype/README.md) — Visual walkthrough of the app screens and flows in light and dark mode (PT-BR).

---

## 📌 Table of Contents

1. [🛠️ Repository Architecture](#-repository-architecture)
2. [⚡ Technologies Used](#-technologies-used)
3. [🚀 Running the Full Project](#-running-the-full-project)
   - [Step 1: Clone the repository](#step-1-clone-the-repository)
   - [Step 2: Run the Backend](#step-2-run-the-backend)
   - [Step 3: Run the Mobile App](#step-3-run-the-mobile-app)
4. [📁 Repository Structure](#-repository-structure)
5. [📄 License](#-license)

---

## 🛠️ Repository Architecture

The project is structured as a single monorepo divided into the following main folders:

* **`/backend`**: REST API server built with Node.js and Express, using Prisma ORM to map the PostgreSQL relational database (with Supabase Storage support for media).
* **`/mobile`**: Mobile-first application built with React Native and Expo, using file-based routing (Expo Router) and NativeWind (TailwindCSS) for styling.
* **`/prototype`**: Static HTML/CSS UI prototypes structured for both light and dark modes, serving as the primary visual specification.
* **`/docs`**: General architecture documentation, requirement specifications, application data flows, and project logs.

---

## ⚡ Technologies Used

### Backend
* **Node.js** (Runtime environment)
* **TypeScript** (Static typing and safety)
* **Express.js** (API routing and middleware)
* **Prisma ORM** (Data modeling and migrations)
* **PostgreSQL** (Local or Supabase relational database)
* **Jest + Supertest** (Automated integration tests)

### Mobile
* **React Native + Expo SDK 54** (Cross-platform development)
* **Expo Router** (File-based routing)
* **TypeScript** (Type checking and safety)
* **Zustand** (Global state management)
* **React Query (TanStack)** (Data synchronization and HTTP requests)
* **TailwindCSS (NativeWind)** (Utility-first responsive styling)
* **Expo Camera & AV** (Video capture and audio/video playback)

---

## 🚀 Running the Full Project

To run the complete stack locally on your machine, first clone the repository and then follow the startup flow for each component:

### Step 1: Clone the repository
```bash
# Clone the full project (monorepo)
git clone https://github.com/pedrolabre/truth-or-dare-async-network.git
cd truth-or-dare-async-network
```

### Step 2: Run the Backend
Open a terminal in the cloned repository root, navigate to the backend folder, install dependencies, and configure the local or cloud database:

```bash
# 1. Enter the backend folder
cd backend

# 2. Install dependencies
npm install

# 3. Configure environment variables
# Create a .env file (or .env.localdb) in the backend root following .env.example

# 4. Run Prisma migrations
npx prisma migrate dev

# 5. Start the development server
npm run dev
```
The backend server will listen on `http://localhost:3333` by default.

### Step 3: Run the Mobile App
Open another terminal in the cloned repository root, navigate to the mobile folder, configure your local backend IP, and start Expo:

```bash
# 1. Enter the mobile folder
cd mobile

# 2. Install dependencies
npm install

# 3. Automatically update your local IP in .env.local:
# On Windows:
python scripts/update_mobile_env_ip.py

# On macOS/Linux:
python3 scripts/update_mobile_env_ip.py

# 4. Start the Expo development server
npx expo start
```
Use the **Expo Go** app on your phone to scan the QR code shown in the terminal and open the app.

---

## 📁 Repository Structure

Detailed structural map of the monorepo:

```text
truth-or-dare-async-network/
├── backend/                       # Server and API (Node.js + Express)
│   ├── prisma/                    # Database schemas and migrations (Prisma)
│   ├── src/                       # Application source code
│   │   ├── controllers/           # HTTP request controllers
│   │   ├── services/              # Business logic and database communication
│   │   ├── routes/                # API endpoint definitions
│   │   └── middlewares/           # Security and validation middlewares
│   ├── tests/                     # Integration tests (Jest + Supertest)
│   ├── scripts/                   # Database and seed utility scripts
│   ├── performance/               # Load testing configuration (Artillery)
│   ├── README.md                  # Backend documentation (PT-BR)
│   ├── README.en.md               # Backend documentation (EN)
│   └── package.json               # Backend dependencies
├── mobile/                        # Mobile app (React Native + Expo)
│   ├── app/                       # File-based screens and routing (Expo Router)
│   ├── components/                # Feature-organized reusable components
│   ├── services/                  # API communication and local storage
│   ├── hooks/                     # Custom hooks for UI state
│   ├── assets/                    # Local images, fonts, and icons
│   ├── scripts/                   # Environment and IP utility scripts
│   ├── README.md                  # Mobile documentation (PT-BR)
│   ├── README.en.md               # Mobile documentation (EN)
│   └── package.json               # Mobile app dependencies
├── prototype/                     # UI prototype showcase
│   ├── light-mode/                # Light mode visual layouts
│   ├── dark-mode/                 # Dark mode visual layouts
│   └── README.md                  # Detailed showcase of prototype screens
├── docs/                          # General documentation and product vision
│   ├── assets/                    # Animated and static README banners
│   ├── backend/                   # Backend-related documentation
│   │   └── tests/                 # Backend test plans and specifications
│   └── mobile/                    # Mobile-related documentation
│       └── tests/                 # Mobile test plans and specifications
├── README.md                      # Main repository documentation (PT-BR)
└── README.en.md                   # Main repository documentation (EN, this file)
```

---

## 📄 License

This project is licensed under the [PolyForm Noncommercial License 1.0.0](./LICENSE) — noncommercial use permitted (including study, evaluation, and local execution).
