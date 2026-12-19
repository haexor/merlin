# Lesson design in leading math/STEM learning products (Brilliant, Khan Academy/Khanmigo, Math Academy, Mathigon, Synthesis Tutor, DragonBox, Desmos/Amplify, Beast Academy)

Research date: 2026-12-19. Purpose: inspiration for a German grade-9 (Gymnasium) math app, e.g. quadratic functions. Not pricing/privacy.
Source-quality legend: [vendor] = written by the company itself; [indep] = third party/academic; [review] = third-party blog/review, anecdotal.

Corrections to the brief: Mathigon was acquired by Amplify on 13 Oct 2021 (not 2023) ([PrivSource deal record](https://www.privsource.com/acquisitions/deal/amplify-acquires-k-12-math-edtech-platform-mathigon-LXSWw3)). Math Academy's domain is mathacademy.com (not .us). Polypad (Mathigon's manipulatives) later moved to Amplify's classroom product; a review dates that migration to February 2024 ([Nibble review](https://nibble-app.com/blog/mathigon-app), secondary). The date when Amplify took over Desmos Classroom is only given as "2022" in a Desmos Fellow recap ([Calc is Life](https://www.calcislife.com/blog/desmos-fellows-day-2)); exact date not verified by me. Desmos Studio was spun out as a separate public benefit corporation for the calculator ([search result summary of Reach Capital/Desmos coverage](https://medium.com/reach-capital/amplifying-the-joy-of-math-desmos-next-chapter-a032716a54b9); page itself returned 403 to me).

---

## 1. Lesson anatomy per product (length, step sequence, explanation vs. interaction, concept introduction, feedback/hints)

### Takeaway
Two poles: "do first, explain through the interaction" (Brilliant, Mathigon, Desmos, DragonBox) versus "worked example first, then fading guided practice" (Math Academy, Khan). Nearly all cut lessons into small single-focus steps with a required action before the next reveal; the real design choice is whether the introduction is a problem/exploration/story (Brilliant, Mathigon, Desmos) or a worked example (Math Academy).

### Cited Findings

**Brilliant**
- Self-description: learning by doing, no videos, everything interactive; learners work with diagrams and data and rearrange code; lessons aim at first-principles reasoning — [Peter Cho, VP Design, via search summary of Medium post](https://pcho.medium.com/a-brilliant-brand-refresh-4af021c11486) (page returned 403 to me; claim relayed by search tool) [vendor].
- Hierarchy (current naming): Learning Path > Topic (formerly course) > Concept (formerly lesson) > Unit (formerly level) with checks. Each concept mixes explanations with hands-on practice and ends with a skill check; unit checks combine the unit's problems with earlier material it builds on — [Brilliant Help: Learning Paths](https://brilliant.org/help/using-brilliant/what-are-learning-paths/) [vendor]. Older naming: a level has ~6 lessons plus a level review; a full course had 13 levels — [Brilliant help via search summary](https://brilliant.org/help/schools-and-educators/how-brilliant-fits-into-a-math-lesson/) [vendor].
- Lesson length claims differ: ~10-15 min vs. 15-30 min, 10-25 problems per lesson — [Skillscouter review](https://skillscouter.com/brilliant-review-math-science-coding/) [review].
- Feedback: instant, two tries — a targeted hint first, then the answer is shown (teardown of the lesson player; segmented progress bar, single primary button always in the same place, no site chrome) — [GitHub teardown](https://github.com/zhipengzhu1-dotcom/10-18-2026-Organic-Chemistry/issues/8) [review, unofficial]. After a wrong answer the explanation itself contains interactive elements so the learner can explore the solution — [screensdesign UI breakdown](https://screensdesign.com/showcase/brilliant-learn-by-doing) [review].
- Concept introduction example: "Understanding Variables" introduces algebra with visual weight-scale puzzles (e.g., "what does one square weigh?") with multiple-choice answers; lesson-complete screen shows XP; tangram-style loading animations instead of spinners — [screensdesign](https://screensdesign.com/showcase/brilliant-learn-by-doing) [review].
- Onboarding gauges level with real math problems rather than self-report — [screensdesign](https://screensdesign.com/showcase/brilliant-learn-by-doing) [review].
- Brilliant calls itself "a reasoning-and-practice layer, not a whole course"; it does not reproduce every notation convention or fluency drill and is no exam prep — [Brilliant Help: Algebra 1](https://brilliant.org/help/courses-and-curriculum/does-brilliant-cover-algebra-1/) [vendor, candid].

**Khan Academy / Khanmigo**
- Mastery model: skills have four levels (Attempted 0 pts, Familiar 50, Proficient 80, Mastered 100). Familiar needs >=70% correct; Proficient needs all correct in an exercise/quiz/test; Mastered requires all correct on a Unit Test or Course Challenge. Course Mastery % = share of skills at Proficient/Mastered; levels can drop after errors on quizzes/tests (2018 beta post, may be outdated) — [KA support summaries via search](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery) [vendor] (direct fetch of KA support returned 403).
- A newer "Khan Academy Reimagined" experience keeps the four levels but reportedly replaces course-mastery percentages with Unit Missions in some settings — [search summary of KA support + third-party guide](https://support.khanacademy.org/hc/en-us/articles/47078681852045-Where-can-I-view-my-skill-progress-in-Khan-Academy-Reimagined) (page itself 403; low confidence).
- Classic lesson anatomy for a quadratics lesson: video + article + practice exercises under course > unit > lesson, e.g., "Quadratic functions & equations" with sub-lessons "Features of quadratic functions", "Vertex form", "Standard form" — [KA Algebra 1](https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:quadratic-functions-equations/x2f8bb11595b61c86:vertex-form/v/quadratic-word-problems-in-vertex-form) [vendor].
- Khanmigo (GPT-4 based): does not give the answer; asks what you tried and where you're stuck, then gives progressively more targeted hints; anchored to KA's vetted content and knows the current lesson; reviewers say it can be pressured into giving more in roughly 1 of 20 cases after 5+ rephrasings; children used to instant answers may find it annoying — [aiteacherhacks / kidsaitools / inquiryai reviews via search summary](https://www.kidsaitools.com/en/articles/review-khan-academy-khanmigo) [review]. No primary Khanmigo design doc read by me.

**Math Academy** (mathacademy.com)
- Lesson = slides mixing short instructional text and active problem solving. Opens with an introduction, then 3-4 "knowledge points" (KPs); each KP is a worked example followed by 2-5 practice questions; each KP extends the previous to harder cases; move on after two correct in a row; two fails in a row on a KP sends the student to prerequisite reviews; if mastery isn't shown within 2-5 questions the lesson is failed and retried later — [Skycak, The Math Academy Way FAQ](https://www.justinmath.com/the-math-academy-way-faq/) [vendor]; also [search summary](https://www.justinmath.com/files/the-math-academy-way.pdf) (PDF itself >10 MB, not fully read).
- Over 2,500 scaffolded lessons as of Oct 2023; a course has 150-300 lessons — [Math Academy Way / secondary summary](https://www.justinmath.com/the-math-academy-way-faq/) [vendor].
- Philosophy on explanation vs practice: learning happens in retrieval and problem solving, not passive reading; keep explanation to a "minimal effective dose", then practice; novices get direct, fully guided instruction (expertise reversal effect); wrong answer → do not re-explain in new ways, rest and retry; heavy scaffolding first, fade; warns over-scaffolding wastes time — [Skycak FAQ](https://www.justinmath.com/the-math-academy-way-faq/) [vendor].
- Independent reviewer experience: each lesson starts with a worked example, then a few mostly multiple-choice questions; "Explanations are minimal and motivating context virtually nonexistent"; fun, "mildly addictive" via XP/streaks/leagues; weak on conceptual depth — [Oz Nova, A balanced review](https://newsletter.ozwrites.com/p/a-balanced-review-of-math-academy) [review, a user who liked procedural gains].
- Quizzes: timed, interleaved, cover all learned material; purpose: measure automaticity and calibrate pace; 80-85% accuracy called the "sweet spot" — [Skycak FAQ](https://www.justinmath.com/the-math-academy-way-faq/) [vendor; internal design decisions without data in that text].

**Mathigon** (now Amplify; courses stay free)
- Interactive step-by-step "textbook": content is revealed only after the activities/exercises above it are completed; "Are you stuck?" / "Reveal all steps" escape hatch; bolded vocabulary; friendly tone; glossary — observed on [Mathigon Quadratic Equations, Introduction](https://mathigon.org/course/quadratics/introduction) [vendor].
- Whitepaper/about: tutor-like conversational interface giving tailored hints and encouragement, students can ask questions; at every step students must participate before more content is revealed — [search summary of Mathigon about/whitepaper](https://static.mathigon.org/whitepaper.pdf) (PDF unreadable via fetch; relayed claim) [vendor]. Interactive "gizmos" examples: Königsberg bridges drawing, colouring Pascal's triangle by divisibility — [Aperiodical, Legner 2019](https://aperiodical.com/2019/05/mathigon/) [vendor-authored].
- Page sizes: sections carry reading-time estimates (Quadratics: Intro ~15 min, Binomial Expressions ~5, Solving ~50, Formula ~10, Graphing ~55) — [Mathigon course page](https://mathigon.org/course/quadratics/introduction) (via search tool) [vendor]. So a Mathigon "lesson" is long (15-55 min), one scrolling page, rather than micro-screens.
- Design principles (9): Learning Should Inspire; Tell a Story; Exploration and Creativity; Mathematics is Everywhere; Not Useful, but Meaningful; Mathematics is Visual; Intuition over Rigor or Fluency; Discussion and Teamwork; Mathematics is Alive — [mathigon.org/principles](https://mathigon.org/principles) [vendor].

**Synthesis Tutor** (K-5, voice-first AI tutor)
- Andy Matuschak's analysis of a ~10-min demo (binary representation): scripted chat-style tutor messages beside a manipulable linked-representation interface; begins with implicit exploration of the interface, then explicit instruction; tutor can wait until the interface reaches a required state, lock it during explanations, send extra help if the student is in a "bad" state or too slow; ends with an exercise repeating until correct — [Matuschak notes](https://notes.andymatuschak.org/zN24T3P8FH7F73F6gBy4XCM) [indep, early demo, may be outdated].
- Criticisms there: not a true ITS (little fine-grained diagnosis; branching like 1970s CAI); all-or-nothing final gate; TTS narration with low affect, sometimes condescending; little effort to establish intellectual need or connect to later learning — same source.
- Product structure per a critic: 7 core lessons with ~15-30 sub-lessons, flash cards, and an arcade; games feel bolted on — [Medium critique](https://medium.com/@mattdaw7/improving-synthesis-tutoring-a108c7d6fc4c) [review]. Synthesis Teams (cohort program) wound down in 2024 per search summary ([unite.ai](https://www.unite.ai/synthesis-tutor-review/)) [review].

**DragonBox Algebra 12+ (now "Kahoot! Algebra 2 by DragonBox")**
- Structure: 10 chapters x 20 levels (+10 practice chapters in standard notation); game starts with no variables/numbers; abstract icons are replaced gradually by numbers/letters within each chapter until the last levels look like ordinary algebra; 1-3 stars per level for isolating the box, fully simplifying, and using the optimal number of moves; topics progress through parentheses, signs, fractions, like terms, factorization, substitution — [Common Sense Media / app store listings via search summary](https://www.commonsensemedia.org/app-reviews/dragonbox-algebra-12) [review]; [Gieseking overview](https://elizabethgieseking.weebly.com/dragonbox-12-overview.html).
- Operations are introduced one or two per world as "powers" — [Uhamka paper via search summary](https://journal.uhamka.ac.id/index.php/ijopme/article/download/19738/6711/83652).

**Desmos / Amplify Classroom activities**
- Typical activity: ~20-25 screens, 45-60 min (Marbleslides: Parabolas: 23 screens, 45-60 min) — [Desmos teacher guide via search](https://teacher.desmos.com/activitybuilder/teacherguide/566b31784e38e1e21a10aade) [vendor] (guide page now redirects to classroom.amplify.com and rendered only "Loading" for me).
- Marbleslides: students transform parabolas so launched marbles pass through stars; they test by launching and may revise before the next challenge; final challenges: use ONLY parabolas and as FEW as possible; Desmos announced it on 15 Dec 2015 and reported students get "very good very quickly" at resizing, repositioning, restricting parabolas — [Desmos blog via search summary](https://medium.com/desmos-blog/new-activity-marbleslides-7c27fc02b8d0) (403 on direct fetch) [vendor].
- Feedback design: Desmos deliberately delays feedback during concept development; Meyer cites Simmons & Cope (1993) that immediate feedback led to more procedural trial-and-error; Meyer avoids sliders for novices (students link graph change to hand movement rather than the parameter), so Marbleslides uses typed equations whose result appears only when marbles are released — [Dan Meyer 2017](https://blog.mrmeyer.com/2017/desmos-design-why-were-suspicious-of-immediate-feedback/) [vendor/practitioner].
- Desmos guide: 13 principles (see Q3) — [Desmos Guide](https://blog.desmos.com/articles/the-desmos-guide-to-building-great-digital-math/) [vendor].

**Beast Academy (AoPS)**
- Four fully illustrated comic-book Guides per level give the lessons; set on Beast Island with monster students (Grogg, Winnie, Alex, Lizzie) taught by characters such as Kraken and Professor Grok; Practice books pair with each Guide; practice has easy exercises up to hard puzzles; online adds 1000+ lessons/videos and 20,000+ problems (grades 2-5); lacks built-in cumulative review, so it works like a mastery program — [AoPS wiki](https://artofproblemsolving.com/wiki/index.php/Beast_Academy), [Beast Academy](https://beastacademy.com/), [homeschoolpicks review](https://homeschoolpicks.com/curriculum-reviews/beast-academy-review/) [vendor + review].

### Inferences
- Math Academy's "worked example then 2-5 practice, two-correct-in-a-row gate" is the most explicit, copyable lesson algorithm and aligns with cognitive-load research; Brilliant/Mathigon/Desmos instead create need first. A hybrid (short problem/hook, then worked example, then fading practice) is plausible and not contradicted by any source.
- Mathigon lessons are 15-55 min scroll pages; Brilliant concepts and Math Academy lessons are shorter (~7-25 min). For grade 9 on phone/tablet the shorter unit is better evidenced as a "session" unit; Mathigon-style gated reveal can be used inside it.
- Hints in the strongest designs are tiered and withhold the answer (Brilliant: hint then answer; Khanmigo: question-first; Desmos: delay feedback until prediction committed). Math Academy goes the other way: no re-explaining, route to prerequisites.

### Gaps
- No direct text of Brilliant's current lesson player design docs (Brilliant design posts not found; Peter Cho post returned 403). No primary Brilliant data on lesson length.
- Khan Academy "Reimagined" structure and Khanmigo math design not verified from primary pages (403).
- The Math Academy Way PDF (>10 MB) not fully read; details come from the FAQ and summaries.
- Mathigon's whitepaper PDF unreadable via fetch; hint/tutor mechanics rest on search-summary and Aperiodical.

---

## 2. Engagement: narrative, characters, humor, puzzles, visual metaphors, manipulatives

### Takeaway
Engagement comes from three different sources: story/real-world hooks (Mathigon, Desmos), game mechanics with visual metaphors (DragonBox, Brilliant puzzles), and persistent characters/comic format (Beast Academy). Math Academy deliberately relies on gamified XP/streaks instead of story, and reviewers flag the missing motivation.

### Cited Findings
- Mathigon principle "Tell a Story": each topic opens with narrative (real-life application, historical event, puzzle or fictional character) showing why it matters — [Mathigon principles](https://mathigon.org/principles) [vendor]. Example: the quadratics course opens with the SkateSum "SquareBoard" skateboard pricing story (fixed cost $5,000, $30 per board, demand = 2800 - 15 x price) → profit equation with price and price^2 → table with blanks to compute → plotted points → parabola named → student estimates profit-maximising price — [Mathigon Quadratics intro](https://mathigon.org/course/quadratics/introduction) [vendor]. Other framings: cryptography, weather, Angry Birds projectile motion, timeline of 100 mathematicians — [Aperiodical](https://aperiodical.com/2019/05/mathigon/).
- Desmos guide: "create an intellectual need for new skills" (Picture Perfect: calculate many answers numerically vs solve once algebraically); "create cognitive conflict" (Charge!: phone charging looks linear but slows); "keep expository screens short and connected to student thinking" (long text is ignored); "create problematic activities" (Land the Plane: one central problem up front); "make activities easy to start and difficult to finish" (Water Line: graph given glasses, then design your own for a class collection) — [Desmos guide](https://blog.desmos.com/articles/the-desmos-guide-to-building-great-digital-math/) [vendor].
- Brilliant 2022-24: Brilliant asked ustwo to combine UX with game design: in-lesson flourishes celebrating success, a "Level Gameboard" showing progress, a learning companion that guides to the next lesson — [ustwo case study via search](https://ustwo.com/work/brilliant/) [vendor-agency]. Start of 2023 redesign of game mechanics; path nodes/lines with colour variants per topic, streak counts consecutive days of active learning, animation built in Rive — [Rive case study](https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations) [vendor-promotional]. XP, daily streak, leagues — [screensdesign](https://screensdesign.com/showcase/brilliant-learn-by-doing) [review].
- Brilliant's visual-puzzle starts (weight scales for variables) and tangram loading animation — [screensdesign](https://screensdesign.com/showcase/brilliant-learn-by-doing) [review].
- DragonBox: algebra disguised as creature-feeding game; symbols fade in; dragon grows when a chapter is done; stars for efficiency; Kahoot added to branding — [Common Sense Media via search](https://www.commonsensemedia.org/app-reviews/dragonbox-algebra-12). Research: players "isolate the box" before learning that it's an equation.
- Beast Academy comic format with recurring monster cast; puzzles and paradoxes that "don't look like typical math exercises" — [AoPS wiki](https://artofproblemsolving.com/wiki/index.php/Beast_Academy), [Teach Beside Me review](https://teachbesideme.com/beast-academy-math-curriculum/).
- Math Academy: engagement via XP/streaks/leagues; one reviewer found it "fun, even mildly addictive" but "motivating context virtually nonexistent" and worried that points distract from understanding — [Oz Nova](https://newsletter.ozwrites.com/p/a-balanced-review-of-math-academy). Another analysis of its game design: [Chad Nauseam](https://chadnauseam.com/coding/gamedev/the-game-design-of-math-academy) (listed in search results, not read).
- Synthesis Tutor: critiques that arcade games are bolted onto lessons rather than integrated; emotionless TTS narration — [Medium critique](https://medium.com/@mattdaw7/improving-synthesis-tutoring-a108c7d6fc4c), [Matuschak](https://notes.andymatuschak.org/zN24T3P8FH7F73F6gBy4XCM).
- Dan Meyer "Math Class Needs a Makeover" (TEDxNYED, March 2010; posted May 2010): five techniques: use multimedia, encourage intuition, ask the shortest question you can, let students build the problem, be less helpful; he complains about pseudo-contextual textbook word problems — [AMS Math Digest / TED summary](http://www.ams.org/publicoutreach/math-in-the-media/mathdigest-md-201104-toc), [UnLock Math](https://www.unlockmath.com/blogs/ted-talk-math-class-needs-a-makeover).

### Inferences
- The most transferable hooks for parabolas: a pricing/profit story (Mathigon), a "hit the stars" game (Marbleslides), and shape discovery before algebra. All three make the parabola the answer to a question the learner already holds.
- "Integrated, not bolted on" is the recurring lesson: DragonBox's mechanic is the math; Synthesis games and Math Academy XP sit beside the math and drew criticism.
- Humor/characters have a documented success only in Beast Academy (comic cast); for grade 9 a light recurring cast or voice (without childishness) is plausible but no source evidences effect for teenagers.

### Gaps
- No quantified evidence found that narrative/humor improves learning outcomes in these products (only designer claims).
- No source on how teenagers (14-15) respond to characters; Beast Academy targets grades 2-5, Synthesis K-5.

---

## 3. Path and structure (courses/units/lessons/skills, knowledge graph, spaced repetition, placement, XP, learning paths)

### Takeaway
Khan is a fixed course > unit > lesson > skill tree with four mastery levels; Brilliant is topic-based with suggested "Learning Paths" and an AI planner (Koji); Math Academy is a per-student prerequisite DAG with diagnostic placement, spaced repetition via FIRe and XP calibrated to minutes. None of the sources describes school- or teacher-built custom routes in a way I could verify except Brilliant's "tell Koji your class/exam" and Khan's teacher assignments.

### Cited Findings
- Math Academy knowledge graph: ~two graphs — a prerequisite graph (what to learn before a topic) and an encompassing graph (which simpler topics an advanced topic practices); a pass on an advanced topic gives fractional credit to encompassed topics (FIRe: "credit flows down, penalties flow up", weights for partial encompassings); Spaced Repetition Compression picks tasks whose implicit repetitions "knock out" other due reviews; per student-topic learning speed calibrates repetition credit; AP Calc BC has >300 topics at ~20 min each — [Skycak, HSRS/FIRe](https://www.justinmath.com/individualized-spaced-repetition-in-hierarchical-knowledge-structures/) [vendor].
- Diagnostic: adaptive, 20-30 min, finds the "knowledge frontier"; report includes course placement recommendation, estimated completion dates for XP goals, and foundational gaps that will be remediated; a "mastery floor" treats material several courses back as mastered — [Skycak FAQ](https://www.justinmath.com/the-math-academy-way-faq/), [secondary summary](https://github.com/ssolaric/quipu/issues/2).
- XP: 1 XP is calibrated to 1 minute for an average student; AP Calculus BC about 6,000 XP; school students expected ~40 XP/day; bonus XP for good performance — [Skycak FAQ](https://www.justinmath.com/the-math-academy-way-faq/).
- Warning signs of misuse: failing >1 in 10 lessons, negative XP, <=0.5 XP/min — same FAQ.
- Math Academy Algebra I course: Functions unit (18 topics) and "Quadratic Equations & Functions" unit (37 topics). Topics include The Quadratic Formula, Graphing Elementary Quadratic Functions, Vertical Reflections, Graphs of General Quadratic Functions, Roots, Axis of Symmetry of a Parabola, Vertex Form of a Parabola, Writing the Equation of a Parabola in Vertex Form, Domain and Range, Intersections of Lines and Quadratics, modelling vertical motion/revenue/cost/profit — [Math Academy Algebra I](https://www.mathacademy.com/courses/algebra-i) (via search summary).
- Critique: strict dependency structure assumes one learning order ("The DAG is a lie"); mandatory remedial prerequisites after a second error focus on trivial slips — [Oz Nova](https://newsletter.ozwrites.com/p/a-balanced-review-of-math-academy).
- Khan: four-level mastery per skill, course mastery %, unit tests and course challenges (see Q1) — [KA support](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery).
- Brilliant: Learning Paths are guided sequences of topics (e.g., Math Foundations, Python, Data Analysis, Science) in a recommended order; free users can start any topic but must do its concepts in sequence, premium can go in any order; tell Koji your class/exam and it builds a plan — [Brilliant Help: Learning Paths](https://brilliant.org/help/using-brilliant/what-are-learning-paths/) [vendor]. Concepts stand alone so learners can jump to what their class covers — [Brilliant Help: Algebra 1](https://brilliant.org/help/courses-and-curriculum/does-brilliant-cover-algebra-1/). Course view is a branching visual path/vertical node map showing current position — [screensdesign](https://screensdesign.com/showcase/brilliant-learn-by-doing).
- Brilliant Quadratics topic: 80 concepts; four solving methods (factoring, square roots, completing the square, quadratic formula) and derives the formula by completing the square; factored/vertex form, graphing parabolas, discriminant; Introduction to Functions 68 concepts, Linear Relationships 58, Visual Algebra 66 etc. Lessons in the older "Functions and Graphs" course: Points on Parabolas, Optimizing Revenue, Factored Form, Factoring a Quadratic, Difference of Squares, Perfect Squares, Completing the Square, Transforming Parabolas, Solving Quadratics, Counting Zeros — [Brilliant Help](https://brilliant.org/help/courses-and-curriculum/does-brilliant-cover-algebra-1/), [course page via search](https://brilliant.org/courses/introduction-to-algebra/parabolas/) (older snapshot, lesson names may have changed).
- Mathigon: knowledge graph of what each student knows used to predict struggles and adapt (claimed) — [Aperiodical/search summary](https://aperiodical.com/2019/05/mathigon/); library organized by level (Middle/High School) and topic, many sections "under construction" (Quadratic Equations: only Introduction existed in the course library listing; others at that time marked unfinished, e.g., Graphing Quadratics page showed only "still working on this section") — [Mathigon course library](https://mathigon.org/courses), [Graphing page](https://mathigon.org/course/quadratics/graphs). The Mathigon course library is also not curriculum-aligned: Legner criticises linear arithmetic-to-calculus curricula and builds topic-by-story courses — [Aperiodical](https://aperiodical.com/2019/05/mathigon/).
- Beast Academy: levels with four Guide+Practice pairs; no built-in cumulative review, so mastery-style — [homeschoolpicks](https://homeschoolpicks.com/curriculum-reviews/beast-academy-review/).
- DragonBox: linear chapter unlock (all 20 levels done → next chapter) — [Common Sense Media](https://www.commonsensemedia.org/app-reviews/dragonbox-algebra-12).
- Desmos/Amplify: Amplify (Mathigon acquired 13 Oct 2021) integrates Polypad/Mathigon Studio with Desmos Classroom; teachers assemble sequences of activities and can build their own via Activity Builder, and share them (e.g., a Marbleslides: Parabolas PD copy by a third party, Cathy Yenca's quadratic transformation activity) — [Desmos activity pages via search](https://teacher.desmos.com/activitybuilder/custom/56c498c491766242063e39ae). This is the closest verified analogue to "curricula assembled from modules by schools".

### Inferences
- A curriculum as an ordered list of reusable modules with prerequisites (Math Academy DAG) plus an overlay "route" per school (Brilliant "tell Koji your class", Khan course per grade/state standard) is directly supported by these designs; Math Academy shows the prerequisite graph can be separate from the review/encompassing graph.
- Concepts that "stand alone" (Brilliant) are what make module reuse across curricula feasible; Mathigon's story-bound long pages are harder to recombine.
- Brilliant's catalog numbers (quadratics 80 concepts) show scale: a thorough quadratic unit is a path of dozens of micro-concepts, not one lesson.

### Gaps
- No primary source on how school-authored or teacher-authored custom routes work in Khan (assignments/courses) or Brilliant; only Desmos' Activity Builder is verified as teacher-authored content.
- I could not verify Duolingo-style path mechanics (not in the assigned scope).
- Khan Academy's full unit structure for quadratics (unit/lesson/skill counts) not extracted.

---

## 4. Published design philosophy

### Takeaway
Three coherent, partly conflicting philosophies: Math Academy (cognitive-science-based: worked examples, retrieval, spacing, mastery; guidance over discovery for novices), Desmos/Meyer (problem-first, intellectual need, delayed feedback, short expository screens, informal before formal), Mathigon (story, visual, intuition over fluency, exploration). Brilliant = guided discovery/first principles.

### Cited Findings
- Math Academy: relies on worked-example effect, expertise reversal (Sweller, Clark, Kirschner 2010/2012), cognitive load, retrieval practice, spacing, interleaving, deliberate practice; favors fully guided instruction for novices over open-ended struggle — [Skycak FAQ](https://www.justinmath.com/the-math-academy-way-faq/) [vendor]; book: [The Math Academy Way (PDF)](https://www.justinmath.com/files/the-math-academy-way.pdf) (not fully read).
- Desmos 13 principles: vary verbs and nouns; informal before formal analysis; create intellectual need; problematic activities; allow right/wrong answers in interesting ways; delay feedback for reflection; connect representations; objects that prompt conversation (few screens, much talk); cognitive conflict; short expository screens connected to student thinking; integrate strategy and practice (Smallest Solution); easy to start, difficult to finish; proxy questions ("would I use it with my students? delightful?") — [Desmos Guide](https://blog.desmos.com/articles/the-desmos-guide-to-building-great-digital-math/) [vendor]. Written by Desmos Faculty (Carranza, Danielson, Fenton, Meyer) — [Meyer blog](https://blog.mrmeyer.com/2016/the-desmos-guide-to-building-great-digital-math-activities/).
- Mathigon: nine principles (see Q1); constructionism (Papert); criticism of arithmetic-to-calculus linear curriculum — [Mathigon principles](https://mathigon.org/principles), [Aperiodical](https://aperiodical.com/2019/05/mathigon/).
- Brilliant: "guided discovery" and first-principles reasoning, learning by doing, no videos — [Cho Medium post via search](https://pcho.medium.com/a-brilliant-brand-refresh-4af021c11486), company profile via [Daily Dropout](https://www.dailydropout.fyi/startup/brilliant).
- Synthesis: voice-first Socratic AI tutor claimed to be based on DARPA Digital Tutor work; Matuschak doubted this basis is visible in the design — [Matuschak](https://notes.andymatuschak.org/zN24T3P8FH7F73F6gBy4XCM).
- Khanmigo: designed to withhold answers and teach by questions — [kidsaitools review](https://www.kidsaitools.com/en/articles/review-khan-academy-khanmigo).
- Philosophical conflict: Oz Nova's review notes critics Michael Pershan ("fundamentally broken") and Dan Meyer (learning may be illusory) on Math Academy — [Oz Nova](https://newsletter.ozwrites.com/p/a-balanced-review-of-math-academy). DragonBox: Aleven/Long (CMU) found "a lot more smoke than fire", too much scaffolding — [CMU](https://www.cmu.edu/homepage/computing/2014/spring/fun-and-games.shtml).

### Inferences
- Desmos's "intellectual need + delay feedback" and Math Academy's "worked example + retrieval" are reconcilable by phase: hook/exploration with delayed feedback to build need and intuition, then worked example and fading practice for fluency, then interleaved review.
- Desmos's warning about sliders for novices and about immediate feedback is directly relevant for a parabola app that would otherwise default to a slider playground.

### Gaps
- No Brilliant design blog post on lesson design found (brilliant.design/blog is an unrelated company). Peter Cho's piece is about brand.
- Desmos "Building Blocks" per the brief did not turn up; the equivalent is the "Activity Building Code" above (Meyer 2016).
- Synthesis' own pedagogy documents not found.

---

## 5. Concrete quadratic functions / parabola examples

### Takeaway
Four distinct entry points are documented: profit-maximisation story (Mathigon), "hit the stars" transformation game (Desmos Marbleslides), optimisation/points-on-parabola start (Brilliant), and procedural topic sequence (Math Academy, Khan).

### Cited Findings
- Mathigon Quadratic Equations course, section order: Introduction (SkateSum profit story), Binomial Expressions, Solving Quadratic Equations, The Quadratic Formula, Graphing Quadratics, Projectile Motion, More Applications; at time of fetch only Introduction fully live; reading times above — [Mathigon course](https://mathigon.org/course/quadratics/introduction), [library](https://mathigon.org/courses). Intro sequence: cost and demand reasoning (chart choice), formula with worked example at $80, revenue/profit definitions, student writes profit equation → notices price^2 → named "quadratic" (Latin quadratus), table of prices $20-$180 with blank profits, parabola contrasted with a straight line, student estimates max-profit price, link "Next up: Binomial Expressions"; interactions gated, "Are you stuck?" skip — [Mathigon intro](https://mathigon.org/course/quadratics/introduction).
- Desmos Marbleslides: Parabolas (see Q1), also Algebra 1 "Exploring Quadratic Transformations" by Cathy Yenca with follow-ups "Picture Perfect Parabolas" and "Match My Parabola"; NCTM Mathematics Teacher article (May 2021) compares slider-based vs Marbleslides exploration of a, h, k — [Desmos activity](https://teacher.desmos.com/activitybuilder/custom/566b31784e38e1e21a10aade), [NSF PAR paper](https://par.nsf.gov//servlets/purl/10297110).
- Brilliant: Quadratics topic suggested start lesson "Undistributing"; lessons include Points on Parabolas, Optimizing Revenue, Factored Form, Factoring a Quadratic, Difference of Squares, Perfect Squares, Completing the Square, General Solution, Counting Zeros, Transforming Parabolas — [Brilliant Help](https://brilliant.org/help/courses-and-curriculum/does-brilliant-cover-algebra-1/), [course page via search](https://brilliant.org/courses/introduction-to-algebra/parabolas/).
- Math Academy: topic order within the quadratics unit as listed in Q3 (e.g., Axis of Symmetry, Vertex Form, Writing the Equation of a Parabola in Vertex Form, Roots, Domain and Range; modelling) — [Math Academy Algebra I](https://www.mathacademy.com/courses/algebra-i).
- Khan Academy: Algebra 1 unit "Quadratic functions & equations" with vertex-form word problems, features of quadratic functions — [KA videos](https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:quadratic-functions-equations/x2f8bb11595b61c86:quadratic-forms-features/v/finding-features-of-quadratic-functions).

### Inferences
- Common arc across products: (1) context/need or transformation play, (2) parabola shape and vertex/axis, (3) forms (standard/vertex/factored) linked, (4) zeros via factoring/completing square/formula, (5) discriminant and counting zeros, (6) modelling/optimisation. Math Academy puts the formula before graphing; Brilliant derives the formula by completing the square.
- None of the documented cases uses a persistent character or humor for quadratics; the engagement comes from the problem context.

### Gaps
- I did not see actual screenshots or full screen-by-screen content for Brilliant, Math Academy, or Marbleslides (Loading/403 pages); descriptions of those rest on summaries.
- Brilliant lesson content for "Transforming Parabolas" etc. not read; login required.
- Mathigon's Graphing Quadratics page was unfinished when fetched.

---

## 6. Evidence on effectiveness (independent vs vendor)

### Takeaway
Independent evidence is thin and mostly about Khan Academy and DragonBox. For Math Academy, Brilliant, Synthesis, Beast Academy, I found no independent controlled studies; claims are vendor-reported or anecdotal.

### Cited Findings
- Khan Academy, independent: PNAS panel study of >200,000 students found about 0.031 SD gain at ~11 min/week, rising roughly linearly to ~0.085 SD at the recommended 30 min/week (projected range up to 0.146 SD); only ~10% met 30 min/week, 24% had zero usage — [PNAS](https://www.pnas.org/doi/10.1073/pnas.2507708123).
- Khan Academy, RCT with Univ. of Toronto (Oreopoulos): grade 3-6 students directed to use KA scored 0.12-0.17 SD higher at ~35 min/week; middle schoolers averaged ~10 min/week — [KA blog on RCT](https://blog.khanacademy.org/university-of-toronto-randomized-controlled-trial-of-11k-students-demonstrates-a-meaningful-positive-effect-of-khan-academy-on-student-learning/) [vendor-reported, academic partner].
- Khan Academy, vendor: MAP Accelerator users 30+ min/week had 0.26 SD higher growth (observational, confounded); 2024 efficacy: ~20% greater-than-expected gains at 30+ min/week reached by ~9% of students — [KA blog](https://blog.khanacademy.org/students-achieve-better-than-projected-gains-in-math-when-they-use-the-personalized-learning-tool-map-accelerator-for-30-minutes-per-week/), [EDM 2022](https://educationaldatamining.org/edm2022/proceedings/2022.EDM-industry-track.112/index.html).
- DragonBox: quasi-experimental study (60 eighth graders) higher algebraic thinking and attitudes — [EJMT](https://ejmt.mathandtech.org/Contents/eJMT_v10n1p1.pdf) [indep, small]; four 30-minute sessions of DragonBox improved procedural flexibility (2023 JCAL) — [Wiley](https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.12798); CMU (Aleven & Long): "a lot more smoke than fire" versus an intelligent tutoring system, due to too much scaffolding, never requiring the player to formulate the equation — [CMU](https://www.cmu.edu/homepage/computing/2014/spring/fun-and-games.shtml); two US middle-school studies with five 40-min sessions found no significant procedural knowledge gain — via same search summary.
- Math Academy: self-reported pass rates (95% of lessons first try, 99% within two) from the author of the FAQ; many parameters presented without supporting data — [Skycak FAQ](https://www.justinmath.com/the-math-academy-way-faq/) [vendor]. Independent review: no controlled studies; anecdotal; critics Pershan and Meyer doubt depth — [Oz Nova](https://newsletter.ozwrites.com/p/a-balanced-review-of-math-academy).
- Brilliant: a "6x more effective" claim in one review is unsourced; I could not confirm it — [Headway review via search](https://makeheadway.com/blog/brilliant-review/) [do not rely].
- Mathigon/Desmos: Desmos Marbleslides compared with sliders in NCTM paper (qualitative) — [NSF PAR](https://par.nsf.gov//servlets/purl/10297110).

### Inferences
- Dose matters more than design for Khan (little use at middle-school age) — implication: an engaging, short-session design that actually gets used 30 min/week is itself an effect driver.
- Game metaphor without requiring formulation transfers weakly (DragonBox); fading to the real notation and requiring the learner to write the model matters.

### Gaps
- No independent RCT found for Brilliant, Math Academy, Mathigon, Synthesis Tutor, Beast Academy.
- Meyer's critique of Math Academy ("learning may be illusory") only via secondhand report.
