import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const verify = async () => {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const checksumsPath = path.join(__dirname, "checksums.json");

    let raw;
    try {
        raw = fs.readFileSync(checksumsPath, "utf8");
    } catch {
        throw new Error("FS operation failed");
    }

    const checksums = JSON.parse(raw);

    for (const [filename, expected] of Object.entries(checksums)) {
        const filePath = path.join(__dirname, filename);

        const actual = await new Promise((resolve, reject) => {
            const hash = crypto.createHash("sha256");
            const stream = fs.createReadStream(filePath);
            stream.on("error", reject);
            stream.on("data", (chunk) => hash.update(chunk));
            stream.on("end", () => resolve(hash.digest("hex")));
        });

        const status = actual === expected ? "OK" : "FAIL";
        console.log(`${filename} — ${status}`);
    }
};

await verify();
