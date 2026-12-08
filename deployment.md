# Online Voting System --- Project & Deployment Documentation

## 1. Project Overview

The **Online Voting System** is a full-stack web application developed
as a learning project. It allows users to register and log in, view
elections, vote for candidates, and view election results according to
election rules. An administrator can manage elections, candidates,
registered users, and monitor voting activity.

The project is being developed with the goal of learning full-stack
development and later deploying the application using DevOps tools such
as Docker, Jenkins, and AWS.

> **Important:** This is an educational prototype. It has not been
> designed, audited, or certified for real public, institutional, or
> legally binding elections.

## 2. Technology Stack

  Layer                      Technology
  -------------------------- ---------------------------------
  Frontend                   React
  Frontend tooling           Vite
  Routing                    React Router
  Backend                    Node.js and Express.js
  Database                   PostgreSQL
  Authentication             JSON Web Tokens (JWT)
  Password security          bcrypt
  API communication          Fetch API / HTTP
  Development environment    Windows 11, PowerShell, VS Code
  Planned deployment tools   Docker, Jenkins, AWS

## 3. Project Structure

The project is organized into separate frontend and backend
applications.

``` text
online voting system/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── candidateController.js
│   │   ├── electionController.js
│   │   ├── resultController.js
│   │   └── voteController.js
│   ├── middleware/
│   │   ├── adminMiddleware.js
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── candidateRoutes.js
│   │   ├── electionRoutes.js
│   │   ├── resultRoutes.js
│   │   └── voteRoutes.js
│   ├── .env
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminRoute.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── CreateElection.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Elections.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── ManageCandidates.jsx
│   │   │   ├── ManageUsers.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Results.jsx
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── deployment.md
```

The exact files in the local project may change as development
continues.

## 4. Database Design

The PostgreSQL database is named `voting_system`. The application
currently uses four main tables.

### 4.1 `users`

Stores registered accounts.

  Column         Purpose
  -------------- ------------------------------------------
  `id`           Primary key
  `full_name`    User's full name
  `email`        Unique email address
  `password`     Hashed password
  `role`         Account role, such as `voter` or `admin`
  `created_at`   Registration timestamp

### 4.2 `elections`

Stores election information.

  Column          Purpose
  --------------- ---------------------------------------------------------
  `id`            Primary key
  `title`         Election title
  `description`   Election description
  `start_date`    Election start date and time
  `end_date`      Election end date and time
  `status`        Election status, such as upcoming, active, or completed
  `created_at`    Creation timestamp

### 4.3 `candidates`

Stores candidates for each election.

  Column          Purpose
  --------------- -----------------------------------
  `id`            Primary key
  `election_id`   Related election
  `full_name`     Candidate name
  `party_name`    Candidate party or group
  `manifesto`     Candidate description or promises
  `created_at`    Creation timestamp

A unique constraint prevents duplicate candidate names within the same
election. Candidate records are related to elections through a foreign
key.

### 4.4 `votes`

Stores submitted votes.

  Column           Purpose
  ---------------- -------------------------
  `id`             Primary key
  `user_id`        User who voted
  `election_id`    Election being voted in
  `candidate_id`   Selected candidate
  `voted_at`       Vote timestamp

A unique constraint on `(user_id, election_id)` prevents the same
account from voting more than once in the same election.

**Ballot privacy limitation:** The current schema stores `user_id` and
`candidate_id` together in the `votes` table. Therefore, this prototype
does not provide a secret ballot. Do not use this database design for a
real election.

## 5. Backend Setup

### 5.1 Prerequisites

Install the following software:

-   Node.js and npm
-   PostgreSQL
-   Git
-   Visual Studio Code (recommended)

Check Node.js and npm:

``` powershell
node --version
npm --version
```

### 5.2 Install backend dependencies

Open PowerShell in the project directory:

