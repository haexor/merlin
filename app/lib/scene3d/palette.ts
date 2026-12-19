/**
 * The colours of the 3D figure (DESIGN.md section 8): read from the roles `--merlin-*` in
 * `app/assets/css/puppet.css`, the same ones the flat figure uses, so a colour changes in one place
 * and the two figures never differ. This file has no colour of its own.
 */
export const PALETTE_ROLES = ["robe", "robe-dark", "light", "beard", "skin", "skin-dark", "cheek", "ink", "gold", "wood"] as const;
export type PaletteRole = (typeof PALETTE_ROLES)[number];
export type Palette = Readonly<Record<PaletteRole, string>>;

/** The colour of each role as the stylesheet defines it, read on `root` (the document element). */
export function readPalette(root: Element): Palette {
  const style = getComputedStyle(root);
  const read = (role: PaletteRole): string => {
    const value = style.getPropertyValue(`--merlin-${role}`).trim();
    if (value === "") throw new Error(`The colour role --merlin-${role} is not defined: is puppet.css loaded?`);
    return value;
  };
  return Object.fromEntries(PALETTE_ROLES.map((role) => [role, read(role)])) as Palette;
}
