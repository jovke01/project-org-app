<script lang="ts">
  import { goto, invalidateAll } from '$app/navigation';
  import { send } from '#lib/api-client.ts';
  import ProjectForm from '#lib/components/ProjectForm.svelte';

  let { data } = $props();
  let project = $derived(data.project);
  let title = $state('');

  async function change(method: string, url: string, body?: unknown) {
    await send(method, url, body);
    await invalidateAll();
  }

  async function addTodo(event: SubmitEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    await change('POST', `/api/projects/${project.id}/todos`, { title });
    title = '';
  }

  async function remove() {
    if (!confirm(`rm -rf "${project.name}" and its todos?`)) return;
    await send('DELETE', `/api/projects/${project.id}`);
    await goto('/', { invalidateAll: true });
  }
</script>

<svelte:head><title>{project.name} · devdeck</title></svelte:head>

<p><a href="/">cd ..</a></p>
<div class="row">
  <h1>{project.name}</h1>
  <span class="status {project.status}">{project.status}</span>
  {#if project.repoUrl}<a href={project.repoUrl} target="_blank" rel="noreferrer">repo ↗</a>{/if}
  {#if project.liveUrl}<a href={project.liveUrl} target="_blank" rel="noreferrer">live ↗</a>{/if}
</div>

<section class="panel">
  <h2># ideas.todo</h2>
  <form class="row" onsubmit={addTodo}>
    <input bind:value={title} placeholder="new idea…" aria-label="New idea" maxlength="500" />
    <button class="primary">add</button>
  </form>
  <ul>
    {#each project.todos as todo (todo.id)}
      <li>
        <label>
          <input
            type="checkbox"
            checked={todo.done}
            onchange={(event) => change('PATCH', `/api/todos/${todo.id}`, { done: event.currentTarget.checked })}
          />
          <span class:done={todo.done}>{todo.title}</span>
        </label>
        <button aria-label="Delete {todo.title}" onclick={() => change('DELETE', `/api/todos/${todo.id}`)}>×</button>
      </li>
    {/each}
  </ul>
</section>

<h2># config</h2>
{#key project.id}
  <ProjectForm
    initial={project}
    submitLabel="save"
    onsubmit={(fields) => change('PATCH', `/api/projects/${project.id}`, fields)}
  />
{/key}

<p><button class="danger" onclick={remove}>delete project</button></p>

<style>
  h1 { margin: 0; font-size: 22px; }
  h2 { font-size: 14px; color: var(--green); margin-top: 0; }
  section { margin: 20px 0; }
  form input { flex: 1; }
  ul { list-style: none; padding: 0; margin: 12px 0 0; }
  li { display: flex; justify-content: space-between; gap: 8px; padding: 4px 0; }
  label { display: flex; gap: 10px; align-items: center; overflow-wrap: anywhere; }
  .done { color: var(--muted); text-decoration: line-through; }
  li button { padding: 0 8px; }
</style>
