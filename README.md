# @karfekr/date-engine

Extracted from Persian Calendar by Hossein Maleknejad and contributors (GPL-3.0-only). This dependency-free npm package ships TypeScript source for bundlers such as esbuild. It has no Obsidian imports.

Use formatPattern, parsePattern, validatePattern and compilePattern with standard mode for filenames and bracketed mode for folders. Calendar conversion and week settings belong to the caller.

## Install from GitHub

Replace `<commit>` with a full commit SHA for reproducible installs.

```sh
npm install "git+https://github.com/HamidRezaAshkiyan/persian-date-engine.git#<commit>"
```

```ts
import { formatPattern, parsePattern } from "@karfekr/date-engine";

const date = { jy: 1404, jm: 1, jd: 1 };
formatPattern("Journal/[jYYYY]", date, "bracketed"); // Journal/1404
formatPattern("jYYYY-jMM-jDD", date); // 1404-01-01
parsePattern("jYYYY-jMM-jDD", "1404-01-01"); // { jy: 1404, jm: 1, jd: 1 }
```

## Development

Use Node.js 24. Run `npm ci`, `npm run typecheck` and `npm test`. Use `npm pack --dry-run` to inspect the distributable files.

The original extraction is documented in [Persian Calendar #164](https://github.com/karfekr/obsidian-persian-calendar/pull/164). The standalone source matches Calendar commit `9ee6d5d`. When updating either plugin, pin the same tested revision in both manifests and regenerate their lockfiles.
