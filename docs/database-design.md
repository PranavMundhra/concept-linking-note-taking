# Database Design Documentation

## Overview
PostgreSQL database for user authentication and note metadata.

## Tables

### users
Stores user authentication information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| user_id | UUID | PRIMARY KEY | Unique user identifier |
| username | VARCHAR(50) | UNIQUE, NOT NULL | Login username |
| password_hash | VARCHAR(255) | NOT NULL | Hashed password |
| created_at | TIMESTAMP | DEFAULT NOW() | Account creation time |

### notes
Stores note metadata. **Title is stored in Neo4j!**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| note_id | UUID | PRIMARY KEY | Unique note identifier |
| user_id | UUID | FOREIGN KEY | Owner of the note |
| created_at | TIMESTAMP | DEFAULT NOW() | Note creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

### note_revisions
Audit trail for all note changes.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| revision_id | SERIAL | PRIMARY KEY | Auto-increment ID |
| note_id | UUID | FOREIGN KEY | Which note changed |
| revision_number | INTEGER | NOT NULL | Version number (1, 2, 3...) |
| changed_at | TIMESTAMP | DEFAULT NOW() | When it changed |
| change_type | VARCHAR(20) | CHECK | INSERT/UPDATE/DELETE |

## Triggers

### track_note_revision()
Automatically creates a revision record whenever a note is created or modified.

**How it works:**
1. User creates/updates a note
2. Trigger fires automatically
3. Gets next revision number for that note
4. Inserts record in note_revisions table

## Data Ownership

| Data | Stored In | Owner |
|------|-----------|-------|
| Users | PostgreSQL | Anushka |
| Note metadata (timestamps) | PostgreSQL | Anushka |
| Note content (title) | Neo4j | Pranav |
| note_id | **BOTH** (sync'd) | Shared |

## Testing

Run these commands to test:
```bash
# Connect to database
docker exec -it noteapp_postgres psql -U noteuser -d notedb

# Test trigger
INSERT INTO notes (user_id) VALUES ((SELECT user_id FROM users LIMIT 1));
SELECT * FROM note_revisions;
```

## Files

- `sql/schema.sql` - Table definitions
- `sql/triggers.sql` - Automatic revision tracking
- `sql/seed.sql` - Test data