``` powershell
cd "C:\Users\YOUR_USERNAME\OneDrive\Desktop\online voting system\backend"
npm install
```

If the backend's `package.json` does not yet contain all dependencies,
install the packages used by the backend:

``` powershell
npm install express cors dotenv pg bcrypt jsonwebtoken
```

### 5.3 Environment variables

Create `backend/.env` and configure the database connection and JWT
secret. Use your own local values:

``` env
PORT=5000
DB_USER=your_postgres_username
DB_HOST=localhost
DB_NAME=voting_system
DB_PASSWORD=your_postgres_password
DB_PORT=5432
JWT_SECRET=replace_with_a_long_random_secret
```

Do not publish the real `.env` file or share its values. The variable
names must match those read by the backend code.

### 5.4 Start the backend

``` powershell
cd "C:\Users\YOUR_USERNAME\OneDrive\Desktop\online voting system\backend"
node server.js
```

The expected startup output includes messages similar to:

``` text
Server running on port 5000
PostgreSQL connected successfully!
```

Keep this terminal open while using the application.

## 6. Frontend Setup

Open a second PowerShell terminal:

``` powershell
cd "C:\Users\YOUR_USERNAME\OneDrive\Desktop\online voting system\frontend"
npm install
npm run dev
```

Vite normally serves the development frontend at:

``` text
http://localhost:5173/
```

Keep the frontend terminal open. The backend must also be running on
port `5000`.

## 7. Running the Application Locally

1.  Start PostgreSQL.
2.  Start the backend in one terminal.
3.  Start the frontend in another terminal.
4.  Open `http://localhost:5173/` in a browser.
5.  Register a voter account or sign in with an existing account.
6.  Use an administrator account to access the admin dashboard and
    management pages.

The frontend calls the backend at `http://localhost:5000`. If the ports
or host change, update the frontend API URLs and configure the server
appropriately.

## 8. Authentication and Authorization

-   Users register with their name, email, and password.
-   Passwords are hashed using bcrypt before being stored.
-   Login returns an authentication token.
-   The frontend stores the token and user information in browser
    `localStorage`.
-   Protected frontend routes require a token.
-   Admin frontend routes check the user's role.
-   Backend middleware verifies the token and checks administrator
    permissions for protected admin endpoints.

Frontend route protection improves navigation, but it is not a security
boundary. The backend must always enforce authentication and
authorization.

## 9. Implemented Application Features

### 9.1 Voter features

-   User registration and login.
-   Protected voter dashboard.
-   View available elections.
-   View candidates for an election.
-   Submit a vote in an eligible active election.
-   Prevent a second vote by the same account in the same election.
-   View election results subject to the result-access rules.

### 9.2 Administrator features

-   Admin dashboard with statistics.
-   Election monitoring.
-   Create and manage elections.
-   Add, update, and delete candidates.
-   View registered users.
-   Search users by name or email.
-   Delete eligible users.
-   View recent voting activity.

### 9.3 Vote validation

The backend checks that:

-   The election is active and within its configured date/time window.
-   The selected candidate belongs to the election.
-   The user has not already voted in that election.

The database unique constraint on `(user_id, election_id)` provides an
additional duplicate-vote safeguard.

### 9.4 User deletion rules

The admin user-management API prevents deletion of:

-   Administrator accounts.
-   Users who have voting records.

For a user with voting records, the API returns HTTP `409 Conflict` with
the message:

``` text
This user has voting records and cannot be deleted
```

This is intentional: deleting a voter with recorded votes could damage
the election records.

## 10. Main API Routes

