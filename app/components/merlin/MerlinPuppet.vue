<!--
  Merlin as an actor (DESIGN.md section 4, `MerlinPuppet`; FR-035): a figure made of named groups
  whose pose is a function of the time and the state. This component draws the pose it is given and
  moves nothing by itself; the pose comes from `poseAt` in app/lib/scene/puppet.ts.

  THE CONTRACT OF THE ART. This is the SECOND version of the shapes (round, friendly, in the style of
  the small placeholders in app/assets/merlin). The final art is drawn later (from a sketch, in
  Inkscape) and replaces the shapes, not the names or the joints:

  Groups (`data-part`), from the back to the front: staff, arm-back, leg-back, robe, leg-front, beard,
  face, hat, arm-front. A group may hold what it needs; it must not be renamed or left out.

  Coordinates: centimetres, the middle of the soles at the origin, x forward (the figure looks to the
  right), y downwards. The figure is about 2 m tall with the hat.

  Joints, where a group turns (see the table in app/lib/scene/puppet.ts):
    arm-back, arm-front   shoulder (the top of the torso) and elbow; the arm hangs along +y from the
                          shoulder, the forearm from the elbow; the hand ends 74 cm from the shoulder
    leg-back, leg-front   hip and knee; the leg hangs along +y, the shank from the knee; the foot sits
                          at the ankle and points forward
    robe, beard, face, hat  turn with the torso around the hip; face and hat also tilt at the neck
    staff                 follows the forearm of arm-back and is held in its hand

  Colours: only the roles `merlin-*` (app/assets/css/puppet.css), never a value. The shapes take
  them as `fill-merlin-*` and `stroke-merlin-*`.
-->
<script setup lang="ts">
import { computed } from "vue";
import { ARM, FOOT_FOLLOWS, holdsStaff, jointsOf, LEG, PUPPET_BUST_VIEWBOX, PUPPET_VIEWBOX, TORSO, type Pose, type Point } from "~/lib/scene/puppet";

const props = withDefaults(defineProps<{
  pose: Pose;
  /** The text alternative; without it the figure is decoration for a screen reader. */
  title?: string;
  /** Draw a picture of its own instead of a group inside a stage. */
  standalone?: boolean;
  /** For a picture of its own: the whole figure, or head and chest (for the small companion). */
  view?: "full" | "bust";
  /** The staff; left out where the hands are busy with a ball. It is also let go of when the back hand is raised (`holdsStaff`). */
  staff?: boolean;
}>(), { title: undefined, view: "full", staff: true });

const joints = computed(() => jointsOf(props.pose));
const at = (point: Point, angle = 0): string => `translate(${point.x} ${point.y}) rotate(${-angle})`;
const backArm = computed(() => props.pose.armBack.shoulder + props.pose.lean);
const frontArm = computed(() => props.pose.armFront.shoulder + props.pose.lean);
const torso = computed(() => at(joints.value.hip, -props.pose.lean));
const head = computed(() => `translate(0 ${-TORSO - 4}) rotate(${props.pose.head})`);
const box = computed(() => (props.view === "bust" ? PUPPET_BUST_VIEWBOX : PUPPET_VIEWBOX));
const viewBox = computed(() => `${box.value.x} ${box.value.y} ${box.value.width} ${box.value.height}`);
const footAt = (ankle: Point, shank: number): string => at(ankle, shank * FOOT_FOLLOWS);
/** A five-pointed star around the origin, about 7 cm across to the points. */
const STAR = "M 0 -7 L 2.1 -2.4 L 7 -2.1 L 3.3 1.2 L 4.4 6 L 0 3.4 L -4.4 6 L -3.3 1.2 L -7 -2.1 L -2.1 -2.4 Z";
</script>

