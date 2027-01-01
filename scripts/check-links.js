const { chromium } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../dist/portfolio");
const base = new URL("https://rafayabdual4-jpg.github.io/portfolio/");

function findPages(folder) {
    return fs.readdirSync(folder, {
        withFileTypes: true
    }).flatMap(entry => {
        const file = path.join(folder, entry.name);

        if (entry.isDirectory()) {
            return findPages(file);
        }

        return file.endsWith(".html") ? [file] : [];
    });
}

async function checkLinks() {
    const browser = await chromium.launch();
    let errors = 0;
    let checked = 0;

    try {
        const page = await browser.newPage();
        const pages = findPages(root);

        if (pages.length === 0) {
            throw new Error("No HTML files found.");
        }

        for (const file of pages) {
            const html = fs.readFileSync(file, "utf8");

            const relative = path.relative(root, file)
                .split(path.sep).join("/");

            const pageURL = new URL(relative, base);

            console.log("Checking:", relative);

            const links = await page.evaluate(content => {
                const doc = new DOMParser()
                    .parseFromString(content, "text/html");

                return [...doc.querySelectorAll("[href], [src]")]
                    .flatMap(element =>
                        ["href", "src"]
                            .filter(attr => element.hasAttribute(attr))
                            .map(attr => element.getAttribute(attr))
                    );
            }, html);

            for (const link of links) {
                try {
                    if (!link.trim()) {
                        throw new Error("Empty reference");
                    }

                    const url = new URL(link, pageURL);

                    if (url.origin !== base.origin) {
                        continue;
                    }

                    checked++;

                    if (!url.pathname.startsWith(base.pathname)) {
                        throw new Error("Outside portfolio path");
                    }

                    const localPath = decodeURIComponent(
                        url.pathname.slice(base.pathname.length)
                    );

                    let target = path.resolve(root, localPath);

                    if (target !== root &&
                        !target.startsWith(root + path.sep)) {
                        throw new Error("Invalid file path");
                    }

                    if (fs.existsSync(target) &&
                        fs.statSync(target).isDirectory()) {
                        target = path.join(target, "index.html");
                    }

                    if (!fs.existsSync(target) ||
                        !fs.statSync(target).isFile()) {
                        throw new Error("Missing file");
                    }

                    if (url.hash && target.endsWith(".html")) {
                        const content = fs.readFileSync(target, "utf8");
                        const id = decodeURIComponent(url.hash.slice(1));

                        const exists = await page.evaluate(
                            ({ content, id }) => {
                                const doc = new DOMParser()
                                    .parseFromString(content, "text/html");

                                return doc.getElementById(id) !== null;
                            },
                            { content, id }
                        );

                        if (!exists) {
                            throw new Error("Missing section ID");
                        }
                    }

                    console.log("PASS:", link);

                } catch (error) {
                    console.error(
                        `FAIL: ${relative} -> ${link}: ${error.message}`
                    );
                    errors++;
                }
            }
        }

        console.log(`Checked ${checked} internal references.`);

        if (errors > 0) {
            throw new Error(`${errors} broken references found.`);
        }

        console.log("T2 PASSED: All internal references are valid.");

    } finally {
        await browser.close();
    }
}

checkLinks().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});