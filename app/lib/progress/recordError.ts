/** A row of the learning record that was refused. `problems` says why, one sentence each. */
export class RecordError extends Error {
  readonly problems: readonly string[];

  constructor(what: string, problems: readonly string[]) {
    super(`${what} was not written: ${problems.join("; ")}`);
    this.name = "RecordError";
    this.problems = problems;
  }
}
