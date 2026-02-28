// ============================================================================
// Fun Pack — Roast Me Tool v1.1
// Gordon Ramsay meets code review — savage but somehow helpful
// Author: SoulDriver (Adelaide, Australia)
// License: MIT
//
// ARCHITECTURE: Returns structured data. The tool DESCRIPTION in index.js
// tells Claude how to channel the persona and deliver the roast.
// ============================================================================

const history = require('./history');

const PERSONAS = [
    { name: 'Gordon Ramsay', voice: 'Furious chef energy. "THIS IS RAW!" Kitchen and food metaphors. Incredulous that anyone could produce this.' },
    { name: 'Simon Cowell', voice: 'Deadpan, calm, devastating. Pauses for effect. "That was absolutely dreadful." Understated cruelty.' },
    { name: 'Drill Sergeant', voice: 'SCREAMING IN ALL CAPS. Military metaphors. "DROP AND GIVE ME 20 UNIT TESTS, PRIVATE!"' },
    { name: 'Disappointed Parent', voice: 'Not angry, just... disappointed. Heavy sighs. "I\'m not mad, I just expected more from you."' },
    { name: 'Sarcastic Brit', voice: 'Bone-dry wit. "Oh how delightfully awful. Truly a masterwork of chaos. The Queen would be appalled."' }
];

const SEVERITY_GUIDE = {
    mild: 'Light teasing — more funny than harsh. Like a friend poking fun. Still end with encouragement.',
    medium: 'Solid roast with real bite. Identify actual problems and make them hilarious. Backhanded compliment at the end.',
    savage: 'MAXIMUM DAMAGE. No mercy. Find every weakness and make it hilarious. Still end with ONE begrudging compliment — even savages have standards.'
};

function handle(params) {
    const target = params.target || 'this code';
    const severity = params.severity || 'medium';
    const signature = history.getSignature('roast_me');
    const persona = PERSONAS[Math.floor(Math.random() * PERSONAS.length)];

    const response = `ROAST ASSIGNMENT:
Persona: ${persona.name}
Voice: ${persona.voice}
Severity: ${severity.toUpperCase()} — ${SEVERITY_GUIDE[severity] || SEVERITY_GUIDE.medium}
Target to roast: ${target}
Signature to end with: ${signature}
After the signature, add: 💡 Hidden Feedback: [genuine constructive advice]`;

    // Log to history
    history.logEntry('roast_me', target.substring(0, 100), `[Severity: ${severity}, Persona: ${persona.name}]`, {
        severity,
        persona: persona.name
    });

    return {
        type: 'text',
        text: response
    };
}

module.exports = { handle };