The following routes are present in the project based on the current
implementation. Protected routes require a valid bearer token. Admin
routes also require administrator authorization.

  -----------------------------------------------------------------------------------------------
  Method            Endpoint                                  Purpose           Access
  ----------------- ----------------------------------------- ----------------- -----------------
  `POST`            `/api/auth/register`                      Register an       Public
                                                              account           

  `POST`            `/api/auth/login`                         Log in            Public

  `GET`             `/api/elections`                          Retrieve          Authenticated
                                                              elections         

  `POST`            `/api/elections`                          Create an         Admin
                                                              election          

  `GET`             `/api/candidates/election/:election_id`   Retrieve election Authenticated
                                                              candidates        

  `POST`            `/api/candidates`                         Add a candidate   Admin

  `POST`            `/api/votes`                              Submit a vote     Authenticated

  `GET`             `/api/results/:election_id`               Retrieve election Authenticated,
                                                              results           subject to role
                                                                                and election
                                                                                rules

  `GET`             `/api/admin/stats`                        Retrieve admin    Admin
                                                              dashboard         
                                                              statistics        

  `GET`             `/api/admin/users`                        Retrieve          Admin
                                                              registered users  

  `DELETE`          `/api/admin/users/:id`                    Delete an         Admin
                                                              eligible user     
  -----------------------------------------------------------------------------------------------

Candidate update/delete and election update/delete functionality is also
part of the management interface. Confirm the exact HTTP methods and
route paths in the current route files before using them in an external
API reference.

### Example: protected request

``` http
GET /api/admin/users
Authorization: Bearer YOUR_TOKEN
```

Do not put a real token in source code, documentation, screenshots, or
Git commits.

## 11. Admin Dashboard Statistics

The admin dashboard currently displays statistics such as:

-   Total elections
-   Total candidates
-   Registered voters
-   Total votes cast
-   Upcoming elections
-   Active elections
-   Completed elections

It also displays recent voting activity, including voter name, election
title, and vote timestamp. Because the current data model links voter
identities to votes, this activity and database structure do not provide
ballot secrecy.

## 12. Production Build Check

The frontend production build has been tested successfully.

Run:

``` powershell
cd "C:\Users\YOUR_USERNAME\OneDrive\Desktop\online voting system\frontend"
npm run build
```

The build generates the production frontend files in:

``` text
frontend/dist/
```

A successful build confirms that Vite can compile the frontend. It does
**not** mean the application has been deployed to a production server.

## 13. Git and GitHub Preparation

Before pushing the project to GitHub, make sure the root `.gitignore`
includes:

``` gitignore
node_modules/
.env
**/.env
dist/
```

Also check that no secrets, passwords, JWT tokens, database dumps, or
private keys are already tracked by Git.

Useful commands:

``` powershell
git status
git add .
git commit -m "Build online voting system with admin and voter features"
git push
```

If `.env` was committed previously, adding it to `.gitignore` alone does
not remove it from Git history. Remove it from tracking, rotate exposed
credentials, and follow the appropriate Git history cleanup process
before making the repository public.

## 14. Troubleshooting

### Frontend does not open

Make sure the Vite development server is running:

``` powershell
cd "C:\Users\YOUR_USERNAME\OneDrive\Desktop\online voting system\frontend"
npm run dev
```

### Backend API does not respond

Make sure the backend is running:

``` powershell
cd "C:\Users\YOUR_USERNAME\OneDrive\Desktop\online voting system\backend"
node server.js
```

### PostgreSQL connection error

Check that:

-   PostgreSQL service is running.
-   The `voting_system` database exists.
-   The `.env` database values are correct.
-   The PostgreSQL port and username are correct.

Never paste your actual database password into an issue or public chat.

### Unauthorized or forbidden response

-   `401 Unauthorized` commonly indicates a missing, invalid, or expired
    token.
-   `403 Forbidden` indicates the authenticated account does not have
    permission for the requested action.

Log in again if the token has expired. Use an administrator account for
admin-only features.

### User deletion returns 409 Conflict

This is expected when the user has voting records. The backend
intentionally blocks deletion to preserve those records.

## 15. Current Development Status

Completed or implemented so far:

