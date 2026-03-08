import fs from "fs/promises";
import path from "path";

const restore = async () => {
    const snapshotPath = path.resolve("snapshot.json");
    const restorePath = path.resolve("workspace_restored");

    let raw;
    try {
        raw = fs.readFileSync(snapshotPath, "utf8");
    } catch {
        throw new Error("FS operation failed");
    }

    if (fs.existsSync(restorePath)) {
        throw new Error("FS operation failed");
    }

    const snapshot = JSON.parse(raw);

    try {
        fs.mkdirSync(restorePath, { recursive: true });
    } catch {
        throw new Error("FS operation failed");
    }

    for (const entry of snapshot.entries) {
        const target = path.join(restorePath, entry.path);
        try {
            if (entry.type === "directory") {
                fs.mkdirSync(target, { recursive: true });
            } else {
                fs.mkdirSync(path.dirname(target), { recursive: true });
                fs.writeFileSync(target, Buffer.from(entry.content, "base64"));
            }
        } catch {
            throw new Error("FS operation failed");
        }
    }
};

await restore();
