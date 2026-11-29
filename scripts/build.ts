/** Package non-TypeScript resources beside the compiled entry point. */
import { copyFileSync } from "node:fs";
for (const file of ["plugin.json", "reader.py"]) copyFileSync(file, `dist/${file}`);
