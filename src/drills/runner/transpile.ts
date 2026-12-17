import { transform } from 'sucrase';

/**
 * Turns the learner's TypeScript into JavaScript the worker can run: types are stripped and
 * `export` becomes assignments on an `exports` object. Nothing is type-checked here: sucrase
 * only removes annotations, so a type error still runs (VS Code is where types get checked).
 * Throws a `SyntaxError` with a position when the code doesn't parse.
 */
export function transpile(source: string): string {
  try {
    return transform(source, { transforms: ['typescript', 'imports'], disableESTransforms: true }).code;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new SyntaxError(message);
  }
}

/**
 * Evaluates transpiled code and returns what it exported.
 *
 * This is the one place Kinetic runs learner-typed text as code, on purpose: the learner is
 * writing the solution and wants to run it. It happens only inside the dedicated Web Worker
 * (no DOM, no storage, terminated after every run or timeout), never on the page itself.
 * `require` is shadowed so `import` statements fail with a clear message instead of reaching out.
 */
export function evaluateModule(js: string): Record<string, unknown> {
  const exports: Record<string, unknown> = {};
  const refuseImports = (name: string) => {
    throw new Error(`Imports are not available in the browser editor (tried to import "${name}"). Everything you need is built in.`);
  };
  // allow-eval: learner-authored solution code, evaluated only inside the sandboxing Worker (see above)
  new Function('exports', 'require', js)(exports, refuseImports);
  return exports;
}
