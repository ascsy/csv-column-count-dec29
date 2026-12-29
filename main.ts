// First to pass: CSV column count (make.fun).
// Reads the single input file as raw bytes and writes, per LF-ended
// line, the field count: 1 plus the commas outside double quotes.
// A double quote toggles the quoted flag wherever it stands, except
// that a doubled double quote while inside quotes is one literal
// quote and leaves the flag on. Only bytes 0x2C (comma), 0x22
// (double quote) and 0x0A (LF) mean anything, so the scan is over
// bytes and no decoding can change a line boundary.
const fs = require("fs");

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = fs.readdirSync(inputDir).find((entry) => entry.endsWith(".in"));
const data = fs.readFileSync(inputDir + "/" + name);

const out = [];
let fields = 1;
let quoted = false;
let lineHasBytes = false;
for (let i = 0; i < data.length; i++) {
  const b = data[i];
  if (b === 10) {
    out.push(fields);
    fields = 1;
    quoted = false;
    lineHasBytes = false;
  } else if (b === 34) {
    lineHasBytes = true;
    if (quoted && data[i + 1] === 34) {
      i++; // doubled quote inside quotes: literal, flag stays on
    } else {
      quoted = !quoted;
    }
  } else {
    lineHasBytes = true;
    if (b === 44 && !quoted) fields++;
  }
}
if (lineHasBytes) out.push(fields);

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(
  outputDir + "/" + name.slice(0, -3) + ".out",
  out.length ? out.join("\n") + "\n" : "",
);
