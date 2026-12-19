# Duolingo (incl. Math, Music, Chess): content architecture and presentation craft

Research date: 2026-12-19. Labels: [V] = vendor claim (Duolingo's own blog, whitepaper, shareholder letter), [I] = independent or third-party, [S] = secondary/low-quality summary (treat with caution). Everything I could not source is in the Gaps sections.

## 1. The learning path (2022 redesign, structure, node anatomy)

### Takeaway
In Nov 2022 Duolingo replaced the free-choice "skill tree" with one linear path, because internal research showed learners did not know what to do next and many only "extended the streak" with easy lessons. Duolingo published no hard before/after numbers for engagement; the only quantitative comparison is a 2024 internal study (tentative, different tests) that path learners score higher in reading/listening but need about 60 hours more.

### Cited Findings
**Why (stated rationale)**
- Home screen launched for all learners on 1 Nov 2022. Aim: "a clear path to follow", every step the best next one; levels from different skills are interleaved; stories are placed in the path instead of a separate tab; tips moved into a per-unit guidebook; Legendary now applies to a whole unit; crowns were replaced by position on the path. The blog reports no data, only "we're confident". [V] — [Duolingo blog: new home screen design](https://blog.duolingo.com/new-duolingo-home-screen-design)
- Internal research "showing that learners were not always sure how to navigate the tree"; the change was meant "to clarify to learners what they should do next"; units each have "a set of learning objectives" shown to the learner. [V] — [Duolingo research report DRR-24-04 (Apr 2024)](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_language_read_listen_write_speak_2024.pdf)
- CEO von Ahn on the Q4-2022 call: "The main reason we did that linear path, by the way, was to teach better"; under the choice-heavy tree "a significant fraction of them, we're just coming in to extend the streak with really easy lessons that we're not actually getting them to learn"; with the path "a significantly larger fraction of users ... also learn something". No path-specific engagement or learning figures were given. [V] — [Q4 2022 call transcript (Motley Fool)](https://www.fool.com/earnings/call-transcripts/2023/02/28/duolingo-duol-q4-2022-earnings-call-transcript/)
- Q1-2022 shareholder letter: path tested on a subset of new users with "encouraging results" (no figures), expected to drive engagement and give lapsed learners a reason to return. [V] (as summarised by search tool; letter at [SEC 8-K Q1 2022](https://www.sec.gov/Archives/edgar/data/1562088/000156208822000058/duolingo_q1-2022xshareho.htm), I did not open the full letter)

**What changed in content/organisation (the real pedagogical changes)** — [DRR-24-04](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_language_read_listen_write_speak_2024.pdf) [V]
- Stories became obligatory (were an optional tab) to give longer-form reading.
- Review-only lessons were added to the path to force spaced repetition.
- Lessons exist at three difficulty levels (low / medium / high) that are all obligatory (in the tree only low was). Low = teach new material, mostly recognition exercises; high = more practice of the same material with more recall/productive exercises.
- Lessons on similar content at the 3 difficulty levels are interleaved with stories and practice sessions "to further support spaced repetition".

**Measured effect (internal, tentative)** [V]
- 2024 study: after finishing A2 in Spanish/French for English speakers, path learners reached ACTFL Intermediate Mid (Spanish) / Intermediate Low (French) overall, with Intermediate High reading. Compared with a 2020 tree study (N=225, different test: ACTFL reading/listening vs. STAMP 4S), path learners scored higher in reading and listening, but needed on average 58.8 (Spanish) / 62.2 (French) more hours; about 200 hours over about 276 days to reach A2 end. The authors call the comparison "tentative". Self-efficacy and session accuracy correlated with outcomes. Authors are Duolingo employees. — [DRR-24-04](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_language_read_listen_write_speak_2024.pdf)
- Efficacy blog lists the same path-vs-tree comparison as "internal 2022", no exact scores or sample sizes on the page. [V] — [Duolingo blog: efficacy results](https://blog.duolingo.com/results-duolingo-efficacy-studies)

**Structure and node anatomy (as of 2025/26; mixed sources)**
- Hierarchy: Course > Sections > Units > Levels/nodes > Lessons. Each section has a Duolingo Score and CEFR level; unit header shows section, unit number, goal-style name (e.g. "get directions", not "City 3"). [I/S, thesis + blog] — [Univ. Oulu thesis 2025](https://oulurepo.oulu.fi/bitstream/10024/54117/1/nbnfioulu-202502121605.pdf), [blog](https://blog.duolingo.com/new-duolingo-home-screen-design)
- Unit contents vary by course and over time. Deconstructor of Fun analysed 8 French units (89 lessons): 6 to 16 lessons per unit; each unit has 3 standard lessons, about 3 of 4 lessons are another format (video call, radio, story, practice, roleplay, adventure); every unit ends with a conversation lesson (video call early, roleplay later) before a trophy; chests sit between lessons and open on arrival; new formats unlock by unit (units 1-3: standard, video call, radio; unit 4 adds stories, practice, roleplay; adventures one unit later). [I, analyst site, one course only] — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/lesson-path)
- Oulu thesis: units usually have about four levels plus a final unit review the length of one lesson; unit review popover says to earn Legendary on every level to make the unit Legendary. Unit review mixes earlier mistakes with other exercises from the unit. [I] — [thesis](https://oulurepo.oulu.fi/bitstream/10024/54117/1/nbnfioulu-202502121605.pdf)
- Legendary: harder, optional re-run of a level; tapping finished lesson shows review bonus (+5 XP) and Legendary bonus (+40 XP). [I] — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/lesson-path)
- Characters: Duo stands beside the path; characters cheer with animations; side characters appear in video-call/roleplay nodes. [V/I] — [blog](https://blog.duolingo.com/new-duolingo-home-screen-design), [DoF](https://duolingo.deconstructoroffun.com/mechanics/lesson-path)
- Q2-2022 letter described optional Side Quests entered by tapping characters beside the path. [V, via search summary]
- Path nodes for special formats: Story = book icon; Adventure = controller icon with title and XP (30 XP). [V] — [blog: Adventures](https://blog.duolingo.com/adventures)
- 2025 changes: for Score 60+ units are split into smaller "chunks"; Stories added to 100+ courses at Score 30-59; "Duolingo Score" launched across all language courses. [V] — [2025 highlights](https://blog.duolingo.com/product-highlights/)
- Math app: not a forced path. "Each unit begins with an accessible introductory skill, it's not necessary that learners complete all prior skills and units before moving to the next unit" (2023). In 2025 Math navigation was revamped so learners can "browse and start any unit or topic". [V] — [Duolingo Method whitepaper 2023](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf), [2025 highlights](https://blog.duolingo.com/product-highlights/)

**Jump-ahead / placement**
- Path-study participants "either skipped the first 20% of the path due to the placement test or did testouts to skip forward in the path" (so both exist). [V] — [DRR-24-04](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_language_read_listen_write_speak_2024.pdf)

**Critique**
- Main complaint: less freedom/flexibility than the tree; "choice paralysis" cited as the upside. [I/S] — [Happily Ever Travels](https://happilyevertravels.com/new-duolingo-update-path/), [streakchaser](https://streakchaser.com/language/duolingo-new-learning-path-pros-and-cons/)
- Guide2Fluency reviewer: tips were removed and replaced by unit guidebooks, which feel "watered down" (few example phrases and teaching points). Trustpilot users complain about missing grammar explanations. [I] — [Guide2Fluency](https://guide2fluency.com/languages/spanish/duolingo-spanish-review/)

### Inferences
- The path design is explicitly a trade: guidance and a forced mix of new+review+harder variants over learner autonomy. For a school app with a given Lehrplan this fits well (route = curriculum), but Duolingo's own Math app deliberately kept units freely enterable, which shows route and free choice can coexist: a fixed order as default plus optional jump-in.
- Each unit has a goal-phrased title, learning objectives, a guidebook, a unit-closing "capstone" and a trophy: a reusable unit template independent of subject.
- The 3-difficulty-level idea (recognition first, recall later; same content revisited) is a concrete, copyable mechanism for "introduce, then deepen".

### Gaps
- No published before/after engagement or retention numbers for the path (letters/blog give none).
- Munson et al. 2022 blog post cited by the whitepaper as the detailed rationale: not located.
- Exact current node count per level and per unit across courses is not officially documented; sources disagree (3-10 per unit on a fan wiki; 6-16 in the DoF French sample; "about four levels" in the thesis).
- I could not find an official description of what a chest contains beyond rewards, nor an official Math-path anatomy (nodes per unit in Math).

## 2. Lesson anatomy (length, exercises, new material, difficulty ramp, review)

### Takeaway
A lesson is a few minutes with one narrow objective, taught mostly implicitly through carefully varied examples, with explicit tips only for rules that are "complex or nuanced yet easy to articulate". Birdbrain picks and orders exercises from a pool; mistakes are re-asked at the end; harder "desirable difficulty" items come last.

### Cited Findings
- "On average, a lesson takes no more than a few minutes"; each lesson "focus[es] on a small number of distinct learning objectives" taught through "multiple exercises highlighting the same grammatical structure". [V] — [Duolingo Method whitepaper (Freeman et al., Jan 2023)](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- A completion screen in an analyst capture: 1:28 for a lesson, 15 XP; the analyst says about two minutes. [I] — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/lesson-path)
- No official exercises-per-lesson number found (see Gaps).
- **Implicit first**: lessons "draw attention to exactly what learners need to notice ... without the need to rely on explicit introductory overviews"; repetition "with the right amount of variation" lets learners pick up patterns via implicit statistical learning and analogy/contrast. Example: Spanish adjective endings -o/-a shown in matched sentence pairs (Tom es americano; Anna es americana). [V] — [Duolingo Method whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- **Explicit when useful**: "explicit instruction ... especially helpful for concepts or rules that are complex or nuanced, and yet can be articulated relatively easily (e.g. ... learning a formula in math)"; but it "doesn't replace" long-term implicit engagement. Plain-language explanations are provided "when learners need more support". [V] — same whitepaper
- **Entry ramp / anxiety**: "starting everyone out with receptive exercises with tappable hints so they can choose their level of scaffolding"; many exercises on the same bite-sized concept to desensitise anxiety; effort-based praise. [V] — same whitepaper
- **Introducing new material from prior knowledge**: new grammar introduced with sentences that, except for the new pattern, resemble the learner's L1; letter-sound with a familiar object; in Math a new principle through a pattern exercise ("follow the pattern") with aligned left/right parts so learners must integrate both. [V] — same whitepaper
- **Difficulty ramp inside a lesson**: algorithm selects slightly harder exercises if the learner is doing well; on a mistake a hint is shown and an exercise on the same concept "is resurfaced at the very end of the lesson"; harder "desirable difficulty" exercises "typically occur at the end of a lesson" and become easier if consistently failed; they avoid "undesirable difficulty" (hard-to-read fonts, tricky instructions). [V] — same whitepaper
- **Across lessons**: the same content at three levels (low = recognition, high = recall/production), interleaved with review-only lessons (see Q1). [V] — [DRR-24-04](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_language_read_listen_write_speak_2024.pdf)
- **Birdbrain**: introduced Oct 2020; logistic/IRT-inspired model that estimates learner proficiency and exercise difficulty together and predicts probability of a correct answer; courses have a predetermined structure and a pool of exercises per lesson, Birdbrain chooses which ones each learner sees. At whitepaper time "more than 1 billion exercises completed daily". [V; model details partly from secondary summaries] — [Birdbrain blog (2020)](https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain), [How Duolingo experts work with AI](https://blog.duolingo.com/how-duolingo-experts-work-with-ai), [whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- **Spaced repetition**: new content is revisited often at first, later less often if known; Birdbrain models the learner to schedule "personalized practice" sessions; cited research (Lindsey et al. 2014) claims personalised schedules beat fixed ones. [V] — whitepaper
- Analyst observation: the student model predicts probability of a correct answer before each exercise and the course is designed so most first attempts are correct; "Hard exercise" tag with gold progress bar marks harder items. [I, interpretive] — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/lesson-path)
- **Attention signalling**: colour highlighting of key parts of a sentence/maths problem; "every element on a screen is directly tied to the task or a learning outcome" (Math). [V] — whitepaper
- Interaction: learners touch and manipulate (trace letters, slide finger along fraction number line with haptic ticks, drag to create equal groups). [V] — whitepaper

### Inferences
- The teaching model is: one narrow objective per lesson, show many tightly varied examples, let the learner infer the pattern, correct with plain-language hints, re-ask mistakes at the end, put the hard items last. Explicit rules are a supplement (tip/guidebook), not the main channel. This is almost opposite to "explain first, then practise" textbook structure; for German Gymnasium maths (where rules/derivations matter) the explicit part must be added deliberately, and Duolingo's own admission that formulas deserve explicit teaching supports that.
- "Same concept at increasing production demand" (recognise, then compute, then produce) is a clean template for ramping within a unit.

### Gaps
- No official exercise-count-per-lesson figure (the often-quoted 10-15 is not in a primary source I could verify).
- Primary Birdbrain paper (Bicknell et al. 2023) not opened; details beyond the 2020 blog and whitepaper come from secondary sources.
- No published numbers on how big the exercise pool per lesson is.

## 3. Writing and tone (characters, Stories, Adventures, Video Call, silly sentences, CEFR, AI authoring)

### Takeaway
Content is humour- and character-driven by design: a cast of ~10 "World Characters" with deliberate contradictory personalities (Lily deadpan, Zari upbeat), absurd practice sentences justified with prediction-error/attention research, and stories that use the cast's familiarity as a shortcut so beginner-level text can still be funny. Curriculum is CEFR-/Common-Core-aligned and built in four stages in which humans plan, humans write raw content, algorithms (now increasingly LLMs) generate exercises, and Birdbrain personalises. AI-first since April 2025 drew sharp criticism on quality.

### Cited Findings
**Characters and humour**
- Characters get deep backgrounds: "The more we know about each character, the more believable they are." Humour comes from contradictions and conflicts between characters (Lily indifferent but supportive vs eager Zari); writers must keep each character consistent in every situation. [V] — [Linda Simensky Duocon interview](https://blog.duolingo.com/linda-simensky-duocon-interview/)
- The team spent months on personality, backstory and relationships, then wrote Stories featuring the characters, which refined them. "familiarity with the characters could be a great shortcut for storytelling"; Lily's "blithe, unamused avatar" conveys motivation within beginner vocabulary. [V] — [Duolingo blog: Giving our characters voices](https://blog.duolingo.com/character-voices/)
- A TV-style "Writers Bible" and cross-functional design/content/curriculum team are reported for the characters. [S, secondary article] — [Animation World Network](https://www.awn.com/animationworld/duolingo-vital-role-animated-characters-language-learning)
- The whitepaper's stated purpose: make the app "as fun and rewarding as any of those other activities, through actual quality storytelling, humor, emotional moments"; each character "has their own personality and backstory (aspects of which are revealed in short messages and longer-form stories)". Silly sentences use "grammatical anchors" (memorable examples) and humour "engages the brain's reward system". [V] — [Duolingo Method whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- Weird sentences are deliberate: course teams chose to include odd sentences because expectation conflict "forces you to attend more carefully"; example "the bride is a woman and the groom is a hedgehog"; language teams have their own quirks (Norwegian/Swedish often reference 90s grunge). Duolingo's comms lead tied it partly to a 2018 PLOS study (Ghent) on prediction errors, whose lead researcher was not a Duolingo staff member. No formal written style guide described. [V quotes in independent journalism] — [Slate (2021)](https://slate.com/technology/2021/11/duolingo-weird-sentences-linguistics.html)
- I found no source confirming a named "World Character team" that writes the sentences; the characters come from Duolingo Studios / animation led by Linda Simensky, sentence content from language-specific content teams. — [Simensky interview](https://blog.duolingo.com/linda-simensky-duocon-interview/), [Slate](https://slate.com/technology/2021/11/duolingo-weird-sentences-linguistics.html)

**Stories, Adventures, Video Call**
- Stories: short narratives with dialogue (obligatory in path since 2022 to give longer-form reading). Secondary account: writers pitch ideas, drafts are simplified by language editors using CEFR-aligned vocabulary/grammar lists. [V for obligatory; S for process] — [DRR-24-04](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_language_read_listen_write_speak_2024.pdf), [toolify summary](https://www.toolify.ai/ai-news/master-a-new-language-with-duolingo-stories-35610)
- Adventures: "video game-like experiences" where you play as a character (Junior, Lily, Eddy, Zari, Lin) completing a real-world task (ordering coffee, asking directions) on an on-screen board; focus on applying known words, guessing new words from context; mistakes trigger "immersive feedback" (characters react with confusion: "Oh, did you mean...?") rather than red correction. [V] — [Duolingo blog: Adventures](https://blog.duolingo.com/adventures)
- Video Call with Lily: Rive-animated, AI-driven; learning designers write the instructions that tell Lily how to behave. [V/S] — [Rive case](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life), [Duolingo blog: AI and Video Call](https://blog.duolingo.com/ai-and-video-call/)
- Mistakes feedback in Adventures and "Explain My Answer" (GPT-4, 2023) answer "why" a response was wrong; explanation can be regenerated with a different example. [V] — [Duolingo Max announcement](https://investors.duolingo.com/news-releases/news-release-details/duolingo-max-shows-future-ai-education)

**Curriculum authoring pipeline**
- Four stages: (1) curriculum designers (human) plan concepts/vocabulary/structures, CEFR-aligned and customised per learner language; (2) content developers write raw sentences, dialogues, translations, silly sentences (AI as partner); (3) "most of the time we use computer algorithms to automatically create exercises from raw content" (alternative translations, fill-in-blank, word banks, distractors, listening pairs, speech grading, character audio); (4) Birdbrain personalises. Humans keep writing reading/listening comprehension questions. [V] — [How Duolingo experts work with AI](https://blog.duolingo.com/how-duolingo-experts-work-with-ai)
- LLM step (2023): "Mad Lib" prompt with fixed rules (e.g. two answer options, character limit) and variable fields (language, CEFR level, grammar focus, theme, exercise type); the learning designer picks 3 of ~10 generated sentences and edits for naturalness, learning value, vocabulary; "our Spanish teaching experts always have the final say". [V] — [Duolingo blog: LLM lessons](https://blog.duolingo.com/large-language-model-duolingo-lessons/)
- Standards: CEFR for language, Common Core for reading and math (Math also combined with NCTM, OECD, TIMSS recommendations and "our own research on learner needs"); learning experts extend standards where they are not exhaustive. [V] — [whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- Scale and AI-first: April 28 2025 memo by von Ahn ("AI-first", gradually stop using contractors for work AI can handle); Jan 2024 about 10% of contractors cut; 148 new AI-created language courses (later reported as 172 in Duolingo's own highlights, reaching Score 59/A2); a week later a walk-back on LinkedIn; DAUs kept rising. [I, press and explainers; V for 172] — [TechRepublic](https://www.techrepublic.com/article/news-duolingo-ai-strategy-backlash/), [2025 highlights](https://blog.duolingo.com/product-highlights/)
- Quality criticism: a former contractor told the Washington Post the AI-generated content has errors (company disputes); linguists flagged missing dialect differences; Duolingo published no quality measures for the new courses. [I via secondary aggregators] — [vibegraveyard summary](https://vibegraveyard.ai/story/duolingo-ai-backlash/); not verified against the original Washington Post article.
- Chess was reportedly prototyped by one PM and one designer with Cursor and LLMs for curriculum structure and localisation. [S, a social-media thread] — [Threads post](https://www.threads.com/@shwetak.ai/post/DLBLPj9xN6f/duolingo-just-launched-a-chess-courseand-it-wasnt-built-by-a-huge-teamit-started)

### Inferences
- Duolingo separates "raw content" (human craft: sentences, dialogue, jokes, plan) from "exercise generation" (mechanical) and "selection" (algorithm). That split lets one authored fact become many exercise types and difficulty levels, a big cost lever for a small team.
- The character/humour layer is engineered, not decorative: stable personalities allow dialogue and context to be reused as a shortcut so low-level text carries personality. A small maths app could use 2-3 recurring figures with sharply contrasting views (e.g. a sceptic and an enthusiast), which also supports "explain why" dialogues.
- Absurdity is justified with an attention argument (prediction error), but the cited evidence is a non-Duolingo, non-educational study; treat the "weird sentences improve learning" claim as plausible rather than proven.

### Gaps
- No public written style guide for sentence writing or humour found.
- No primary source on the Stories authoring workflow (only a secondary summary site).
- No independent audit of quality of the AI-generated courses; Washington Post piece not opened.

## 4. Duolingo Math, Music, Chess

### Takeaway
Math is a short-lesson, manipulative-heavy, concreteness-fading course originally elementary (2022), now expanded to grades 2-12 incl. 60 new units for grades 6-9 (algebra, geometry, statistics) in 2025, with an AI "Math Coach" (Eddy) added later. Independent educator comment says early Math was shallow on reasoning; Duolingo's first controlled efficacy study of Math (Sept 2026, internal) shows modest gains on grade-8 linear relationships.

### Cited Findings
**Timeline**
- Beta Aug 2022, public iOS launch 26 Oct 2022, built initially almost alone by engineer Sammi Siegel over about a year; Math and Music folded into the main app in 2023; Chess iOS beta 22 Apr 2025, broader 10 Jun 2025. [I/V] — [TechCrunch (2022)](https://techcrunch.com/2022/10/26/duolingo-math-app-public/), [PopSci (2022)](https://www.popsci.com/technology/duolingo-math-app-beta-testing/), [Chess blog](https://blog.duolingo.com/chess-course)

**Lesson structure and manipulatives (Math)**
- Umbrella courses split into units on concepts (shapes, angles, fractions); lessons about two minutes; any lesson replayable with regenerated numbers; everything drawn dynamically in code; examples: drag rectangle corners to produce an area ("embodiment"), virtual ruler, graph paper, handwritten fractions. [I] — [PopSci](https://www.popsci.com/technology/duolingo-math-app-beta-testing/)
- Launch blog: exercises "uniquely engineered for the content they teach"; clock where moving the hour hand moves the minute hand; matching fractions to shaded figures; two tracks (beginner/intermediate, i.e. kids vs. brain training); framed around maths anxiety (93% of US adults some anxiety, per the blog). Legendary was not yet available in Math. [V] — [Duolingo blog: launches math app](https://blog.duolingo.com/duolingo-launches-math-app/)
- Whitepaper Math principles: besides the 5 general pillars, "use multiple representations" (partitioned figures, number lines, grids, fraction notation) and "manipulate virtual tools" (protractor, ruler, clocks, number lines, partitioning shapes). Sequencing follows concrete-representational-abstract with "concreteness fading": a "follow the pattern" exercise first pairs concrete and less concrete representations, later less concrete + numerals. Speed rounds can be timed or untimed (to protect anxious learners); correct answer = pleasant sound + green flash; "empowering messages occur at unpredictable intervals". Mistakes: redo immediately, then again in personalised end-of-lesson practice; unit-end "review skill" interleaves earlier mistakes with other unit exercises. [V] — [Duolingo Method whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- Scale of 2025/26 course: Math path "designed to span Grades 2-12" (Common Core aligned); "evolving from a practice-focused course into a more teaching-oriented learning experience, with Math Coach featuring ... Eddy, providing interactive, step-by-step tutoring". Also In-Lesson Support and Multistep Problems (per employee LinkedIn post, secondary). [V] — [DRR-26-08 (Sept 2026)](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_math_grade8_gains_confidence_2026.pdf), [2025 highlights](https://blog.duolingo.com/product-highlights/)
- Math mini-games: Cash Dash, Secret Equation, Magic Squares, Math Paths (timed, mental-math oriented). [V] — [Duolingo blog: math puzzles](https://blog.duolingo.com/math-puzzles-games/)

**Efficacy of Math (vendor study, relevant to grade 8/9)**
- DRR-26-08 (8 Sept 2026): 136 rising 8th graders (mean age 13.1), within-subjects pre/post, 4 weeks at about 5 min/day (mean 93 min total, 43 sessions), 7 units / 44 lessons on proportional relationships, slope, y-intercept, slope-intercept form (2 of 44 lessons with Math Coach). 8th-grade items 53% to 67% (+14 pts, p<.001); +34% of possible points; low scorers (<50%) +19 pts; 70% gained, 13% no gain, 17% lost points. No control group; compensated participants ($200), recruitment funnel 606 screened to 136 final; those scoring 85%+ on pre-test excluded; self-reported attitudes after 4 weeks (92% better prepared, 88% more confident, 82% less nervous). [V, internal, no control] — [DRR-26-08](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_math_grade8_gains_confidence_2026.pdf)

**Critiques (Math)**
- Stanford's Keith Devlin: games generally do not build the ability to solve problems beyond basic skills, may improve attitudes; Paul Darvasi: risk of "rote practice or gamified repetition" lacking conceptual depth; a principal: good for fluency and fact practice at home but not a replacement for standards-based classroom support. [I] — [The 74 (2022)](https://www.the74million.org/article/duolingo-the-language-learning-app-giant-wants-to-teach-kids-math/)
- Reviews and competitors (mixed quality, some competitor sites): thin explanations of why an answer is wrong, fixed path, early algebra stopped at one-step equations (this refers to the earlier 2023-24 course; pre-dates the 2025 grade 6-9 expansion). [S] — [alibaba insight piece](https://www.alibaba.com/product-insights/is-the-new-duolingo-math-course-actually-useful-for-adults.html), [MathJourney comparison (competitor)](https://mathjourney.io/vs-duolingo-math)

**Music**
- Path format with units/levels ("Unit 1: Learn the notes C, D, and E"); on-screen piano keyboard; learner first finds notes on keyboard then on staff; exercise types: match played notes to staff, fill-in-blank with notes/rests, place note on staff, perform notes on keyboard, ear discrimination; ends with full songs; "game-like exercises" instead of videos or long reading. 2025: beginner section for new-to-piano learners, instruments tab to practise on a real piano, character cheerleaders. [V] — [Duolingo blog: Music](https://blog.duolingo.com/music-course/), [2025 highlights](https://blog.duolingo.com/product-highlights/)
- Third-party review: notes durations are not explained, learner just holds a note until the bar fills; course covers about two octaves treble clef. [S] — [Dillon Mok](https://dillonmok.com/blog/duolingo-music-course/), [icanpiano](https://icanpiano.net/en/articles/duolingo-music-piano-review)

**Chess**
- About 75% interactive puzzles and 25% mini and full matches guided by Oscar (high-school art teacher persona); scaffolding from "move your bishop here" to open-ended "find checkmate in two"; Section 1 aims to let learners play a full game by its end; later opening lessons, PvP, mini-match drills. [V/S] — [Duolingo blog: chess](https://blog.duolingo.com/chess-course), [chessdrive review](https://chessdrive.io/blog/duolingo-chess-what-it-teaches-and-where-it-stops), [2025 highlights](https://blog.duolingo.com/product-highlights/)

### Inferences
- Duolingo's Math has moved from "practice with manipulatives" toward "teaching with a tutor character", an implicit admission that the implicit-learning-only approach hits a ceiling for grade 6+ topics (slope, equations). That is exactly the area (Gymnasium grade 9: quadratic functions) where a purely implicit approach would be thin.
- The gains study is encouraging on size of effect per minute but weak on evidence quality; it should be cited only as "vendor pilot, no control".
- Pattern that generalises across Math/Music/Chess: manipulate the real object (clock, keyboard, board, number line) with immediate feedback; 'perform' and 'identify' exercises rather than reading explanations.

### Gaps
- No official description of how a Math grade 6-9 lesson introduces a new topic (e.g. slope); the grade-8 study lists topics only.
- Official 2025 Math expansion blog post (Math Coach) not found; relied on Duolingo's highlights post, the Sept 2026 report and secondary coverage. Claims about "Zari" as Math coach come from a secondary article and are unconfirmed.
- No independent classroom-teacher review of the post-2025 Math course found.
- Class Central article on 2025 Math expansion returned 403; only the vendor post confirms the 60 units.

## 5. Visual design and motion

### Takeaway
Duolingo builds a coherent cast of 2D characters animated in Rive state machines with minimal files, flat, rounded, shape-based illustration, custom typeface (Feather Bold) and short, escalating sound cues. The documented rationale is "emotional design": positive feelings, low anxiety, clear affordances, no irrelevant detail.

### Cited Findings
- Whitepaper: "clean, beautiful design with visually pleasing fonts and colors, integrated with easy to understand affordances"; haptics in short, low-amplitude bursts; text colour to direct attention; emotional design principle (Plass & Hovey 2021); effort-based praise with humorous images. [V] — [Duolingo Method whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- Characters: 10 World Characters, 20+ mouth shapes (visemes) each, lip-sync driven by timing data from speech models rather than video, built in Rive state machines (body pose and mouth are parallel states); per-character viseme sets "reflect its personality"; goal is "limited assets, near-unlimited combinations". [V] — [Duolingo blog: World character visemes](https://blog.duolingo.com/world-character-visemes/)
- Video Call Lily: "modular actor" with 8 head x 8 body idle animations (64+ neutral variations); final Rive file under 1 MB; animator ships a new file every Monday, engineering/animation meet twice weekly; over-wide eyes made Lily look "oddly happy", so exaggeration was dialled back to keep her deadpan; inspired by Chuck Jones ("most emotional impact from the fewest frames"). [V, partner case study] — [Rive blog](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)
- Celebration cadence: "a pleasant sound and a brief celebratory animation from our world characters" after each completed exercise; larger reward (XP, unlocks, currency) after the session; correct = pleasant sound + green flash; empowering messages at unpredictable intervals. [V] — [whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- Sound: freelance sound designer reports a family of lightning sounds that escalate with combos (5x clean hit up to a peak at a perfect lesson), and music added to the learning path. [S, designer portfolio] — [Ambrose Yu](https://ambroseyu.com/work/duolingo-core-product-sounds). A fan piece claims major-third success and tritone fail sounds (unverified). [S] — [Los Doggies](https://www.losdoggies.com/archives/8842)
- Visual language descriptions (flat, rounded, about 15 shapes per figure, Feather Green #58CC02, Feather Bold display face + DIN Next Rounded, lowercase short headlines, single green CONTINUE button) come from third-party brand teardowns, not from Duolingo itself. [S] — [Refero](https://styles.refero.design/style/7088d695-362b-4e09-b325-fa8136d4f350), [unfairly.ai](https://www.unfairly.ai/brand-guidelines/duolingo/)
- Official design blog hub exists (e.g. "Elevating craft: How we refreshed our core tabs", "Duologues"); I did not open them. — [Duolingo design hub](https://blog.duolingo.com/hub/design/)

### Inferences
- Key craft principles visible across sources: (1) every on-screen element serves the task; (2) a single obvious primary action; (3) feedback per exercise is tiny and fast, a bigger reward only at the end; (4) characters have fixed personalities and animation is built from recombinable parts so there is variety without file size or authoring cost; (5) restraint in expressiveness protects the character's voice (Lily).
- A web/haex-vault extension cannot reproduce Rive-quality motion cheaply, but Rive runs on web; the "few parts, state machine" idea works with SVG/CSS too.

### Gaps
- No official Duolingo document on sound design; "Feather" design-system internals and the official illustration guide were not retrievable (design.duolingo.com redirects to the blog hub).
- Quantitative effects of animation/celebration on learning not published.

## 6. Gamification layer (brief) and evidence

### Takeaway
Streaks, XP, leagues and notifications are demonstrably strong engagement/retention levers (Duolingo's own growth numbers), but independent evidence that they improve learning is thin, and there are documented harms; there is almost no controlled research on teens or children.

### Cited Findings
- Growth lessons by then-CPO Jorge Mazal: DAU 4.5x over 4 years; CURR (current-user retention) +21%, cutting daily churn of best users by over 40%; share of DAU with a 7+ day streak nearly tripled to over half; leaderboards raised learning time 17% and tripled highly engaged learners; a "moves counter" (limited attempts per lesson) was neutral and dropped; referral program gained only 3%. [V, first-hand but self-reported] — [Lenny's Newsletter, Feb 2023](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- Streak rule change (one lesson per day suffices instead of an XP goal) reportedly raised users on 7+ day streaks by over 40%. [S, Substack/Lenny's podcast summary] — [Marissa Harcourt](https://marissaharcourt.substack.com/p/streaks-arent-learning)
- Q3-2023: over 70% of DAUs have a streak over a week. [V] — [Q3 2023 shareholder letter](https://investors.duolingo.com/static-files/033ccf0a-f5ea-4897-ba7a-00b00bb48a2d)
- Whitepaper claims: leaderboards are "more effective motivators than ... simply doing their best"; streaks motivating; speed rounds optional timed to protect anxious learners. [V] — [whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- Independent critique: Mogavi et al. 2022 qualitative study of Duolingo users found most complaints concern leagues/leaderboards and that gamification misuse can harm learning, well-being and ethics (users chase streaks/rankings while learning little). [I] — [arXiv 2203.16175](https://arxiv.org/pdf/2203.16175); systematic mapping: badges, leaderboards, competitions and points are the elements most often reported with negative effects. [I] — [arXiv 2305.08346](https://arxiv.org/pdf/2305.08346)
- Survey cited via search summary: 76% valued streaks, 60% reported having lost one and found it demotivating. [I, secondary summary] — [Diva portal thesis](https://www.diva-portal.org/smash/get/diva2:1866808/FULLTEXT01.pdf)
- Children/teens: only blogs/commentary argue susceptibility; no controlled study isolating streaks/leagues on minors found. Keith Devlin: games may improve attitudes but not reasoning. [I/S] — [The 74](https://www.the74million.org/article/duolingo-the-language-learning-app-giant-wants-to-teach-kids-math/)
- 2025: Energy replaces hearts on iOS and "increased DAUs" per Q2-2025 letter; Q2-2026 letter: streak revival event, more than 15 million revived. [V, via search summary] — [Q2 2025 letter](https://investors.duolingo.com/static-files/0b55110c-2eb9-466d-8549-5459e0851290), [Q2 2026 letter](https://investors.duolingo.com/static-files/3c8277ee-bc94-4f5d-9b77-0db3e46f88b8)
- Von Ahn's own admission that the pre-path streak mechanic let users extend streaks with trivial lessons (see Q1) is the clearest Duolingo statement that engagement metrics and learning can diverge.

### Inferences
- Duolingo's data show habit mechanics (daily-goal low threshold, streak, notifications) drive return; its own path redesign shows they later added structure to make the minimum daily action also a learning action. For a school app, a streak of a gentle "one session" kind is cheap, but leagues are the riskiest element for low performers and teens.

### Gaps
- No peer-reviewed causal study of streaks/leagues on learning outcomes or on adolescents found.
- Q-letter details were not opened in full (search summaries only).

## 7. Duolingo's own research on outcomes and design decisions

### Takeaway
Duolingo publishes numbered research reports (DRR) and runs hundreds of A/B tests weekly; outcome studies use external standardised tests but are internal or Duolingo-funded, mostly self-selected samples, and for Math have only a no-control pilot. Treat as vendor evidence.

### Cited Findings
- Method: "run hundreds of experiments, or A/B tests, each week"; also fund external research. [V] — [whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- Efficacy list (Duolingo blog, with study types): Univ. Hawaii repository study; CALICO study (English A2 learners: reading above 560 vs expected 540; listening near 540 vs 534, standardised independent test); 2021 whitepaper (comparable to university students after 5 semesters); independent Columbia 2023 study (English learners in Colombia, significant gains; university students without Duolingo no significant gains); 2024 educator perception survey (97% effective, perception only); path vs tree. No sample sizes shown on the page. [V, mixed] — [Duolingo blog: efficacy results](https://blog.duolingo.com/results-duolingo-efficacy-studies)
- Tree-era studies: N=225 (reading/listening, ACTFL; at A2 end comparable to four semesters of university classes) and N=258 (speaking: 66% Spanish, 53% French learners reached A2). [V, internal reports] — [DRR-24-04](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_language_read_listen_write_speak_2024.pdf)
- Design decisions grounded in cited research: implicit statistical learning and analogy (Frost, Ellis), concreteness fading (Booth et al. 2017), interleaving (Foster et al. 2019), desirable difficulty (Bjork), spaced repetition (Carpenter et al. 2022), emotional design (Plass & Hovey 2021), expectancy-value for motivation. [V] — [whitepaper](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)
- A 2026 workshop paper evaluates LLM-generated Duolingo lessons from the learner perspective (not read; PDF unreadable via tool). [I] — [arXiv 2603.18873](https://arxiv.org/abs/2603.18873)
- Quote on what predicts outcomes: session accuracy and self-efficacy correlate positively with proficiency; sheer time spent does not (confounded by prior knowledge). [V] — [DRR-24-04](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_language_read_listen_write_speak_2024.pdf)

### Inferences
- The most reusable research facts for a maths app: concreteness fading, interleaved unit review, same-concept re-ask at lesson end, receptive-before-productive entry, effort-based feedback.
- The Math pilot (+14 pts in 4 weeks, 136 paid volunteers, no control) is a weak basis for claiming equivalence to classroom teaching.

### Gaps
- research.duolingo.com paper pages were not retrievable; the Birdbrain paper (Bicknell et al. 2023) and Settles' half-life regression work were not opened.
- No independent replication of Duolingo Math outcomes found.
- No pre-registered or controlled trials for Math, Music or Chess.