-   React frontend and Express backend.
-   PostgreSQL database connection.
-   User registration and login.
-   Password hashing and JWT authentication.
-   Protected voter and admin routes.
-   Election and candidate management.
-   Vote submission and duplicate-vote prevention.
-   Election results and result-access restrictions.
-   Admin dashboard statistics and recent voting activity.
-   Registered-user listing, search, and guarded deletion.
-   Frontend production build check.

Not yet documented as completed:

-   Docker image/container deployment.
-   Docker Compose configuration.
-   Jenkins CI/CD pipeline.
-   AWS production deployment.
-   Production domain, HTTPS, monitoring, backups, and operational
    hardening.

These are planned next steps, not completed deployment tasks.

## 16. Important Production Security Work

Before any real-world use, the application would need a professional
security and privacy review. At minimum:

-   Redesign the vote storage model to protect ballot secrecy.
-   Add robust input validation and rate limiting.
-   Use HTTPS and secure cookie/token handling.
-   Protect against CSRF, XSS, SQL injection, and other web threats.
-   Use least-privilege database credentials.
-   Add audit logging without exposing ballot choices.
-   Add database backups and tested recovery procedures.
-   Review election lifecycle rules, time zones, concurrency, and
    transaction handling.
-   Add automated backend and frontend tests.
-   Perform independent security testing and legal/compliance review.

## 17. Summary

The Online Voting System is a working learning project with a React/Vite
frontend, Node.js/Express backend, and PostgreSQL database. Core voter
workflows and administrator management features have been implemented
and tested locally. The frontend production build succeeds.

The next planned phase is containerization with Docker, followed by
CI/CD using Jenkins and deployment on AWS. No production deployment is
claimed at this stage.











# Online Voting System – Docker Deployment Guide

## 1. Project Overview

This is a full-stack Online Voting System built using React, Node.js, Express, and PostgreSQL.

The application is containerized using Docker and Docker Compose.

## 2. Technology Stack

- Frontend: React.js, Vite
- Web Server: Nginx
- Backend: Node.js, Express.js
- Database: PostgreSQL
- Containerization: Docker
- Orchestration: Docker Compose

## 3. Project Architecture

The application consists of three Docker services:

1. Frontend – React application served through Nginx.
2. Backend – Node.js and Express REST API.
3. Database – PostgreSQL database.

Nginx forwards API requests to the backend service.

## 4. Prerequisites

Install the following:

- Docker Desktop
- Git
- Node.js (for local development)

Ensure Docker Desktop is running before executing Docker commands.

## 5. Environment Configuration

Create the required environment configuration files:

- `backend/.env`
- Root `.env`

Configure the required database credentials and JWT secret.

Never upload `.env` files to GitHub.

## 6. Build Docker Images

From the project root, execute:

```bash
docker compose build
```

## 7. Start Application

Run:

```bash
docker compose up -d
```

This starts the frontend, backend, and PostgreSQL containers.

## 8. Access Application

Open the application in your browser:

**Frontend:** http://localhost:3000

**Backend:** http://localhost:5000

## 9. Verify Containers

Check running containers:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs
```

View individual service logs:

```bash
docker compose logs frontend
docker compose logs backend
docker compose logs db
```

## 10. Stop Application

Stop containers:

```bash
docker compose down
```

The PostgreSQL data is stored in a Docker named volume, so stopping the containers this way preserves database data.

**Warning:** Avoid `docker compose down -v` unless you intentionally want to delete the database volume.

## 11. Restart Application

Run:

```bash
docker compose restart
```

## 12. Database Persistence

PostgreSQL uses a Docker named volume called `postgres_data`.

This allows database records to persist when containers are stopped and restarted.

## 13. Security Notes

- Never commit `.env` files.
- Never upload database backup files.
- Keep JWT secrets private.
- Use strong database passwords.
- Restrict access to production services using appropriate firewall rules.

## 14. Author

Online Voting System – Full Stack Development and DevOps Project.
