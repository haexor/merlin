<!--
  Merlin as an actor (DESIGN.md section 4, `MerlinPuppet`; FR-035): a figure made of named groups
  whose pose is a function of the time and the state. This component draws the pose it is given and
  moves nothing by itself; the pose comes from `poseAt` in app/lib/scene/puppet.ts.

  THE CONTRACT OF THE ART. This is the FIRST version, made of simple shapes. The final art is drawn
  later (from a sketch, in Inkscape) and replaces the shapes, not the names or the joints:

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
import { ARM, FOOT_FOLLOWS, jointsOf, LEG, PUPPET_VIEWBOX, TORSO, type Pose, type Point } from "~/lib/scene/puppet";

const props = defineProps<{
  pose: Pose;
  /** The text alternative; without it the figure is decoration for a screen reader. */
  title?: string;
  /** Draw a picture of its own instead of a group inside a stage. */
  standalone?: boolean;
}>();

const joints = computed(() => jointsOf(props.pose));
const at = (point: Point, angle = 0): string => `translate(${point.x} ${point.y}) rotate(${-angle})`;
const backArm = computed(() => props.pose.armBack.shoulder + props.pose.lean);
const frontArm = computed(() => props.pose.armFront.shoulder + props.pose.lean);
const torso = computed(() => at(joints.value.hip, -props.pose.lean));
const head = computed(() => `translate(0 ${-TORSO - 4}) rotate(${props.pose.head})`);
const viewBox = `${PUPPET_VIEWBOX.x} ${PUPPET_VIEWBOX.y} ${PUPPET_VIEWBOX.width} ${PUPPET_VIEWBOX.height}`;
const footAt = (ankle: Point, shank: number): string => at(ankle, shank * FOOT_FOLLOWS);
</script>

