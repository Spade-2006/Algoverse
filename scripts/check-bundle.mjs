/** Fails if the built game contains a hidden test. Run it after `npm run build`. */
import fs from "node:fs";

const HIDDEN = new URL("../backend/challenges/", import.meta.url);
const BUNDLE = new URL("../frontend/dist/assets/", import.meta.url);

const names = fs.readdirSync(HIDDEN).flatMap((file) => JSON.parse(fs.readFileSync(new URL(file, HIDDEN), "utf8")).hidden.map(({ name }) => name));
const code = fs.readdirSync(BUNDLE).filter((file) => file.endsWith(".js")).map((file) => fs.readFileSync(new URL(file, BUNDLE), "utf8")).join("\n");

const leaked = names.filter((name) => code.includes(`"${name}"`) || code.includes(`\`${name}\``));
if (leaked.length > 0) {
  console.error(`Hidden tests in the built game: ${leaked.join(", ")}`);
  process.exit(1);
}
console.log(`None of the ${names.length} hidden tests is in the built game.`);
