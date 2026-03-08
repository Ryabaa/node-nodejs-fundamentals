import fs from "fs";
import path from "path";
import { Transform } from "stream";

const split = async () => {
    const args = process.argv.slice(2);
    const linesIndex = args.indexOf("--lines");
    const chunkSize = linesIndex !== -1 ? parseInt(args[linesIndex + 1]) || 10 : 10;

    const sourcePath = path.resolve("source.txt");

    let remainder = "";
    let lineBuffer = [];
    let chunkIndex = 1;

    const writeChunk = (lines) => {
        const dest = path.resolve(`chunk_${chunkIndex++}.txt`);
        fs.writeFileSync(dest, lines.join("\n") + "\n");
    };

    const splitter = new Transform({
        transform(chunk, _encoding, callback) {
            const text = remainder + chunk.toString();
            const lines = text.split("\n");
            remainder = lines.pop();
            lineBuffer.push(...lines);

            while (lineBuffer.length >= chunkSize) {
                writeChunk(lineBuffer.splice(0, chunkSize));
            }
            callback();
        },
        flush(callback) {
            if (remainder !== "") lineBuffer.push(remainder);
            while (lineBuffer.length > 0) {
                writeChunk(lineBuffer.splice(0, chunkSize));
            }
            callback();
        },
    });

    const readable = fs.createReadStream(sourcePath);
    readable.pipe(splitter);
    splitter.resume();
};

await split();
