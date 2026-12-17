# TypeScript drills (VS Code)

Your TypeScript solutions live here, one file per drill, named after the drill (`two-sum.ts`).
They run against the same test cases as the in-browser editor at `/#/practice`.

```sh
npm run drill -- --list                # every drill and the file it uses
npm run drill -- two-sum               # creates practice/ts/two-sum.ts from the starter, then runs it
npm run drill -- two-sum --watch       # re-run on every save
```

- The file must `export` the function or class named in the starter. Keep that name.
- Node runs the file directly by stripping types, so annotations are fine but `enum`, `namespace`
  and constructor parameter properties are not. VS Code checks the types for you (see `tsconfig.json`).
- The starter is never edited in place: the pristine copy lives in `src/drills/<id>/starter.ts`
  and is what the browser editor and "Reset to starter" use.
- The C# twin of each drill is in `../Drills/`. Solve either, or both.
