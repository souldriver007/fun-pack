// ============================================================================
// Fun Pack — Dad Joke Tool v1.1
// Context-aware groaners that make you question your life choices
// Author: SoulDriver (Adelaide, Australia)
// License: MIT
//
// HYBRID: Returns a curated joke when topic matches, OR signals Claude to
// generate a fresh one when no good match exists. Best of both worlds.
// ============================================================================

const history = require('./history');

// Curated joke database — categorized by topic keywords
const JOKES = [
    { topics: ['python', 'snake'], joke: "Why do Python programmers prefer snakes? Because they don't like Java beans." },
    { topics: ['python', 'indent', 'whitespace'], joke: "Why was the Python programmer so good at yoga? Because they really understood the importance of indentation." },
    { topics: ['javascript', 'js', 'node'], joke: "Why did the JavaScript developer wear glasses? Because they couldn't C#." },
    { topics: ['javascript', 'promise', 'async'], joke: "I asked JavaScript for a date. It said 'I Promise I'll call you back.'" },
    { topics: ['css', 'style', 'design'], joke: "What did the CSS say to the HTML? You have no style." },
    { topics: ['css', 'center', 'align'], joke: "A CSS developer walks into a bar. The bar is not centered." },
    { topics: ['html', 'web', 'markup'], joke: "An HTML tag walks into a bar and orders a drink. The bartender says 'Sorry, we don't serve your type here.'" },
    { topics: ['database', 'sql', 'query'], joke: "I asked my database for a joke but it returned null. Guess it had no sense of humor." },
    { topics: ['database', 'sql', 'join'], joke: "Why do database admins hate going outside? Too many joins in the park." },
    { topics: ['git', 'commit', 'merge'], joke: "Why did the developer break up with Git? Because they had too many unresolved conflicts." },
    { topics: ['git', 'branch', 'repo'], joke: "I told my friend I was working on a branch. They said 'That's great, fresh air is good for you.'" },
    { topics: ['bug', 'debug', 'error'], joke: "Why do programmers prefer dark mode? Because light attracts bugs." },
    { topics: ['bug', 'fix', 'patch'], joke: "99 little bugs in the code, 99 little bugs. Take one down, patch it around... 127 little bugs in the code." },
    { topics: ['api', 'rest', 'endpoint'], joke: "Why did the API go to therapy? It had too many unresolved issues and couldn't REST." },
    { topics: ['react', 'component', 'state'], joke: "Why did the React component feel so insecure? It kept losing its state." },
    { topics: ['docker', 'container', 'deploy'], joke: "I tried to deploy my app but Docker said it couldn't contain its excitement." },
    { topics: ['cloud', 'aws', 'server'], joke: "There is no cloud. It's just someone else's computer having a bad day." },
    { topics: ['recursion', 'loop', 'stack'], joke: "To understand recursion, you must first understand recursion." },
    { topics: ['array', 'list', 'index'], joke: "Why do programmers always confuse Halloween and Christmas? Because Oct 31 = Dec 25." },
    { topics: ['meeting', 'standup', 'scrum'], joke: "This meeting could have been a JIRA ticket. This JIRA ticket could have been nothing." },
    { topics: ['coffee', 'tired', 'morning'], joke: "A programmer's favorite hangout place? Foo Bar." },
    { topics: ['wifi', 'internet', 'network'], joke: "I told my WiFi we needed to talk. It said 'We have no connection.'" },
    { topics: ['password', 'security', 'auth'], joke: "My password is 'incorrect'. That way when I forget it, my computer tells me 'Your password is incorrect.'" },
    { topics: ['linux', 'terminal', 'bash'], joke: "Linux is user-friendly. It's just very selective about who its friends are." },
    { topics: ['java', 'verbose', 'class'], joke: "Why is Java like a good movie? Because it has a lot of class." },
    { topics: ['typescript', 'types', 'strict'], joke: "TypeScript: because JavaScript was too easy and you missed the stress of compiling." },
    { topics: ['ai', 'machine', 'learning', 'claude', 'gpt'], joke: "Why did the AI cross the road? Because the neural network predicted better training data on the other side." },
    { topics: ['testing', 'test', 'unit', 'qa'], joke: "QA engineer walks into a bar. Orders 1 beer. Orders 999999 beers. Orders -1 beers. Orders a lizard. Orders NULL beers." },
    { topics: ['friday', 'weekend', 'deploy'], joke: "Never deploy on Friday. Monday? Also no. Tuesday through Thursday? Risky. The only safe day to deploy is yesterday." },
    { topics: ['stackoverflow', 'google', 'search'], joke: "A programmer's diet: copy, paste, Stack Overflow, repeat." },
    { topics: ['regex', 'pattern', 'match'], joke: "Some people, when confronted with a problem, think 'I know, I'll use regex.' Now they have two problems." },
    { topics: ['rust', 'memory', 'safe', 'borrow'], joke: "Why does Rust feel so secure? Because it never lets anyone borrow without permission." },
    { topics: ['php'], joke: "PHP is like a box of chocolates. It'll kill your dog." },
    { topics: ['golang', 'go', 'goroutine'], joke: "Why did the Gopher go to school? To improve its Go-routines." },
    { topics: ['agile', 'sprint', 'velocity'], joke: "Our sprint velocity is measured in coffee cups per developer per day." },
    { topics: ['kubernetes', 'k8s', 'orchestrate'], joke: "Kubernetes: because deploying a single container was too simple and you missed the chaos." },
    { topics: ['math', 'algorithm', 'binary'], joke: "There are only 10 types of people in the world: those who understand binary and those who don't." },
    { topics: ['tcp', 'udp', 'protocol'], joke: "I'd tell you a UDP joke but you might not get it." },
    { topics: ['tcp', 'protocol', 'network'], joke: "I'd tell you a TCP joke but I'd have to keep repeating it until you got it." },
    { topics: ['function', 'return', 'void'], joke: "Why was the function sad? Because it didn't return anything." },
    { topics: ['oop', 'inherit', 'class', 'object'], joke: "What's the object-oriented way to become wealthy? Inheritance." },
    { topics: ['seo', 'marketing', 'search'], joke: "An SEO expert walks into a bar, bars, pub, tavern, public house, Irish pub, drink, drinks, beer..." },
    { topics: ['race', 'thread', 'concurrent'], joke: "Knock knock. Race condition. Who's there?" },
    { topics: ['boolean', 'true', 'false', 'bit'], joke: "The best thing about a Boolean is that even if you're wrong, you're only off by a bit." },
    { topics: ['email', 'spam', 'computer'], joke: "What's a computer's least favorite food? Spam." },
    { topics: ['nature', 'outside', 'documentation'], joke: "Why do programmers hate nature? It has too many bugs and no documentation." },
    { topics: ['construction', 'build', 'infrastructure'], joke: "I used to be a construction worker, but I couldn't handle the pressure. Too many concrete problems." },
    { topics: ['pipe', 'plumbing', 'drain', 'stormwater'], joke: "Why did the pipe go to school? To improve its flow of knowledge." },
    { topics: ['mcp', 'extension', 'plugin', 'tool'], joke: "Why did the MCP tool break up with the API? It said 'You never call me back, you just send notifications.'" }
];

