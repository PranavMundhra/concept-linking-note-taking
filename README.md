# concept-linking-note-taking
Concept linked note taking app for students

---

## 👥 Team

| Role | Member | Responsibilities |
|------|--------|-----------------|
| Platform/DBMS/CI Engineer | Anushka | Database, Docker, Kubernetes, CI/CD |
| Backend Engineer & Team Lead | Pranav | Django API, Neo4j integration |
| Frontend/UI Engineer | Abhishek | React components, UI |

---

## 🏗️ Architecture
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   React     │────▶│   Django    │────▶│ PostgreSQL  │
│  Frontend   │     │   Backend   │     │  (Metadata) │
│ (Port 3000) │     │ (Port 8000) │     │ (Port 5432) │
└─────────────┘     └──────┬──────┘     └─────────────┘
│
▼
┌─────────────┐
│    Neo4j    │
│  (Content)  │
│(Port 7474)  │
└─────────────┘

| Component | Responsibility                             | Owner   |
|-----------|--------------------------------------------|---------|
| PostgreSQL| User auth, note metadata, revision history | Anushka |
| Neo4j     | Note content, graph relationships          | Pranav  |
| Django    | REST API, business logic                   | Pranav  |
| React     | User interface                             | Abhishek|

---

## 🛠️ Tech Stack

- **Backend:** Python 3.11, Django 4.2.7, Django REST Framework
- **Databases:** PostgreSQL 15, Neo4j 5.14
- **Frontend:** React 18
- **Infrastructure:** Docker, Docker Compose, Kubernetes, GitHub Actions

---

## 📁 Project Structure
concept-linking-note-taking/
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI/CD
├── backend/
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   └── Dockerfile
├── k8s/                        # Kubernetes manifests
│   ├── namespace.yaml
│   ├── postgres-configmap.yaml
│   ├── postgres-secret.yaml
│   ├── postgres-pvc.yaml
│   ├── postgres-deployment.yaml
│   ├── postgres-init-configmap.yaml
│   ├── neo4j-deployment.yaml
│   ├── backend-deployment.yaml
│   └── frontend-deployment.yaml
├── sql/
│   ├── schema.sql              # Table definitions
│   ├── triggers.sql            # Revision tracking
│   └── seed.sql                # Test data
├── docs/
│   ├── database-design.md
│   └── kubernetes-deployment-ready.md
├── docker-compose.yml
├── .env.example
├── .gitignore
├── test-infrastructure.sh
└── README.md

---

## 🚀 Quick Start

### Prerequisites
- Docker Desktop (with Kubernetes enabled for K8s deployment)
- Git

### Option 1: Docker Compose (Recommended for Development)

```bash
# Clone the repository
git clone https://github.com/PranavMundhra/concept-linking-note-taking.git
cd concept-linking-note-taking

# Copy environment variables
cp .env.example .env

# Start all services
docker-compose up

# Start only databases (if backend/frontend code not ready yet)
docker-compose up db neo4j
```

**Services available:**

| Service | URL | Credentials |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | - |
| Backend API | http://localhost:8000 | - |
| PostgreSQL | localhost:5432 | noteuser / notepass |
| Neo4j Browser | http://localhost:7474 | neo4j / password |

### Option 2: Kubernetes

> ⚠️ Requires Pranav's Django code and Abhishek's React code to be complete first.

```bash
# Build Docker images
docker build -t noteapp-backend:latest ./backend
docker build -t noteapp-frontend:latest ./frontend

# Deploy to Kubernetes
kubectl apply -f k8s/

# Check status
kubectl get all -n note-app
```

**Services available via Kubernetes:**

| Service | URL |
|---------|-----|
| Frontend | http://localhost:30300 |
| Backend API | http://localhost:30800 |
| Neo4j Browser | http://localhost:30474 |

---

## 💻 Development Workflow

