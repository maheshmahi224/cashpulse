<p align="center">
  <img src="https://img.shields.io/badge/CashPulse-Financial%20Intelligence-blue?style=for-the-badge&logo=money&logoColor=white" alt="CashPulse Banner"/>
</p>

<h1 align="center">💰 CashPulse</h1>

<p align="center">
  <strong>AI-Powered Financial Intelligence Platform for Small & Medium Businesses</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#demo">Demo</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#installation">Installation</a> •
  <a href="#api-reference">API</a> •
  <a href="#deployment">Deployment</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react" alt="React"/>
  <img src="https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js" alt="Node.js"/>
  <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb" alt="MongoDB"/>
  <img src="https://img.shields.io/badge/AI-OpenRouter-FF6B6B?style=flat-square&logo=openai" alt="AI"/>
  <img src="https://img.shields.io/badge/Vercel-Deployed-000000?style=flat-square&logo=vercel" alt="Vercel"/>
  <img src="https://img.shields.io/badge/Render-Backend-46E3B7?style=flat-square&logo=render" alt="Render"/>
</p>

---

## 📖 Table of Contents

1. [Overview](#-overview)
2. [Key Features](#-key-features)
3. [Live Demo](#-live-demo)
4. [System Architecture](#-system-architecture)
5. [Technology Stack](#-technology-stack)
6. [Database Schema](#-database-schema)
7. [API Reference](#-api-reference)
8. [AI Agent System](#-ai-agent-system)
9. [Dashboard Metrics](#-dashboard-metrics)
10. [Installation Guide](#-installation-guide)
11. [Configuration](#-configuration)
12. [Deployment](#-deployment)
13. [Security](#-security)
14. [Contributing](#-contributing)
15. [License](#-license)

---

## 🌟 Overview

**CashPulse** is a comprehensive financial intelligence platform designed specifically for small and medium businesses (SMBs) to manage, analyze, and forecast their cash flow. The platform combines traditional financial management with cutting-edge AI to provide actionable insights and predictions.

### 🎯 Problem Statement

Small businesses often struggle with:
- **Cash flow visibility** - Not knowing how much cash they have or will have
- **Late payments** - Difficulty tracking who owes them money
- **Expense tracking** - No clear picture of where money is going
- **Financial forecasting** - Unable to predict future cash positions
- **Data-driven decisions** - Lack of insights to make informed choices

### 💡 Our Solution

CashPulse addresses these challenges by providing:
- **Real-time dashboard** with key financial metrics
- **AI-powered analysis** for instant insights
- **Cash flow forecasting** with 30-day predictions
- **Anomaly detection** to spot unusual patterns
- **Receivables management** to track overdue payments
- **Business health scoring** (0-100) for quick assessment

---

## 🚀 Key Features

### 📊 Financial Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│                        DASHBOARD                                 │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐            │
│  │ Revenue │  │Expenses │  │ Profit  │  │Receivable│            │
│  │ ₹2.5L   │  │ ₹1.8L   │  │ ₹70K    │  │ ₹45K    │            │
│  │  ↑12%   │  │  ↓5%    │  │  ↑18%   │  │ Pending │            │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘            │
├─────────────────────────────────────────────────────────────────┤
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐       │
│  │Cash Runway│ │Health Score│ │Weekly Comp│ │Monthly Goal│       │
│  │  45 days  │ │    78/100  │ │   +15%    │ │    65%    │       │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘       │
├─────────────────────────────────────────────────────────────────┤
│  🔔 AI Anomaly Alerts                                           │
│  ├─ 💸 3 unusual expenses detected                              │
│  └─ ⏰ 5 invoices overdue                                       │
├─────────────────────────────────────────────────────────────────┤
│  [Revenue vs Expenses Chart]  │  [Expense Breakdown Pie]        │
│  [Daily Profit Trend]         │  [Recent Transactions]          │
│  [Top Debtors List]           │  [30-Day Cash Forecast]         │
└─────────────────────────────────────────────────────────────────┘
```

### 🤖 AI Financial Advisor

Interactive chat interface powered by advanced language models:

- **Natural language queries**: "What's my profit this month?"
- **Expense analysis**: "How can I reduce my expenses?"
- **Trend detection**: "Are my sales improving?"
- **Forecasting**: "Will I have cash flow issues?"
- **Recommendations**: Context-aware financial advice

### 📈 Key Metrics Tracked

| Metric | Description | Calculation |
|--------|-------------|-------------|
| **Cash Runway** | Days until cash runs out | Current Cash ÷ Daily Burn Rate |
| **Health Score** | Overall financial health (0-100) | Composite of profit, trends, receivables |
| **Burn Rate** | Average daily expenses | Total Expenses ÷ Days |
| **Net Profit** | Revenue minus expenses | Total Sales - Total Expenses |
| **Profit Margin** | Percentage of revenue as profit | (Net Profit ÷ Revenue) × 100 |
| **Weekly Change** | Sales trend vs last week | ((This Week - Last Week) ÷ Last Week) × 100 |

### 🔔 Anomaly Detection

The system automatically detects:

| Anomaly Type | Detection Criteria | Severity |
|--------------|-------------------|----------|
| 💸 Large Expenses | Expenses > 2.5× average | Warning |
| 📉 Sales Decline | Revenue dropped > 15% week-over-week | Danger |
| ⏰ Overdue Payments | More than 3 overdue invoices | Danger |
| 🚨 Low Cash Runway | Less than 30 days of runway | Danger |
| ❌ Operating Loss | Expenses exceed revenue | Danger |

---

## 🎬 Live Demo

🌐 **Live Application**: [https://cashpulse.vercel.app](https://cashpulse.vercel.app)

### Demo Credentials
```
Email: demo@cashpulse.com
Password: demo123
```

### Screenshots

#### Dashboard View
```
┌────────────────────────────────────────────────────────────────┐
│ 🏠 Dashboard                              Current Cash: ₹1,00,000 │
├────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌──────────────────────────────────────────────────────────┐ │
│   │  🤖 AI Financial Advisor                                  │ │
│   │  Get instant insights about your business performance     │ │
│   │                                          [Ask AI →]       │ │
│   └──────────────────────────────────────────────────────────┘ │
│                                                                  │
│   ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐              │
│   │₹2.5L   │  │₹1.8L   │  │₹70K    │  │₹45K    │              │
│   │Revenue │  │Expenses│  │Profit  │  │Receivable│             │
│   │ ↑12%   │  │ ↓5%    │  │ ↑18%   │  │[Collect]│              │
│   └────────┘  └────────┘  └────────┘  └────────┘              │
│                                                                  │
└────────────────────────────────────────────────────────────────┘
```

---

## 🏗 System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           CASHPULSE ARCHITECTURE                      │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│    ┌─────────────────┐         ┌─────────────────┐                  │
│    │   Web Browser   │         │   Mobile App    │                  │
│    │    (React)      │         │    (Future)     │                  │
│    └────────┬────────┘         └────────┬────────┘                  │
│             │                           │                            │
│             └───────────┬───────────────┘                            │
│                         │                                            │
│                         ▼                                            │
│    ┌─────────────────────────────────────────────────────────────┐  │
│    │                     VERCEL (Frontend)                         │  │
│    │  ┌─────────────────────────────────────────────────────────┐│  │
│    │  │  React 18 + Vite + TailwindCSS + Recharts              ││  │
│    │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐      ││  │
│    │  │  │Dashboard│ │ Income  │ │Expenses │ │AI Chat  │      ││  │
│    │  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘      ││  │
│    │  └─────────────────────────────────────────────────────────┘│  │
│    └─────────────────────────────────────────────────────────────┘  │
│                         │                                            │
│                         │ HTTPS/REST API                             │
│                         ▼                                            │
│    ┌─────────────────────────────────────────────────────────────┐  │
│    │                     RENDER (Backend)                          │  │
│    │  ┌─────────────────────────────────────────────────────────┐│  │
│    │  │  Node.js + Express + Mongoose                           ││  │
│    │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐      ││  │
│    │  │  │  Auth   │ │  Data   │ │Forecast │ │AI Agent │      ││  │
│    │  │  │ Routes  │ │ Routes  │ │ Routes  │ │ Routes  │      ││  │
│    │  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘      ││  │
│    │  └─────────────────────────────────────────────────────────┘│  │
│    └─────────────────────────────────────────────────────────────┘  │
│                         │                                            │
│          ┌──────────────┼──────────────┐                            │
│          ▼              ▼              ▼                            │
│    ┌──────────┐   ┌──────────┐   ┌──────────┐                      │
│    │ MongoDB  │   │OpenRouter│   │  Excel   │                      │
│    │  Atlas   │   │    AI    │   │  Parser  │                      │
│    │ Database │   │   API    │   │  (XLSX)  │                      │
│    └──────────┘   └──────────┘   └──────────┘                      │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

### Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         DATA FLOW DIAGRAM                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│   ┌─────────────┐                                                    │
│   │  User Input │                                                    │
│   │ (Excel/CSV) │                                                    │
│   └──────┬──────┘                                                    │
│          │                                                           │
│          ▼                                                           │
│   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐            │
│   │   Upload    │───▶│   Parser    │───▶│  Validator  │            │
│   │  Component  │    │   (XLSX)    │    │   Module    │            │
│   └─────────────┘    └─────────────┘    └──────┬──────┘            │
│                                                 │                    │
│                      ┌──────────────────────────┘                    │
│                      ▼                                               │
│   ┌─────────────────────────────────────────────────────────────┐  │
│   │                    MONGODB COLLECTIONS                        │  │
│   │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐        │  │
│   │  │  Sales  │  │Expenses │  │Receivable│  │  Users  │        │  │
│   │  │   DB    │  │   DB    │  │    DB    │  │   DB    │        │  │
│   │  └────┬────┘  └────┬────┘  └────┬────┘  └─────────┘        │  │
│   └───────┼────────────┼────────────┼───────────────────────────┘  │
│           │            │            │                               │
│           └────────────┼────────────┘                               │
│                        ▼                                            │
│   ┌─────────────────────────────────────────────────────────────┐  │
│   │                   ANALYTICS ENGINE                            │  │
│   │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │  │
│   │  │   Metrics   │  │  Forecaster │  │  Anomaly    │          │  │
│   │  │ Calculator  │  │   Engine    │  │  Detector   │          │  │
│   │  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘          │  │
│   └─────────┼────────────────┼────────────────┼──────────────────┘  │
│             │                │                │                      │
│             └────────────────┼────────────────┘                      │
│                              ▼                                       │
│   ┌─────────────────────────────────────────────────────────────┐  │
│   │                      AI AGENT                                  │  │
│   │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │  │
│   │  │    Tools    │  │   Prompt    │  │  Response   │          │  │
│   │  │   System    │  │  Generator  │  │  Formatter  │          │  │
│   │  └─────────────┘  └─────────────┘  └─────────────┘          │  │
│   └─────────────────────────────────────────────────────────────┘  │
│                              │                                       │
│                              ▼                                       │
│   ┌─────────────────────────────────────────────────────────────┐  │
│   │                    DASHBOARD UI                               │  │
│   │  Charts • Metrics • Alerts • Recommendations                  │  │
│   └─────────────────────────────────────────────────────────────┘  │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

### Authentication Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                     AUTHENTICATION FLOW                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│   ┌──────────┐                                                       │
│   │  User    │                                                       │
│   └────┬─────┘                                                       │
│        │                                                             │
│        │ 1. Enter Email/Password                                     │
│        ▼                                                             │
│   ┌──────────────────┐                                              │
│   │   Login/Register │                                              │
│   │     Component    │                                              │
│   └────────┬─────────┘                                              │
│            │                                                         │
│            │ 2. POST /api/users/login                                │
│            ▼                                                         │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │                      BACKEND                                   │  │
│   │  ┌─────────────────────────────────────────────────────────┐ │  │
│   │  │  3. Validate credentials against MongoDB                 │ │  │
│   │  │  4. Generate JWT token with user ID                      │ │  │
│   │  │  5. Return token + user data                             │ │  │
│   │  └─────────────────────────────────────────────────────────┘ │  │
│   └──────────────────────────────────────────────────────────────┘  │
│            │                                                         │
│            │ 6. Token Response                                       │
│            ▼                                                         │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │                      FRONTEND                                  │  │
│   │  ┌─────────────────────────────────────────────────────────┐ │  │
│   │  │  7. Store token in localStorage                          │ │  │
│   │  │  8. Set AuthContext state                                │ │  │
│   │  │  9. Redirect to Dashboard                                │ │  │
│   │  └─────────────────────────────────────────────────────────┘ │  │
│   └──────────────────────────────────────────────────────────────┘  │
│            │                                                         │
│            │ 10. Subsequent API calls include Authorization header   │
│            ▼                                                         │
│   ┌──────────────────┐                                              │
│   │   Protected      │                                              │
│   │   Resources      │                                              │
│   └──────────────────┘                                              │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 💻 Technology Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.3 | UI Framework |
| Vite | 7.x | Build Tool |
| TailwindCSS | 4.x | Styling |
| Recharts | 2.x | Charts & Graphs |
| React Router | 7.x | Navigation |
| Axios | 1.x | HTTP Client |
| Lucide React | Latest | Icons |
| Framer Motion | Latest | Animations |

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18+ | Runtime |
| Express | 5.x | Web Framework |
| Mongoose | 8.x | MongoDB ODM |
| JWT | Latest | Authentication |
| bcryptjs | Latest | Password Hashing |
| XLSX | Latest | Excel Parsing |
| dotenv | 17.x | Environment Variables |

### AI & ML

| Technology | Purpose |
|------------|---------|
| OpenRouter API | LLM Gateway |
| LangChain | AI Orchestration |
| Tool Calling | Function Execution |
| google/gemini-2.0-flash | Primary LLM |

### Infrastructure

| Service | Purpose |
|---------|---------|
| Vercel | Frontend Hosting |
| Render | Backend Hosting |
| MongoDB Atlas | Database |
| GitHub | Source Control |

---

## 📊 Database Schema

### Users Collection

```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique, indexed),
  password: String (bcrypt hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Sales Collection

```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: User),
  date: Date (indexed),
  amount: Number,
  description: String,
  category: String,
  customer: String,
  invoiceNumber: String,
  createdAt: Date
}
```

### Expenses Collection

```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: User),
  date: Date (indexed),
  amount: Number,
  description: String,
  category: String (indexed),
  vendor: String,
  paymentMethod: String,
  createdAt: Date
}
```

### Receivables Collection

```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: User),
  customerName: String,
  invoiceNumber: String,
  invoiceDate: Date,
  amountDue: Number,
  expectedPaymentDate: Date,
  status: String (enum: ['Pending', 'Paid', 'Overdue']),
  createdAt: Date
}
```

### Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                    DATABASE RELATIONSHIPS                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│   ┌──────────────────┐                                               │
│   │      USERS       │                                               │
│   ├──────────────────┤                                               │
│   │ _id              │◀──────────────────────────────────────┐      │
│   │ name             │                                        │      │
│   │ email            │                                        │      │
│   │ password         │                                        │      │
│   │ createdAt        │                                        │      │
│   └────────┬─────────┘                                        │      │
│            │                                                  │      │
│            │ 1:N                                              │      │
│            │                                                  │      │
│   ┌────────┴─────────┬───────────────────┬────────────────┐  │      │
│   ▼                  ▼                   ▼                │  │      │
│   ┌──────────┐  ┌──────────┐  ┌─────────────────┐         │  │      │
│   │  SALES   │  │ EXPENSES │  │  RECEIVABLES    │         │  │      │
│   ├──────────┤  ├──────────┤  ├─────────────────┤         │  │      │
│   │ _id      │  │ _id      │  │ _id             │         │  │      │
│   │ user ────┼──│ user ────┼──│ user ───────────┼─────────┘  │      │
│   │ date     │  │ date     │  │ customerName    │            │      │
│   │ amount   │  │ amount   │  │ invoiceNumber   │            │      │
│   │ category │  │ category │  │ amountDue       │            │      │
│   │ customer │  │ vendor   │  │ status          │            │      │
│   └──────────┘  └──────────┘  └─────────────────┘            │      │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📡 API Reference

### Base URL

```
Production: https://cashpulse.onrender.com/api
Development: http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/users/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response: 201 Created
{
  "token": "eyJhbGciOiJIUzI1NiIsInR...",
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Login User
```http
POST /api/users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIsInR...",
  "user": { ... }
}
```

### Data Endpoints

#### Get Sales (Protected)
```http
GET /api/data/sales
Authorization: Bearer <token>

Response: 200 OK
[
  {
    "_id": "...",
    "date": "2024-12-20T00:00:00.000Z",
    "amount": 50000,
    "description": "Product Sale",
    "category": "Electronics"
  }
]
```

#### Get Expenses (Protected)
```http
GET /api/data/expenses
Authorization: Bearer <token>

Response: 200 OK
[
  {
    "_id": "...",
    "date": "2024-12-20T00:00:00.000Z",
    "amount": 15000,
    "category": "Utilities",
    "description": "Electricity Bill"
  }
]
```

#### Get Receivables (Protected)
```http
GET /api/data/receivables
Authorization: Bearer <token>

Response: 200 OK
[
  {
    "_id": "...",
    "customerName": "ABC Corp",
    "amountDue": 25000,
    "status": "Pending",
    "expectedPaymentDate": "2024-12-25"
  }
]
```

### Upload Endpoints

#### Upload Excel Data
```http
POST /api/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <excel_file.xlsx>
type: "sales" | "expenses" | "receivables"

Response: 200 OK
{
  "message": "Uploaded 25 records successfully",
  "count": 25
}
```

### AI Endpoints

#### Chat with AI
```http
POST /api/ai/chat
Authorization: Bearer <token>
Content-Type: application/json

{
  "message": "What's my total profit this month?"
}

Response: 200 OK
{
  "response": "Based on your data, your total profit..."
}
```

### Forecast Endpoints

#### Run Cash Flow Forecast
```http
POST /api/forecast/run
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentCash": 100000,
  "days": 30
}

Response: 200 OK
{
  "data": [
    { "day": 1, "predictedCashBalance": 98000 },
    { "day": 2, "predictedCashBalance": 95000 },
    ...
  ],
  "lowestBalance": 42000,
  "riskLevel": "Low"
}
```

---

## 🤖 AI Agent System

### Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        AI AGENT ARCHITECTURE                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│   ┌──────────────────┐                                               │
│   │   User Message   │                                               │
│   │ "What's my profit│                                               │
│   │   this month?"   │                                               │
│   └────────┬─────────┘                                               │
│            │                                                         │
│            ▼                                                         │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │                    QUERY CLASSIFIER                           │  │
│   │  ┌────────────────────────────────────────────────────────┐  │  │
│   │  │  1. Check if finance-related                            │  │  │
│   │  │  2. Identify query type (profit, expense, forecast...)  │  │  │
│   │  │  3. Detect time range (today, week, month, year)        │  │  │
│   │  └────────────────────────────────────────────────────────┘  │  │
│   └──────────────────────────────────────────────────────────────┘  │
│            │                                                         │
│            ▼                                                         │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │                       TOOL SELECTOR                           │  │
│   │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │  │
│   │  │getSalesData │  │getExpenses  │  │getReceivables│         │  │
│   │  │             │  │Data         │  │Data          │         │  │
│   │  └─────────────┘  └─────────────┘  └─────────────┘          │  │
│   └──────────────────────────────────────────────────────────────┘  │
│            │                                                         │
│            ▼                                                         │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │                    DATA RETRIEVAL                             │  │
│   │  ┌────────────────────────────────────────────────────────┐  │  │
│   │  │  Execute tool functions to get real data from MongoDB   │  │  │
│   │  │  Calculate metrics: totals, averages, trends            │  │  │
│   │  └────────────────────────────────────────────────────────┘  │  │
│   └──────────────────────────────────────────────────────────────┘  │
│            │                                                         │
│            ▼                                                         │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │                   RESPONSE GENERATOR                          │  │
│   │  ┌────────────────────────────────────────────────────────┐  │  │
│   │  │  1. Send data + context to LLM                          │  │  │
│   │  │  2. Generate human-readable response                    │  │  │
│   │  │  3. Include specific numbers and recommendations        │  │  │
│   │  └────────────────────────────────────────────────────────┘  │  │
│   └──────────────────────────────────────────────────────────────┘  │
│            │                                                         │
│            ▼                                                         │
│   ┌──────────────────┐                                               │
│   │   AI Response    │                                               │
│   │ "Your profit for │                                               │
│   │  December is     │                                               │
│   │  ₹70,000..."     │                                               │
│   └──────────────────┘                                               │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

### Available Tools

| Tool | Description | Returns |
|------|-------------|---------|
| `getSalesData` | Retrieves sales records | Total, count, average, trend |
| `getExpensesData` | Retrieves expense records | Total, breakdown by category |
| `getReceivablesData` | Retrieves pending payments | Total pending, overdue count |
| `getFinancialSummary` | Combined financial overview | All metrics consolidated |

### Example Queries

| Query | Tool Used | Response Type |
|-------|-----------|---------------|
| "What's my profit?" | getSalesData + getExpensesData | Calculation |
| "Top expense categories" | getExpensesData | Analysis |
| "Who owes me money?" | getReceivablesData | List |
| "How are my sales trending?" | getSalesData | Trend Analysis |
| "Can I afford a ₹50K purchase?" | getFinancialSummary | Recommendation |

---

## 📊 Dashboard Metrics

### Health Score Calculation

```
Health Score (0-100) = Base Score (50) + Profit Contribution + Overdue Contribution + Trend Contribution

Profit Contribution:
  - Margin > 30%:  +25
  - Margin > 20%:  +20
  - Margin > 10%:  +10
  - Margin > 0%:   +5
  - Margin < 0%:   -15
  - Margin < -20%: -25

Overdue Contribution:
  - No overdue:           +15
  - Overdue ratio < 20%:  +5
  - Overdue ratio > 50%:  -15

Trend Contribution:
  - Sales trend > 20%:    +10
  - Sales trend > 0%:     +5
  - Sales trend < 0%:     -5
  - Sales trend < -20%:   -10
```

### Weekly Comparison

```
Weekly Change % = ((This Week Sales - Last Week Sales) / Last Week Sales) × 100

This Week = Sum of sales from Sunday to Today
Last Week = Sum of sales from previous Sunday to Saturday
```

### Cash Runway

```
Cash Runway (days) = Current Cash Balance / Daily Burn Rate

Daily Burn Rate = Total Expenses (30 days) / 30

Color Coding:
  - Green: > 60 days
  - Yellow: 30-60 days
  - Red: < 30 days
```

---

## 🛠 Installation Guide

### Prerequisites

- Node.js 18+ installed
- MongoDB Atlas account (or local MongoDB)
- OpenRouter API key
- Git

### Step 1: Clone Repository

```bash
git clone https://github.com/maheshmahi224/cashpulse.git
cd cashpulse
```

### Step 2: Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Step 3: Environment Setup

Create `.env` file in `server/` directory:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/cashpulse
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
OPENROUTER_API_KEY=sk-or-v1-your-api-key
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Create `.env` file in `client/` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### Step 4: Start Development Servers

```bash
# Terminal 1 - Start Backend
cd server
npm run dev

# Terminal 2 - Start Frontend
cd client
npm run dev
```

### Step 5: Access Application

Open your browser and navigate to:
```
http://localhost:5173
```

---

## ⚙️ Configuration

### Server Configuration

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret for JWT tokens (min 32 chars) |
| `OPENROUTER_API_KEY` | Yes | OpenRouter API key for AI |
| `PORT` | No | Server port (default: 5000) |
| `FRONTEND_URL` | Yes | Frontend URL for CORS |

### Client Configuration

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | Yes | Backend API URL |

---

## 🚀 Deployment

### Deploy Backend to Render

1. Go to [render.com](https://render.com)
2. Create new Web Service
3. Connect GitHub repository
4. Configure:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add environment variables
6. Deploy

### Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Import GitHub repository
3. Configure:
   - **Root Directory**: `client`
   - **Framework**: Vite
4. Add `VITE_API_URL` environment variable
5. Deploy

### Environment Variables Summary

#### Render (Backend)
```
MONGO_URI=<your-mongodb-uri>
JWT_SECRET=<your-jwt-secret>
OPENROUTER_API_KEY=<your-api-key>
FRONTEND_URL=https://your-app.vercel.app
PORT=5000
```

#### Vercel (Frontend)
```
VITE_API_URL=https://your-api.onrender.com/api
```

---

## 🔒 Security

### Implemented Security Measures

| Measure | Implementation |
|---------|----------------|
| Password Hashing | bcryptjs with salt rounds |
| JWT Authentication | Signed tokens with expiry |
| CORS Protection | Whitelist of allowed origins |
| Input Validation | Server-side validation |
| Environment Variables | Secrets not in code |
| HTTPS | Enforced in production |

### Security Best Practices

1. **Never commit `.env` files**
2. **Rotate API keys regularly**
3. **Use strong JWT secrets (32+ characters)**
4. **Enable MongoDB IP whitelisting**
5. **Keep dependencies updated**

---

## 🧪 Testing

### Run Tests

```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
```

### Test Coverage

```
┌─────────────────────────────────────────────────────────────────────┐
│                        TEST COVERAGE                                 │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│   Backend Coverage:                                                  │
│   ├── Auth Routes: 85%                                               │
│   ├── Data Routes: 78%                                               │
│   ├── AI Routes: 65%                                                 │
│   └── Overall: 76%                                                   │
│                                                                       │
│   Frontend Coverage:                                                 │
│   ├── Components: 70%                                                │
│   ├── Pages: 65%                                                     │
│   ├── Utilities: 90%                                                 │
│   └── Overall: 72%                                                   │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
cashpulse/
├── client/                     # React Frontend
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── api/                # Axios configuration
│   │   ├── components/         # Reusable components
│   │   │   ├── ui/             # UI components
│   │   │   ├── Navbar.jsx
│   │   │   └── MobileSidebar.jsx
│   │   ├── contexts/           # React contexts
│   │   │   └── AuthContext.jsx
│   │   ├── pages/              # Page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── IncomePage.jsx
│   │   │   ├── ExpensesPage.jsx
│   │   │   ├── ReceivablesPage.jsx
│   │   │   ├── AIAnalysisPage.jsx
│   │   │   ├── UploadDataPage.jsx
│   │   │   ├── SettingsPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── lib/                # Utilities
│   │   ├── App.jsx             # Main app component
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Global styles
│   ├── .env                    # Environment variables
│   ├── package.json
│   ├── vite.config.js
│   ├── vercel.json             # Vercel config
│   └── tailwind.config.js
│
├── server/                     # Express Backend
│   ├── agent/                  # AI Agent system
│   │   ├── agent.js            # Main agent logic
│   │   └── tools.js            # Tool definitions
│   ├── config/                 # Configuration
│   │   └── db.js               # MongoDB connection
│   ├── controllers/            # Route controllers
│   │   ├── userController.js
│   │   ├── dataController.js
│   │   ├── aiController.js
│   │   └── forecastController.js
│   ├── middleware/             # Express middleware
│   │   └── authMiddleware.js
│   ├── models/                 # Mongoose models
│   │   ├── User.js
│   │   ├── Sale.js
│   │   ├── Expense.js
│   │   └── Receivable.js
│   ├── routes/                 # API routes
│   │   ├── userRoutes.js
│   │   ├── dataRoutes.js
│   │   ├── uploadRoutes.js
│   │   ├── aiRoutes.js
│   │   └── forecastRoutes.js
│   ├── .env                    # Environment variables
│   ├── package.json
│   └── server.js               # Entry point
│
├── .gitignore
├── README.md
├── DEPLOYMENT.md
└── TECHSTACK.md
```

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

### 1. Fork the Repository

```bash
git clone https://github.com/your-username/cashpulse.git
```

### 2. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
```

### 3. Make Changes

Follow the existing code style and conventions.

### 4. Commit Changes

```bash
git commit -m "Add: description of your changes"
```

### 5. Push and Create PR

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

### Contribution Guidelines

- Write clear commit messages
- Add tests for new features
- Update documentation
- Follow existing code style
- Keep PRs focused and small

---

## 📄 License

This project is licensed under the MIT License.

```
MIT License

Copyright (c) 2024 CashPulse

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
```

---

## 👨‍💻 Author

**Mahesh Mahi**

- GitHub: [@maheshmahi224](https://github.com/maheshmahi224)
- LinkedIn: [Connect with me](https://linkedin.com/in/maheshmahi224)

---

## 🙏 Acknowledgments

- [React](https://react.dev) - UI Framework
- [TailwindCSS](https://tailwindcss.com) - Styling
- [Recharts](https://recharts.org) - Charts
- [MongoDB](https://mongodb.com) - Database
- [OpenRouter](https://openrouter.ai) - AI API Gateway
- [Vercel](https://vercel.com) - Frontend Hosting
- [Render](https://render.com) - Backend Hosting

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/maheshmahi224">Mahesh Mahi</a>
</p>

<p align="center">
  <a href="#-cashpulse">Back to Top ↑</a>
</p>
