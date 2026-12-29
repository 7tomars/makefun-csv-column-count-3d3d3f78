import fs from "fs";

// Scanner from the brief, byte by byte: only the ASCII double-quote
// (34), comma (44) and line feed (10) mean anything. Every other byte,
// including every byte of a multi-byte UTF-8 character, a byte-order
// mark and NUL, is ordinary field content, so working on the raw
// buffer is exact and avoids decoding the whole file.
const inputDirectory = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const fileName = fs.readdirSync(inputDirectory)[0];
const data = fs.readFileSync(inputDirectory + "/" + fileName);

const counts = [];
let fields = 1;
let inQuotes = false;

for (let index = 0; index < data.length; index++) {
  const byte = data[index];
  if (byte === 34) {
    // A doubled double-quote inside quotes is one literal quote:
    // consume both and leave the flag on.
    if (inQuotes && data[index + 1] === 34) {
      index++;
    } else {
      inQuotes = !inQuotes;
    }
  } else if (byte === 44 && !inQuotes) {
    fields++;
  } else if (byte === 10) {
    counts.push(fields);
    fields = 1;
    inQuotes = false;
  }
}

// The brief guarantees a trailing line feed; count a final line
// without one anyway rather than dropping it.
if (data.length > 0 && data[data.length - 1] !== 10) counts.push(fields);

fs.writeFileSync(
  outputDirectory + "/" + fileName.slice(0, -2) + "out",
  counts.length ? counts.join("\n") + "\n" : ""
);
