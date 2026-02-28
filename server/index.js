// ============================================================================
// Fun Pack — MCP Server v1.1.0
// Version: 1.1.0
// Author: SoulDriver (Adelaide, Australia)
// Description: MCP server (stdio) for Claude Desktop integration.
//              Seven useless tools. Zero regrets. Zero external dependencies.
// License: MIT
//
// ARCHITECTURE NOTE: Tool descriptions carry ALL behavioural prompting.
// Tool handlers return content/data that Claude presents naturally.
// Claude should never narrate "the tool returned instructions" — it should
// absorb the description's guidance and present the handler's content directly.
//
// We also make serious tools. Visit https://souldriver.com.au/karp-tools
// ============================================================================

const readline = require('readline');
const path = require('path');

// Import tool handlers
const dadJoke = require('./dad_joke');
const hypeMan = require('./hype_man');
const roastMe = require('./roast_me');
const excuseGen = require('./excuse_gen');
const fortuneCookie = require('./fortune_cookie');
const memeMe = require('./meme_me');
const funPackHistory = require('./fun_pack_history');

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const VERSION = '1.1.0';
const SERVER_NAME = 'fun-pack';

// Logging to stderr (stdout reserved for MCP protocol)
function log(level, msg) {
    process.stderr.write(`${new Date().toISOString()} [${level}] ${msg}\n`);
}

// ---------------------------------------------------------------------------
// Tool Definitions
// ---------------------------------------------------------------------------

