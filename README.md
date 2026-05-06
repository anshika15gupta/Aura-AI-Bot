# 🌌 Aura-AI-Bot

> **The Future of Intelligent Conversation.** A sophisticated, enterprise-grade AI ecosystem blending a high-performance .NET 10 backend with a stunning, glassmorphic React frontend.

[![.NET 10](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet)](https://dotnet.microsoft.com/download)
[![React 18](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)](https://reactjs.org/)
[![Gemini AI](https://img.shields.io/badge/AI-Gemini_Pro-blue?logo=google-gemini)](https://deepmind.google/technologies/gemini/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Status: Production Ready](https://img.shields.io/badge/Status-Production_Ready-success)](#)

---

## 🎨 The Aura Experience

Aura-AI-Bot isn't just another chat interface. It's a meticulously crafted digital environment designed for clarity, speed, and elegance.

*   **Premium Glassmorphism UI**: A breath-taking dark theme with frosted-glass effects, vibrant gradients, and smooth micro-animations.
*   **Human-Centric Interaction**: Tuned for concise, direct, and human-like responses that skip the fluff and get straight to the point.
*   **Real-Time Streaming**: Leveraging Server-Sent Events (SSE) for a low-latency, "typing" experience that feels alive.
*   **Multi-Modal Architecture**: Foundationally built to handle text, images, and files seamlessly.

---

## 🚀 Key Features

### 🧠 Intelligence & Backend
- **Advanced Gemini Integration**: Powered by Google's Gemini models for state-of-the-art reasoning.
- **Context-Aware Memory**: Robust persistent storage of conversation histories with semantic continuity.
- **Identity & Security**: Secure JWT-based authentication with bcrypt password hashing.
- **Enterprise Architecture**: Clean, N-Layer architecture (.Api, .Services, .Data, .Core) for maximum maintainability.
- **Auto-Migrations**: Self-healing database logic that automatically handles schema updates on startup.

### 🎭 Interface & UX
- **Dynamic Responsive Design**: Flawless execution across ultra-wide monitors, tablets, and mobile devices.
- **Markdown Excellence**: Full support for code highlighting, tables, and rich text formatting.
- **Interactive Sidebar**: Easy management of multiple conversation threads with real-time search.
- **Voice & File Support**: Integrated components for voice input and multi-modal file attachments.

---

## 🛠 Tech Stack

| Component | Technology |
| :--- | :--- |
| **Backend** | .NET 10.0 Core Web API |
| **Frontend** | React 18, TypeScript, Vanilla CSS (Glassmorphism) |
| **Database** | SQLite (Production-ready via EF Core) |
| **AI Engine** | Google Gemini (via `Google.GenAI` SDK) |
| **Security** | JWT Bearer, Microsoft Identity Model |
| **Documentation** | Swagger / OpenAPI 3.0 |

---

## 🏗 Project Structure

```text
Aura-AI-Bot/
├── Aura-AI-Bot.Api/        # API Layer (Controllers, DI, Middleware)
├── Aura-AI-Bot.Core/       # Domain Layer (Entities, DTOs, Enums)
├── Aura-AI-Bot.Data/       # Data Layer (EF Core, Repositories, Migrations)
├── Aura-AI-Bot.Services/   # Service Layer (Business Logic, AI Integration)
└── ai-chat-web/            # Frontend (React, Styles, Components)
```

---

## 🚦 Getting Started

### Prerequisites
- [.NET 10.0 SDK](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/)
- [Git](https://git-scm.com/)

### 1. Clone & Configure
```bash
git clone https://github.com/your-username/Aura-AI-Bot.git
cd Aura-AI-Bot
```

Create a `.env` file in the root (use `.env.example` as a template):
```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-1.5-flash
JWT_SECRET=your_32_character_secret_here
```

### 2. Launch Backend
```bash
cd Aura-AI-Bot.Api
dotnet restore
dotnet run
```
*The API will be available at `http://localhost:5000` with Swagger docs at `/swagger`.*

### 3. Launch Frontend
```bash
cd ai-chat-web
npm install
npm start
```
*The UI will open automatically at `http://localhost:3000`.*

---

## 🔧 Configuration

The application can be further customized via `appsettings.json` or Environment Variables:

| Variable | Description |
| :--- | :--- |
| `Gemini:ApiKey` | Your Google Gemini API Key |
| `Gemini:Model` | The model alias to use (e.g., `gemini-1.5-flash`) |
| `Jwt:Secret` | Encryption key for auth tokens |
| `DefaultConnection` | SQLite connection string |

---

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<div align="center">
  <p>Built with 🌌 <b>Aura</b> for the modern web.</p>
</div>
