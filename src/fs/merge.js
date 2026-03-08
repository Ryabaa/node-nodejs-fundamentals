import fs from "fs/promises";
import path from "path";

const merge = async () => {
    const args = process.argv.slice(2);
    const filesIndex = args.indexOf("--files");
    const partsPath = path.resolve("workspace", "parts");
    const outputPath = path.resolve("workspace", "merged.txt");

    let filesToMerge;

    if (filesIndex !== -1 && args[filesIndex + 1]) {
        const names = args[filesIndex + 1].split(",");
        filesToMerge = names.map((name) => {
            const fullPath = path.join(partsPath, name);
            try {
                fs.statSync(fullPath);
            } catch {
                throw new Error("FS operation failed");
            }
            return fullPath;
        });
    } else {
        try {
            const stat = fs.statSync(partsPath);
            if (!stat.isDirectory()) throw new Error("FS operation failed");
        } catch {
            throw new Error("FS operation failed");
        }

        let items;
        try {
            items = fs.readdirSync(partsPath);
        } catch {
            throw new Error("FS operation failed");
        }

        filesToMerge = items
            .filter((item) => path.extname(item) === ".txt")
            .sort()
            .map((item) => path.join(partsPath, item));

        if (filesToMerge.length === 0) {
            throw new Error("FS operation failed");
        }
    }

    const contents = filesToMerge.map((filePath) => {
        try {
            return fs.readFileSync(filePath, "utf8");
        } catch {
            throw new Error("FS operation failed");
        }
    });

    try {
        fs.writeFileSync(outputPath, contents.join(""));
    } catch {
        throw new Error("FS operation failed");
    }
};

await merge();
