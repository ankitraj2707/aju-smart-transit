🚌 AJU Smart Transit

Smart Campus Bus Tracking & Transportation Management System

AJU Smart Transit is a web-based smart transportation platform designed to modernize campus commuting at Arka Jain University (AJU). It aims to make university transportation more accessible, efficient, and transparent through real-time bus tracking, interactive maps, and centralized transportation management.

The platform connects students and transportation administrators through a unified digital system, helping improve the overall campus commuting experience.

---

✨ Key Features

- 🗺️ Live Bus Tracking – Track bus locations through an interactive map.
- 📍 Location Services – Display geographical locations using map integrations.
- 👨‍🎓 Student Portal – Access transportation-related information.
- 🛠️ Admin Dashboard – Manage and monitor transportation operations.
- 📊 Analytics & Insights – Visualize transportation-related data.
- 🔐 Authentication – Secure user access and account management.
- 📱 Responsive Interface – Designed for desktop, tablet, and mobile screens.
- 🎫 QR Code Integration – QR code generation and scanning support.
- ⚡ Real-Time Communication – Socket.IO integration for real-time updates.

🛠️ Tech Stack

Frontend

- React.js
- Vite
- Tailwind CSS
- React Router
- Lucide React
- Recharts
- Leaflet
- Google Maps API

Backend

- Node.js
- Express.js
- Socket.IO
- REST APIs
- Joi Validation
- Helmet
- Morgan

Database & Services

- Supabase
- PostgreSQL
- Supabase Authentication
- Google Maps API

🏗️ Project Architecture

AJU-SMART-TRANSIT/
│
├── backend/
│   ├── src/
│   │   └── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env
│
├── database/
│   └── migrations/
│
├── .gitignore
└── README.md

⚙️ Getting Started

Follow these instructions to run the project locally.

1. Clone the Repository

git clone https://github.com/ankitraj2707/aju-smart-transit.git

cd aju-smart-transit

2. Setup Frontend

cd frontend
npm install

Create a ".env" file inside the frontend directory:

VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key

Start the frontend:

npm run dev

3. Setup Backend

Open another terminal:

cd backend
npm install

Create a ".env" file inside the backend directory:

PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key

Start the backend:

npm run dev

For production:

npm start

4. Access the Application

Open the local development URL displayed by Vite in your browser.

The backend runs on the configured port (5000 by default).

🔑 Environment Configuration

Before running the application, configure:

Service| Requirement
Supabase| Project URL and API key
Google Maps| Google Maps API key
Node.js| Installed runtime
npm| Package manager

Important: Never commit ".env" files, API secrets, or private credentials to GitHub.

🎯 Project Objectives

1. Digitize the university's transportation ecosystem.
2. Improve visibility into campus bus operations.
3. Make transportation information easily accessible to students.
4. Simplify transportation administration.
5. Build a scalable and reliable campus mobility solution.

🚀 Future Enhancements

- AI-powered arrival time predictions.
- Push notifications for bus arrivals and delays.
- Smart route optimization.
- Driver-specific dashboard.
- Automated attendance using QR codes.
- Advanced transportation analytics.
- Multi-campus transportation support.

👨‍💻 Developer

Ankit Raj

B.Tech Computer Science & Engineering
Arka Jain University

- GitHub: https://github.com/ankitraj2707
- LinkedIn: https://linkedin.com/in/ankitraj2707
- Portfolio: https://ankitraj2707.vercel.app/

🤝 Contributing

Contributions, suggestions, and feature requests are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

📄 License

This project is currently available for educational and development purposes. A formal license can be added when selected.

---

<p align="center">
  <b>🚌 AJU Smart Transit – Making Campus Transportation Smarter!</b>
  <br/>
  Built with ❤️ by Ankit Raj
</p>