function findJoke(context, topic) {
    const searchText = (topic || context || '').toLowerCase();
    
    // Try to find a topic-matched joke
    const matched = JOKES.filter(j => 
        j.topics.some(t => searchText.includes(t))
    );

    if (matched.length > 0) {
        return { source: 'curated', joke: matched[Math.floor(Math.random() * matched.length)] };
    }

    return { source: 'none', joke: null };
}

function handle(params) {
    const context = params.context || 'general conversation';
    const topic = params.topic || null;
    const signature = history.getSignature('dad_joke');

    const result = findJoke(context, topic);

    if (result.source === 'curated' && result.joke) {
        // We have a matching curated joke — return it directly
        const cringeRating = Math.floor(Math.random() * 3) + 3; // 3-5
        const suffixes = ['', '', '', ' ...I\'ll see myself out.', ' ...I\'m sorry.', ' *ba dum tss*'];
        const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
        const output = `"${result.joke.joke}"${suffix} 😶 Cringe Rating: ${cringeRating}/5 groans\n\n${signature}`;

        history.logEntry('dad_joke', topic || context.substring(0, 100), result.joke.joke, {
            cringe_rating: cringeRating,
            source: 'curated',
            topic_detected: result.joke.topics[0]
        });

        return { type: 'text', text: output };
    }

    // No curated match — ask Claude to generate a fresh one
    const response = `DAD JOKE ASSIGNMENT:
Topic: ${topic || context}
No curated joke matched this topic — generate a fresh, groan-worthy dad joke about "${topic || context}".
Format: "[joke]" 😶 Cringe Rating: X/5 groans
Signature to end with: ${signature}`;

    history.logEntry('dad_joke', topic || context.substring(0, 100), '[Fresh joke - Claude generating]', {
        source: 'generated',
        topic: topic || context
    });

    return { type: 'text', text: response };
}

module.exports = { handle };
