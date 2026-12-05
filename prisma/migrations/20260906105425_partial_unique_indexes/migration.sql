-- Partial Unique Indexes for soft-delete support (active records where deleted_at IS NULL)

CREATE UNIQUE INDEX users_username_active_idx ON users (username) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX tech_stacks_slug_active_idx ON tech_stacks (slug) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX post_categories_slug_active_idx ON post_categories (slug) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX project_categories_slug_active_idx ON project_categories (slug) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX services_lang_slug_active_idx ON services (lang, slug) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX projects_lang_slug_active_idx ON projects (lang, slug) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX posts_lang_slug_active_idx ON posts (lang, slug) WHERE deleted_at IS NULL;