// Records the quick tour as docs/tour.gif for the README.
// Start `npm run dev`, then: node scripts/record-tour.mjs [path to Chrome]
// The page's clock is stepped by hand, so the motion is even however long a screenshot takes.

import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const URL = `${process.env.DEV_SERVER ?? 'http://localhost:5173'}/panchaangam-viz/?tutorial=1&lang=en`;
const CHROME = process.argv[2] ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUTPUT = new globalThis.URL('../docs/tour.gif', import.meta.url);
const PAGE_SECONDS = [7, 12, 9, 9, 6, 9]; // the second drawing runs for 12 seconds, the fifth for 6
const FPS = 10;
const WIDTH = 460;
const HEIGHT = 620;
const SCALE = 1.5;

const sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

/** Chrome's debugging protocol over a pipe. */
const startChrome = () => {
    const profile = mkdtempSync(new globalThis.URL('../.tour-', import.meta.url).pathname);
    const chrome = spawn(CHROME, [
        '--headless=new', '--remote-debugging-pipe', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars',
        `--window-size=${WIDTH},${HEIGHT}`, 'about:blank',
    ], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
    const waiting = new Map();
    let received = '';
    let lastId = 0;
    chrome.stdio[4].setEncoding('utf8').on('data', (chunk) => {
        const messages = (received + chunk).split('\0');
        received = messages.pop();
        for (const { id, result, error } of messages.map((message) => JSON.parse(message))) {
            if (!id) continue;
            const { resolve, reject } = waiting.get(id);
            waiting.delete(id);
            if (error) reject(new Error(error.message));
            else resolve(result);
        }
    });
    const send = (method, params = {}, sessionId = undefined) => new Promise((resolve, reject) => {
        lastId += 1;
        waiting.set(lastId, { resolve, reject });
        chrome.stdio[3].write(`${JSON.stringify({ id: lastId, method, params, sessionId })}\0`);
    });
    const stop = async () => {
        const closed = new Promise((resolve) => { chrome.once('exit', resolve); });
        chrome.kill();
        await closed;
        rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    };
    return { send, stop };
};

/** The RGB pixels of an 8-bit PNG without interlacing, which is what Chrome writes. */
const decodePng = (png) => {
    const width = png.readUInt32BE(16);
    const height = png.readUInt32BE(20);
    const channels = png[25] === 6 ? 4 : 3;
    const parts = [];
    for (let at = 8; at < png.length;) {
        const length = png.readUInt32BE(at);
        if (png.toString('latin1', at + 4, at + 8) === 'IDAT') parts.push(png.subarray(at + 8, at + 8 + length));
        at += length + 12;
    }
    const data = inflateSync(Buffer.concat(parts));
    const stride = width * channels;
    const rows = Buffer.alloc(stride * height);
    for (let y = 0; y < height; y++) {
        const filter = data[y * (stride + 1)];
        for (let x = 0; x < stride; x++) {
            const left = x >= channels ? rows[y * stride + x - channels] : 0;
            const up = y ? rows[(y - 1) * stride + x] : 0;
            const corner = y && x >= channels ? rows[(y - 1) * stride + x - channels] : 0;
            const p = left + up - corner;
            const [a, b, c] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - corner)];
            const paeth = a <= b && a <= c ? left : b <= c ? up : corner;
            rows[y * stride + x] = data[y * (stride + 1) + 1 + x] + [0, left, up, (left + up) >> 1, paeth][filter];
        }
    }
    const pixels = new Uint32Array(width * height);
    for (let i = 0; i < pixels.length; i++) pixels[i] = (rows[i * channels] << 16) | (rows[i * channels + 1] << 8) | rows[i * channels + 2];
    return { width, height, pixels };
};

const channel = (color, c) => (color >> (16 - 8 * c)) & 255;

