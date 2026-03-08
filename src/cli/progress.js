import { parseArgs } from "util";

const progress = () => {
    const { values } = parseArgs({
        options: {
            duration: { type: "string", default: "5000" },
            interval: { type: "string", default: "100" },
            length: { type: "string", default: "30" },
            color: { type: "string", default: "" },
        },
        strict: false,
    });

    const duration = parseInt(values.duration) || 5000;
    const interval = parseInt(values.interval) || 100;
    const length = parseInt(values.length) || 30;

    let colorCode = "";
    const hexMatch = values.color && /^#([0-9A-Fa-f]{2})([0-9A-Fa-f]{2})([0-9A-Fa-f]{2})$/.exec(values.color);
    if (hexMatch) {
        const r = parseInt(hexMatch[1], 16);
        const g = parseInt(hexMatch[2], 16);
        const b = parseInt(hexMatch[3], 16);
        colorCode = `\x1b[38;2;${r};${g};${b}m`;
    }

    const steps = Math.floor(duration / interval);
    let step = 0;

    const render = () => {
        const pct = Math.min(Math.round((step / steps) * 100), 100);
        const filled = Math.round((pct / 100) * length);
        const empty = length - filled;
        const bar = "█".repeat(filled) + " ".repeat(empty);
        const coloredBar = colorCode ? `${colorCode}${"█".repeat(filled)}\x1b[0m${" ".repeat(empty)}` : bar;

        process.stdout.write(`\r[${coloredBar}] ${pct}%`);
    };

    render();

    const timer = setInterval(() => {
        step++;
        render();

        if (step >= steps) {
            clearInterval(timer);
            process.stdout.write("\nDone!\n");
        }
    }, interval);
};

progress();
