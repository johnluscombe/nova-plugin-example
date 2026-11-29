import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import plugin from "../dist/index.js";

test("packaged plugin uses only injected host services to decode its own source", async () => {
    const directory = mkdtempSync(path.join(tmpdir(), "nova-sdk-example-"));
    try {
        const source = path.join(directory, "example.sdkdemo");
        writeFileSync(source, JSON.stringify({title: "External example", value: 42}));
        plugin.initialize({ python: { run(script, args) {
            return Promise.resolve({stdout: execFileSync(process.env.NOVA_TEST_PYTHON ?? "python3", [path.resolve("dist", script), ...args], {encoding: "utf8"}), stderr: ""});
        } } });
        assert.equal((await plugin.open(source)).metadata.Value, 42);
        assert.equal(JSON.parse((await plugin.readMetadata(source)).content).title, "External example");
        writeFileSync(source, "{}");
        await assert.rejects(async () => plugin.open(source), /Expected a title/);
    } finally { rmSync(directory, {recursive: true, force: true}); }
});
