# Visual and interaction design of learning routes, maps and lesson screens (inspiration for a Klasse-9 math app with curriculum "routes")

Research date: 2026-12-19. Method note: findings come from web searches and page fetches (primary sources where possible: Duolingo blog, Apple Developer, Brilliant blog, Rive blog, ustwo, Khan help centre, arXiv papers). Several design-blog pages (Devansh Gandhi's Duolingo case studies, NN/g, Khan design write-ups, Headway/Imprint, Kahoot, Toca, Sololearn, Prodigy UI) could not be fetched or yielded no design detail; those are listed under Gaps. Anything under "Inferences" is my own reasoning, not a sourced claim.

---

## 1. Route/map patterns: linear path vs tree vs branching map vs metro map vs open world

### Takeaway
Duolingo deliberately replaced a free-choice skill tree with one linear path because "two people could do the same number of lessons and end up in different places", and paid for it with loud user complaints about lost autonomy. Brilliant (ustwo) and Super Mario World/Slay the Spire show the middle ground: a visible, guided route with limited, legible choice (branches, optional side nodes, learning companion pointing to "next"). Metro maps fit "one curriculum = one line, shared modules = interchange stations" well but are a bird's-eye overview, not a per-student walking view.

### Cited Findings

**Duolingo: tree -> single path (2022)**
- Old home screen was a "tree" where people explored many routes; today every user follows one route ("the path"). Designer Sims: "Two people could spend the same number of hours doing the same number of lessons, but end up in different places"; called it "a complete reboot of our product strategy." — [Apple Developer: Behind the Design: Duolingo](https://developer.apple.com/news/?id=jhkvppla)
- Each circle is one level; tapping a circle opens a popup describing the lesson topic; completed circles turn gold and stay revisitable; Stories sit in the path as a pebble with a book icon. — [Duolingo blog: new home screen design](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- Lessons are grouped into smaller units whose headers describe what you will be able to do ("get directions" rather than "City 3"); tips moved into a per-unit Guidebook at the top right of each unit. — [Duolingo blog](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- Path interleaves levels from different skills (new concepts mixed with review) based on spaced repetition ("more effective to space out practice than to cram"); progress is position on the path instead of crowns; the old tree had 5 crown levels per skill + Legendary. — [Duolingo blog](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- Each unit ends with a challenge (up to 8 levels) but only the first level is needed to move on; learners can tap "Jump here" at a later unit's start or take a placement test to skip ahead; there are no true "checkpoints" on the path. — [duoplanet: Units & Checkpoints](https://duoplanet.com/duolingo-units-and-checkpoints/), [duoplanet: Learning Path](https://duoplanet.com/duolingo-learning-path/) (third-party)
- Reception: intense criticism from longtime users; CEO von Ahn said aims were "decreasing confusion and increasing learning outcomes" and had no plan to undo it. Commenters said the redesign "removed all choice and autonomy", "I use to skip ahead"; a review complained one cannot pick an easier/harder topic according to energy. — [NBC News](https://www.nbcnews.com/tech/tech-news/duolingos-update-redesign-luis-von-ahn-interview-rcna44655), [Luis von Ahn LinkedIn thread](https://sg.linkedin.com/posts/luis-von-ahn-duolingo_introducing-the-new-duolingo-learning-path-activity-6968265635290087424-_Zm0), [duoplanet review](https://duoplanet.com/duolingo-new-learning-path-review/)
- Duolingo's own 2024 Path team OKR was "make the Path more delightful"; goals included celebrating learner accomplishments "both small and big", with session starts and time spent learning as guardrail metrics. (Case study by former Duolingo designer; the full page was not fetchable, only the search summary.) — [Devansh Gandhi: Bringing Delight to Duolingo's Path](https://devansh.design/delight-on-path)

**Brilliant: guided path with freedom**
- ustwo's work for Brilliant built a learning-path page that "shows clear direction and progression while still letting learners choose what to study next", a "Level Gameboard" for progress through lessons, and a learning companion that "points learners to their next lesson, supporting the learning path without forcing a fixed route." — [ustwo: Brilliant](https://ustwo.com/work/brilliant/)
- The path's nodes and connecting lines are built in Rive; each path is colour-coded by topic, with many colour variants across multiple node types. — [Rive: How Brilliant motivates learners](https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations)
- Home screen gives its central area to a "Pick up where you left off" card (course, level, lesson, progress, Continue button); streak/completion summaries stay above without displacing it. — [ScreensDesign: home screen examples](https://screensdesign.com/articles/mobile-app-home-screen-design/) (search-snippet level, not fetched)

**Khan Academy: mastery view instead of a route**
- Unit page lists each skill with state Not started / Attempted / Familiar / Proficient / Mastered, each level with its own icon. Mastery percentage = share of skills at Proficient or Mastered. — [Khan support: Course and Unit Mastery](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery), [Khan support: mastery percentage](https://support.khanacademy.org/hc/en-us/articles/48411237993357-How-is-my-mastery-percentage-calculated)
- In "Khan Academy Reimagined" progress is tracked per "Unit Mission": card shows e.g. "0 of 4 skills to Proficient" plus the mastery icon of every skill; the course page top shows total skills Proficient out of all, expandable per unit. (Fetch of this page was blocked; from search summary.) — [Khan support: Course Mastery in reimagined](https://support.khanacademy.org/hc/en-us/articles/47216131257997-Why-don-t-I-see-Course-Mastery-in-the-reimagined-Khan-Academy-experience)
- Some users disliked counting Proficient = Mastered because it removes motivation for the extra step. — [Khan community thread, via same support search](https://support.khanacademy.org/hc/en-us/community/posts/48414203274125-Update-How-mastery-percentage-is-calculated)

**ANTON (German)**
- Topics sorted by Fach and Klassenstufe (1-10 and Oberstufe) in a left sidebar; each topic starts with an introduction/explanation, then varied exercise types, then a test; usually 10-12 steps; 0-3 stars per exercise by error count; cups for tests; 6 stars/cups = 1 coin which buys games and avatars. Sources found do not describe "levels" or a Lernpfad as such. Teachers see progress in digital classrooms. — [Gütesiegel Lern-Apps (AT)](https://www.guetesiegel-lernapps.at/lern-apps/anton-mathematik), [connect.de](https://www.connect.de/vergleich/anton-grundschule-test-lern-app-kinder-3199260-8319.html), [Uni Bremen Lern-App-Kompass](https://ck.kwst.uni-bremen.de/lern-app-kompass-2/anton/), [Wikipedia](https://de.wikipedia.org/wiki/Anton_(Lernsoftware))
- Design described as "schlicht, aber ansprechend", ad-free; an older connect test found it too minimalist for small grades. — [connect.de](https://www.connect.de/vergleich/anton-grundschule-test-lern-app-kinder-3199260-8319.html)

**German competitors**
- bettermarks: Lernpfade connect Einstieg, Üben, Vertiefen, Abschlusstest; a test can detect prior knowledge and then suggest exercises for gaps; colour-coded competence evaluation; a comparison site criticises that the interface should motivate more. sofatutor: gamified, adaptive recommendations, but "für ältere Schüler teils zu kindlich". scoyo: UI differs by age band (1-4 vs 5-7). — [bettermarks blog](https://de.bettermarks.com/blog/mathe-tool-bettermarks-wir-wollen-einen-individuellen-lernpfad-erzeugen/), [lernmarktplatz comparison](https://lernmarktplatz.de/pages/lernplattformen-vergleich) (comparison portals, low rigour)

**Game maps**
- Super Mario World overworld: several paths from entrance to castle, levels with multiple exits unlock different routes (96 exits total); two tiers of non-linearity (bottom-up level design, top-down sequencing); SMW marks levels with button-like spots placed on the terrain (SMB3 used numbered panels detached from landscape); non-linear structure gives an alternative path when blocked by an insurmountable level. — [Mario Wiki](https://www.mariowiki.com/Super_Mario_World), [Unwinnable analysis](https://unwinnable.com/2019/09/19/the-platforming-genre-that-might-have-been/), [Medium/ironSource: Density of goals](https://medium.com/ironsource-levelup/density-of-goals-2620113518bc)
- Slay the Spire map: a branching DAG; paths only move upward, each node connects to one to three nodes above so each click narrows the open routes; room types (monster, elite, event, shop, rest, treasure, boss) are visible before choosing; a hidden algorithm prevents clustering of the same room type; players describe the locked stretch after a branch as "commitment". — [glyphshuffle: map pathing](https://glyphshuffle.com/blog/slay-the-spire-map-pathing-elites-rest-shops), [saschb2b game-mechanics](https://saschb2b.github.io/game-mechanics/games/slay-the-spire/), [indie devlog on StS clarity](https://itch.io/devlog/1022799/this-is-where-i-put-and-you-put-up-with-random-thoughts-of-mine-about-the-games-development.amp). Downside noted: loses long-term planning in similar maps (FTL/Monster Train comparison).
- Candy Crush saga map: "Progress in most games is a number; Candy Crush made it a place"; path curls over a hill so more world is implied; "you are HERE" marker; next node always visible; pacing = easy stretch, wall level, release; friends visible on map. Gates originally required payment or asking 3 friends. — [loopchomp](https://loopchomp.com/games-like-candy-crush.html), [Game Developer: Candy Crush monetization](https://www.gamedeveloper.com/design/candy-crush-saga-a-sweet-journey-into-monetization), [Medium UX of casual games](https://medium.com/@taraneyarahmadi/why-we-keep-playing-the-ux-secrets-behind-casual-game-giants-500832430c77)
- RPG skill trees: locked skills greyed (not hidden) with tooltip on what they give and plain-text requirements ("Requires 3 points in Offense"); group nodes visually by pillar; four icon states locked / unlockable / unlocked / focused; highlight the connected path on hover; players scan rather than read, so visual hierarchy matters; tree size must avoid choice paralysis. — [GDKeys](https://gdkeys.com/keys-to-meaningful-skill-trees/), [Gamineai](https://gamineai.com/blog/how-to-design-skill-trees-and-progression-systems-that-keep-players-hooked), [High Five Studio](https://www.highfivestudio.co/posts/skill-trees-outperform-tutorials-at-14-day-retention/), [Dribbble skill tree states](https://dribbble.com/shots/24267006-30-Days-of-UI-04-30-Game-UI-Skill-Tree), [Viet Tuong Game UX](https://www.viettuong.design/game-ux-research) (several are low-authority blogs)
- Monument Valley: the main menu is the level/chapter select (introduces mechanics and cues there), settings tucked away; sequencing compared to picking tracks for an album ("best 10, maybe 12 tracks which complement each other"); no points, grades or leaderboards; chapters unlock sequentially with a faint checkmark when completed (the last detail comes from a community/AI-style spec, low reliability). — [ustwo: Monument Valley](https://ustwo.com/work/monument-valley/), [Kotaku making-of](https://kotaku.com/the-making-of-monument-valley-1593077714), [IndieXPerience UX post](https://indiexp.tumblr.com/post/174697082035/monument-valley-and-ux), [GitHub spec (low reliability)](https://github.com/NetX-lab/GameGen-Verifier/blob/main/VeriGame/monument_valley.md)

**Metro-map curricula**
- UIUC: each course is a station, each major a line, to show prerequisite chains and courses shared between majors (15 engineering programs); authors note it does not consider a student's individual path. — [Nelson-Fromm](https://nelsonfromm.com/curriculum-metro-map/), [ASEE paper](https://peer.asee.org/work-in-progress-a-metro-map-based-curriculum-visualization-for-examining-interrelated-curricula.pdf)
- Drexel high-school chemistry: each line = one theme (NAE Grand Challenge), stations = units. — [Drexel](https://researchdiscovery.drexel.edu/esploro/outputs/conferenceProceeding/Subway-Map-Visualization-Tool-for-Integrating/991020531947904721)
- Haverkort: decide the map's purpose first and check whether an easier visualisation exists; spatial layout may aid memory. Advice for learning maps: simplicity, milestones, progress tracking, customisation. — [Haverkort, Metaphorical metro maps](https://www.ruhr-uni-bochum.de/schematicmapping/papers/smw-haverkort.pdf), [Stefy Bolaños: Learning Maps](https://stefy.substack.com/p/learning-maps)

**Autonomy in age research**
- For adolescents "meaningful choices and opportunities for co-creation" support self-determination; for children autonomy should be limited to guided choices. — [Kaißer et al., age-aware gamification (arXiv 2512.15630)](https://arxiv.org/abs/2512.15630)
- SDT as core of game motivation: competence, autonomy, relatedness; progression feedback counteracts controlling effects of rewards. — [Hodent, The Gamer's Brain (search summary)](https://www.routledge.com/rsc/downloads/Hodent_Foreward.pdf)

### Inferences
- Pattern A "Guided spine, chosen detours": one visible main line per Lehrplan (like Duolingo/Candy Crush: always-visible next node, you-are-here marker) with 1-2 optional side nodes (Vertiefung, Wiederholung, Challenge) as Mario/StS-style branches that rejoin the spine. Gives orientation (Duolingo's argument) while avoiding the autonomy backlash.
- Pattern B "Metro map as Lehrplan overview": since Lehrpläne are sets of modules composed by schools/us, a metro map is the natural bird's-eye view: one line per Lehrplan, interchange stations where modules are shared between plans (e.g. "Quadratische Funktionen" in two plans). Use it as an overview/selection screen, and a vertical or winding path as the walking view (UIUC authors admit metro maps ignore individual paths).
- Pattern C "Skill-tree states within a module": per-skill states (locked-with-reason / available / in progress / done / mastered) with distinct icons; show the unlock requirement in words for locked nodes rather than hiding them.
- Pattern D "Jump here / test out": Duolingo's skip-ahead and bettermarks' pre-test give autonomy to students who already know something; important for a school curriculum where students have different prior knowledge.
- Pattern E "Pick up where you left off" card on the home screen as the primary CTA (Brilliant).
- Pattern F "Place, not number": Candy Crush argument; the route should be a spatial thing with landscape/theme per module (e.g. a district or station name) rather than "Lektion 7/32".
- Pattern G "Menu is the map" (Monument Valley): minimal chrome, settings tucked away, the route is the home screen.
- Avoid gate mechanics from Candy Crush (pay/ask friends to unlock) and wall-level pacing tuned for drop-off.

### Gaps
- No design write-up on Duolingo Path visuals (colour per unit, section banners, character placement on path) could be fetched; devansh.design pages returned 404 on fetch.
- No source on Super Mario World map visual details beyond wikis; Hodent's own writing on world maps was not found (only general SDT).
- Khan Academy's current (2026) Unit Mission layout was only available as a search summary; no design-process write-up exists in what I found.
- Prodigy's world map layout details, Sololearn path, Kahoot, Toca Boca, Headway/Imprint explainers: no design-level sources found in this pass.
- No usability evidence found that compares winding vs straight vertical path for teens.

---

## 2. Lesson screen patterns: one idea per screen, action bar, progress, speech bubbles, theory/practice alternation

### Takeaway
Best-in-class apps teach through interaction instead of reading: Duolingo's own method paper prescribes attention-directing visuals, "affordance-based design" and a concrete-to-abstract progression for math; Brilliant makes the lesson from draggable diagrams and sliders where wrong answers get an explanation rather than a penalty; DragonBox hides notation until the rules are felt. Each screen should have one thing to notice and one thing to do.

### Cited Findings
- Duolingo Method whitepaper (2023): lessons "designed to draw attention to what learners need to notice, without explicit introductory overviews"; "affordance-based design so learners know where to look as well as how to interact"; text colour or on-screen graphics to direct attention; every on-screen element ties to the task; simplicity as principle. (My extraction was from the PDF text; wording paraphrased from lines on attention/affordance.) — [Duolingo Method whitepaper (PDF)](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- Same whitepaper for Duolingo Math: follows concrete-representational-abstract (CRA) with "concreteness fading" (realistic objects become more abstract), interactive tools such as protractors, rulers, virtual number lines, touch/drag to support embodied cognition, haptic feedback; mistakes get a hint and a review skill later presents previous mistakes. — [Duolingo whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- Brilliant: a lesson typically hands you a draggable diagram, tappable simulation or multiple-choice step that won't advance until you reason; wrong answers trigger an explanation rather than a penalty; trade-off: lessons cannot be skimmed, and mobile layout sometimes cramps rich diagrams. — [TypeNorm: Brilliant UX](https://typenorm.com/apps/brilliant)
- Brilliant question types: multiple choice, drag-and-drop, sliders, numeric input, sortable sequences, interactive diagrams; content structure course > unit > lesson > problem. — [Sodio blog](https://sodio.tech/blogs/how-to-make-an-app-like-brilliant) (third-party)
- Brilliant lessons: e.g. learners drag a tangent line and watch the slope change; the tutor Koji speaks at the start of each lesson page, does not read instructions aloud but "points out what changed from the last problem and what to notice before you try"; can highlight regions and annotate graphs. — [Brilliant blog: A world-class tutor in every home](https://blog.brilliant.org/a-world-class-tutor-in-every-home/)
- ustwo/Brilliant: in-lesson flourishes celebrate correct answers; encouraging messages when struggling; progress trackers; lesson detail tooltips and lesson/challenge tiles as reusable components. — [ustwo](https://ustwo.com/work/brilliant/)
- DragonBox Algebra: screen shows an equation as a balanced two-sided card puzzle; cartoon icons (monsters/objects) are gradually replaced by variables and numbers; rules appear as "powers" demonstrated by a hand; equals/plus signs come late; chapters of 20 levels; one commercial overview says it should be paired with guided instruction for transfer to standard notation. — [Wikipedia: DragonBox](https://en.wikipedia.org/wiki/DragonBox), [Getting Smart](https://www.gettingsmart.com/2013/05/24/dragonbox-this-is-how-you-gamify/), [ICLS 2023 proceedings](https://repository.isls.org/bitstream/1/10064/1/ICLS2023_1873-1874.pdf)
- ANTON topic structure: introduction/explanation first, then varied exercises, finally a test; Gütesiegel review calls it didactically well prepared, easy to hard. — [Gütesiegel Lern-Apps](https://www.guetesiegel-lernapps.at/lern-apps/anton-mathematik)
- Mimo: mostly fill-in-the-blank and multiple choice, which tests recognition not recall; friendly illustrations; immediate corrective feedback. — [Coddy review](https://coddy.tech/vs/mimo), [The Learning Standard: Mimo](https://thelearningstandard.org/apps/mimo) (review sites)
- Age research: adolescent feedback should be "transparent and action-oriented"; "calibrated balance between challenge and skill to sustain flow"; for children feedback is immediate and multisensory; too many visual/audio effects "cause sensory overload, hinder processing". Misapplied gamification for adolescents: "excessive performance pressure; constant points visibility; opaque scoring". — [Kaißer et al., arXiv 2512.15630](https://arxiv.org/abs/2512.15630)
- Duolingo lesson-complete sequence (analysis): Duo flies in, three stat cards (Lesson XP, Combo, Quick) animate one by one with starburst particles and sounds before a "Claim XP" tap. — [60fps.design: Duolingo perfect lesson](https://60fps.design/shots/duolingo-perfect-lesson-slow-clap)

### Inferences
- Screen grammar worth copying: (1) top: slim progress bar + close; (2) centre: one visual/widget that is the thing to manipulate; (3) a short prompt line (the "what to notice", Koji-style) above or below; (4) bottom: one primary action bar (Prüfen / Weiter) whose state shows correct/incorrect feedback panel sliding up with a short explanation and the single next button. This is the common Duolingo/Brilliant layout; the sources describe the parts but I did not find one source that documents the whole layout, so treat as synthesis.
- Alternation rhythm: "notice (guided interaction) -> try -> feedback with why -> small variation -> consolidate" with a very short worked explanation after the interaction rather than before (Duolingo: no explicit introductory overview; but the user wants proper topic introductions, so make the intro an interactive "discovery" screen, not a text wall; Brilliant Koji pointing out what changed is a template).
- Concreteness fading is directly applicable to quadratic functions: parabola of a thrown ball / bridge -> sliders for a, b, c -> symbolic form f(x)=ax²+bx+c. DragonBox suggests delaying symbolic notation until the rule is felt; combine with explicit bridging to notation so students can transfer.
- "Wrong answer = explanation, not penalty" (Brilliant) fits a calm design with no hearts/lives.

### Gaps
- No detailed screen-by-screen teardown of Brilliant or Duolingo lesson screens from a designer was retrievable (Mobbin/60fps pages only via search snippets).
- Khan Academy exercise-screen design not researched (no design write-up found).
- No evidence found on optimal screen length (cards per lesson) from the products; Duolingo's whitepaper claims short lessons but I did not extract a number.
- Seneca lesson screens: only review-site description (varied formats, memes, XP); no design source.

---

## 3. Characters and mascots, and the teen-vs-babyish question

### Takeaway
Duolingo built a whole cast with personality (including "a perpetually unimpressed teen", Lily) and calls its mascot work central; Brilliant nearly dropped its mascot Koji for seeming unserious, but user interviews showed students want something to talk to, so it made Koji a quiet "presence" that asks rather than tells. For 14-15-year-olds the evidence is mixed: sofatutor is criticised as partly "zu kindlich" for older pupils, while age research recommends autonomy, authenticity and relevance over storytelling-for-small-kids.

### Cited Findings
- Duolingo's cast: Duo plus Lily ("a perpetually unimpressed teen with a dismissive slow-clap"), Oscar, Eddy etc.; idea from head of art Greg Hartman "wouldn't it be cool if you encountered the same people through the entire experience?"; writers keep the stories consistent; character animation launched with the path to reward ("subtle animations when people get something right are a reward in themselves"); stated philosophy "we're not an education company. We're a fun and motivation company." — [Apple Developer: Behind the Design](https://developer.apple.com/news/?id=jhkvppla)
- Duolingo art rules: everything built from three shapes (rounded rectangle, circle, rounded triangle), pointy shapes off-brand, shadows beneath characters as a pill shape (never oval, since ovals imply perspective), white backgrounds; minimalist style chosen for speed of production without losing clarity, with exaggeration and humour. — [Duolingo blog: Shape language](https://blog.duolingo.com/shape-language-duolingos-art-style/), [design guidelines (now redirected)](https://design.duolingo.com/illustration) (rules as reported by search summary; the guidelines page itself redirects to the design hub)
- Duolingo animates characters in Rive across language, math, music and chess; lip-sync via mouth shapes switched in a state machine driven by audio timing; the croc boss uses hand-drawn smear frames; "modular actor" approach reusing motion components. — [Rive: character animation use case](https://rive.app/use-cases/character-animation), [Rive: Lily video call](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)
- Brilliant refreshed its brand in Fall 2023 for a "Gen Z and Millennial audience" and introduced Koji, a green particle "lifelong learner since the Big Bang"; team considered removing Koji because a cute mascot might seem unfit for serious learning; interviews: "People don't want to talk to a generic sparkle button"; students "try harder when they feel like someone is looking"; one student: "It doesn't feel as lonely when I get stuck"; 500+ icons explored. — [Brilliant blog](https://blog.brilliant.org/a-world-class-tutor-in-every-home/), [APKMirror release notes for 8.0.0](https://www.apkmirror.com/apk/brilliant-org/brilliant/brilliant-8-0-0-release/brilliant-8-0-0-android-apk-download/)
- Koji has no mouth, so speech is animated by driving a variable with audio volume; he reacts differently to easy vs struggling solves, waves, nods, does a flip after a perfect lesson; one rig shared across iOS/Android/web; reason for the character: trust and presence so learners ask "dumb" questions and treat mistakes as steps. — [Rive: Brilliant builds Koji](https://rive.app/blog/brilliant-builds-its-math-and-coding-tutor-character-with-rive)
- Seneca: no mascot found in any review; gamification via XP, awards, challenges, memory-strength meters, memes/GIFs. — [Common Sense Education review](https://www.commonsense.org/education/reviews/seneca-learning) (absence of mascot is from search results, not a statement by Seneca)
- Khan Academy: no mascot found in this pass (Khanmigo not researched).
- Prodigy: critics claim kids spend about 70% of time walking/customising and 30% on math (review sites/petition, not controlled studies); "does not incorporate math learning into the fun parts of the game"; drill over concepts; aggressive upselling. — [screenwiseapp guide](https://screenwiseapp.com/guides/prodigy-math-game), [Fairplay for Kids](https://fairplayforkids.org/pf/prodigy/), [The Learning Standard](https://thelearningstandard.org/apps/prodigy)
- sofatutor: "Aufbau ist für ältere Schüler teils zu kindlich"; scoyo splits UI by age band and only serves up to Klasse 7. — [lernmarktplatz](https://lernmarktplatz.de/products/sofatutor-erfahrungen), [lernmarktplatz comparison](https://lernmarktplatz.de/pages/lernplattformen-vergleich) (comparison portals)
- Age research: children benefit from storytelling and multisensory feedback, adolescents from competition and peer recognition (note: the product in question deliberately excludes leaderboards) and "authentic, socially relevant challenges that align with their lived contexts"; narrative embedding is stressed for children. — [Kaißer et al.](https://arxiv.org/abs/2512.15630)
- Duolingo studies of users: a user observed destructive effects of streak loss "could be even worse if the user is a child or a teenager"; leagues cause stress and cheating. — [Hadi Mogavi et al., "When Gamification Spoils Your Learning" (arXiv 2203.16175)](https://arxiv.org/abs/2203.16175)

### Inferences
- For Klasse 9: a character with dry, slightly self-aware humour (Lily-style "unimpressed teen" energy, or Koji-style abstract creature without a cute face) is safer than a cuddly animal. Abstract/geometric characters avoid "baby" signals and fit math (e.g. a creature built from a parabola/coordinate shapes). This is my synthesis; no source tests mascots with 14-15-year-olds directly.
- Give the character one job (Koji: say what changed and what to notice before the learner tries; react proportionally to struggle) rather than constant chatter; this suits the "calm" constraint and can be switched off.
- Duolingo's shape rules (3 shapes, no points, pill shadow) show how a tiny rule set produces a coherent look cheaply, useful for a small team.
- Characters may be optional per Lehrplan/school theme (e.g. a different tone for Gymnasium Klasse 9).

### Gaps
- No Seneca or Khan character design source; no evidence for how ANTON uses its avatar/character beyond coins buying avatars.
- No A/B or interview data specifically on mascot acceptance among 14-15-year-olds; only the Brilliant interviews (age range not stated in the source for the teen quotes; one quote is from an 11-year-old, Felix).
- Duolingo's characters-for-teens claim is only the Lily description, not research.

---

## 4. Motion, sound, celebration

### Takeaway
Rive (state machines, one file for all platforms, small size) is the tool both Duolingo and Brilliant use for characters, path nodes and celebration; the design intent is feedback proportional to the learner's action (flip for a perfect lesson, encouragement when struggling). For a calm product the key is restraint and honouring reduced-motion settings.

### Cited Findings
- Brilliant: path nodes/lines in Rive, colour variants, streak animation tied to the counting number by Rive events; Rive chosen over Lottie because state machines handle if/then branches without extra engineering, designers see what ships, one file for Android/iOS/web, small file size vs video/GIF/Lottie JSON. — [Rive: Brilliant motivates learners](https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations)
- Duolingo: Rive state machine drives responses to correct/incorrect/streak events; Duolingo hires "creative technologists" to optimise Rive files. — [Rive: Lily](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life), [DEV Community article by a Rive agency (interpretation, not Duolingo's account)](https://dev.to/uianimation/engineering-interactive-mascots-with-rives-state-machine-and-runtime-architecture-4e2h)
- Duolingo lesson-complete: count-up XP, scale-in with bounce, confetti; full-screen treatment for celebrations (third-party design-system summary, not official). — [60fps.design](https://60fps.design/shots/duolingo-perfect-lesson-slow-clap), [oh-my-design summary](https://oh-my-design.kr/design-systems/duolingo)
- Duolingo whitepaper: "immediate feedback, celebrating correct answers", haptic feedback on touch interactions, sound effects and animations part of lessons. — [Duolingo whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- ustwo's goal for Brilliant: gaming elements should "add delight without distracting from concentration on STEM content"; play meant to reduce anxiety about unfamiliar STEM. — [ustwo](https://ustwo.com/work/brilliant/)
- Duolingo path metrics (Daily Refresh case study): +700K min/day learning time, +1.58% retention (first-party claims by a designer; not independently verified). — [Devansh Gandhi: Daily Refresh](https://devansh.design/daily-refresh)
- Monument Valley: no failure, no points/leaderboards, soothing music, meditative pace. — [ustwo: Monument Valley](https://ustwo.com/work/monument-valley/), [Wallpaper](https://www.wallpaper.com/tech/monument-valley-at-10-the-story-of-the-most-meticulous-puzzle-game-ever-created)
- Sensory overload: adolescents' misapplied gamification stress; for children too many effects overload (Kaißer et al.). — [arXiv 2512.15630](https://arxiv.org/abs/2512.15630)
- Accessibility: WCAG 2.3.3 (AAA) requires interaction-triggered motion to be disableable unless essential; use `prefers-reduced-motion: reduce` to replace non-essential motion (parallax, zoom, spin) with fades/opacity; JS animation libraries (GSAP, Anime.js) need manual `matchMedia` checks; offer an in-app toggle; essential indicators like loading pulses may stay. — [OpenReplay](https://blog.openreplay.com/prefers-reduced-motion-accessible-animation/), [thewcag.com 2.3.3](https://thewcag.com/criteria/2.3.3), [handoff.design](https://handoff.design/accessibility/prefers-reduced-motion/)

### Inferences
- Celebration scale: micro (correct answer: small tick + soft sound), meso (module node completes: node fills and the route segment draws in), macro (module finished: one short, composed summary screen). Avoid gambling-style reward randomisation.
- Build celebrations so reduced motion keeps the same information (colour fill, checkmark, count) with a fade instead of confetti; sound off by default or soft.
- Rive/Lottie choice: Rive suits interactive state-driven characters and path nodes; for a haextension (web-based) bundle size and runtime availability should be checked (not researched).

### Gaps
- No Duolingo-authored source on sound design or haptics rationale was found; only third-party analyses.
- No sourced evidence that celebrations help learning outcomes rather than retention metrics.
- Dark-mode specific guidance for learning apps was not researched.

---

## 5. What fails (negative patterns) and non-manipulative design

### Takeaway
The failure modes in the sources: removing choice without a skip mechanism (Duolingo path backlash), game layers that swamp learning (Prodigy), streak/league pressure producing anxiety and cheating (HKUST study), gated progress that monetises frustration (Candy Crush), and "too childish" UI for older pupils (sofatutor). Since this product excludes streak pressure and leaderboards, the calm alternatives are Monument Valley-style no-failure pacing and Khan/Brilliant-style mastery feedback.

### Cited Findings
- HKUST study of Duolingo (forum analysis + 15 interviews): "gamification misuse" when users fixate on points/leagues/streaks and neglect learning; causes include competitiveness, overindulgence in playfulness, herding; users report stress over leagues ("very difficult to not get stressed over the leagues"), cheating to climb leaderboards, weekend users stressed by Monday streak warnings; one user lost a 110-day streak and abandoned the account; participant suspects the effect "could be even worse if the user is a child or a teenager". — [Hadi Mogavi et al., arXiv 2203.16175](https://arxiv.org/abs/2203.16175)
- Performance-focused leaderboards "may induce stress and frustration" in adolescents; constantly visible failure and controlling reward systems undermine autonomy and self-efficacy, particularly for lower performers. — [Kaißer et al.](https://arxiv.org/abs/2512.15630). Contrast: same paper also says competition can increase adolescent motivation "if carefully designed" (so the evidence is two-sided).
- Prodigy: game-to-math ratio skewed, drill-and-kill, kids rush problems to get back to battling, upselling complaints incl. an FTC complaint about "manipulative" upselling. — [Wikipedia: Prodigy Math Game](https://en.wikipedia.org/wiki/Prodigy_Math_Game), [Fairplay](https://fairplayforkids.org/pf/prodigy/)
- Candy Crush: "social checkpoints" (pay or ask three friends) block progress; wall levels designed so about half the players drop out (level 65 tuning quote); lives as session pacing; wall levels create demand for paid boosters. — [Game Developer](https://www.gamedeveloper.com/design/candy-crush-saga-a-sweet-journey-into-monetization), [loopchomp](https://loopchomp.com/games-like-candy-crush.html)
- Duolingo's own statement: product is "a fun and motivation company"; keeping streaks alive is part of the design ("unapologetic encouragement to keep their streaks alive"). — [Apple Developer](https://developer.apple.com/news/?id=jhkvppla)
- Brilliant tradeoffs: lessons can't be skimmed, so progress feels slower; mobile layout cramps rich diagrams. — [TypeNorm](https://typenorm.com/apps/brilliant)
- Khan: when Proficient and Mastered count the same, some users lose motivation for the extra step. — [Khan community thread](https://support.khanacademy.org/hc/en-us/community/posts/48414203274125-Update-How-mastery-percentage-is-calculated)
- Mimo: recognition-only tasks (fill the blank/multiple choice) instead of recall; daily key limits; layout/bug complaints. — [Coddy](https://coddy.tech/vs/mimo)
- NN/g: no primary nngroup.com page retrieved. Secondary summaries cite NN/g on poor gamification causing "learned helplessness" (too hard) or boredom (too easy) and on progress indicators making waits feel shorter; treat as unverified. — [StriveCloud](https://www.strivecloud.io/blog/what-is-gamification), [Medium: UX of waiting](https://medium.com/@blessingokpala/the-ux-of-waiting-designing-for-loading-states-5a6dd07d8279)
- Metro-map limits: ignores individual paths, needs a clear purpose. — [ASEE paper](https://peer.asee.org/work-in-progress-a-metro-map-based-curriculum-visualization-for-examining-interrelated-curricula.pdf), [Haverkort](https://www.ruhr-uni-bochum.de/schematicmapping/papers/smw-haverkort.pdf)

### Inferences
- Calm substitutes for streaks/leaderboards that the sources support: visible competence (Khan skill states, bettermarks colour competence view), spatial progress (Candy Crush "place" without gating), no-failure pacing (Monument Valley), and informative error feedback (Brilliant). Personal best against own earlier level is not covered by the sources; treat as untested.
- Avoid "constant points visibility" for teens (Kaißer table). Prefer showing a route position and per-skill mastery over XP numbers.
- Keep decorative game layers subordinate (Prodigy lesson): every interaction in the route should be the maths.
- Star/coin systems like ANTON's (0-3 stars by error count, repeat to improve) reward perfection and invite repetition up to five times per a teacher quoted in the Gütesiegel review; for a "verstehen vor Kontext" aim consider showing mastery state instead of perfection stars.

### Gaps
- No primary NN/g articles retrieved (search engine returned only secondary sources).
- No sources found quantifying whether non-streak "calm" apps retain teens as well as streak-driven ones.
- No teen-specific usability study of path vs tree.

---

## 6. Calm design: accessibility, reduced motion, density, dark mode

### Takeaway
Calm design here means few simultaneous elements, motion that can be switched off, no time pressure or failure states, and clear contrast between locked/unlocked states. Concrete accessibility guidance exists for motion (WCAG 2.3.3) and visual hierarchy (skill-tree UX); dark mode was not covered by retrievable sources.

### Cited Findings
- WCAG 2.3.3 Animation from Interactions (AAA) and `prefers-reduced-motion` guidance (see section 4). — [thewcag.com](https://thewcag.com/criteria/2.3.3), [OpenReplay](https://blog.openreplay.com/prefers-reduced-motion-accessible-animation/)
- Autoplaying/looping motion needs pause/stop controls under WCAG 2.2.2 even when the media query is honoured. — [OpenReplay](https://blog.openreplay.com/prefers-reduced-motion-accessible-animation/)
- Test by enabling OS Reduce Motion (macOS, Windows 11, iOS, Android) or Chrome DevTools rendering emulation. — [OpenReplay](https://blog.openreplay.com/prefers-reduced-motion-accessible-animation/)
- Monument Valley: minimal UI, quick tutorial introducing one mechanic, settings out of the way, no time pressure. — [Kotaku](https://kotaku.com/the-making-of-monument-valley-1593077714), [IndieXPerience](https://indiexp.tumblr.com/post/174697082035/monument-valley-and-ux)
- Make unlocked state visually distinct since "the brain needs contrast to register progress"; locked nodes greyed with tooltip. — [High Five Studio](https://www.highfivestudio.co/posts/skill-trees-outperform-tutorials-at-14-day-retention/)
- A third-party Medium analysis (not Duolingo) says clear visual signals sit alongside sounds so users with different hearing preferences can follow — [Medium HCD analysis](https://medium.com/design-bootcamp/learn-duolingos-design-through-the-lens-of-human-centered-design-hcd-ebfb426a22ff)
- Duolingo art: white backgrounds everywhere and a small shape vocabulary (per guidelines summary; the "no gradients" idea is not sourced and was dropped). — [Duolingo blog: Shape language](https://blog.duolingo.com/shape-language-duolingos-art-style/)
- Duolingo Math whitepaper: virtual number lines help learners with learning disabilities. — [Duolingo whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)

### Inferences
- Implement route/lesson motion as CSS/Rive with a global "calm mode" respecting `prefers-reduced-motion` and an in-app toggle; every celebration has a static equivalent.
- Locked nodes: grey + short reason; never hide the route length (orientation) but collapse far-future detail.
- Dark mode: no evidence gathered; follow tokens-based theming and test contrast of node states in both themes.

### Gaps
- Dark mode and colour-blind safety for route/state colours (e.g. do not rely on green/red) not sourced.
- No evidence on dyslexia/dyscalculia-specific route design for teens.
- No German-language accessibility guidance (BITV) was researched.

---

## Quick reference: pattern catalogue (for the report writer)

| # | Pattern | Seen in | Fit for Klasse 9, calm |
|---|---|---|---|
| 1 | One visible spine per curriculum, always-visible next node, "you are here" marker | Duolingo path, Candy Crush map | Good; skip gating tricks |
| 2 | Optional side branches that rejoin the spine | Mario World, Slay the Spire | Good for Vertiefung/Wiederholung |
| 3 | Metro map overview, line = Lehrplan, interchange = shared module | UIUC, Drexel | Good as overview/selection, not as walking view |
| 4 | "Jump here"/placement test to skip known content | Duolingo, bettermarks | Important autonomy valve |
| 5 | Per-skill states with distinct icons and "x of y to Proficient" | Khan | Good, competence feedback without ranking |
| 6 | Locked node with plain-text requirement | RPG skill trees | Good |
| 7 | "Pick up where you left off" primary card | Brilliant | Good |
| 8 | Unit header named by a can-do ("get directions") + short guide per unit | Duolingo | Matches "properly introduce the topic" |
| 9 | Interactive discovery before notation, concreteness fading | DragonBox, Duolingo Math, Brilliant | Core for maths understanding |
| 10 | Tutor character that says what changed/what to notice before you try | Brilliant Koji | Good, restrained |
| 11 | Character cast with attitude (unimpressed teen) | Duolingo | Risky unless tone fits; test with teens |
| 12 | State-machine animation (Rive) for nodes, characters, counters | Brilliant, Duolingo | Good with reduced-motion fallback |
| 13 | No-failure pacing, no points/leaderboards | Monument Valley | Matches the product's exclusions |
| 14 | Streaks, leagues, social gates, wall levels | Duolingo, Candy Crush | Excluded/avoid |
| 15 | Game layer decoupled from learning | Prodigy | Avoid |