/** 255 colors that suit the counted ones, by median cut. */
const makePalette = (counts) => {
    const describe = (colors) => {
        const ranges = [0, 1, 2].map((c) => {
            const values = colors.map(([color]) => channel(color, c));
            return values.reduce((a, b) => Math.max(a, b)) - values.reduce((a, b) => Math.min(a, b));
        });
        const size = Math.max(...ranges);
        return { colors, axis: ranges.indexOf(size), weight: size * Math.sqrt(colors.reduce((sum, [, n]) => sum + n, 0)) };
    };
    const boxes = [describe([...counts])];
    while (boxes.length < 255) {
        const index = boxes.reduce((best, box, i) => (box.weight > boxes[best].weight ? i : best), 0);
        const { colors, axis, weight } = boxes[index];
        if (!weight) break;
        colors.sort((a, b) => channel(a[0], axis) - channel(b[0], axis));
        const half = colors.reduce((sum, [, n]) => sum + n, 0) / 2;
        let cut = 0;
        for (let sum = 0; cut < colors.length - 1 && sum < half; cut++) sum += colors[cut][1];
        cut = Math.max(1, cut);
        boxes.splice(index, 1, describe(colors.slice(0, cut)), describe(colors.slice(cut)));
    }
    // The commonest color of each box, so that the flat areas stay exact.
    return boxes.map(({ colors }) => colors.reduce((best, item) => (item[1] > best[1] ? item : best))[0]);
};

const TRANSPARENT = 255;

/** GIF's variable-width LZW, in blocks of up to 255 bytes. */
const compress = (indexes) => {
    const bytes = [];
    let bits = 0;
    let bitCount = 0;
    let size = 9;
    let next = 258;
    let table = new Map();
    const write = (code) => {
        bits |= code << bitCount;
        bitCount += size;
        while (bitCount >= 8) {
            bytes.push(bits & 255);
            bits >>>= 8;
            bitCount -= 8;
        }
    };
    write(256);
    let prefix = indexes[0];
    for (let i = 1; i < indexes.length; i++) {
        const key = (prefix << 8) | indexes[i];
        const code = table.get(key);
        if (code !== undefined) {
            prefix = code;
            continue;
        }
        write(prefix);
        if (next === 4096) {
            write(256);
            table = new Map();
            size = 9;
            next = 258;
        } else {
            if (next === 1 << size) size += 1;
            table.set(key, next);
            next += 1;
        }
        prefix = indexes[i];
    }
    write(prefix);
    write(257);
    if (bitCount) bytes.push(bits & 255);
    const blocks = [Buffer.from([8])];
    for (let at = 0; at < bytes.length; at += 255) {
        const block = bytes.slice(at, at + 255);
        blocks.push(Buffer.from([block.length, ...block]));
    }
    return Buffer.concat([...blocks, Buffer.from([0])]);
};

const uint16 = (...values) => Buffer.from(values.flatMap((value) => [value & 255, value >> 8]));

