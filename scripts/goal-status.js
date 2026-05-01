const fs = require("fs");
const path = require("path");

const file = path.join(process.cwd(), "goals", "requirements-checklist.yaml");
const text = fs.readFileSync(file, "utf8");
const total = (text.match(/^\s+- id:/gm) || []).length;
const done = (text.match(/done:\s*true/g) || []).length;
console.log(`Goal status: ${done}/${total} done`);
if (done < total) {
  console.log("Unfinished requirements remain. Continue implementation.");
  process.exitCode = 1;
}
