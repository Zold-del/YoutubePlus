import { mkdir, access, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const assetsDir = resolve(fileURLToPath(new URL("../src/assets", import.meta.url)));
const files = [
  {
    name: "icon-128.png",
    base64: "iVBORw0KGgoAAAANSUhEUgAAAIgAAACICAYAAADtZjDiAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAGHRFWHRTb2Z0d2FyZQBQYWludC5ORVQgdmVyc2lvbiA0LjE2oZgkAAABFUlEQVR4Xu3PAQ0AAAjDMO5fNPoHBxTXmKkBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBfAhsAAQFg2NMAAAAASUVORK5CYII="
  },
  {
    name: "backgrounds/cyberpunk-glow.png",
    base64: "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAACXBIWXMAAAsTAAALEwEAmpwYAAABPklEQVR4nO2aQQ6CMBBFdwqVKv//p2e7sIgSXNoi7tSmt0DsK3zMC1BdgETrap3HBwcHBwcH/0Tkuc8EZ3cNaFZSCJCYoHDmUgDQTPmACQHjzAQkC45SMHAaPgIcgP0AYkgD0QD2SBtIP1EBrIO0Ae0gPSAdpA+kAdZAekA7SB9IA2kH6QBtkAh4EhfThzAP4Bo1nu44A8k6xe4La5vUEVUR+LsBhPc84Ga8AXTJ+4FeCEJrbcKS5a4K+273AbJ9VcvQrPNZcUAXuUIqlX7IOCaDuKD2fbF6n9NeFLyoXRVVVfX1M2z+SI3i+AR3s8ReCBFAn6l9xHekQ2H0Fh0k/6voZnyAI3vCPd7AG7pxEw+0C7Jh56xE6nZ8E+5YeeqGb8lz4NH04b+NwHn+ZTS/Rg+ue8B29XvHeu8AAAD//1yDVywlZk+WAAAAAElFTkSuQmCC"
  }
];

async function ensureAssets() {
  await mkdir(assetsDir, { recursive: true });

  for (const file of files) {
    const target = resolve(assetsDir, file.name);
    try {
      await access(target, constants.F_OK);
      continue;
    } catch {
      // file missing, continue
    }
    await mkdir(dirname(target), { recursive: true });
    const buffer = Buffer.from(file.base64.replace(/\s+/g, ""), "base64");
    await writeFile(target, buffer);
  }
}

ensureAssets().catch((error) => {
  console.error("Failed to ensure assets", error);
  process.exitCode = 1;
});
