# ⚖️ Judiciary AI System

A fully automated, AI-powered judicial system designed to digitize and modernize legal court operations. Judiciary AI transitions the traditional court system—from physical paperwork to a secure, transparent, and highly efficient digital platform.

## 🌟 Key Features

The platform serves four primary roles through dedicated secure portals:

1. **🧑‍⚖️ Judges**: Review case details, analyze evidence, and receive AI-powered verdict suggestions based on historical data and legal precedents.
2. **🧑‍💼 Lawyers**: Register, view, and manage cases to represent their clients effectively.
3. **👥 Citizens (Plaintiffs/Accused)**: File new cases, track ongoing proceedings, and submit digital defense and evidentiary proofs. 
4. **🏢 Court Staff**: Manage administrative tasks and oversee digital summons and case statuses.

### 🧠 AI-Powered Decision Engine
The core of Judiciary AI includes an intelligent analysis engine (powered by Google Gemini) that analyzes the plaintiff's description against the accused's defense. It generates structured verdict suggestions, assigns a confidence percentage, and explicitly references relevant legal precedents to assist the judge in making informed decisions faster.

## 🛠️ Tech Stack

- **Frontend**: React.js, Vite, React Router, Vanilla CSS
- **Backend**: Python, FastAPI
- **Database**: SQLite (Development) / MySQL (Production), SQLAlchemy ORM
- **Authentication**: JWT (JSON Web Tokens), Role-Based Access Control (RBAC), Passlib/bcrypt
- **AI Integration**: Google Gemini API (with local mock-knowledge fallback)

## 📁 Repository Structure

- `/backend`: The FastAPI application, core database models, authentication logic, and the AI integration engine.
- `/frontend`: The React.js application containing the UI components and dedicated portals for each user role.

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- Python (3.9+)
- A Google Gemini API Key (optional but recommended for full AI functionality)

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Set up your `.env` file (see `.env.example`).
5. Run the server:
   ```bash
   uvicorn main:app --reload
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## 🔐 Security & Architecture
- **JWT Authentication**: Secure stateless API authentication storing tokens securely on the client.
- **RESTful API**: Fast and fully documented APIs generated automatically by FastAPI (accessible at `/docs`).
- **Data Integrity**: Relational mapping using SQLAlchemy ORM enforcing rigid data types and relationships between Users, Cases, Summons, and Evidence.

## 🤝 Contributing
Contributions are welcome! If you'd like to improve Judiciary AI, please fork the repository and create a pull request.
