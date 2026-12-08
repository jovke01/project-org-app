import type { Project, Todo } from '#lib/server/db/schema.ts';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, params }) => {
  const response = await fetch(`/api/projects/${params.id}`);
  if (!response.ok) error(response.status === 400 ? 404 : response.status, 'Project not found');
  const project: Project & { todos: Todo[] } = await response.json();
  return { project };
};
