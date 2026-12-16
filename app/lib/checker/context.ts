/**
 * What the task tells the checker (contracts/checker.md section 2): which variables may be written,
 * how a number is to be rounded and which relations the task gives between its unknowns.
 */
export interface CheckContext {
  /** The variables the student may write; indexed ones as `x1` or `x₁`. */
  readonly variables: readonly string[];
  /** If the task names a rounding, the number of decimals; the exact value is rounded, not the input. */
  readonly rounding?: { readonly decimals: number };
  /**
   * Relations the task gives, each as an equation `variable = term` in the students' notation, such
   * as `p = -6` or `D = (p/2)^2 - q`. A solution path is checked with every such variable replaced
   * by what the relation says, so a line may use the name or the number (contracts/checker.md section 3).
   */
  readonly relations?: readonly string[];
}