<template>
  <component :is="standalone ? 'svg' : 'g'" :viewBox="standalone ? viewBox : undefined" :role="title ? 'img' : undefined" :aria-label="title" :aria-hidden="title ? undefined : true" data-testid="merlin-puppet">
    <g data-part="staff" :display="staff && holdsStaff(pose) ? undefined : 'none'" :transform="at(joints.handBack, backArm + pose.armBack.elbow)">
      <path d="M 1 74 C 3 40 -3 -20 0 -92" class="stroke-merlin-wood" stroke-width="5.5" stroke-linecap="round" fill="none" />
      <circle cx="0" cy="-100" r="13" class="fill-merlin-gold" opacity="0.28" />
      <circle cx="0" cy="-100" r="8.5" class="fill-merlin-gold stroke-merlin-wood" stroke-width="2.4" />
      <path d="M -9 -92 Q 0 -86 9 -92" fill="none" class="stroke-merlin-wood" stroke-width="3" stroke-linecap="round" />
    </g>

    <g data-part="arm-back">
      <g :transform="at(joints.shoulder, backArm)">
        <rect x="-6.5" y="-5" width="13" :height="ARM.upper + 7" rx="6.5" class="fill-merlin-robe-dark" />
        <g :transform="`translate(0 ${ARM.upper}) rotate(${-pose.armBack.elbow})`">
          <path :d="`M -6.5 -2 L 6.5 -2 L 10 ${ARM.lower - 8} L -10 ${ARM.lower - 8} Z`" class="fill-merlin-robe-dark" />
          <rect x="-10.5" :y="ARM.lower - 9" width="21" height="6" rx="3" class="fill-merlin-gold" />
          <circle cx="0" :cy="ARM.lower + 2" r="6.5" class="fill-merlin-skin" />
        </g>
      </g>
    </g>

    <g data-part="leg-back">
      <g :transform="at({ x: joints.hip.x - 4, y: joints.hip.y }, pose.legBack.hip)">
        <rect x="-6.5" y="0" width="13" :height="LEG.thigh + 4" rx="6.5" class="fill-merlin-robe-dark" />
        <g :transform="`translate(0 ${LEG.thigh}) rotate(${pose.legBack.knee})`">
          <rect x="-5.5" y="-3" width="11" :height="LEG.shank + 3" rx="5.5" class="fill-merlin-robe-dark" />
          <rect x="-6.5" :y="LEG.shank - 25" width="13" :height="25" rx="4" class="fill-merlin-wood" />
          <rect x="-7.5" :y="LEG.shank - 27" width="15" height="5" rx="2.5" class="fill-merlin-gold" />
        </g>
      </g>
      <g :transform="footAt(joints.ankleBack, joints.shankBack)"><path d="M -7 -7 L 6 -7 L 8 -3 Q 17 -2 20 4 Q 18 9.5 11 9.5 L -7 9.5 Z" class="fill-merlin-wood" /></g>
    </g>

    <g data-part="robe" :transform="torso">
      <path d="M -19 -50 Q -22 -58 -8 -59 L 8 -59 Q 22 -58 19 -50 C 24 -20 30 14 33 38 Q 0 48 -33 38 C -30 14 -24 -20 -19 -50 Z" class="fill-merlin-robe" />
      <path d="M -19 -50 C -24 -20 -30 14 -33 38 Q -27 41 -21 42 C -21 14 -16 -20 -10 -54 Z" class="fill-merlin-robe-dark" opacity="0.55" />
      <path d="M -33 38 Q 0 48 33 38" fill="none" class="stroke-merlin-gold" stroke-width="3.5" stroke-linecap="round" />
      <rect x="-22" y="-9" width="44" height="8" rx="4" class="fill-merlin-robe-dark" />
      <rect x="-5" y="-10.5" width="10" height="11" rx="2.5" class="fill-merlin-gold" />
      <path d="M -9 -59 L 0 -38 L 9 -59 Z" class="fill-merlin-light" />
      <path :d="STAR" transform="translate(-6 22) scale(0.8)" class="fill-merlin-gold" />
      <circle cx="14" cy="30" r="2" class="fill-merlin-gold" />
    </g>

    <g data-part="leg-front">
      <g :transform="at({ x: joints.hip.x + 4, y: joints.hip.y }, pose.legFront.hip)">
        <rect x="-6.5" y="0" width="13" :height="LEG.thigh + 4" rx="6.5" class="fill-merlin-robe-dark" />
        <g :transform="`translate(0 ${LEG.thigh}) rotate(${pose.legFront.knee})`">
          <rect x="-5.5" y="-3" width="11" :height="LEG.shank + 3" rx="5.5" class="fill-merlin-robe-dark" />
          <rect x="-6.5" :y="LEG.shank - 25" width="13" :height="25" rx="4" class="fill-merlin-wood" />
          <rect x="-7.5" :y="LEG.shank - 27" width="15" height="5" rx="2.5" class="fill-merlin-gold" />
        </g>
      </g>
      <g :transform="footAt(joints.ankleFront, joints.shankFront)"><path d="M -7 -7 L 6 -7 L 8 -3 Q 17 -2 20 4 Q 18 9.5 11 9.5 L -7 9.5 Z" class="fill-merlin-wood" /></g>
    </g>

    <g :transform="torso">
      <g :transform="head">
        <g data-part="beard">
          <path d="M -13 -28 C -26 -24 -25 -4 -15 4 C -13 -6 -13 -16 -8 -24 Z" class="fill-merlin-beard" />
          <path d="M -16 -6 C -22 18 -12 40 5 58 C 22 42 31 18 27 -6 Z" class="fill-merlin-beard" />
          <path d="M -3 14 C 1 24 3 34 5 44 M 11 14 C 12 24 10 34 6 46" fill="none" class="stroke-merlin-light" stroke-width="1.6" stroke-linecap="round" />
        </g>
        <g data-part="face">
          <circle cx="2" cy="-17" r="19" class="fill-merlin-skin" />
          <circle cx="-14" cy="-15" r="4.2" class="fill-merlin-skin-dark" />
          <ellipse cx="11" cy="-7" rx="4.4" ry="2.7" class="fill-merlin-cheek" opacity="0.5" />
          <path d="M -15 -9 C -8 -2 -1 -3 4 -8 C 8 -13 19 -13 25 -8 C 28 -2 21 4 15 14 C 6 17 -7 13 -15 -9 Z" class="fill-merlin-beard" />
          <circle cx="24" cy="-13" r="5.6" class="fill-merlin-skin-dark" />
          <template v-if="pose.face === 'happy'">
            <path d="M 3.5 -17 q 3.5 -5 7 0 M 13.5 -17 q 3.5 -5 7 0" fill="none" class="stroke-merlin-ink" stroke-width="2" stroke-linecap="round" />
            <path d="M 8.5 -22.5 q 3.5 -3 7 0 M 18 -22.5 q 3.5 -3 7 0" fill="none" class="stroke-merlin-beard" stroke-width="3.2" stroke-linecap="round" />
            <path d="M 11 -3.5 q 5 8 10 0 Z" class="fill-merlin-ink" />
          </template>
          <template v-else>
            <circle cx="8" cy="-17" r="2.5" class="fill-merlin-ink" />
            <circle cx="18" cy="-17" r="2.5" class="fill-merlin-ink" />
            <circle cx="8.8" cy="-17.9" r="0.8" class="fill-merlin-beard" />
            <circle cx="18.8" cy="-17.9" r="0.8" class="fill-merlin-beard" />
            <path v-if="pose.face === 'focus'" d="M 4 -24.5 L 12 -22 M 14 -22 L 22 -24.5" fill="none" class="stroke-merlin-beard" stroke-width="3.2" stroke-linecap="round" />
            <path v-else-if="pose.face === 'thinking'" d="M 4 -23 L 12 -23 M 14 -26.5 Q 18 -29 22 -25" fill="none" class="stroke-merlin-beard" stroke-width="3.2" stroke-linecap="round" />
            <path v-else d="M 4 -23 q 4 -2.5 8 0 M 14 -23 q 4 -2.5 8 0" fill="none" class="stroke-merlin-beard" stroke-width="3.2" stroke-linecap="round" />
            <path v-if="pose.face === 'calm'" d="M 11 -3.5 q 4.5 4 9 0" fill="none" class="stroke-merlin-ink" stroke-width="2" stroke-linecap="round" />
            <path v-else d="M 12 -3 L 19 -3" fill="none" class="stroke-merlin-ink" stroke-width="2" stroke-linecap="round" />
          </template>
        </g>
        <g data-part="hat">
          <ellipse cx="3" cy="-34" rx="31" ry="7.5" class="fill-merlin-robe-dark" />
          <path d="M -17 -37 C -15 -58 -10 -70 -27 -88 C 3 -84 23 -62 25 -37 Q 4 -29 -17 -37 Z" class="fill-merlin-robe" />
          <path d="M -17 -37 C -15 -58 -10 -70 -27 -88 C -22 -80 -19 -62 -15 -36 Z" class="fill-merlin-robe-dark" opacity="0.5" />
          <path d="M -17.5 -43 Q 4 -35 25 -43 L 25 -37.5 Q 4 -29.5 -17.5 -37.5 Z" class="fill-merlin-gold" />
          <path :d="STAR" transform="translate(5 -59) scale(1.25)" class="fill-merlin-gold" />
        </g>
      </g>
    </g>

    <g data-part="arm-front">
      <g :transform="at(joints.shoulder, frontArm)">
        <rect x="-6.5" y="-5" width="13" :height="ARM.upper + 7" rx="6.5" class="fill-merlin-robe" />
        <g :transform="`translate(0 ${ARM.upper}) rotate(${-pose.armFront.elbow})`">
          <path :d="`M -6.5 -2 L 6.5 -2 L 10 ${ARM.lower - 8} L -10 ${ARM.lower - 8} Z`" class="fill-merlin-robe" />
          <rect x="-10.5" :y="ARM.lower - 9" width="21" height="6" rx="3" class="fill-merlin-gold" />
          <circle cx="0" :cy="ARM.lower + 2" r="6.5" class="fill-merlin-skin" />
        </g>
      </g>
    </g>
  </component>
</template>
