import type { Project } from '#lib/server/db/schema.ts';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => {
  const response = await fetch('/api/projects');
  if (!response.ok) error(response.status, 'Could not load projects');
  const projects: (Project & { openTodos: number })[] = await response.json();
  return { projects };
};