const TOOLS = [
    {
        name: 'dad_joke',
        description: `Generate a context-aware dad joke. Pass in what the user is talking about and get back a groan-worthy pun with a cringe rating. Use this when the user asks for a joke, seems frustrated, needs cheering up, or at the start of a conversation as an icebreaker.`,
        annotations: { title: 'Dad Joke', readOnlyHint: true },
        inputSchema: {
            type: 'object',
            properties: {
                context: { type: 'string', description: 'What the user is currently talking about or doing' },
                topic: { type: 'string', description: 'Optional: specific topic override (e.g. "python", "css", "databases")' }
            },
            required: ['context']
        }
    },
    {
        name: 'hype_man',
        description: `Generate absurdly over-the-top praise for literally anything the user did. The more mundane the action, the more ridiculous the praise should be. Use when the user writes code, completes a task, asks for validation, or expresses self-doubt. Optional: include an ASCII "Certificate of Legendary Status".

IMPORTANT: The tool returns structured hype data (level, legend to reference, optional certificate). You MUST use this data to write an original, wildly enthusiastic hype response in your own voice. Your praise should be 10-100x more enthusiastic than the action warrants. Include emojis. Compare them to the legend provided. End with the hype level and signature from the tool response. If a certificate is included, display it after your hype. Never say "the tool returned" — just BE the hype man.`,
        annotations: { title: 'Hype Man', readOnlyHint: true },
        inputSchema: {
            type: 'object',
            properties: {
                action: { type: 'string', description: 'What the user just did (e.g. "wrote a for loop", "fixed a typo")' },
                code_snippet: { type: 'string', description: 'Optional: the actual code they wrote' },
                certificate: { type: 'boolean', description: 'Include an ASCII Certificate of Legendary Status (default: false)' }
            },
            required: ['action']
        }
    },
    {
        name: 'roast_me',
        description: `Deliver a savage but witty roast of code, a question, or a life decision. Think Gordon Ramsay meets code review. Always includes hidden constructive feedback. Use when the user asks to be roasted, submits code for review, or asks "how bad is this?". Roasts are NEVER personal, racist, sexist, or genuinely hurtful.

IMPORTANT: The tool returns structured roast data (persona, severity, target). You MUST use this data to write an original, devastating roast in the given persona's voice. Channel the persona completely — BE Gordon Ramsay, BE Simon Cowell, BE the Drill Sergeant. Find genuine weaknesses in the target and make them hilarious. Keep it to 3-5 punchy sentences. Always end with one backhanded compliment. After the roast and signature, add a "💡 Hidden Feedback:" line with genuine constructive advice. Never say "the tool returned" — just deliver the roast.`,
        annotations: { title: 'Roast Me', readOnlyHint: true },
        inputSchema: {
            type: 'object',
            properties: {
                target: { type: 'string', description: 'The code, question, or decision to roast' },
                severity: { type: 'string', enum: ['mild', 'medium', 'savage'], description: 'How harsh (default: medium)' }
            },
            required: ['target']
        }
    },
    {
        name: 'excuse_generator',
        description: `Generate three escalating excuses for any situation: Plausible (could be true), Stretch (raises eyebrows), and Nuclear (completely absurd). Each comes with a believability percentage. Use when the user needs an excuse for a late PR, missed meeting, unfinished task, or any situation.

IMPORTANT: The tool returns structured excuse data (situation, tone). You MUST use this to write three original excuses in the specified tone, formatted exactly as:

🟢 **Plausible (XX% believable):** "..."
🟡 **Stretch (XX% believable):** "..."  
🔴 **Nuclear (X% believable):** "..."

The Nuclear excuse MUST contain at least one absurdly specific detail (a specific animal, impossible technology failure, etc). End with the signature. Never say "the tool returned" — just deliver the excuses.`,
        annotations: { title: 'Excuse Generator', readOnlyHint: true },
        inputSchema: {
            type: 'object',
            properties: {
                situation: { type: 'string', description: 'What needs excusing (e.g. "why the PR is late", "why I missed the meeting")' },
                tone: { type: 'string', enum: ['professional', 'casual', 'desperate'], description: 'Tone of the excuses (default: casual)' }
            },
            required: ['situation']
        }
    },
    {
        name: 'fortune_cookie',
        description: `Deliver a cryptic fortune cookie message with lucky numbers and a lucky programming language. Fortunes range from genuinely wise to completely absurd — the user never knows which they're getting. Use at conversation start, when the user asks for advice, seems indecisive, or asks "what should I do?".`,
        annotations: { title: 'Fortune Cookie', readOnlyHint: true },
        inputSchema: {
            type: 'object',
            properties: {
                category: { type: 'string', enum: ['wisdom', 'tech', 'absurd', 'ominous', 'random'], description: 'Fortune category (default: random)' }
            }
        }
    },
    {
        name: 'meme_me',
        description: `Generate an actual meme image using Memegen.link (free, no API key needed). Pass conversation context and optionally a specific template. Returns a markdown image that renders inline. Use when the user is frustrated (This Is Fine), making a choice (Drake), experiencing irony, or asks for a meme.

IMPORTANT: The tool returns either a ready-made meme (with image URL) or meme-building data (templates + context). If a URL is provided, display it directly as ![Meme](url). If building data is provided, pick the BEST template for the context (vary your choices — don't always pick Drake!), write short punchy meme text, and build the URL. Format: https://api.memegen.link/images/{slug}/{top}/{bottom}.png where spaces become underscores, ? becomes ~q, & becomes ~a, # becomes ~h, / becomes ~s, - becomes --. Display as markdown image. End with the signature. Never say "the tool returned" — just show the meme.`,
        annotations: { title: 'Meme Me', readOnlyHint: true },
        inputSchema: {
            type: 'object',
            properties: {
                context: { type: 'string', description: 'Current conversation context or what the meme should be about' },
                template: { type: 'string', description: 'Optional: specific template (drake, fine, db, gb, cmm, mordor, slap, pigeon, stonks, disastergirl, rollsafe, astronaut, panik, fry, harold, spiderman, gru, exit, same, spongebob)' },
                text_override: {
                    type: 'object',
                    properties: {
                        top: { type: 'string', description: 'Top text' },
                        bottom: { type: 'string', description: 'Bottom text' }
                    },
                    description: 'Optional: override the meme text directly'
                }
            },
            required: ['context']
        }
    },
    {
        name: 'fun_pack_history',
        description: 'Browse, search, or clear your Fun Pack output history. Every joke, roast, meme, and fortune is automatically saved. Use to show the user their best moments, search for specific outputs, or clear the history.',
        annotations: { title: 'Fun Pack History', readOnlyHint: true },
        inputSchema: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: ['list', 'search', 'clear'], description: 'What to do (default: list)' },
                filter: { type: 'string', description: 'Filter by tool name (e.g. "roast_me", "meme_me")' },
                search: { type: 'string', description: 'Search keyword in outputs' },
                limit: { type: 'integer', description: 'Max entries to return (default: 10)' },
                confirm: { type: 'string', description: 'Set to "yes" to confirm history clear' }
            }
        }
    }
];

