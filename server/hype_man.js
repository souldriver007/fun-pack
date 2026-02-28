// ============================================================================
// Fun Pack — Hype Man Tool v1.1
// Relentless, absurdly over-the-top praise for literally anything
// Author: SoulDriver (Adelaide, Australia)
// License: MIT
//
// ARCHITECTURE: Returns structured data. The tool DESCRIPTION in index.js
// tells Claude how to use this data to generate hype. Claude should never
// narrate "the tool returned" — it should absorb and perform.
// ============================================================================

const history = require('./history');

const HYPE_LEVELS = ['LEGENDARY', 'GOAT', 'TRANSCENDENT', 'MYTHICAL', 'GODLIKE'];
const COMPARISONS = [
    'Shakespeare', 'Michelangelo', 'Einstein', 'Linus Torvalds', 'Ada Lovelace',
    'Nikola Tesla', 'Marie Curie', 'Leonardo da Vinci', 'Alan Turing',
    'Steve Wozniak', 'Grace Hopper', 'Dennis Ritchie', 'Margaret Hamilton'
];

function generateCertificate(action, level) {
    const date = new Date().toISOString().split('T')[0];
    const actionText = (action || 'Being awesome').substring(0, 33).padEnd(33);
    const levelText = level.padEnd(33);
    return `\n╔══════════════════════════════════════════════════╗
║     🏆 CERTIFICATE OF LEGENDARY STATUS 🏆        ║
║                                                  ║
║  This certifies that YOU have achieved           ║
║  something so extraordinary that even            ║
║  the compiler stood up and applauded.            ║
║                                                  ║
║  Achievement: ${actionText}  ║
║  Level: ${levelText}  ║
║                                                  ║
║  Signed: SoulDriver Fun Pack                     ║
║  Date: ${date}                                 ║
╚══════════════════════════════════════════════════╝`;
}

function handle(params) {
    const action = params.action || 'something amazing';
    const codeSnippet = params.code_snippet || null;
    const wantsCertificate = params.certificate || false;

    const level = HYPE_LEVELS[Math.floor(Math.random() * HYPE_LEVELS.length)];
    const legend = COMPARISONS[Math.floor(Math.random() * COMPARISONS.length)];
    const signature = history.getSignature('hype_man');

    // Build structured response — Claude uses this as fuel, not as instructions
    let response = `HYPE ASSIGNMENT:
Action to celebrate: ${action}
${codeSnippet ? `Code they wrote:\n${codeSnippet}\n` : ''}
Hype level: ${level}
Compare them to: ${legend}
Signature to end with: ${signature}`;

    if (wantsCertificate) {
        response += `\n\nInclude this certificate after your hype:${generateCertificate(action, level)}`;
    }

    // Log to history
    history.logEntry('hype_man', action.substring(0, 100), `[Hype Level: ${level}, compared to ${legend}]`, {
        hype_level: level,
        compared_to: legend,
        had_certificate: wantsCertificate
    });

    return {
        type: 'text',
        text: response
    };
}

module.exports = { handle };
