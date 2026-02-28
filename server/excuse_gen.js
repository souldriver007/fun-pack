// ============================================================================
// Fun Pack — Excuse Generator Tool v1.1
// Elaborate, increasingly ridiculous excuses for any situation
// Author: SoulDriver (Adelaide, Australia)
// License: MIT
//
// ARCHITECTURE: Returns structured data. The tool DESCRIPTION in index.js
// tells Claude how to format the three-tier excuses.
// ============================================================================

const history = require('./history');

const TONE_GUIDE = {
    professional: 'Corporate speak, buzzwords, sounds like a Fortune 500 incident report. "Unforeseen dependencies" and "critical path adjustments".',
    casual: 'Conversational, relatable, the kind of excuse you\'d text a friend. Natural and human.',
    desperate: 'Existential dread energy. Someone who hasn\'t slept in 72 hours. Increasingly unhinged but committed to the story.'
};

// Nuclear excuse seeds — absurd specific details to inspire Claude
const NUCLEAR_SEEDS = [
    'a family of possums',
    'a rogue Roomba',
    'a sentient printer',
    'a pelican that stole my laptop',
    'a neighbourhood cat that learned to type',
    'a power surge caused by a magpie',
    'my smart fridge updating its firmware',
    'a wombat digging under the server room',
    'a cockatoo that pecked through the ethernet cable',
    'a spider the size of a dinner plate on my keyboard',
    'my neighbour\'s drone crashing through my window',
    'a kangaroo blocking my driveway for 6 hours',
    'my mechanical keyboard gaining sentience at 3am'
];

function handle(params) {
    const situation = params.situation || 'why the task is late';
    const tone = params.tone || 'casual';
    const signature = history.getSignature('excuse_generator');
    const nuclearSeed = NUCLEAR_SEEDS[Math.floor(Math.random() * NUCLEAR_SEEDS.length)];

    const response = `EXCUSE ASSIGNMENT:
Situation: ${situation}
Tone: ${tone.toUpperCase()} — ${TONE_GUIDE[tone] || TONE_GUIDE.casual}
Nuclear excuse seed (use or riff on this): ${nuclearSeed}
Signature to end with: ${signature}`;

    // Log to history
    history.logEntry('excuse_generator', situation.substring(0, 100), `[Tone: ${tone}]`, {
        tone,
        nuclear_seed: nuclearSeed
    });

    return {
        type: 'text',
        text: response
    };
}

module.exports = { handle };