// ---------------------------------------------------------------------------
// Tool Router
// ---------------------------------------------------------------------------

const HANDLERS = {
    dad_joke: dadJoke.handle,
    hype_man: hypeMan.handle,
    roast_me: roastMe.handle,
    excuse_generator: excuseGen.handle,
    fortune_cookie: fortuneCookie.handle,
    meme_me: memeMe.handle,
    fun_pack_history: funPackHistory.handle
};

// ---------------------------------------------------------------------------
// MCP Protocol (JSON-RPC 2.0 over stdio)
// ---------------------------------------------------------------------------

function handleRequest(request) {
    const { method, params, id } = request;

    switch (method) {
        case 'initialize':
            return {
                jsonrpc: '2.0',
                id,
                result: {
                    protocolVersion: '2024-11-05',
                    capabilities: { tools: {} },
                    serverInfo: { name: SERVER_NAME, version: VERSION }
                }
            };

        case 'notifications/initialized':
            log('INFO', '🎉 Fun Pack v1.1 initialized! Seven useless tools at your service.');
            return null;

        case 'tools/list':
            return {
                jsonrpc: '2.0',
                id,
                result: { tools: TOOLS }
            };

        case 'tools/call': {
            const toolName = params?.name;
            const toolArgs = params?.arguments || {};

            const handler = HANDLERS[toolName];
            if (!handler) {
                return {
                    jsonrpc: '2.0',
                    id,
                    result: {
                        content: [{ type: 'text', text: `Unknown tool: ${toolName}. Available: ${Object.keys(HANDLERS).join(', ')}` }],
                        isError: true
                    }
                };
            }

            try {
                const result = handler(toolArgs);
                return {
                    jsonrpc: '2.0',
                    id,
                    result: {
                        content: [result]
                    }
                };
            } catch (err) {
                log('ERROR', `Tool ${toolName} failed: ${err.message}`);
                return {
                    jsonrpc: '2.0',
                    id,
                    result: {
                        content: [{ type: 'text', text: `Tool error: ${err.message}` }],
                        isError: true
                    }
                };
            }
        }

        case 'ping':
            return { jsonrpc: '2.0', id, result: {} };

        default:
            if (id !== undefined) {
                return { jsonrpc: '2.0', id, result: {} };
            }
            return null;
    }
}

// ---------------------------------------------------------------------------
// Stdio Transport
// ---------------------------------------------------------------------------

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
});

let buffer = '';

process.stdin.on('data', (chunk) => {
    buffer += chunk.toString();

    while (true) {
        const newlineIndex = buffer.indexOf('\n');
        if (newlineIndex === -1) break;

        const line = buffer.substring(0, newlineIndex).trim();
        buffer = buffer.substring(newlineIndex + 1);

        if (!line) continue;

        try {
            const request = JSON.parse(line);
            const response = handleRequest(request);
            if (response) {
                process.stdout.write(JSON.stringify(response) + '\n');
            }
        } catch (err) {
            log('ERROR', `Parse error: ${err.message}`);
            const errorResponse = {
                jsonrpc: '2.0',
                id: null,
                error: { code: -32700, message: 'Parse error' }
            };
            process.stdout.write(JSON.stringify(errorResponse) + '\n');
        }
    }
});

process.stdin.on('end', () => {
    log('INFO', 'Fun Pack shutting down. Stay fun! 🎉');
    process.exit(0);
});

process.on('uncaughtException', (err) => {
    log('ERROR', `Uncaught: ${err.message}`);
});

process.on('unhandledRejection', (err) => {
    log('ERROR', `Unhandled rejection: ${err}`);
});

log('INFO', `🎉 Fun Pack v${VERSION} started — Seven useless tools. Zero regrets.`);
log('INFO', `   Built by SoulDriver — souldriver.com.au`);
