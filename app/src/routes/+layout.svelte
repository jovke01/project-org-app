<script lang="ts">
  import '../app.css';
  let { children } = $props();
</script>

<header>
  <a href="/" class="brand"><span>~/</span>devdeck<i></i></a>
</header>
<main>{@render children()}</main>

<style>
  header { border-bottom: 1px solid var(--line); background: var(--panel); padding: 12px 20px; }
  .brand { color: var(--text); font-weight: 700; }
  .brand span { color: var(--green); }
  .brand i {
    display: inline-block;
    width: 8px;
    height: 15px;
    margin-left: 3px;
    vertical-align: -2px;
    background: var(--green);
    animation: blink 1.1s steps(1) infinite;
  }
  @keyframes blink { 50% { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .brand i { animation: none; } }
  main { max-width: 960px; margin: 0 auto; padding: 24px 16px; }
</style>
