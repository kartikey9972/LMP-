# ApexLMS - Production Learning Management System Portal

An end-to-end Learning Management System engineered around the three core operational outcomes:
1. **Students** know *what to learn next*.
2. **Teachers** know *who needs help*.
3. **Admins** know *what is happening across the platform*.

---

## 🚀 Instant Test (Zero Setup Required)

You can test the entire application right now without installing Node, Docker, or PostgreSQL:

1. Double-click or open **[`app/index.html`](./app/index.html)** in any modern web browser (Google Chrome, Microsoft Edge, Firefox).
2. **Switch Roles** using the top-left dropdown:
   - **👨‍🎓 Student Mode (Alex Rivera)**: See the *"Next Action Item"* banner, watch a simulated video with timestamp auto-save, scroll through a PDF with page-reading verification, submit an assignment, complete an auto-graded quiz, and unlock your verifiable **Completion Certificate**.
   - **👩‍🏫 Teacher Mode (Prof. Sarah Jenkins)**: Open the **At-Risk Student Triage** (identifies students with score < 60% or inactive > 5 days), access the **Grading Queue**, and grade submitted PDFs with scores and constructive feedback.
   - **🛡️ Admin Mode (System Administrator)**: Inspect system-wide KPIs (DAU, completion rates, grading turnaround), manage user accounts and roles, and review the live **Security Audit Trail**.

---

## 📁 Project Architecture

```
lms-portal/
├── app/                         # Interactive, zero-dependency browser application
│   ├── index.html               # Main SPA shell with role selector & viewport
│   ├── styles.css               # Modern Tailwind-inspired design system
│   ├── app.js                   # Application state manager & localStorage persistence
│   ├── student-portal.js        # Student dashboard, video player, PDF reader, quiz engine, certs
│   ├── teacher-portal.js        # At-risk student triage, grading queue, rubric feedback
│   └── admin-portal.js          # Platform metrics, role governance, audit logs
│
├── prisma/
│   └── schema.prisma            # Production PostgreSQL relational schema
│
├── data/
│   └── seed-data.json           # Realistic sample courses, modules, lessons, and users
│
├── server/                      # Production backend TypeScript services
│   ├── auth.ts                  # Server-side RBAC guards (requireRole, requireStudent, etc.)
│   ├── courses.ts               # Course, module, and lesson hierarchy CRUD
│   ├── progress.ts              # Video playhead resume, PDF scroll tracking, auto-certification
│   └── quizzes.ts               # Tamper-proof server-side MCQ auto-grader
│
└── README.md
```

---

## 🛠️ Production Setup (PostgreSQL + Prisma)

When you are ready to connect to a live cloud database (e.g. Supabase or Neon):

### 1. Install Dependencies
```bash
npm install @prisma/client
npm install -D prisma typescript @types/node
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/lms_db?schema=public"
```

### 3. Run Database Migrations
```bash
npx prisma migrate dev --name init
```

### 4. Explore the Database GUI
```bash
npx prisma studio
```

---

## 🎯 How Key Features Work

### 1. Student: "What to learn next?"
- The system checks `Enrollment.progressPercent` and queries the earliest uncompleted mandatory lesson.
- It displays a prominent **"Resume Learning"** button directly to that lesson.
- Video playhead seconds and PDF pages read are continuously saved.

### 2. Teacher: "Who needs help?"
- An automated query flags any student where `score < 60%` OR `lastActiveAt > 5 days ago`.
- Shows actionable context (e.g., *"Score 45% on Module 1 - Inactive for 6 days"*).
- One-click intervention allows the teacher to send a targeted check-in message.

### 3. Admin: "What is happening?"
- Daily Active Users (DAU), completion percentages, and median teacher response times are aggregated in real-time.
- An immutable `AuditLog` captures role elevations, course publication events, and grading submissions.
