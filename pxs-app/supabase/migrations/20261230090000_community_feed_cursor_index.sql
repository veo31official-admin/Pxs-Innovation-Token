-- Cursor pagination for the community feed: (created_at, id) is a total order, so
-- older pages can be requested with a stable cursor instead of OFFSET.
-- Additive only; the existing community_posts_feed_idx remains in place.
create index if not exists community_posts_feed_cursor_idx
  on public.community_posts (created_at desc, id desc)
  where status = 'published';