### Git Branch Convention
main          → stable, production-ready code
develop       → integration branch
infra/*       → Anushka's infrastructure changes
backend/*     → Pranav's backend changes
frontend/*    → Abhishek's frontend changes

### Commit Message Convention
[INFRA] message      # infrastructure changes
[BACKEND] message    # Django/API changes
[FRONTEND] message   # React changes
[DOCS] message       # documentation
[FIX] message        # bug fixes
[CI] message         # CI/CD pipeline
[K8S] message        # Kubernetes changes
[TEST] message       # test additions

### Daily Workflow

```bash
# Always pull latest before starting work
git checkout develop
git pull origin develop

# Create your feature branch
git checkout -b infra/your-feature-name

# Do your work, then commit
git add <file>
git commit -m "[TYPE] Description of change"

# Push and open PR into develop
git push origin infra/your-feature-name
```

---

## 🗄️ Database Schema

### PostgreSQL Tables

#### users
| Column | Type | Constraints |
|--------|------|-------------|
| user_id | UUID | PRIMARY KEY |
| username | VARCHAR(50) | UNIQUE, NOT NULL |
| password_hash | VARCHAR(255) | NOT NULL |
| created_at | TIMESTAMP | DEFAULT NOW() |

#### notes
| Column | Type | Constraints |
|--------|------|-------------|
| note_id | UUID | PRIMARY KEY |
| user_id | UUID | FOREIGN KEY → users |
| created_at | TIMESTAMP | DEFAULT NOW() |
| updated_at | TIMESTAMP | DEFAULT NOW() |

#### note_revisions
| Column | Type | Constraints |
|--------|------|-------------|
| revision_id | SERIAL | PRIMARY KEY |
| note_id | UUID | FOREIGN KEY → notes |
| revision_number | INTEGER | NOT NULL |
| changed_at | TIMESTAMP | DEFAULT NOW() |
| change_type | VARCHAR(20) | INSERT/UPDATE/DELETE |

### Neo4j
- **Node: Note** — properties: `id` (matches PostgreSQL note_id), `title`

---

## 🧪 Testing

### Test Databases Manually

```bash
# Connect to PostgreSQL
docker exec -it noteapp_postgres psql -U noteuser -d notedb

# Useful psql commands
\dt          # list tables
\df          # list functions/triggers
\q           # quit

# Test trigger works
INSERT INTO notes (user_id) VALUES ((SELECT user_id FROM users LIMIT 1));
SELECT * FROM note_revisions;
```

### Run Full Infrastructure Test

```bash
chmod +x test-infrastructure.sh
./test-infrastructure.sh
```

### Using SQL files directly

```bash
docker exec -i noteapp_postgres psql -U noteuser -d notedb < sql/schema.sql
docker exec -i noteapp_postgres psql -U noteuser -d notedb < sql/triggers.sql
docker exec -i noteapp_postgres psql -U noteuser -d notedb < sql/seed.sql
```

---

## 🚢 CI/CD Pipeline

GitHub Actions automatically runs on every push and pull request.

**Pipeline stages:**
1. Check prerequisites
2. Start PostgreSQL
3. Test database schema and triggers
4. Run integration tests
5. Cleanup

View pipeline runs in the **Actions** tab on GitHub.

---

## 🔧 Kubernetes Operations

```bash
# Deploy everything
kubectl apply -f k8s/

# Check status
kubectl get all -n note-app

# View logs
kubectl logs -n note-app -l app=backend
kubectl logs -n note-app -l app=frontend

# Scale backend
kubectl scale deployment backend -n note-app --replicas=3

# Update after code change
docker build -t noteapp-backend:latest ./backend
kubectl rollout restart deployment backend -n note-app

# Delete everything
kubectl delete namespace note-app
```

---

## 🐛 Troubleshooting

**Port already in use:**
```bash
netstat -ano | findstr :5432
taskkill /F /PID <PID>
```

**Docker Compose frontend/backend failing:**
This is expected until Pranav and Abhishek add their code. Run databases only:
```bash
docker-compose up db neo4j
```

**Database won't initialize:**
```bash
docker-compose down -v
docker-compose up
```

**Push rejected:**
```bash
git pull origin your-branch-name
git push origin your-branch-name
```

**Kubernetes pod crashing:**
```bash
kubectl describe pod -n note-app <pod-name>
kubectl logs -n note-app <pod-name>
```

---

## 📚 Documentation

- [Database Design](docs/database-design.md)
- [Kubernetes Deployment Status](docs/kubernetes-deployment-ready.md)

---

## 📊 Sprint Status

### Sprint 1 — Infrastructure ✅

- [x] PostgreSQL schema (users, notes, note_revisions)
- [x] PL/SQL triggers for revision tracking
- [x] Seed data for testing
- [x] Docker Compose for all services
- [x] Backend Dockerfile
- [x] Frontend Dockerfile
- [x] Environment variable template
- [x] GitHub Actions CI/CD pipeline
- [x] Kubernetes manifests
- [x] Infrastructure test script
- [x] Documentation


### Sprint 2 - Backend and Frontend Integration

- [x] Django backend code (Pranav)
- [x] React frontend code (Abhishek)
- [x] Full integration testing (all team)
- [x] Kubernetes full deployment (after above)

---

**Version:** 1.0.0 | **Last Updated:** April 2026
