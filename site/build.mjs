import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", "<!doctype html><title>Site</title><h1>Web app on Frontie hosting</h1>");
