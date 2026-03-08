import { Transform } from "stream";

const lineNumberer = () => {
    let lineNumber = 1;
    let remainder = "";

    const numberer = new Transform({
        transform(chunk, _encoding, callback) {
            const text = remainder + chunk.toString();
            const lines = text.split("\n");
            remainder = lines.pop();
            const output = lines.map((line) => `${lineNumber++} | ${line}`).join("\n");
            if (output) this.push(output + "\n");
            callback();
        },
        flush(callback) {
            if (remainder !== "") {
                this.push(`${lineNumber} | ${remainder}`);
            }
            callback();
        },
    });

    process.stdin.pipe(numberer).pipe(process.stdout);
};

lineNumberer();
