# 🚌 AJU Smart Transit

A full-stack campus bus fleet management and real-time tracking platform built for **Arka Jain University, Jamshedpur, Jharkhand**.

AJU Smart Transit provides dedicated portals for **Admins/Dispatchers, Drivers, and Students**, featuring live Google Maps tracking, QR-based boarding attendance, emergency SOS alerts, and real-time notifications.

## ✨ Features

### Admin & Dispatcher Portal

- Dashboard with live statistics for buses, routes, drivers, and trips.
- Live fleet tracking using Google Maps.
- Street and Satellite map views.
- Driver account creation and bus/route assignments.
- Fleet and route management.
- Student and staff registration approvals.
- Emergency SOS monitoring and broadcast notifications.

### Student Portal

- Live bus tracking with estimated arrival times (ETA).
- Digital QR-based bus pass.
- Recent boarding history.
- Notifications and complaint submission.
- Profile and transportation status management.

### Driver Portal

- Assigned route and stop information.
- QR scanner for student boarding verification.
- Duplicate scan prevention.
- Trip history.
- Emergency SOS alerts.

## 🛠️ Tech Stack

| Category       | Technologies                 |
| -------------- | ---------------------------- |
| Frontend       | React.js, Vite, Tailwind CSS |
| Routing        | React Router                 |
| UI             | Lucide Icons                 |
| Maps           | Google Maps JavaScript API   |
| Realtime       | Socket.IO                    |
| QR System      | qrcode.react, html5-qrcode   |
| Backend        | Node.js, Express.js          |
| Database       | Supabase, PostgreSQL         |
| Authentication | Supabase Auth                |

## 📂 Project Structure

```text
aju-smart-transit/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── context/
│   │   ├── dashboards/
│   │   ├── layouts/
│   │   ├── maps/
│   │   ├── pages/
│   │   ├── routes/
│   │   └── services/
│   ├── index.html
│   └── package.json
└── .gitignore
```

## 🚀 Getting Started

### 1. Clone Repository

```bash
git clone https://github.com/ankitraj2707/aju-smart-transit.git
cd aju-smart-transit
```

### 2. Database Setup

- Create a Supabase project.
- Configure the required database tables.
- Set up Supabase Authentication.
- Run the required SQL schemas.

### 3. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
NODE_ENV=development
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
CORS_ORIGIN=http://localhost:5173
QR_PASS_SECRET=your_random_qr_signing_secret
```

Start backend:

```bash
npm run dev
```

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

Start frontend:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## 🔐 Security

- Never commit `.env` files or private credentials.
- Restrict Google Maps API keys using HTTP referrer restrictions.
- Use secure authentication and role-based authorization.
- Keep service role keys strictly on the backend.

## 📍 Key Map Locations

- **Arka Jain University Campus:** Jamshedpur, Jharkhand.
- **Gamharia:** 312/A, opposite Kerala Public School, Mohanpur.

## 🌟 Future Enhancements

- AI-powered bus arrival predictions.
- Push notifications for delays.
- Smart route optimization.
- Advanced transportation analytics.
- Multi-campus transportation support.

## 👨‍💻 Developer

**Ankit Raj**

B.Tech Computer Science & Engineering  
Arka Jain University

- GitHub: https://github.com/ankitraj2707
- LinkedIn: https://linkedin.com/in/ankitraj2707
- Portfolio: https://ankitraj2707.vercel.app/

## 📄 License

Developed for educational and development purposes at Arka Jain University.

---

<p align="center">
  <b>🚌 AJU Smart Transit – Making Campus Transportation Smarter!</b>
  <br/>
  Built with ❤️ by Ankit Raj
</p>