/** Each frame holds only the rectangle that changed since the one before. */
const encodeGif = (frames) => {
    const { width, height } = frames[0];
    const counts = new Map();
    for (const { pixels } of frames.filter((_, i) => i % 5 === 0)) for (const color of pixels) counts.set(color, (counts.get(color) ?? 0) + 1);
    const palette = makePalette(counts);
    const nearest = new Map();
    const indexOf = (color) => {
        if (!nearest.has(color)) {
            let best = 0;
            let least = Infinity;
            palette.forEach((candidate, i) => {
                const distance = [0, 1, 2].reduce((sum, c) => sum + (channel(color, c) - channel(candidate, c)) ** 2, 0);
                if (distance < least) [best, least] = [i, distance];
            });
            nearest.set(color, best);
        }
        return nearest.get(color);
    };
    const table = Buffer.alloc(768);
    palette.forEach((color, i) => [0, 1, 2].forEach((c) => { table[i * 3 + c] = channel(color, c); }));
    const out = [Buffer.from('GIF89a'), uint16(width, height), Buffer.from([0xf7, 0, 0]), table, Buffer.from([0x21, 0xff, 11]), Buffer.from('NETSCAPE2.0'), Buffer.from([3, 1, 0, 0, 0])];

    const changed = [];
    let shown = null;
    for (const { pixels } of frames) {
        const indexes = Uint8Array.from(pixels, indexOf);
        let [x0, y0, x1, y1] = [width, height, -1, -1];
        indexes.forEach((value, i) => {
            if (shown && shown[i] === value) return;
            const x = i % width;
            const y = (i - x) / width;
            [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
        });
        if (x1 < 0) {
            changed.at(-1).duration += 1;
            continue;
        }
        const part = new Uint8Array((x1 - x0 + 1) * (y1 - y0 + 1));
        for (let y = y0, at = 0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++, at++) part[at] = shown && shown[y * width + x] === indexes[y * width + x] ? TRANSPARENT : indexes[y * width + x];
        }
        changed.push({ x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, part, duration: 1 });
        shown = indexes;
    }
    for (const { x0, y0, w, h, part, duration } of changed) {
        out.push(Buffer.from([0x21, 0xf9, 4, 0b101]), uint16((duration * 100) / FPS), Buffer.from([TRANSPARENT, 0, 0x2c]), uint16(x0, y0, w, h), Buffer.from([0]), compress(part));
    }
    return Buffer.concat([...out, Buffer.from([0x3b])]);
};

const SET_CLOCK = `
    window.__now = 0;
    performance.now = () => window.__now;
    const nextFrame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => nextFrame(() => callback(window.__now));
    window.__step = (ms) => {
        window.__now += ms;
        return new Promise((resolve) => { nextFrame(() => nextFrame(() => nextFrame(resolve))); });
    };`;

// Only the tour itself, at one size for all pages.
const STYLE = `
    main, aside { visibility: hidden; }
    *:has(> [aria-modal]) { background: #f5f1e6 !important; padding: 0 !important; }
    [aria-modal] { width: ${WIDTH}px !important; max-width: none !important; height: ${HEIGHT}px !important; max-height: none !important; box-shadow: none !important; border-radius: 0 !important; }`;

const { send, stop } = startChrome();

/** The frames of one page of the tour, from a window of its own. */
const recordPage = async (index) => {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const page = (method, params) => send(method, params, sessionId);
    const run = async (expression) => (await page('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;

    await page('Page.enable');
    await page('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: SCALE, mobile: false });
    await page('Page.addScriptToEvaluateOnNewDocument', { source: SET_CLOCK });
    await page('Page.navigate', { url: URL });
    for (let tries = 0; !(await run("Boolean(document.querySelector('[aria-modal] h2'))")); tries++) {
        if (tries > 60) throw new Error('The tour did not open. Is `npm run dev` running?');
        await sleep(500);
    }
    await run(`document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(STYLE)} })); document.fonts.ready.then(() => 1)`);
    await run("document.querySelector('[aria-modal] [aria-label=\"Pause\"]').click()"); // this script turns the pages
    for (let i = 0; i < index; i++) {
        await run("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))");
        await sleep(200);
    }
    await sleep(1000);

    const frames = [];
    for (let i = 0; i < PAGE_SECONDS[index] * FPS; i++) {
        await run(`window.__step(${1000 / FPS})`);
        const { data } = await page('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
        frames.push(decodePng(Buffer.from(data, 'base64')));
    }
    await send('Target.closeTarget', { targetId });
    return frames;
};

try {
    // Four pages at a time.
    const pages = [];
    const queue = [...PAGE_SECONDS.keys()];
    await Promise.all([1, 2, 3, 4].map(async () => {
        while (queue.length) {
            const index = queue.shift();
            pages[index] = await recordPage(index);
        }
    }));
    const frames = pages.flat();
    const gif = encodeGif(frames);
    writeFileSync(OUTPUT, gif);
    console.log(`docs/tour.gif: ${frames.length} frames, ${(gif.length / 1e6).toFixed(1)} MB`);
} finally {
    await stop();
}
