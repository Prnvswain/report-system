# Setup Guide (Windows)

Because the project folder contains an apostrophe (`Pranav's`), use **Command Prompt** or double-click the batch files instead of some PowerShell wrappers.

## 1. Install dependencies

Double-click **`install.bat`** in the project root, or run in **cmd.exe**:

```bat
cd /d "E:\Pranav's TT project\teacher report system"
install.bat
```

## 2. Environment

```bat
copy .env.example .env
copy frontend\.env.local.example frontend\.env.local
```

Edit `.env` — set your MySQL password in `DATABASE_URL`.

## 3. MySQL database

In MySQL Workbench:

```sql
CREATE DATABASE teacher_report_db;
```

Then:

```bat
npx prisma db push
npm run db:seed
```

## 4. Run the app

Double-click **`dev.bat`**, or:

```bat
npm run dev
```

- **Frontend:** http://localhost:3000  
- **API:** http://localhost:4000/api  

## 5. Login

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@example.com | SuperAdmin@123 |
| Admin | Register at /signup | — |
| Teacher | Register at /signup | — |

Super Admin uses the normal **Login** page (no separate super-admin login).

## Troubleshooting

- **Emails:** Without `RESEND_API_KEY`, emails are logged to the backend console.
- **CORS/cookies:** Use `http://localhost:3000` for the frontend and `FRONTEND_URL` in `.env`.
- **Schedule import:** Create classes, subjects, and teachers first, then upload `sample-schedule.csv`.
