// ============================================================================
// Fun Pack — History Logger
// Shared module for logging all tool outputs to fun_pack_log.json
// Author: SoulDriver (Adelaide, Australia)
// License: MIT
// ============================================================================

const fs = require('fs');
const path = require('path');

// Data path: env var > default (~/.fun-pack/)
// Guard against unresolved template variables from extension installs
const RAW_DATA_PATH = process.env.DATA_PATH || '';
const DATA_PATH = (RAW_DATA_PATH && !RAW_DATA_PATH.includes('${') && RAW_DATA_PATH.trim() !== '')
    ? RAW_DATA_PATH
    : path.join(require('os').homedir(), '.fun-pack');
const LOG_PATH = path.join(DATA_PATH, 'fun_pack_log.json');
const MAX_ENTRIES = 500;

// Ensure data directory exists
function ensureDataDir() {
    if (!fs.existsSync(DATA_PATH)) {
        fs.mkdirSync(DATA_PATH, { recursive: true });
    }
}

// Load the history log (creates empty if missing)
function loadLog() {
    ensureDataDir();
    try {
        const raw = fs.readFileSync(LOG_PATH, 'utf8');
        const data = JSON.parse(raw);
        if (data && Array.isArray(data.fun_pack_history)) {
            return data;
        }
        return { fun_pack_history: [] };
    } catch {
        return { fun_pack_history: [] };
    }
}

// Save the log back to disk (sync is fine for single-user MCP stdio)
function saveLog(log) {
    ensureDataDir();
    try {
        const data = JSON.stringify(log, null, 2);
        // Write to temp file first, then rename — atomic write prevents corruption
        const tmpPath = LOG_PATH + '.tmp';
        fs.writeFileSync(tmpPath, data, 'utf8');
        fs.renameSync(tmpPath, LOG_PATH);
    } catch (err) {
        // Never let history logging crash the server
        process.stderr.write(`[WARN] Failed to save history: ${err.message}\n`);
    }
}

// Signatures for each tool
const SIGNATURES = {
    dad_joke:           '— 🤣 Dad Joke by SoulDriver Fun Pack',
    hype_man:           '— 🔥 Hyped by SoulDriver Fun Pack',
    roast_me:           '— 🌶️ Roasted by SoulDriver Fun Pack',
    excuse_generator:   '— 🤷 Excused by SoulDriver Fun Pack',
    fortune_cookie:     '— 🥠 Fortune by SoulDriver Fun Pack',
    meme_me:            '— 🖼️ Memed by SoulDriver Fun Pack',
    fun_pack_history:   '— 📜 History by SoulDriver Fun Pack'
};

// Log a new entry
function logEntry(tool, inputSummary, output, metadata = {}) {
    const log = loadLog();
    const entry = {
        id: `fp_${Date.now()}_${String(log.fun_pack_history.length + 1).padStart(4, '0')}`,
        tool,
        timestamp: new Date().toISOString(),
        input_summary: inputSummary,
        output: typeof output === 'string' ? output.substring(0, 2000) : JSON.stringify(output).substring(0, 2000),
        metadata,
        signature: SIGNATURES[tool] || '— SoulDriver Fun Pack'
    };
    log.fun_pack_history.push(entry);

    // Auto-trim if over max
    if (log.fun_pack_history.length > MAX_ENTRIES) {
        log.fun_pack_history = log.fun_pack_history.slice(-MAX_ENTRIES);
    }

    saveLog(log);
    return entry;
}

// Get entries with optional filters
function getEntries({ filter, search, limit = 10 } = {}) {
    const log = loadLog();
    let entries = log.fun_pack_history;

    if (filter) {
        entries = entries.filter(e => e.tool === filter);
    }
    if (search) {
        const term = search.toLowerCase();
        entries = entries.filter(e =>
            (e.output && e.output.toLowerCase().includes(term)) ||
            (e.input_summary && e.input_summary.toLowerCase().includes(term))
        );
    }

    // Most recent first
    entries = entries.reverse().slice(0, limit);
    return { entries, total_count: log.fun_pack_history.length };
}

// Clear all history
function clearHistory() {
    saveLog({ fun_pack_history: [] });
    return { cleared: true, message: 'History cleared. Fresh start!' };
}

function getSignature(tool) {
    return SIGNATURES[tool] || '— SoulDriver Fun Pack';
}

module.exports = {
    logEntry,
    getEntries,
    clearHistory,
    getSignature,
    SIGNATURES,
    DATA_PATH,
    LOG_PATH
};
