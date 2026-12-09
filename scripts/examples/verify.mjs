import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const report = fileURLToPath(new URL("../../reports/examples/verification.json", import.meta.url));
if (!fs.existsSync(report)) {
  console.error("Missing reports/examples/verification.json. Run examples:audit first.");
  process.exit(1);
}
const result = JSON.parse(fs.readFileSync(report, "utf8"));
console.log(JSON.stringify({ ...result, policy: "No generated example is presented as executed unless its verification_status is verified or reviewed." }, null, 2));
