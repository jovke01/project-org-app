import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { CATEGORIES, STATUSES } from '../../types.ts';

const createdAt = () =>
  integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`);

export const projects = sqliteTable('projects', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  status: text('status', { enum: STATUSES }).notNull().default('planned'),
  category: text('category', { enum: CATEGORIES }).notNull().default('personal'),
  stack: text('stack', { mode: 'json' }).$type<string[]>().notNull().default([]),
  repoUrl: text('repo_url').notNull().default(''),
  liveUrl: text('live_url').notNull().default(''),
  createdAt: createdAt()
});

export const todos = sqliteTable(
  'todos',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    projectId: integer('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    done: integer('done', { mode: 'boolean' }).notNull().default(false),
    createdAt: createdAt()
  },
  (table) => [index('todos_project_id_idx').on(table.projectId)]
);

export type Project = typeof projects.$inferSelect;
export type Todo = typeof todos.$inferSelect;
