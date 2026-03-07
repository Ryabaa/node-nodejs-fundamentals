import fs from "fs/promises";
import path from "path";

const findByExt = async () => {
    const args = process.argv.slice(2);
    const extIndex = args.indexOf("--ext");
    let ext = extIndex !== -1 && args[extIndex + 1] ? args[extIndex + 1] : "txt";
    if (!ext.startsWith(".")) ext = "." + ext;

    const workspacePath = path.resolve("workspace");

    try {
        const stat = fs.statSync(workspacePath);
        if (!stat.isDirectory()) throw new Error("FS operation failed");
    } catch {
        throw new Error("FS operation failed");
    }

    const results = [];

    const scan = (dir, base) => {
        let items;
        try {
            items = fs.readdirSync(dir);
        } catch {
            throw new Error("FS operation failed");
        }

        for (const item of items) {
            const fullPath = path.join(dir, item);
            const relativePath = base ? `${base}/${item}` : item;
            let itemStat;
            try {
                itemStat = fs.statSync(fullPath);
            } catch {
                throw new Error("FS operation failed");
            }

            if (itemStat.isDirectory()) {
                scan(fullPath, relativePath);
            } else if (path.extname(item) === ext) {
                results.push(relativePath);
            }
        }
    };

    scan(workspacePath, "");

    results.sort();
    results.forEach((r) => console.log(r));
};

await findByExt();
