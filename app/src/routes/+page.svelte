<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import { send } from '#lib/api-client.ts';
  import ProjectForm from '#lib/components/ProjectForm.svelte';
  import { CATEGORIES, STATUSES } from '#lib/types.ts';

  let { data } = $props();

  let status = $state('all');
  let category = $state('all');
  let query = $state('');
  let adding = $state(false);

  let visible = $derived(
    data.projects.filter(
      (project) =>
        (status === 'all' || project.status === status) &&
        (category === 'all' || project.category === category) &&
        [project.name, ...project.stack].join(' ').toLowerCase().includes(query.toLowerCase())
    )
  );
</script>

<svelte:head><title>devdeck</title></svelte:head>

<div class="row toolbar">
  <input bind:value={query} placeholder="grep name or stack…" aria-label="Search" />
  <select bind:value={status} aria-label="Status filter">
    <option value="all">--status=all</option>
    {#each STATUSES as value}<option {value}>--status={value}</option>{/each}
  </select>
  <select bind:value={category} aria-label="Category filter">
    <option value="all">--type=all</option>
    {#each CATEGORIES as value}<option {value}>--type={value}</option>{/each}
  </select>
  <button class="primary" onclick={() => (adding = !adding)}>{adding ? 'cancel' : '+ new project'}</button>
</div>

{#if adding}
  <ProjectForm
    submitLabel="create"
    onsubmit={async (fields) => {
      await send('POST', '/api/projects', fields);
      await invalidateAll();
      adding = false;
    }}
  />
{/if}

<ul>
  {#each visible as project (project.id)}
    <li class="panel">
      <div class="row between">
        <a class="name" href="/projects/{project.id}">{project.name}</a>
        <span class="status {project.status}">{project.status}</span>
      </div>
      <p class="muted">// {project.category} · {project.openTodos} open todo{project.openTodos === 1 ? '' : 's'}</p>
      <div class="row">
        {#each project.stack as tag}<span class="chip">{tag}</span>{/each}
      </div>
      <div class="row links">
        {#if project.repoUrl}<a href={project.repoUrl} target="_blank" rel="noreferrer">repo ↗</a>{/if}
        {#if project.liveUrl}<a href={project.liveUrl} target="_blank" rel="noreferrer">live ↗</a>{/if}
      </div>
    </li>
  {/each}
</ul>

{#if visible.length === 0}
  <p class="muted">$ ls projects/ → {data.projects.length ? 'no match' : 'empty. Add your first one.'}</p>
{/if}

<style>
  .toolbar { margin-bottom: 16px; }
  .toolbar input { flex: 1; min-width: 180px; }
  ul { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; }
  li { display: flex; flex-direction: column; gap: 8px; }
  li p { margin: 0; font-size: 12px; }
  .between { justify-content: space-between; }
  .name { color: var(--text); font-weight: 700; }
  .links { margin-top: auto; gap: 16px; }
</style>
