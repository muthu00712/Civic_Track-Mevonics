# CivicTrack frontend (demo)
Run: `npm install` then `npm run dev`.
Demo accounts (role switch only, NOT real authentication; the backend must enforce access):
citizen@civictrack.demo, officer@civictrack.demo (Sanitation), worker@civictrack.demo, admin@civictrack.demo
Data: mock, kept in localStorage. Use "Reset demo data" in the profile menu. CivicTrust results are simulated.
Backend: src/services (axios client + service modules). Set VITE_API_URL and VITE_USE_MOCK=false.
