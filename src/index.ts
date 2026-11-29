/** Independent plugin: its only Nova import is the published API contract. */
import type {
    ImagePlugin,
    ImagePluginResult,
    PluginPythonAPI
} from "@nova/plugin-sdk";

let python: PluginPythonAPI;

export default {
    initialize(context) {
        python = context.python;
    },
    async open(filePath) {
        const result = await python.run("reader.py", [filePath]);
        return JSON.parse(result.stdout) as ImagePluginResult;
    },
    async readMetadata(filePath) {
        const result = await python.run("reader.py", [filePath, "--metadata"]);
        return { format: "json" as const, content: result.stdout };
    }
} satisfies ImagePlugin;
