import { Transform } from "stream";

const filter = () => {
    const args = process.argv.slice(2);
    const patternIndex = args.indexOf("--pattern");
    const pattern = patternIndex !== -1 ? args[patternIndex + 1] : "";

    let remainder = "";

    const filterer = new Transform({
        transform(chunk, _encoding, callback) {
            const text = remainder + chunk.toString();
            const lines = text.split("\n");
            remainder = lines.pop();
            const matching = lines.filter((line) => line.includes(pattern));
            if (matching.length) this.push(matching.join("\n") + "\n");
            callback();
        },
        flush(callback) {
            if (remainder !== "" && remainder.includes(pattern)) {
                this.push(remainder);
            }
            callback();
        },
    });

    process.stdin.pipe(filterer).pipe(process.stdout);
};

filter();
