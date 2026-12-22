-- Custom SQL migration file, put your code below! --


CREATE OR REPLACE FUNCTION sync_comment_count() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  was_pub    boolean;
  is_pub     boolean;
  row_id     uuid;
  row_post   uuid;
  row_parent uuid;
  weight     integer;
BEGIN
  IF TG_OP = 'INSERT' THEN
    was_pub := false;
    is_pub  := NEW.status = 'published';
    row_id := NEW.id; row_post := NEW.post_id; row_parent := NEW.parent_id;
  ELSIF TG_OP = 'DELETE' THEN
    was_pub := OLD.status = 'published';
    is_pub  := false;
    row_id := OLD.id; row_post := OLD.post_id; row_parent := OLD.parent_id;
  ELSE -- UPDATE OF status
    was_pub := OLD.status = 'published';
    is_pub  := NEW.status = 'published';
    row_id := NEW.id; row_post := NEW.post_id; row_parent := NEW.parent_id;
  END IF;

  -- Moves between two non-published states (e.g. hidden -> removed) change nothing.
  IF was_pub = is_pub THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  IF row_parent IS NULL THEN
    -- Top-level comment: it carries its published replies with it.
    SELECT 1 + count(*) INTO weight
    FROM comment
    WHERE parent_id = row_id AND status = 'published';
  ELSE
    -- Reply: only counts while its parent is published.
    -- A missing parent means it is being cascade-deleted, already accounted for.
    weight := CASE WHEN EXISTS (
      SELECT 1 FROM comment WHERE id = row_parent AND status = 'published'
    ) THEN 1 ELSE 0 END;
  END IF;

  IF weight > 0 THEN
    UPDATE post
    SET comment_count = GREATEST(comment_count + CASE WHEN is_pub THEN weight ELSE -weight END, 0)
    WHERE id = row_post;
  END IF;

  RETURN COALESCE(NEW, OLD); -- BEFORE DELETE must return OLD, or the delete is cancelled
END $$;
--> statement-breakpoint

CREATE OR REPLACE TRIGGER comment_count_sync_write
AFTER INSERT OR UPDATE OF status ON comment
FOR EACH ROW EXECUTE FUNCTION sync_comment_count();
--> statement-breakpoint

-- BEFORE, so a top-level comment's replies still exist when we count them.
CREATE OR REPLACE TRIGGER comment_count_sync_delete
BEFORE DELETE ON comment
FOR EACH ROW EXECUTE FUNCTION sync_comment_count();
--> statement-breakpoint

-- One-off: bring existing counts into line.
UPDATE post p
SET comment_count = (
  SELECT count(*)
  FROM comment c
  LEFT JOIN comment parent ON parent.id = c.parent_id
  WHERE c.post_id = p.id
    AND c.status = 'published'
    AND (c.parent_id IS NULL OR parent.status = 'published')
);