import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const dynamic = async () => {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const pluginName = process.argv[2];
    const pluginPath = path.join(__dirname, "plugins", `${pluginName}.js`);

    try {
        const plugin = await import(pathToFileURL(pluginPath).href);
        const result = plugin.run();
        console.log(result);
    } catch {
        console.log("Plugin not found");
        process.exit(1);
    }
};

await dynamic();
