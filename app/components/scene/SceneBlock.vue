<!--
  A scene named in the content (app/content/schema.ts, `scene`): finds the building block of the
  scene by its id and gives it the values and the view the content names. The content gate has
  already checked that the scene exists and that the values are in range (app/content/sceneRefs.ts),
  so an id this does not know shows nothing rather than a broken picture.
-->
<script setup lang="ts">
import type { SceneRef } from "~/content/schema";

defineProps<{ scene: SceneRef }>();
</script>

<template>
  <ThrowScene v-if="scene.id === 'throw'" :view="scene.view" :params="scene.params" />
</template>
