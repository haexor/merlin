/**
 * What the task tells the checker (contracts/checker.md section 2): which variables may be written
 * and how a number is to be rounded. The relations a task gives between its unknowns join this
 * with the check of solution paths.
 */
export interface CheckContext {
  /** The variables the student may write; indexed ones as `x1` or `x₁`. */
  readonly variables: readonly string[];
  /** If the task names a rounding, the number of decimals; the exact value is rounded, not the input. */
  readonly rounding?: { readonly decimals: number };
}
