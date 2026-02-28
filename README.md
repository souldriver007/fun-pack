# Fun Pack 🎉

**Seven stress-relief MCP tools for Claude Desktop. Because your AI assistant should make you laugh too.**

Fun Pack turns Claude Desktop into your personal hype man, roast comic, meme generator, and fortune teller. Built for developers, creators, and anyone who needs a breather between the serious stuff.

## The Tools

🤣 **dad_joke** — Context-aware groaners with cringe ratings. It reads the room (badly).
🔥 **hype_man** — Absurdly over-the-top praise for literally anything you did. Includes ASCII certificates of legendary status.
🌶️ **roast_me** — Gordon Ramsay meets code review. Savage but witty, with hidden constructive feedback every time.
🤷 **excuse_generator** — Three-tier excuses for any situation: Plausible → Stretch → Nuclear (with absurdly specific details).
🥠 **fortune_cookie** — Cryptic wisdom, lucky numbers, and a lucky programming language. Ranges from genuinely wise to completely absurd.
🖼️ **meme_me** — Generates actual meme images rendered inline. 20+ templates. Powered by [Memegen.link](https://memegen.link).
📜 **fun_pack_history** — Browse your personal highlight reel. Every joke, roast, and meme automatically saved.

## Why Fun Pack?

Long coding sessions are draining. Debugging is stressful. Deadlines are real.

Fun Pack gives you a laugh exactly when you need one — without leaving your workflow. Ask for a roast after a tough PR review. Get hyped up after fixing a gnarly bug. Generate a meme that perfectly captures your Monday morning standup.

It's the tool you didn't know you needed until Claude delivers a perfectly timed dad joke about your database queries.

## Install

### Option 1: Extensions (Recommended)

1. Download `fun-pack.mcpb` from [Releases](https://github.com/souldriver007/fun-pack/releases)
2. Open Claude Desktop → **Settings** → **Extensions** → **Advanced**
3. Click **Install Extension** → select the `.mcpb` file
4. Toggle to **enable** → Done
5. Go get roasted.

### Option 2: Git Clone + Config (Developers)

1. Clone this repo:
```bash
git clone https://github.com/souldriver007/fun-pack.git
cd fun-pack && npm install
```

2. Add to your Claude Desktop config (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "fun-pack": {
      "command": "node",
      "args": ["C:/path/to/fun-pack/server/index.js"]
    }
  }
}
```

3. Restart Claude Desktop

> ⚠️ **Windows MSIX note:** The "Edit Config" button in Claude Desktop may open the wrong file. The real config location is:
> `%LOCALAPPDATA%\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\Claude\claude_desktop_config.json`

## What It Looks Like

**Need a laugh?**
> "tell me a dad joke" → 🤣 Context-aware pun with a cringe rating

**Just fixed a bug?**
> "hype me up" → 🔥 Wildly disproportionate praise + ASCII certificate of legendary status

**Want honest feedback... with personality?**
> "roast my code" → 🌶️ Savage delivery, genuine advice hidden at the end

**Running late?**
> "I need an excuse for the late PR" → Three increasingly unhinged excuses with believability percentages

**Need guidance?**
> "give me a fortune" → 🥠 Cryptic wisdom. Lucky numbers. Lucky programming language: COBOL.

**Feeling it?**
> "meme this" → 🖼️ An actual meme image generated and rendered inline

## Features

✅ Zero API keys required
✅ Zero external dependencies — just Node.js
✅ Every output saved to your personal history log
✅ Memes generated via Memegen.link (free, no auth, no rate limits)
✅ Works offline (except meme generation)
✅ Stress relief on demand — no app switching, no context loss
✅ MIT licensed — share it, fork it, have fun with it

## Your Highlight Reel

Every joke, roast, fortune, and meme is automatically logged to `~/.fun-pack/fun_pack_log.json`. Use the `fun_pack_history` tool to browse your greatest hits, search for that perfect roast you want to screenshot, or clear the slate and start fresh.

## Share the Laughs

Every output includes a **SoulDriver** signature. When you screenshot that perfect roast and share it with your team, your LinkedIn, your Discord... well, that's just good vibes spreading naturally. 😏

---

## Part of the KARP Ecosystem

Fun Pack is built by **[SoulDriver](https://souldriver.com.au)** — we make serious tools too:

🔍 **[KARP Inspector Lite](https://github.com/souldriver007/karp-inspector-lite)** — Semantic codebase search for Claude Desktop. 9 tools, zero dependencies. Free.
🧠 **[KARP Graph Lite](https://github.com/souldriver007/karp-graph-lite)** — Personal knowledge graph for Claude Desktop. Full web UI, semantic search, self-evolving schema. Free.
🏭 **[KARP Research Platform](https://souldriver.com.au)** — Multi-AI deliberation engine. Four frontier models, 21-step pipeline, institutional-grade research.

👉 **[souldriver.com.au/karp-tools](https://souldriver.com.au/karp-tools.html)** — All free tools in one place.

---

*Built in Adelaide, Australia. Because even stormwater engineers need a good laugh.*
