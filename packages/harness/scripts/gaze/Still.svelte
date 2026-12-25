<!-- The static half: no `animate`, so this renders an `<img>` and the
     attachment must be inert on it. -->
<script>
  import { Blobavatar } from "@blobavatar/svelte";

  let { name, eyes } = $props();
</script>

<Blobavatar {@attach eyes} {name} size={200} />