<template>
  <component :is="standalone ? 'svg' : 'g'" :viewBox="standalone ? viewBox : undefined" :role="title ? 'img' : undefined" :aria-label="title" :aria-hidden="title ? undefined : true" data-testid="merlin-puppet">
    <g data-part="staff" :transform="at(joints.handBack, backArm + pose.armBack.elbow)">
      <path d="M 0 -104 L 0 72" class="stroke-merlin-wood" stroke-width="5" stroke-linecap="round" fill="none" />
      <circle cx="0" cy="-108" r="8" class="fill-merlin-gold stroke-merlin-wood" stroke-width="2" />
    </g>

    <g data-part="arm-back">
      <g :transform="at(joints.shoulder, backArm)">
        <rect x="-6" y="-4" width="12" :height="ARM.upper + 4" rx="6" class="fill-merlin-robe-dark" />
        <g :transform="`translate(0 ${ARM.upper}) rotate(${-pose.armBack.elbow})`">
          <path :d="`M -5 0 L 5 0 L 8 ${ARM.lower - 8} L -8 ${ARM.lower - 8} Z`" class="fill-merlin-robe-dark" />
          <circle cx="0" :cy="ARM.lower - 2" r="5.5" class="fill-merlin-skin" />
        </g>
      </g>
    </g>

    <g data-part="leg-back">
      <g :transform="at({ x: joints.hip.x - 4, y: joints.hip.y }, pose.legBack.hip)">
        <rect x="-6" y="0" width="12" :height="LEG.thigh + 4" rx="6" class="fill-merlin-robe-dark" />
        <g :transform="`translate(0 ${LEG.thigh}) rotate(${pose.legBack.knee})`">
          <rect x="-5" y="0" width="10" :height="LEG.shank" rx="5" class="fill-merlin-robe-dark" />
        </g>
      </g>
      <g :transform="footAt(joints.ankleBack, joints.shankBack)"><path d="M -6 -5 L 4 -5 L 14 2 Q 19 7 14 9 L -6 9 Z" class="fill-merlin-wood" /></g>
    </g>

    <g data-part="robe" :transform="torso">
      <path d="M -17 -50 Q -19 -57 -9 -58 L 9 -58 Q 19 -57 17 -50 L 29 36 Q 0 44 -29 36 Z" class="fill-merlin-robe" />
      <path d="M -29 36 Q 0 44 29 36" fill="none" class="stroke-merlin-gold" stroke-width="3" stroke-linecap="round" />
      <rect x="-20" y="-12" width="40" height="5" rx="2.5" class="fill-merlin-gold" />
      <path d="M -9 -58 L 0 -38 L 9 -58 Z" class="fill-merlin-light" />
    </g>

    <g data-part="leg-front">
      <g :transform="at({ x: joints.hip.x + 4, y: joints.hip.y }, pose.legFront.hip)">
        <rect x="-6" y="0" width="12" :height="LEG.thigh + 4" rx="6" class="fill-merlin-robe-dark" />
        <g :transform="`translate(0 ${LEG.thigh}) rotate(${pose.legFront.knee})`">
          <rect x="-5" y="0" width="10" :height="LEG.shank" rx="5" class="fill-merlin-robe-dark" />
        </g>
      </g>
      <g :transform="footAt(joints.ankleFront, joints.shankFront)"><path d="M -6 -5 L 4 -5 L 14 2 Q 19 7 14 9 L -6 9 Z" class="fill-merlin-wood" /></g>
    </g>

    <g :transform="torso">
      <g :transform="head">
        <g data-part="beard">
          <path d="M -10 -10 C -13 12 -2 30 8 34 C 18 28 22 10 18 -8 C 12 -2 -2 -2 -10 -10 Z" class="fill-merlin-beard" />
        </g>
        <g data-part="face">
          <circle cx="3" cy="-15" r="14" class="fill-merlin-skin" />
          <circle cx="16" cy="-13" r="2.6" class="fill-merlin-skin stroke-merlin-ink" stroke-width="0.8" />
          <template v-if="pose.face === 'happy'">
            <path d="M 5 -19 q 2.5 -3.5 5 0 M 12 -19 q 2.5 -3.5 5 0" fill="none" class="stroke-merlin-ink" stroke-width="1.8" stroke-linecap="round" />
            <path d="M 8 -8 q 5 6 10 0 Z" class="fill-merlin-ink" />
          </template>
          <template v-else>
            <circle cx="8" cy="-18" r="1.9" class="fill-merlin-ink" />
            <circle cx="15" cy="-18" r="1.9" class="fill-merlin-ink" />
            <path v-if="pose.face === 'focus'" d="M 4 -23 L 10 -21 M 12 -21 L 18 -23" fill="none" class="stroke-merlin-ink" stroke-width="1.6" stroke-linecap="round" />
            <path v-else-if="pose.face === 'thinking'" d="M 5 -22 L 10 -22 M 12 -24 L 18 -22" fill="none" class="stroke-merlin-ink" stroke-width="1.6" stroke-linecap="round" />
            <path v-if="pose.face === 'calm'" d="M 9 -8 q 4 3.5 8 0" fill="none" class="stroke-merlin-ink" stroke-width="1.8" stroke-linecap="round" />
            <path v-else d="M 10 -8 L 16 -8" fill="none" class="stroke-merlin-ink" stroke-width="1.8" stroke-linecap="round" />
          </template>
        </g>
        <g data-part="hat">
          <path d="M -14 -26 C -11 -42 -9 -52 -17 -66 C -4 -60 12 -46 19 -26 Z" class="fill-merlin-robe" />
          <ellipse cx="3" cy="-26" rx="23" ry="5" class="fill-merlin-robe-dark" />
          <path d="M 2 -44 l 2.4 4.9 5.4 .8 -3.9 3.8 .9 5.4 -4.8 -2.6 -4.8 2.6 .9 -5.4 -3.9 -3.8 5.4 -.8 z" class="fill-merlin-gold" />
        </g>
      </g>
    </g>

    <g data-part="arm-front">
      <g :transform="at(joints.shoulder, frontArm)">
        <rect x="-6" y="-4" width="12" :height="ARM.upper + 4" rx="6" class="fill-merlin-robe" />
        <g :transform="`translate(0 ${ARM.upper}) rotate(${-pose.armFront.elbow})`">
          <path :d="`M -5 0 L 5 0 L 8 ${ARM.lower - 8} L -8 ${ARM.lower - 8} Z`" class="fill-merlin-robe" />
          <circle cx="0" :cy="ARM.lower - 2" r="5.5" class="fill-merlin-skin" />
        </g>
      </g>
    </g>
  </component>
</template>
