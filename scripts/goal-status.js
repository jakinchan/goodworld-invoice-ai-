const fs = require("fs");
const path = require("path");

const file = path.join(process.cwd(), "goals", "requirements-checklist.yaml");
const text = fs.readFileSync(file, "utf8");

const items = [];
let current = null;

for (const line of text.split(/\r?\n/)) {
  const idMatch = line.match(/^\s+- id:\s*([A-Z0-9_-]+)/);
  if (idMatch) {
    current = {
      id: idMatch[1],
      title: "",
      priority: "must",
      done: false,
    };
    items.push(current);
    continue;
  }

  if (!current) continue;

  const titleMatch = line.match(/^\s+title:\s*(.+)$/);
  if (titleMatch) {
    current.title = titleMatch[1].replace(/^["']|["']$/g, "");
    continue;
  }

  const priorityMatch = line.match(/^\s+priority:\s*(\w+)/);
  if (priorityMatch) {
    current.priority = priorityMatch[1];
    continue;
  }

  const doneMatch = line.match(/^\s+done:\s*(true|false)/);
  if (doneMatch) {
    current.done = doneMatch[1] === "true";
  }
}

const total = items.length;
const done = items.filter((item) => item.done).length;
const mustItems = items.filter((item) => item.priority === "must");
const unfinishedMust = mustItems.filter((item) => !item.done);

console.log(`Goal status: ${done}/${total} total done`);
console.log(`Must status: ${mustItems.length - unfinishedMust.length}/${mustItems.length} must done`);

if (unfinishedMust.length > 0) {
  console.log("Unfinished must requirements:");
  for (const item of unfinishedMust) {
    console.log(`- ${item.id}: ${item.title}`);
  }
  console.log("Continue implementation.");
  process.exitCode = 1;
} else {
  console.log("All must requirements are done.");
}
