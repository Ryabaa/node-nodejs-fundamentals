import fs from "fs/promises";
import path from "path";

const snapshot = async () => {
    const workspacePath = path.resolve("workspace");

    try {
        const stat = fs.statSync(workspacePath);
        if (!stat.isDirectory()) throw new Error("FS operation failed");
    } catch {
        throw new Error("FS operation failed");
    }

    const entries = [];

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
                entries.push({ path: relativePath, type: "directory" });
                scan(fullPath, relativePath);
            } else {
                let content;
                try {
                    content = fs.readFileSync(fullPath).toString("base64");
                } catch {
                    throw new Error("FS operation failed");
                }
                entries.push({
                    path: relativePath,
                    type: "file",
                    size: itemStat.size,
                    content,
                });
            }
        }
    };

    scan(workspacePath, "");

    const result = {
        rootPath: workspacePath,
        entries,
    };

    try {
        fs.writeFileSync(
            path.join(path.dirname(workspacePath), "snapshot.json"),
            JSON.stringify(result, null, 2),
        );
    } catch {
        throw new Error("FS operation failed");
    }
};

await snapshot();
