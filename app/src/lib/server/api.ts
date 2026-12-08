import { zValidator } from '@hono/zod-validator';
import { asc, desc, eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { CATEGORIES, STATUSES } from '../types.ts';
import { createDb, type Db } from './db/index.ts';
import { projects, todos } from './db/schema.ts';

type AppEnv = {
  Bindings: Record<string, string | undefined>;
  Variables: { db: Db };
};

// Only http(s) links are accepted, so a stored `javascript:` URL can never be rendered.
const link = z.union([z.literal(''), z.url({ protocol: /^https?$/ })]);

const projectFields = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().max(2000),
  status: z.enum(STATUSES),
  category: z.enum(CATEGORIES),
  stack: z.array(z.string().trim().min(1).max(40)).max(30),
  repoUrl: link,
  liveUrl: link
});
const newProject = projectFields.partial().required({ name: true });
const projectPatch = projectFields.partial();

const newTodo = z.object({ title: z.string().trim().min(1).max(500) });
const todoPatch = z.object({ done: z.boolean() });

const idParam = zValidator('param', z.object({ id: z.coerce.number().int().positive() }));

export const api = new Hono<AppEnv>().basePath('/api');

api.use(async (c, next) => {
  c.set('db', await createDb(c.env));
  await next();
});

api.get('/projects', async (c) => {
  const rows = await c.var.db.query.projects.findMany({
    orderBy: desc(projects.createdAt)
  });
  const open = await c.var.db.select().from(todos).where(eq(todos.done, false));
  return c.json(
    rows.map((project) => ({
      ...project,
      openTodos: open.filter((todo) => todo.projectId === project.id).length
    }))
  );
});

api.post('/projects', zValidator('json', newProject), async (c) => {
  const [project] = await c.var.db.insert(projects).values(c.req.valid('json')).returning();
  return c.json(project, 201);
});

api.get('/projects/:id', idParam, async (c) => {
  const { id } = c.req.valid('param');
  const [project] = await c.var.db.select().from(projects).where(eq(projects.id, id));
  if (!project) return c.json({ error: 'Project not found' }, 404);
  const items = await c.var.db
    .select()
    .from(todos)
    .where(eq(todos.projectId, id))
    .orderBy(asc(todos.done), asc(todos.id));
  return c.json({ ...project, todos: items });
});

api.patch('/projects/:id', idParam, zValidator('json', projectPatch), async (c) => {
  const [project] = await c.var.db
    .update(projects)
    .set(c.req.valid('json'))
    .where(eq(projects.id, c.req.valid('param').id))
    .returning();
  return project ? c.json(project) : c.json({ error: 'Project not found' }, 404);
});

api.delete('/projects/:id', idParam, async (c) => {
  const { id } = c.req.valid('param');
  await c.var.db.batch([
    c.var.db.delete(todos).where(eq(todos.projectId, id)),
    c.var.db.delete(projects).where(eq(projects.id, id))
  ]);
  return c.body(null, 204);
});

api.post('/projects/:id/todos', idParam, zValidator('json', newTodo), async (c) => {
  const { id } = c.req.valid('param');
  const [project] = await c.var.db.select().from(projects).where(eq(projects.id, id));
  if (!project) return c.json({ error: 'Project not found' }, 404);
  const [todo] = await c.var.db
    .insert(todos)
    .values({ projectId: id, title: c.req.valid('json').title })
    .returning();
  return c.json(todo, 201);
});

api.patch('/todos/:id', idParam, zValidator('json', todoPatch), async (c) => {
  const [todo] = await c.var.db
    .update(todos)
    .set(c.req.valid('json'))
    .where(eq(todos.id, c.req.valid('param').id))
    .returning();
  return todo ? c.json(todo) : c.json({ error: 'Todo not found' }, 404);
});

api.delete('/todos/:id', idParam, async (c) => {
  await c.var.db.delete(todos).where(eq(todos.id, c.req.valid('param').id));
  return c.body(null, 204);
});
