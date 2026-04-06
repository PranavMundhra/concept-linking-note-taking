CREATE OR REPLACE FUNCTION track_note_revision()
RETURNS TRIGGER AS $$
DECLARE
    next_revision INTEGER;
BEGIN
    SELECT COALESCE(MAX(revision_number), 0) + 1
    INTO next_revision
    FROM note_revisions
    WHERE note_id = NEW.note_id;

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