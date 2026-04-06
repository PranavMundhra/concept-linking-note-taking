CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notes (
    note_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE note_revisions (
    revision_id SERIAL PRIMARY KEY,
    note_id UUID NOT NULL REFERENCES notes(note_id),
    revision_number INTEGER NOT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    change_type VARCHAR(20) NOT NULL CHECK (change_type IN ('INSERT', 'UPDATE'))
);

CREATE INDEX idx_notes_user_id ON notes(user_id);
CREATE INDEX idx_revisions_note_id ON note_revisions(note_id);

INSERT INTO users (username, password_hash)
VALUES ('testuser', 'hash123');

SELECT * FROM users;

CREATE OR REPLACE FUNCTION track_note_revision()
RETURNS TRIGGER AS $$
DECLARE
    next_revision INTEGER;
BEGIN
    -- Get the next revision number for this note
    SELECT COALESCE(MAX(revision_number), 0) + 1
    INTO next_revision
    FROM note_revisions
    WHERE note_id = NEW.note_id;
    
    -- Insert revision record
    INSERT INTO note_revisions (note_id, revision_number, change_type)
    VALUES (
        NEW.note_id,
        next_revision,
        CASE WHEN TG_OP = 'INSERT' THEN 'INSERT' ELSE 'UPDATE' END
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER note_insert_trigger
AFTER INSERT ON notes
FOR EACH ROW
EXECUTE FUNCTION track_note_revision();

CREATE TRIGGER note_update_trigger
AFTER UPDATE ON notes
FOR EACH ROW
EXECUTE FUNCTION track_note_revision();
