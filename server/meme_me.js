// ============================================================================
// Fun Pack — Meme Me Tool v1.2
// Generates actual meme images via Memegen.link (free, no auth)
// Author: SoulDriver (Adelaide, Australia)
// License: MIT
//
// VERIFIED SLUGS: All template slugs verified against
// https://api.memegen.link/templates on 2026-02-27
// ============================================================================

const history = require('./history');

// Curated Memegen.link template library — ALL SLUGS VERIFIED
const TEMPLATES = {
    drake:      { slug: 'drake',             name: 'Drakeposting',          lines: 2, best_for: 'Choosing between two options' },
    fine:       { slug: 'fine',              name: 'This Is Fine',          lines: 2, best_for: 'Everything is broken but staying calm' },
    db:         { slug: 'db',                name: 'Distracted Boyfriend',  lines: 3, best_for: 'Priorities gone wrong, getting distracted' },
    gb:         { slug: 'gb',                name: 'Galaxy Brain',          lines: 4, best_for: 'Escalating intelligence or absurdity' },
    cmm:        { slug: 'cmm',              name: 'Change My Mind',        lines: 1, best_for: 'Hot takes and controversial opinions' },
    mordor:     { slug: 'mordor',            name: 'One Does Not Simply',   lines: 2, best_for: 'Something way harder than expected' },
    slap:       { slug: 'slap',              name: 'Will Smith Slap',       lines: 2, best_for: 'Reality checks and corrections' },
    pigeon:     { slug: 'pigeon',            name: 'Is This a Pigeon?',     lines: 3, best_for: 'Hilariously misidentifying something' },
    stonks:     { slug: 'stonks',            name: 'Stonks',                lines: 2, best_for: 'Questionable success or financial decisions' },
    disastergirl: { slug: 'disastergirl',    name: 'Disaster Girl',         lines: 2, best_for: 'Watching chaos you caused and enjoying it' },
    rollsafe:   { slug: 'rollsafe',          name: 'Roll Safe',             lines: 2, best_for: 'Flawed but supremely confident logic' },
    astronaut:  { slug: 'astronaut',         name: 'Always Has Been',       lines: 4, best_for: 'Revelations about how things always were' },
    panik:      { slug: 'panik-kalm-panik',  name: 'Panik Kalm Panik',     lines: 3, best_for: 'Emotional rollercoaster in 3 acts' },
    fry:        { slug: 'fry',               name: 'Futurama Fry',          lines: 2, best_for: 'Not sure if X or Y — suspicious squinting' },
    harold:     { slug: 'harold',            name: 'Hide the Pain Harold',  lines: 2, best_for: 'Hiding inner suffering behind a smile' },
    spiderman:  { slug: 'spiderman',         name: 'Spider-Man Pointing',   lines: 2, best_for: 'Two things that are identical' },
    gru:        { slug: 'gru',               name: "Gru's Plan",            lines: 4, best_for: 'Plans that backfire in panel 3' },
    exit:       { slug: 'exit',              name: 'Left Exit 12 Off Ramp', lines: 3, best_for: 'Making a sudden impulsive choice' },
    same:       { slug: 'same',              name: "They're The Same Picture", lines: 3, best_for: 'Two things that are secretly identical' },
    spongebob:  { slug: 'spongebob',         name: 'Mocking SpongeBob',     lines: 2, best_for: 'Sarcastically repeating what someone said' }
};

// Encode text for Memegen.link URLs
function encodeMemText(text) {
    if (!text) return '_';
    return text
        .replace(/\?/g, '~q')
        .replace(/&/g, '~a')
        .replace(/%/g, '~p')
        .replace(/#/g, '~h')
        .replace(/\//g, '~s')
        .replace(/\\/g, '~b')
        .replace(/"/g, "''")
        .replace(/-/g, '--')
        .replace(/_/g, '__')
        .replace(/ /g, '_')
        .trim() || '_';
}

function buildMemeUrl(templateSlug, texts) {
    const encoded = texts.map(t => encodeMemText(t));
    return `https://api.memegen.link/images/${templateSlug}/${encoded.join('/')}.png`;
}

function handle(params) {
    const context = params.context || '';
    const requestedTemplate = params.template || null;
    const textOverride = params.text_override || null;
    const signature = history.getSignature('meme_me');

    // If user specified a template AND text, build URL directly
    if (requestedTemplate && textOverride && textOverride.top) {
        const templateKey = Object.keys(TEMPLATES).find(k =>
            k === requestedTemplate || TEMPLATES[k].slug === requestedTemplate
        );
        const template = templateKey ? TEMPLATES[templateKey] : null;

        if (template) {
            const texts = [textOverride.top, textOverride.bottom || '_'];
            const url = buildMemeUrl(template.slug, texts);
            const output = `**[${template.name}]**\n\n![Meme](${url})\n\n${signature}`;

            history.logEntry('meme_me', `${template.name}: ${textOverride.top} / ${textOverride.bottom}`, url, {
                template: template.slug,
                texts: texts
            });

            return { type: 'text', text: output };
        }
    }

    // Otherwise: give Claude the template library to pick from
    const templateList = Object.entries(TEMPLATES).map(([key, t]) =>
        `  ${key} → slug:"${t.slug}" (${t.lines} lines) — ${t.best_for}`
    ).join('\n');

    // Suggest a random template to fight Drake-defaulting
    const templateKeys = Object.keys(TEMPLATES);
    const suggestion = templateKeys[Math.floor(Math.random() * templateKeys.length)];
    const suggestedTemplate = TEMPLATES[suggestion];

    const response = `MEME ASSIGNMENT:
Context: ${context}
${requestedTemplate ? `Requested template: ${requestedTemplate}` : `Suggested template (but pick the best fit): ${suggestion} — "${suggestedTemplate.name}" (${suggestedTemplate.best_for})`}

Available templates (ALL VERIFIED — these slugs work):
${templateList}

URL format: https://api.memegen.link/images/{slug}/{line1}/{line2}/{line3}/etc.png
Multi-line templates: separate each line with / in the URL path
Encoding: spaces→underscores, ?→~q, &→~a, %→~p, #→~h, /→~s, -→--, _→__
Use _ for blank/empty lines

Display as: ![Meme](url)
Signature to end with: ${signature}`;

    history.logEntry('meme_me', context.substring(0, 100) || 'No context', '[Meme pending - Claude generating]', {
        requested_template: requestedTemplate,
        suggested_template: suggestion
    });

    return { type: 'text', text: response };
}

module.exports = { handle, TEMPLATES, buildMemeUrl, encodeMemText };
