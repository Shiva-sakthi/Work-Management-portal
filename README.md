# 🏢 Work Management Portal (PulseWork EMS)

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) workforce operations, employee self-service, and annual performance recognition platform built with **Tailwind CSS**, **Recharts**, and **Lucide React**.

Designed to bridge effortless employee onboarding with executive-level organizational visibility, the platform replaces fragmented HR spreadsheets with a domain-routed dual-portal workspace.

---

## ⚙️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| 🎨 **Frontend** | React 18, React Router v6, Vite, Tailwind CSS v4, Recharts, Lucide Icons |
| 🚀 **Backend** | Node.js, Express.js (REST API) |
| 🗄️ **Database** | MongoDB with Mongoose ODM |
| 🔐 **Security & Auth** | JSON Web Tokens (JWT), `bcryptjs` password hashing, role & approval middleware |

---

## ✨ How It Works & Key Capabilities

### 1. 🧭 Domain-Aware Authentication & Portal Rerouting
Instead of maintaining separate login pages, a single identity gateway inspects the user's email domain in real time and automatically routes them to the appropriate workspace:
- **Executive / Admin Domains**: Administrative and leadership domains automatically route into the **Admin Command Console**, protected by an authorization key during new admin onboarding.
- **Employee & Department Domains**: Standard team and department subdomains route into the **Employee Workspace Portal** and automatically infer the member's department during registration.
- **Interactive Entry Showcase**: Features a live product preview panel on the entry page showcasing the Domain Router matrix, Annual Awards standings, and 3-Lane Support Desk.

### 2. 🛡️ Onboarding Approval Gate
- New employees complete a lightweight sign-up so onboarding takes under a minute.
- Newly registered accounts enter an **Admin Verification Queue**, displaying a real-time multi-step onboarding status tracker until reviewed.
- Once approved by an administrator, the employee is automatically issued a sequential Employee ID (`EMP-YYYY-NNN`) and gains full access to the Employee Portal.

### 3. 👤 Employee Workspace Portal
- **Asymmetric Bento Overview**: Displays animated SVG radial gauges for the employee's live **Pulse Score** and **Profile Readiness %**, annual leaderboard standing, verified hours, and monthly impact trends.
- **Self-Service Profile Builder**: Employees can add and maintain their full professional profile—bio, contact details, residential address, skills tags, certifications, education history, emergency contacts, portfolio/GitHub/LinkedIn links, and masked payroll metadata—watching their completeness gauge update in real time.
- **Work Contributions & Performance Analytics**: Members submit completed deliverables (with category, hours logged, impact estimate, and deliverable links) and track **Admin verification status** alongside a **KPI Skill Radar** and **Category Impact Bar Chart**.
- **Company Announcements**: Pinned and department-targeted company notices published by leadership appear immediately with read and acknowledgement tracking.

### 4. 💬 Structured 3-Lane Resolution Desk (Queries • Permissions • Complaints)
A unified, SLA-tracked communication desk connecting employees directly with company administrators:
- **Queries**: Payroll, benefits, HR policy, IT access, and project clarity questions.
- **Permissions**: Leave, Work-From-Home, Half-Day, and Shift Swap requests with structured start/end dates and duration tracking.
- **Complaints**: Workplace, hardware, facility, or escalation reports featuring priority tagging and an optional **Confidential Executive Grievance** flag.
- Every submission receives a unique ticket ID (`TKT-YYYY-NNN`), status lifecycle (`Open` → `In Review` → `Approved / Resolved / Rejected`), and a real-time two-way reply thread.

### 5. 📊 Admin Command Console & Company Growth Studio
- **Executive Overview**: Live workforce headcount, inline pending onboarding approval cards (1-click Approve/Reject), quarterly revenue and YoY growth charts, department performance averages, and open desk alerts.
- **Employee Directory & Slide-Over Inspector**: Search and filter across all employees, inspect self-reported profiles, update designations, departments, salary bands, work modes, or onboard approved employees directly via slide-over drawers.
- **Work Verification & KPI Grading Studio**: Review submitted employee deliverables with a quality score slider (`0–100`) and feedback notes, plus submit structured KPI evaluations across **Quality**, **Velocity**, **Collaboration**, **Ownership**, and **Innovation**.
- **Company Growth Analytics**: Track and log quarterly company metrics—revenue (`$M`), YoY growth (`%`), actual vs. target headcount, productivity index, client satisfaction (`CSAT %`), and strategic milestones.
- **Broadcasts & Domain Settings**: Publish pinned or department-scoped announcements and dynamically manage admin/employee domain routing rules.

### 6. 🏆 Annual Top-Performer Recognition & Stepped Podium (Shared Portal)
Both the Employee and Admin portals feature an interactive **Annual Recognition & Hall of Excellence** view switchable by year (`2024`, `2025`, `2026`):
- **Transparent Composite Scoring**: Combines **Admin KPI Evaluations (65%)**, **Verified Work Quality (20%)**, and **Verified Impact Volume (15%)**.
- **Stepped Podium Stage**: Highlights the top 3 annual performers (`Employee of the Year`, `Gold Excellence`, and `Impact Pacesetter`) with individual score gauges, verified deliverable counts, and leadership commendations.
- **Role-Specific Insights**: Employees view a personal standing card showing their rank, percentile tier, and exact point gap to the Top 3 podium; Admins can recalculate scores, customize headlines, and publish official annual awards across the company with a celebration broadcast.

---

## 🎯 User Experience Highlights

- **Dual Portal Visual Identity**: Distinct high-contrast themes differentiate the **Employee Workspace** (Forest-Teal rail) from the **Admin Console** (Obsidian-Cobalt rail) against a clean analytical canvas.
- **Quick Jump Command Palette (`Ctrl+K` / `⌘K`)**: Instant keyboard navigation across any portal section.
- **Live Action Center**: Header notification popover surfacing pending onboarding approvals, unacknowledged notices, and open support tickets.
- **Slide-Over Inspector Drawers**: Non-disruptive right-hand drawers for inspecting employees, logging work, verifying deliverables, and grading performance.

---

## 🗂️ Project Architecture

```text
work-management-portal/
├── client/                         # React + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── components/shared/      # PortalLayout, AnnualRecognitionBoard, RadialRing, SlideOverDrawer, Avatar, Badge
│   │   ├── context/                # AuthContext, ToastContext
│   │   ├── pages/
│   │   │   ├── AuthPortalPage.jsx  # Domain-aware Sign In / Sign Up & product showcase
│   │   │   ├── PendingApprovalPage.jsx
│   │   │   ├── employee/           # Overview, Profile Builder, Work & Performance, Tickets, Announcements
│   │   │   └── admin/              # Executive Overview, Employees, Work & Grading, Growth, Tickets, Broadcasts
│   │   └── services/api.js         # Authenticated REST API client
│   └── vite.config.js
│
└── server/                         # Node.js + Express + Mongoose Backend
    ├── src/
    │   ├── config/                 # Database connection & real-time email domain router
    │   ├── middleware/             # JWT authentication, approval gate, and admin authorization
    │   ├── models/                 # User, WorkRecord, PerformanceReview, Announcement, Ticket, CompanyMetric, CompanySettings
    │   ├── routes/                 # Modular auth, employee, admin, and shared leaderboard endpoints
    │   └── utils/                  # Weighted annual performance engine & ID generators
    └── tests/                      # Automated integration test suite
```
