<script lang="ts">
  import { untrack } from 'svelte';
  import { CATEGORIES, STATUSES, type Category, type Status } from '#lib/types.ts';

  type Fields = {
    name: string;
    description: string;
    status: Status;
    category: Category;
    stack: string[];
    repoUrl: string;
    liveUrl: string;
  };

  let {
    initial,
    submitLabel,
    onsubmit
  }: {
    initial?: Fields;
    submitLabel: string;
    onsubmit: (fields: Fields) => Promise<void>;
  } = $props();

  const empty: Fields = {
    name: '',
    description: '',
    status: 'planned',
    category: 'personal',
    stack: [],
    repoUrl: '',
    liveUrl: ''
  };

  let fields = $state(untrack(() => ({ ...empty, ...initial })));
  let stack = $state(untrack(() => initial?.stack.join(', ') ?? ''));
  let error = $state('');

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    error = '';
    const { name, description, status, category, repoUrl, liveUrl } = fields;
    const tags = stack.split(',').map((tag) => tag.trim()).filter(Boolean);
    try {
      await onsubmit({ name, description, status, category, repoUrl, liveUrl, stack: tags });
    } catch {
      error = 'error: save failed. Check the name and links (links must start with http).';
    }
  }
</script>

<form class="panel" onsubmit={submit}>
  <label class="wide">name <input bind:value={fields.name} required maxlength="100" /></label>
  <label>status
    <select bind:value={fields.status}>
      {#each STATUSES as status}<option>{status}</option>{/each}
    </select>
  </label>
  <label>category
    <select bind:value={fields.category}>
      {#each CATEGORIES as category}<option>{category}</option>{/each}
    </select>
  </label>
  <label class="wide">stack <input bind:value={stack} placeholder="svelte, hono, turso" /></label>
  <label>github repo <input type="url" bind:value={fields.repoUrl} placeholder="https://github.com/…" /></label>
  <label>live link <input type="url" bind:value={fields.liveUrl} placeholder="https://…" /></label>
  <label class="wide">notes <textarea bind:value={fields.description} rows="3" maxlength="2000"></textarea></label>
  {#if error}<p class="error wide" role="alert">{error}</p>{/if}
  <div class="wide"><button class="primary">{submitLabel}</button></div>
</form>

<style>
  form { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  label { display: grid; gap: 4px; color: var(--muted); }
  .wide { grid-column: 1 / -1; }
  p { margin: 0; }
  @media (max-width: 560px) { form { grid-template-columns: 1fr; } label { grid-column: 1 / -1; } }
</style>
