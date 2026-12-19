<!--
  A picture named in the content (app/content/schema.ts): a scene, found by its id, with the values and
  the view the content names, or a picture of the story (`figure`, FR-049): the hollow in the coordinate system or the examples side by side. The content gate has
  already checked that the scene exists and that the values are in range (app/content/sceneRefs.ts), so
  an id this does not know shows nothing rather than a broken picture.
-->
<script setup lang="ts">
import type { Figure, SceneRef } from "~/content/schema";

defineProps<{ scene?: SceneRef; figure?: Figure }>();
</script>

<template>
  <ThrowScene v-if="scene?.id === 'throw'" :view="scene.view" :params="scene.params" />
  <HollowFigure v-else-if="figure?.kind === 'hollow'" :figure="figure" />
  <ArcExamples v-else-if="figure?.kind === 'arcs'" :items="figure.items" />
</template>
