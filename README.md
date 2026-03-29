# ![ResolVia Banner](public/assets/banner.png)

<div align="center">
  <h3><b>ResolVia — AI-Powered Complaint Intelligence Platform</b></h3>
  <p><i>Transforming raw feedback into actionable insights with cutting-edge AI technology.</i></p>
  
  <p>
    <img src="https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-7.0-646CFF?logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Firebase-12.7-FFCA28?logo=firebase&logoColor=white" alt="Firebase" />
    <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License MIT" />
  </p>
</div>

---

## 🚀 Overview

**ResolVia** is a next-generation complaint management system designed for modern organizations. Built with a focus on **AI-driven intelligence**, it automates the entire lifecycle of a complaint—from multi-channel collection and sentiment analysis to intelligent routing and automated empathetic responses.

Whether you're a government agency, an educational institution, or a large-scale enterprise, ResolVia helps you build trust and resolve issues **10x faster** through intelligent automation.

---

## ✨ Key Features

### 🤖 AI-Powered Analysis
- **Sentiment Detection**: Automatically gauge the tone and emotional state of the complainant.
- **Urgency Scoring**: Prioritize critical issues using machine learning models.
- **Auto-Categorization**: Intelligent classification of complaints to ensure they reach the right experts.
- **Smart Auto-Replies**: Context-aware, AI-generated responses that maintain a professional and empathetic tone.

### 📊 Advanced Visualization
- **Real-time Analytics**: Interactive dashboards powered by **Chart.js**.
- **Trend Identification**: Discover recurring patterns and systemic issues across departments.
- **Heatmaps**: Visualize complaint density across different organizational units.

### 🏢 Multi-Level Dashboards
- **User Portal**: Seamless complaint submission and real-time status tracking.
- **Manager Dashboard**: Streamlined issue handling with AI-assisted resolution tools.
- **Admin Command Center**: High-level organization intelligence and system oversight.

---

## 🛠️ Tech Stack

- **Frontend**: [React 19](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **State Management**: React Hooks & Context API
- **Backend-as-a-Service**: [Firebase](https://firebase.google.com/) (Firestore, Auth, Functions)
- **Data Visualization**: [Chart.js](https://www.chartjs.org/) & [react-chartjs-2](https://react-chartjs-2.js.org/)
- **UI Architecture**: Custom Design System with **Glassmorphism** and **Fluid Gradients**.

---

## 📁 Project Structure

```text
ai-complaint-analyzer/
├── src/
│   ├── auth/           # Login, Register, & OAuth logic
│   ├── components/     # Reusable UI components
│   ├── pages/          # Dashboard (Admin, Manager, User) & Home
│   ├── assets/         # Images, Logos, & Static assets
│   └── App.jsx         # Routing & Main Entry Point
├── backend/            # Backend scripts & configurations
├── functions/          # Firebase Cloud Functions
├── firebase.json       # Firebase configuration
└── package.json        # Dependencies & Scripts
```

---

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation
1. **Clone the repository**:
   ```bash
   git clone https://github.com/Tripadh/Resolvi.git
   cd Resolvi
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Setup**:
   Create a `.env` file in the root directory and add your Firebase credentials:
   ```env
   VITE_FIREBASE_API_KEY=your_key
   VITE_FIREBASE_AUTH_DOMAIN=your_domain
   VITE_FIREBASE_PROJECT_ID=your_id
   ```

4. **Run Locally**:
   ```bash
   npm run dev
   ```

---

## 🔒 Security & Compliance
ResolVia is built with enterprise-grade security standards:
- **AES-256 Encryption** for sensitive data.
- **Role-Based Access Control (RBAC)** ensures data privacy across roles.
- Designed for compatibility with **GDPR** and **SOC 2** standards.

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <p>Built with ❤️ by the ResolVia Team</p>
  <p><i>Turning complaints into opportunities for growth.</i></p>
</div>
