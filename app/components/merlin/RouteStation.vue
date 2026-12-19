<!--
  One station of the route (DESIGN.md section 4, `RouteStation`): a module, a detour, a repetition, a
  stage check, a placement test or the choice of a group. Every state has a word and a sign, never only
  a colour. A locked station says why and where the missing skill is learned, and can still be opened
  ("trotzdem ansehen"); the one main action of the route is in `TodayCard`. Where the station leads is
  decided by the page; this only says `open`. The choice of a group has no action here: the route map shows its groups.
-->
<script setup lang="ts">
import { BookOpen, Check, ListChecks, Lock, MapPin, Repeat, Signpost, Split, Zap } from "@lucide/vue";
import { computed } from "vue";
import { placementMinutes, sourcesOf } from "~/lib/check/compose";
import type { Station } from "~/lib/plan/route";
import { useProgressStore } from "~/stores/progress";

const props = defineProps<{ station: Station }>();
const emit = defineEmits<{ open: [station: Station] }>();
const { t } = useI18n();
const content = useContent();
const progress = useProgressStore();

const ICONS = { module: BookOpen, detour: Signpost, repetition: Repeat, check: ListChecks, placement: Zap, choice: Split } as const;
const STATE_ICONS = { current: MapPin, done: Check, locked: Lock } as const;

const unitTitle = (id: string | undefined): string | undefined => content.value.units.find((unit) => unit.id === id)?.title;
const skillTitles = (ids: readonly string[] | undefined): string =>
  (ids ?? []).map((id) => content.value.topics.flatMap((topic) => topic.skills).find((skill) => skill.id === id)?.title ?? id).join(", ");

const title = computed(() => {
  switch (props.station.kind) {
    case "module":
    case "detour":
      return unitTitle(props.station.moduleId) ?? t("station.kind.module");
    case "repetition":
      return t("station.repetition");
    case "check":
      return t("station.check");
    case "placement":
      return t("station.placement");
    default:
      return t("station.choice");
  }
});
const note = computed(() => {
  const { station } = props;
  if (station.state === "missing") return t("station.missing");
  if (station.state === "locked") {
    const by = unitTitle(station.reason?.teachingModuleId);
    return by ? t("station.lockedBy", { module: by }) : t("station.lockedNoModule");
  }
  if (station.kind === "repetition") return skillTitles(station.skillIds);
  if (station.kind === "check") return t("station.checkSkills", { n: station.skillIds?.length ?? 0 });
  if (station.kind === "placement") return t("station.placementInfo", { n: station.skillIds?.length ?? 0, minutes: placementMinutes(sourcesOf(content.value.units), station.skillIds ?? []) });
  return "";
});
const stars = computed(() => (props.station.skillId ? progress.display(props.station.skillId) : undefined));
const stateIcon = computed(() => (props.station.state === "current" || props.station.state === "done" || props.station.state === "locked" ? STATE_ICONS[props.station.state] : undefined));
const action = computed(() => (props.station.state === "locked" ? t("station.openAnyway") : props.station.state === "done" ? t("station.again") : t("station.open")));
</script>

<template>
  <ShadcnItem
    size="sm"
    :variant="station.state === 'current' ? 'outline' : 'default'"
    :class="[station.kind === 'detour' && 'ml-6', station.state === 'done' && 'text-muted-foreground']"
    :data-testid="`station-${station.id}`"
    :data-state="station.state"
    :aria-current="station.state === 'current' ? 'step' : undefined"
  >
    <ShadcnItemMedia><component :is="ICONS[station.kind]" class="size-5" aria-hidden="true" /></ShadcnItemMedia>
    <ShadcnItemContent>
      <ShadcnItemTitle>
        {{ title }}
        <ShadcnBadge v-if="station.kind === 'detour'" variant="outline">{{ t("station.kind.detour") }}</ShadcnBadge>
      </ShadcnItemTitle>
      <ShadcnItemDescription v-if="station.state !== 'open' || note" class="flex flex-wrap items-center gap-1">
        <component :is="stateIcon" v-if="stateIcon" class="size-4" aria-hidden="true" />
        <span v-if="station.state !== 'open'" class="font-medium">{{ t(`station.state.${station.state}`) }}</span>
        <span v-if="note">{{ note }}</span>
      </ShadcnItemDescription>
      <StarRating v-if="stars" :display="stars" />
    </ShadcnItemContent>
    <ShadcnItemActions v-if="station.state !== 'missing' && station.kind !== 'choice'">
      <ShadcnButton type="button" size="sm" :variant="station.state === 'locked' ? 'secondary' : 'ghost'" data-testid="station-open" @click="emit('open', station)">{{ action }}</ShadcnButton>
    </ShadcnItemActions>
  </ShadcnItem>
</template>
