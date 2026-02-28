// ============================================================================
// Fun Pack — Fortune Cookie Tool v1.1
// Cryptic wisdom — half profound, half absurd
// Author: SoulDriver (Adelaide, Australia)
// License: MIT
//
// Returns direct content (the fortune). No Claude generation needed for
// curated fortunes. Falls back to Claude generation when explicitly random.
// ============================================================================

const history = require('./history');

// Lucky programming languages (weighted toward funny choices)
const LUCKY_LANGUAGES = [
    'PHP', 'PHP', 'PHP',
    'COBOL', 'COBOL',
    'Brainfuck', 'Brainfuck',
    'Assembly', 'Fortran', 'Perl', 'Visual Basic', 'Scratch',
    'Malbolge', 'LOLCODE', 'Whitespace',
    'Rust', 'Haskell', 'Prolog', 'APL',
    'INTERCAL', 'HolyC', 'Befunge', 'Shakespeare Programming Language'
];

// Curated fortunes by category — expanded for variety
const FORTUNES = {
    wisdom: [
        "The code you don't write has zero bugs.",
        "Perfection is achieved not when there is nothing more to add, but when there is nothing left to delete.",
        "The best error message is the one that never shows up.",
        "First make it work, then make it beautiful, then — if you really must — make it fast.",
        "Weeks of coding can save you hours of planning.",
        "The most dangerous phrase in programming is 'It works on my machine.'",
        "A good programmer looks both ways before crossing a one-way street.",
        "Simplicity is prerequisite for reliability.",
        "The function you refuse to write today will be written by someone less careful tomorrow.",
        "Code is read much more often than it is written. Write for the reader.",
        "The cheapest, fastest, and most reliable components are the ones that aren't there.",
        "Make it work, make it right, make it fast — in that order.",
        "The best way to predict the future of your codebase is to write it yourself.",
        "A clever person solves a problem. A wise person avoids it.",
        "Ship it. Then fix it. Then ship it again. This is the way.",
        "Your users don't care about your architecture. They care that it works."
    ],
    tech: [
        "A wise developer commits before lunch. A wiser developer commits before opening Slack.",
        "The semicolon you seek is on line 847. You will not check line 847 until 3am.",
        "Today you will mass-rename a variable and break nothing. Just kidding.",
        "Your next deploy will succeed on the first try. April Fools was months ago.",
        "The bug is not in the code you changed. The bug is in the code you didn't change.",
        "You will google the same Stack Overflow answer three times this week. Each time will feel like the first.",
        "Your git stash contains treasures you will never recover.",
        "The regex you write today will be incomprehensible by Friday.",
        "A pull request approved without comments is either perfect or unread. You know which.",
        "The tests are green. The tests are lying.",
        "Today you will write a TODO comment. In six months, it will still be there.",
        "You will discover that the production bug was caused by a trailing space.",
        "The environment variable you forgot to set will remember you at 2am.",
        "npm install will add 847 packages. You needed 3.",
        "Your cache will betray you when it matters most.",
        "The documentation is out of date. The documentation has always been out of date."
    ],
    absurd: [
        "A duck is watching you code. The duck approves. For now.",
        "Your keyboard will develop sentience at 4:47 PM next Thursday. Be kind to it.",
        "The cloud is just someone else's computer having an existential crisis.",
        "In a parallel universe, your code compiled correctly. You are not in that universe.",
        "Your chair has been slowly rotating 0.3 degrees per day. You will notice in April.",
        "The WiFi password is inside you. Also it's 'password123'.",
        "A cat walked across a keyboard in 1997 and accidentally wrote your company's authentication system.",
        "You will find a USB drive. Do not plug it in. The USB drive will find a way.",
        "Somewhere, a printer is working perfectly. Not yours. Never yours.",
        "The void stares back. The void has opinions about your indentation.",
        "Your cursor is sentient. It moves when you're not looking.",
        "The code review you fear most will contain only the comment 'looks good to me'.",
        "A squirrel is running your CI/CD pipeline. The squirrel is tired.",
        "Your most important file is named 'final_FINAL_v2_REAL_final.js'.",
        "The true 10x developer was the friends we debugged with along the way.",
        "Somewhere, a div is not centred. It is yours."
    ],
    ominous: [
        "The test that was skipped remembers. The test that was skipped waits.",
        "Something you deployed six months ago is about to become relevant.",
        "There are 14 TODO comments in your codebase. One of them matters. You will not find it in time.",
        "Someone is about to assign you a ticket marked 'quick fix'. It will not be quick.",
        "The legacy system knows you're planning to replace it. The legacy system has plans of its own.",
        "Your most stable service will develop an intermittent fault that only occurs during demos.",
        "The backup exists. The backup has never been tested. The backup is patient.",
        "A production database is trusting you right now. Try not to think about it.",
        "Somewhere in your dependencies, a maintainer is considering abandoning their project. Sleep well.",
        "The sprint ends Friday. The requirements will change Thursday at 4:58 PM.",
        "The intern has push access. The intern is curious.",
        "Your API key is in a public repo. It has been there for 11 months.",
        "A merge conflict is forming. It spans 400 lines. Both sides are wrong.",
        "The cron job you forgot about has been running every minute for 8 months.",
        "Somebody just ran a query without a WHERE clause. Check your phone.",
        "The feature flag you left on 'temporarily' has been on for two years."
    ]
};

const CATEGORIES = ['wisdom', 'tech', 'absurd', 'ominous'];
const WEIGHTS = { wisdom: 30, tech: 30, absurd: 25, ominous: 15 };

function pickCategory(requested) {
    if (requested && requested !== 'random' && FORTUNES[requested]) {
        return requested;
    }
    const total = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
    let roll = Math.floor(Math.random() * total);
    for (const [cat, weight] of Object.entries(WEIGHTS)) {
        roll -= weight;
        if (roll < 0) return cat;
    }
    return 'wisdom';
}

function generateLuckyNumbers() {
    const famous = [42, 404, 418, 500, 503, 200, 301, 403, 0, 1, 127, 255, 256, 512, 1024, 8080, 3000, 443, 22, 80, 666, 13, 7, 3, 847, 1337, 8888, 9001, 65535, 2048];
    const picked = [];
    while (picked.length < 3) {
        const n = famous[Math.floor(Math.random() * famous.length)];
        if (!picked.includes(n)) picked.push(n);
    }
    return picked;
}

function handle(params) {
    const requestedCategory = params.category || 'random';
    const category = pickCategory(requestedCategory);
    const fortuneList = FORTUNES[category];
    const fortune = fortuneList[Math.floor(Math.random() * fortuneList.length)];
    const luckyNumbers = generateLuckyNumbers();
    const luckyLanguage = LUCKY_LANGUAGES[Math.floor(Math.random() * LUCKY_LANGUAGES.length)];
    const signature = history.getSignature('fortune_cookie');

    const output = `🥠 "${fortune}"\n\nLucky numbers: ${luckyNumbers.join(', ')} | Lucky language: ${luckyLanguage}\n\n${signature}`;

    history.logEntry('fortune_cookie', `Category: ${category}`, fortune, {
        category,
        lucky_numbers: luckyNumbers,
        lucky_language: luckyLanguage
    });

    return {
        type: 'text',
        text: output
    };
}

module.exports = { handle };
