import { readFileSync } from "node:fs";

const { pull_request: pr } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
if (!pr) throw new Error("This check requires a pull_request event.");

if (pr.user?.login === "dependabot[bot]") {
  console.log("Dependabot manages its own branch names and dependency update titles.");
} else {
  const branch = /^feature\/(PT-\d{3})-[a-z0-9]+(?:-[a-z0-9]+)*$/.exec(pr.head.ref);
  if (!branch) throw new Error("Use a branch such as feature/PT-003-github-workflows.");

  const task = branch[1];
  const taskNumber = Number(task.slice(3));
  if (taskNumber < 1 || taskNumber > 56) {
    throw new Error("Use an approved task ID from PT-001 to PT-056 in plan.md.");
  }
  if (!new RegExp(`\\b${task}\\b`).test(pr.title)) {
    throw new Error(`Include the branch task ID ${task} in the pull request title.`);
  }
  console.log("Pull request task ID and branch convention are valid.");
}
