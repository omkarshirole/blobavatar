<!-- The static half: no `animate`, so this renders an `<img>` and the
     composable must not start a driver on it. -->
<script setup>
import { ref } from "vue";
import { Blobavatar } from "@blobavatar/vue";
import { useGaze } from "@blobavatar/vue/gaze";

const blob = ref();
useGaze(blob, { travel: 3, target: "pointer" });
</script>

<template>
  <Blobavatar ref="blob" name="alain@example.com" :size="200" />
</template>
