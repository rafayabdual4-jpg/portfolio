const fs = require("node:fs");
const path = require("node:path");

const source = path.join(__dirname, "..", "site");
const destination = path.join(__dirname, "..", "dist", "portfolio");

if (!fs.existsSync(path.join(source, "index.html"))) {
    throw new Error("Missing website homepage.");
}

fs.rmSync(destination, { recursive: true, force: true });
fs.mkdirSync(destination, { recursive: true });
fs.cpSync(source, destination, { recursive: true });

console.log("Website prepared successfully.");