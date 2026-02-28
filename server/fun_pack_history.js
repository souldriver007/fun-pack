// ============================================================================
// Fun Pack — History Tool
// Your personal highlight reel of chaos
// Author: SoulDriver (Adelaide, Australia)
// License: MIT
// ============================================================================

const history = require('./history');

const EMOJI_MAP = {
    dad_joke: '🤣',
    hype_man: '🔥',
    roast_me: '🌶️',
    excuse_generator: '🤷',
    fortune_cookie: '🥠',
    meme_me: '🖼️',
    fun_pack_history: '📜'
};

function formatEntry(entry, index) {
    const emoji = EMOJI_MAP[entry.tool] || '🎉';
    const date = new Date(entry.timestamp);
    const dateStr = date.toLocaleDateString('en-AU', { month: 'short', day: 'numeric' });
    const timeStr = date.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit', hour12: true });
    const preview = (entry.output || '').substring(0, 80).replace(/\n/g, ' ');
    return `${index + 1}. ${emoji} **${entry.tool}** (${dateStr}, ${timeStr}) — "${preview}${preview.length >= 80 ? '...' : ''}"`;
}

function handle(params) {
    const action = params.action || 'list';
    const filter = params.filter || null;
    const search = params.search || null;
    const limit = params.limit || 10;
    const signature = history.getSignature('fun_pack_history');

    if (action === 'clear') {
        // Safety: require explicit confirmation
        if (params.confirm !== 'yes') {
            return {
                type: 'text',
                text: `⚠️ Are you sure you want to clear your entire Fun Pack history? This cannot be undone.\n\nTo confirm, call this tool again with confirm: "yes"\n\n${signature}`
            };
        }
        const result = history.clearHistory();
        return {
            type: 'text',
            text: `🗑️ ${result.message}\n\n${signature}`
        };
    }

    // List or search
    const { entries, total_count } = history.getEntries({ filter, search, limit });

    if (entries.length === 0) {
        let msg = '📜 No Fun Pack history yet. ';
        if (filter) msg += `(filtered by: ${filter}) `;
        if (search) msg += `(searched: "${search}") `;
        msg += 'Use some tools and come back!\n\n' + signature;
        return { type: 'text', text: msg };
    }

    const header = search 
        ? `📜 **Fun Pack History — Search: "${search}"** (${entries.length} of ${total_count} total)`
        : filter
            ? `📜 **Fun Pack History — ${EMOJI_MAP[filter] || ''} ${filter}** (${entries.length} of ${total_count} total)`
            : `📜 **Fun Pack History — Last ${entries.length} entries** (${total_count} total)`;

    const formatted = entries.map((e, i) => formatEntry(e, i)).join('\n');

    return {
        type: 'text',
        text: `${header}\n\n${formatted}\n\n${signature}`
    };
}

module.exports = { handle };
