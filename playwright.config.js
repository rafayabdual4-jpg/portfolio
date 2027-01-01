const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
    testDir: "./tests",
    timeout: 30000,

    use: {
        baseURL: "http://127.0.0.1:8080/portfolio/",
        browserName: "chromium",
        headless: true,
        screenshot: "only-on-failure"
    },

    webServer: {
        command: "python -m http.server 8080 --bind 127.0.0.1 --directory dist",
        url: "http://127.0.0.1:8080/portfolio/",
        reuseExistingServer: false,
        timeout: 30000
    }
});