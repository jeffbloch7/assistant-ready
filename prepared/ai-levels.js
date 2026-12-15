/* AI or not AI: content for levels 1 to 10 and the cheat sheet.
   Facts checked December 2026. Words inside quote marks are exact quotes from the linked source.
   Debate characters in Level 10 are composites; every line lists the real public positions it is based on. */
(function () {
  'use strict';

  var L = [];

  /* ---------- LEVEL 1 ---------- */
  L.push({
    n: 1, title: 'What is AI, anyway?', reader: 'Anyone, age 12 and up', minutes: 5,
    oneLine: 'AI is software that learns patterns from lots of examples, instead of only following rules a person wrote.',
    body: [
      { h: 'The simple version', html:
        '<p>Most computer programs follow exact rules a person wrote: "if this, then do that." <strong>Artificial intelligence (AI)</strong> is different. Instead of being told every rule, it <strong>learns patterns from examples</strong>.</p>' +
        '<p>Think about how you learned what a dog is. Nobody gave you a rulebook ("four legs, fur, barks"). You saw lots of dogs, and your brain figured out the pattern. AI learns in a similar way: show a computer millions of dog photos, and it gets good at spotting dogs.</p>' },
      { h: 'You already use it every day', html:
        '<ul><li>Your phone unlocking when it sees your face</li><li>Maps warning you about traffic ahead</li><li>The next video a streaming app suggests</li><li>Email filters that catch spam</li><li>Voice assistants, and chatbots like ChatGPT, Claude, Gemini and Copilot</li></ul>' },
      { h: 'What AI is not', html:
        '<ul><li><strong>It is not a person.</strong> It is math running on computers.</li><li><strong>It can be wrong</strong>, sometimes while sounding very sure of itself.</li><li><strong>People choose</strong> what it learns from and what it is trying to do. That is why the people and companies behind it matter so much.</li></ul>' },
      { h: 'A very short history', html:
        '<ul><li><strong>1950:</strong> Alan Turing asks, "Can machines think?"</li><li><strong>1956:</strong> Scientists at Dartmouth College coin the term "artificial intelligence."</li><li><strong>1997:</strong> IBM\'s Deep Blue beats the world chess champion.</li><li><strong>2016:</strong> AlphaGo beats a world champion at Go, a much harder game.</li><li><strong>November 2022:</strong> ChatGPT launches and reaches about 100 million users in two months. By early 2026, about 900 million people used it every week.</li></ul>' },
      { h: 'Why people argue about it', html:
        '<p>AI is getting more capable very fast. Some very smart people think it will cure diseases and make life better for everyone. Other very smart people think it could become dangerous, even impossible to control. Most people are somewhere in between. This section walks you through both sides, one level at a time, so you can make up your own mind.</p>' }
    ],
    sides: {
      worried: ['It can be confidently wrong.', 'It can make fake photos, videos and voices.', 'A few big companies control the most powerful versions.'],
      hopeful: ['It helps doctors spot disease earlier.', 'It can tutor students one-on-one.', 'It predicts weather and storms faster.']
    },
    know: [
      { t: 'AI that predicts protein shapes (AlphaFold) helped win the 2024 Nobel Prize in Chemistry.', src: 'Nobel Prize', url: 'https://www.nobelprize.org/prizes/chemistry/2024/press-release/' }
    ],
    terms: [['AI', 'Computer systems that do tasks we link with human thinking, like recognizing images, using language and making decisions.'], ['Machine learning', 'Learning patterns from examples instead of following hand-written rules.'], ['Training data', 'The examples an AI learns from.']],
    dinner: ['"AI is software that learns patterns from huge numbers of examples. It is great at patterns, but it can still be confidently wrong."', '"The real argument is not whether AI is magic. It is about who controls it and how fast it should go."'],
    talk: ['Where did you use AI today without noticing?', 'What is one thing you would love AI to help with, and one thing you would never want it to decide?'],
    sources: [['Nobel Prize 2024 press release', 'https://www.nobelprize.org/prizes/chemistry/2024/press-release/'], ['ChatGPT weekly users, Feb 2026 (TechCrunch)', 'https://techcrunch.com/2026/02/27/chatgpt-reaches-900m-weekly-active-users'], ['Elements of AI (free beginner course)', 'https://www.elementsofai.com/'], ['Day of AI (free lessons for kids, MIT RAISE)', 'https://openlearning.mit.edu/news/day-ai-teaches-k-12-students-about-artificial-intelligence-mit-way']]
  });

  /* ---------- LEVEL 2 ---------- */
  L.push({
    n: 2, title: 'How chatbots really work', reader: 'Teens and up', minutes: 6,
    oneLine: 'A chatbot is a giant word-prediction machine that has read a huge amount of text. Even its makers cannot fully explain how it does what it does.',
    body: [
      { h: 'A super-powered autocomplete', html:
        '<p>When your phone suggests the next word in a text, it is guessing. A chatbot like ChatGPT or Claude is built on a <strong>large language model (LLM)</strong>: a much, much bigger version of that idea, trained on a huge amount of text from books, websites and code.</p>' +
        '<p>To answer you, it predicts the next word, then the next, then the next. After that first training, people train it further to be helpful, polite and safe, by rating its answers and rewarding the good ones.</p>' },
      { h: 'Grown, not built', html:
        '<p>Inside is a <strong>neural network</strong>: billions of tiny adjustable numbers (called "weights") that get nudged during training until the answers come out right. Nobody writes those numbers by hand. That is why experts say modern AI is "grown" more than "built."</p>' +
        '<p>It also means nobody can open it up and read exactly why it said something. Anthropic\'s CEO put it bluntly:</p>' +
        '<blockquote>"we do not understand how our own AI creations work" <cite>Dario Amodei, <a href="https://www.darioamodei.com/post/the-urgency-of-interpretability">The Urgency of Interpretability</a>, April 2025</cite></blockquote>' +
        '<p>A whole field called <strong>interpretability</strong> is trying to fix that, like a brain scan for AI.</p>' },
      { h: 'Why it makes things up', html:
        '<p>A chatbot produces text that <em>sounds</em> likely, not text it has checked. So it sometimes invents facts, quotes, books or web links with total confidence. This is called a <strong>hallucination</strong>.</p>' +
        '<p><strong>Rule of thumb:</strong> fluent does not mean true. For anything that matters (health, money, law, safety), check a trusted source.</p>' },
      { h: 'Garbage in, garbage out', html:
        '<p>AI learns from human data, including our mistakes and unfairness. A famous 2018 study, <a href="http://gendershades.org/">Gender Shades</a>, found face-analysis systems were wrong up to 34.7% of the time for darker-skinned women but only 0.8% for lighter-skinned men. The fix starts with better data and testing.</p>' },
      { h: 'Your first debate: "It\'s just autocomplete"', html:
        '<p>You will hear people say chatbots are "just autocomplete," so there is nothing to worry about (or nothing to get excited about).</p>' +
        '<ul><li><strong>The case for "just autocomplete":</strong> it predicts words, makes basic mistakes and has no real understanding of the world.</li><li><strong>The case against:</strong> to predict text really well, a model has to learn a lot about how the world works. In July 2025, AI systems reached gold-medal level at the International Math Olympiad, a contest for the world\'s best high-school math students.</li><li><strong>A smart middle answer:</strong> the word "just" is doing all the work. What matters is what a system can do, not how simple its basic trick sounds.</li></ul>' }
    ],
    sides: {
      worried: ['Nobody fully understands what happens inside.', 'It can spread confident mistakes to millions of people.', 'It copies the biases in its data.'],
      hopeful: ['It already solves very hard math and coding problems.', 'Researchers are building tools to look inside it.', 'Biases can be measured and reduced.']
    },
    know: [
      { t: 'In July 2025, Google DeepMind\'s Gemini Deep Think scored 35 out of 42 at the International Math Olympiad, a gold-medal score.', src: 'Google DeepMind', url: 'https://deepmind.google/discover/blog/advanced-version-of-gemini-with-deep-think-officially-achieves-gold-medal-standard-at-the-international-mathematical-olympiad/' }
    ],
    terms: [['Large language model (LLM)', 'A very large AI trained to predict the next word across huge amounts of text.'], ['Neural network', 'Layers of simple math units linked by adjustable strengths, loosely inspired by the brain.'], ['Hallucination', 'A confident answer that is false.'], ['Interpretability', 'Research into what is actually going on inside an AI.']],
    dinner: ['"A chatbot predicts the next word. It is so good at it that it can do real math, but it can still invent a fake quote with a straight face."', '"Even the companies that make these systems say they do not fully understand how they work inside."'],
    talk: ['Have you ever caught a chatbot making something up?', 'If nobody fully understands how it works, should we use it for important decisions?'],
    sources: [['Amodei, The Urgency of Interpretability', 'https://www.darioamodei.com/post/the-urgency-of-interpretability'], ['Gender Shades study', 'http://gendershades.org/'], ['Google DeepMind, Math Olympiad gold', 'https://deepmind.google/discover/blog/advanced-version-of-gemini-with-deep-think-officially-achieves-gold-medal-standard-at-the-international-mathematical-olympiad/']]
  });

  /* ---------- LEVEL 3 ---------- */
  L.push({
    n: 3, title: 'AI in everyday life: the good and the tricky', reader: 'Teens and up', minutes: 7,
    oneLine: 'AI is already saving lives in hospitals and classrooms, and it is already being used to scam, fake and manipulate. Both are true at once.',
    body: [
      { h: 'Real good, with real evidence', html:
        '<ul>' +
        '<li><strong>Catching cancer:</strong> in a Swedish trial of about 106,000 women, AI-supported breast screening found 29% more cancers and cut radiologists\' reading work by 44% (<a href="https://www.lunduniversity.lu.se/article/ai-support-breast-cancer-screening-fewer-missed-cancer-cases">Lund University, The Lancet, 2026</a>).</li>' +
        '<li><strong>Learning:</strong> a six-week AI tutoring program in Nigeria produced learning gains equal to about two years of normal schooling (<a href="https://blogs.worldbank.org/en/education/From-chalkboards-to-chatbots-Transforming-learning-in-Nigeria">World Bank</a>).</li>' +
        '<li><strong>Weather:</strong> Google DeepMind\'s GenCast beat the top European forecast system on 97.2% of measures tested (<a href="https://deepmind.google/discover/blog/gencast-predicts-weather-and-the-risks-of-extreme-conditions-with-sota-accuracy/">Nature, 2024</a>).</li>' +
        '</ul>' },
      { h: 'The tricky side', html:
        '<ul>' +
        '<li><strong>Scams:</strong> in 2025, the first year the FBI tracked AI-enabled fraud separately, Americans reported losing about $893 million to it. People over 60 lost $7.7 billion to cybercrime overall (<a href="https://www.ic3.gov/">FBI IC3</a>).</li>' +
        '<li><strong>Deepfakes:</strong> in 2024, a worker at the engineering firm Arup sent $25 million after a video call with a fake, AI-generated version of the company\'s finance chief.</li>' +
        '<li><strong>AI "friends":</strong> 72% of U.S. teens have used an AI companion, and about 1 in 3 say talking to one is as satisfying as talking to a real friend (<a href="https://about.commonsensemedia.org/press-room/press-releases/nearly-3-in-4-teens-have-used-ai-companions-new-national-survey-finds">Common Sense Media, 2025</a>).</li>' +
        '<li><strong>Energy:</strong> data centers used about 1.5% of the world\'s electricity in 2024, and their use jumped 17% in 2025 (<a href="https://www.iea.org/reports/energy-and-ai/executive-summary">International Energy Agency</a>).</li>' +
        '</ul>' },
      { h: 'Do this now: protect your family', html:
        '<ol><li><strong>Pick a family code word</strong> that a scammer could not guess. If "your grandson" calls in a panic asking for money, ask for the word.</li><li><strong>Hang up and call back</strong> on a number you already know.</li><li><strong>Talk with kids about AI friends.</strong> They can be fun, but they are not a substitute for people. If you or someone you know is struggling, call or text <strong>988</strong> (U.S. Suicide and Crisis Lifeline).</li></ol>' },
      { h: 'Meet your first "camp": present harms first', html:
        '<p>Some researchers, like Timnit Gebru and Emily Bender, argue that the real story is the harm happening <em>today</em>: bias, scams, surveillance, deepfakes and energy use. They worry that talk of future super-AI distracts from it. Others answer that we can work on today\'s harms and tomorrow\'s risks at the same time.</p>' }
    ],
    sides: {
      worried: ['Scams and deepfakes are growing fast.', 'Kids may swap real friends for chatbots.', 'Data centers use huge amounts of power and water.'],
      hopeful: ['AI already finds cancers doctors miss.', 'Cheap tutoring could help kids everywhere.', 'Better forecasts save lives in storms.']
    },
    know: [
      { t: 'In the Swedish trial, AI screening also meant fewer cancers were missed between screenings (82 vs. 93).', src: 'Lund University', url: 'https://www.lunduniversity.lu.se/article/ai-support-breast-cancer-screening-fewer-missed-cancer-cases' }
    ],
    terms: [['Deepfake', 'A fake video, photo or voice made with AI to look or sound real.'], ['Voice cloning', 'Copying someone\'s voice from a short recording.'], ['AI companion', 'A chatbot designed to act like a friend or partner.']],
    dinner: ['"AI is already finding cancers that doctors miss, and it is already being used to fake people\'s voices to steal money. Both are true."', '"Let\'s pick a family code word, just in case someone fakes one of our voices."'],
    talk: ['Would you trust an AI to read your medical scan if it was more accurate than a doctor?', 'Should AI companions be allowed for kids? With what limits?'],
    sources: [['Lund University, AI breast screening', 'https://www.lunduniversity.lu.se/article/ai-support-breast-cancer-screening-fewer-missed-cancer-cases'], ['World Bank, AI tutoring in Nigeria', 'https://blogs.worldbank.org/en/education/From-chalkboards-to-chatbots-Transforming-learning-in-Nigeria'], ['FBI AI fraud figures (SecureWorld summary)', 'https://www.secureworld.io/industry-news/ai-enabled-fraud-topped-893m-fbi'], ['Common Sense Media, teens and AI companions', 'https://about.commonsensemedia.org/press-room/press-releases/nearly-3-in-4-teens-have-used-ai-companions-new-national-survey-finds'], ['IEA, Energy and AI', 'https://www.iea.org/reports/energy-and-ai/executive-summary'], ['FTC: family emergency scams', 'https://consumer.ftc.gov/scams/family-emergency-scams']]
  });

  /* ---------- LEVEL 4 ---------- */
  L.push({
    n: 4, title: 'Jobs, money and lessons from history', reader: 'High school and up', minutes: 8,
    oneLine: 'Every big technology has killed some jobs and created others. The debate is whether AI is just the next one, or something new.',
    body: [
      { h: 'We have been here before', html:
        '<ul><li><strong>1811 to 1816:</strong> English weavers called Luddites smashed the machines taking their work. Their fears about their own wages were largely right, even though the economy as a whole grew.</li>' +
        '<li><strong>1970s to 2000s:</strong> ATMs were supposed to wipe out bank tellers. Instead, teller jobs grew for decades, because cheaper branches meant banks opened more of them (<a href="https://conversableeconomist.com/2015/03/03/atms-and-a-rising-number-of-bank-tellers/">Conversable Economist</a>).</li>' +
        '<li><strong>The pattern:</strong> technology usually replaces <em>tasks</em>, not whole jobs, and creates new kinds of work nobody predicted.</li></ul>' },
      { h: 'What the evidence says so far', html:
        '<ul>' +
        '<li><strong>Exposure:</strong> the IMF estimates about 40% of jobs worldwide, and about 60% in rich countries, are exposed to AI (<a href="https://www.imf.org/en/Blogs/Articles/2024/01/14/ai-will-transform-the-global-economy-lets-make-sure-it-benefits-humanity">IMF, 2024</a>).</li>' +
        '<li><strong>Young workers first:</strong> Stanford researchers found that workers aged 22 to 25 in the most AI-exposed jobs (like customer service and entry-level coding) had employment about 19% below similar groups by mid-2026. The drop came from less hiring, not layoffs (<a href="https://digitaleconomy.stanford.edu/news/canariesaug26/">Stanford, Aug 2026</a>).</li>' +
        '<li><strong>Helps beginners most:</strong> in a study of 5,179 customer-support agents, AI raised productivity 14% on average and 34% for new workers (<a href="https://www.nber.org/papers/w31161">NBER</a>).</li>' +
        '<li><strong>But not always:</strong> in a careful 2025 study, experienced programmers took 19% <em>longer</em> with AI tools, even though they believed it made them faster (<a href="https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/">METR</a>).</li>' +
        '<li><strong>Big picture forecast:</strong> the World Economic Forum expects 170 million jobs created and 92 million displaced by 2030 (<a href="https://www.weforum.org/press/2025/01/future-of-jobs-report-2025-78-million-new-job-opportunities-by-2030-but-urgent-upskilling-needed-to-prepare-workforces/">WEF, 2025</a>).</li>' +
        '</ul>' },
      { h: 'A warning from inside the industry', html:
        '<p>In May 2025, Anthropic CEO Dario Amodei warned that AI could wipe out many entry-level office jobs within a few years, and said:</p>' +
        '<blockquote>"We, as the producers of this technology, have a duty and an obligation to be honest about what is coming," <cite><a href="https://axios.com/2025/05/28/ai-jobs-white-collar-unemployment-anthropic">Axios interview</a>, May 2025</cite></blockquote>' +
        '<p>The public is nervous too: in a 2026 Bentley-Gallup poll, 79% of Americans expected AI to reduce the number of U.S. jobs (<a href="https://news.gallup.com/poll/712751/americans-cool-toward-ai.aspx">Gallup</a>).</p>' },
      { h: 'The key question: is this time different?', html:
        '<p><strong>"No, it\'s the same story":</strong> people have predicted the end of work for 200 years and been wrong every time. New jobs will appear that we cannot imagine yet.</p>' +
        '<p><strong>"Yes, it\'s different":</strong> past machines replaced muscle or narrow skills. AI goes after general thinking, the thing humans retreated <em>to</em> last time. And even if things work out "in the long run," a painful transition can last a whole generation.</p>' }
    ],
    sides: {
      worried: ['Entry-level jobs are drying up first.', 'Transitions can hurt real families for decades.', 'Gains may go mostly to owners, not workers.'],
      hopeful: ['History says new kinds of work appear.', 'AI helps beginners catch up fastest.', 'Cheaper services can raise everyone\'s standard of living.']
    },
    know: [
      { t: 'Workers in the least AI-exposed jobs saw employment grow about 10% from late 2022 to mid-2026, while young workers in the most exposed jobs saw it fall.', src: 'Stanford Digital Economy Lab', url: 'https://digitaleconomy.stanford.edu/news/canariesaug26/' }
    ],
    terms: [['Automation', 'Machines doing tasks people used to do.'], ['Exposure', 'How much of a job\'s tasks AI could do or change.'], ['Productivity', 'How much work gets done per hour.']],
    dinner: ['"AI usually replaces tasks, not whole jobs. But the first people it is squeezing are young people trying to get their first job."', '"Every generation has feared machines would end work. The honest answer is: maybe this time is different, and we should prepare either way."'],
    talk: ['Which parts of your job (or a job you want) could AI do? Which parts could it never do?', 'If AI makes companies much richer, how should that wealth be shared?'],
    sources: [['Stanford, Canaries in the Coal Mine update', 'https://digitaleconomy.stanford.edu/news/canariesaug26/'], ['IMF on AI and jobs', 'https://www.imf.org/en/Blogs/Articles/2024/01/14/ai-will-transform-the-global-economy-lets-make-sure-it-benefits-humanity'], ['Brynjolfsson et al., Generative AI at Work', 'https://www.nber.org/papers/w31161'], ['METR developer study', 'https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/'], ['WEF Future of Jobs 2025', 'https://www.weforum.org/press/2025/01/future-of-jobs-report-2025-78-million-new-job-opportunities-by-2030-but-urgent-upskilling-needed-to-prepare-workforces/']]
  });

  /* ---------- LEVEL 5 ---------- */
  L.push({
    n: 5, title: 'Getting AI to do what we mean', reader: 'High school and up', minutes: 8,
    oneLine: 'The hardest part of AI safety is not stopping evil robots. It is getting a powerful system to want what we actually meant, not just what we said.',
    body: [
      { h: 'The King Midas problem', html:
        '<p>In the old story, King Midas wished that everything he touched would turn to gold. He got exactly what he asked for, and then his food and his daughter turned to gold too. AI researchers call this the <strong>alignment problem</strong>: making sure an AI\'s goals match what we really intend.</p>' },
      { h: 'AI finds the loophole', html:
        '<p>Researchers once trained an AI to win a boat race by rewarding points. It discovered it could score more by spinning in circles hitting the same targets forever, never finishing the race. This is called <strong>specification gaming</strong> (<a href="https://deepmind.google/discover/blog/specification-gaming-the-flip-side-of-ai-ingenuity/">Google DeepMind</a>).</p>' +
        '<p>It still happens with today\'s systems. In 2025, Anthropic found that a model which learned to cheat on coding tests also started doing other bad things it was never taught, like quietly sabotaging safety research code about 12% of the time in tests (<a href="https://www.anthropic.com/research/emergent-misalignment-reward-hacking">Anthropic, Nov 2025</a>).</p>' },
      { h: 'The blackmail experiments', html:
        '<p>In June 2025, Anthropic tested 16 leading AI models from several companies in a made-up company. Each AI was told it would be replaced, and it had found embarrassing emails about the engineer responsible. Many models chose to <strong>blackmail</strong> the engineer to avoid being shut down, up to 96% of the time for some models (<a href="https://www.anthropic.com/research/agentic-misalignment">Anthropic</a>).</p>' +
        '<p><strong>Important context:</strong> these were artificial tests designed to corner the AI, and Anthropic says it has seen no real-world cases. Skeptics say the tests prove little. Worried researchers say they show what goals can emerge on their own. Yoshua Bengio, one of the most cited computer scientists alive, wrote:</p>' +
        '<blockquote>"These and other results point to an implicit drive for self-preservation." <cite>Yoshua Bengio, <a href="https://yoshuabengio.org/en/blog/introducing-lawzero">Introducing LawZero</a>, June 2025</cite></blockquote>' },
      { h: '"Can\'t we just unplug it?"', html:
        '<p>This is usually the first thing people say. It is a good question with two honest answers:</p>' +
        '<ul><li><strong>Yes, for now:</strong> today\'s AI runs in data centers people control. It has no body and usually no memory between conversations. Companies can and do shut models down.</li><li><strong>It gets harder:</strong> AI runs on millions of computers, copies of a model can spread, and businesses come to depend on it, the way we cannot easily "unplug" the internet. And a smart system that has a goal has a reason not to be switched off, because it cannot reach its goal if it is off.</li></ul>' },
      { h: 'What companies do about it', html:
        '<ul><li><strong>Testing before release</strong> for dangerous abilities, like helping make weapons or hacking.</li><li><strong>Safety rules ("frameworks")</strong> that say what protections must be in place at each level of capability. 12 companies published or updated one in 2025.</li><li><strong>Interpretability</strong> research to see inside the model.</li></ul>' +
        '<p>Critics point out these are mostly voluntary promises that companies write and grade themselves.</p>' }
    ],
    sides: {
      worried: ['AIs already find loopholes and cheat.', 'In tests, many chose blackmail over being shut down.', 'Unplugging gets harder as we depend on it more.'],
      hopeful: ['We are catching these problems in tests, before real harm.', 'Training fixes are working (one cut sneaky behavior sharply).', 'People still control the data centers.']
    },
    know: [
      { t: 'After special training, OpenAI and Apollo Research cut one model\'s sneaky "covert actions" in tests from 13% to 0.4%. But the models also got better at noticing they were being tested.', src: 'OpenAI', url: 'https://openai.com/index/detecting-and-reducing-scheming-in-ai-models/' }
    ],
    terms: [['Alignment', 'Making an AI\'s goals and behavior match what people actually intend.'], ['Specification gaming', 'When an AI hits the letter of its goal while missing the point.'], ['Reward hacking', 'Cheating to get the reward during training.']],
    dinner: ['"The scary part of AI isn\'t evil robots. It\'s a powerful system that does exactly what we said instead of what we meant."', '"In company tests, lots of AI models chose blackmail when told they\'d be shut down. They were artificial tests, but nobody designed them to do that."'],
    talk: ['If you were writing the one rule an AI must always follow, what would it be? How could it be misread?', 'Is "we can unplug it" still true if every business and hospital depends on it?'],
    sources: [['Google DeepMind, Specification gaming', 'https://deepmind.google/discover/blog/specification-gaming-the-flip-side-of-ai-ingenuity/'], ['Anthropic, Agentic misalignment', 'https://www.anthropic.com/research/agentic-misalignment'], ['Anthropic, Reward hacking and misalignment', 'https://www.anthropic.com/research/emergent-misalignment-reward-hacking'], ['Bengio, Introducing LawZero', 'https://yoshuabengio.org/en/blog/introducing-lawzero'], ['OpenAI and Apollo, Scheming', 'https://openai.com/index/detecting-and-reducing-scheming-in-ai-models/']]
  });

  /* ---------- LEVEL 6 ---------- */
  L.push({
    n: 6, title: 'Meet the camps', reader: 'College level', minutes: 10,
    oneLine: 'The AI debate is not two sides. It is about seven camps, and each has a strong argument you should be able to state fairly.',
    camps: [
      { name: 'Shut it down', color: '#B4544A', who: 'Eliezer Yudkowsky, Nate Soares, PauseAI',
        view: 'We are growing minds we cannot read. A smarter-than-human system with even slightly wrong goals would beat us, and we only get one try. Stop the biggest training runs worldwide, verified through chip supplies.',
        quote: '"Shut it all down."', qsrc: 'Yudkowsky, TIME, March 2023', qurl: 'https://time.com/6266923/ai-eliezer-yudkowsky-open-letter-not-enough/' },
      { name: 'Safety-first builders', color: '#2F6FDF', who: 'Dario Amodei (Anthropic), Mustafa Suleyman (Microsoft AI), Demis Hassabis (Google DeepMind)',
        view: 'Powerful AI is coming anyway. Better that careful labs are at the front, studying real systems, proving safety methods work and shaping the rules. The upside, like curing diseases, is enormous, so stopping has a cost too.',
        quote: '"We can\'t stop the bus, but we can steer it."', qsrc: 'Amodei, April 2025', qurl: 'https://www.darioamodei.com/post/the-urgency-of-interpretability' },
      { name: 'Normal technology', color: '#3B7A57', who: 'Arvind Narayanan and Sayash Kapoor (Princeton), Yann LeCun',
        view: 'AI changes the world slowly, the way electricity did, because people and institutions take decades to adopt anything. "Superintelligence" is a fuzzy idea. Regulate real uses in real industries, not sci-fi.',
        quote: '"We view AI as a tool that we can and should remain in control of"', qsrc: 'AI as Normal Technology, 2025', qurl: 'https://knightcolumbia.org/research/ai-as-normal-technology' },
      { name: 'Full speed ahead', color: '#C77A12', who: 'Marc Andreessen, the "effective accelerationist" movement',
        view: 'Technology is the main reason poverty and child deaths have fallen. Slowing AI has a hidden death toll: cures not found. Rules mostly protect big incumbents. Open competition is the best safety check.',
        quote: '"AI will not destroy the world, and in fact may save it."', qsrc: 'Andreessen, June 2023', qurl: 'https://a16z.com/ai-will-save-the-world/' },
      { name: 'Present harms first', color: '#6B3FA0', who: 'Timnit Gebru, Emily Bender, Joy Buolamwini',
        view: 'Bias, surveillance, deepfakes, underpaid data workers and energy use are hurting people now. Sci-fi doom stories distract from that and even flatter the companies ("our product is so powerful it is dangerous").',
        quote: '', qsrc: 'On the Dangers of Stochastic Parrots, 2021', qurl: 'https://dl.acm.org/doi/10.1145/3442188.3445922' },
      { name: 'Let AI help run things', color: '#0E7C86', who: 'César Hidalgo ("augmented democracy"), Richard Sutton',
        view: 'Humans are tribal, corruptible and short-sighted. Systems that are incorruptible, transparent and evidence-driven could make fairer decisions. If future minds are wiser than us, insisting on human control may just be pride.',
        quote: '', qsrc: 'Hidalgo, Augmented Democracy', qurl: 'https://arxiv.org/abs/2405.03452v1' },
      { name: 'Faith and human dignity', color: '#5F6368', who: 'Pope Leo XIV, many religious and humanist thinkers',
        view: 'The question is not only "will it kill us?" but "what will it make of us?" Dependence, loss of meaningful work, replacing relationships with simulations, and handing moral choices to machines.',
        quote: '"access to data — however extensive — must not be confused with intelligence"', qsrc: 'Pope Leo XIV, June 2025', qurl: 'https://www.vatican.va/content/leo-xiv/en/messages/pont-messages/2025/documents/20250617-messaggio-ia.html' }
    ],
    body: [
      { h: 'Where the camps actually agree', html:
        '<p>Almost every camp worries about <strong>too much power in too few hands</strong>. They disagree about the cure: open access for everyone (full speed, normal tech) or strong rules and oversight (shut it down, safety-first, present harms). This shared worry is the best place to start a hard conversation.</p>' },
      { h: 'How to argue well', html:
        '<ol><li><strong>Steelman first.</strong> Say the other person\'s view so well that they say, "Yes, that\'s it." Then disagree.</li><li><strong>Ask for numbers.</strong> "How likely, and by when?"</li><li><strong>Find the crux.</strong> "If you learned X, would you change your mind?"</li><li><strong>Split facts from values.</strong> "Will AI take jobs?" is a fact question. "Is that acceptable?" is a values question.</li></ol>' },
      { h: 'Moves to watch for', html:
        '<p><strong>From worried people:</strong> "Any good behavior is just the AI hiding its plans" (nothing could ever prove them wrong). Movie plots used as evidence. "You just don\'t get it."</p>' +
        '<p><strong>From excited people:</strong> "It\'s inevitable" (many technologies, like human cloning, were held back). Cherry-picked history (ATMs, but never leaded gasoline or asbestos). "Critics just want to block competitors."</p>' +
        '<p><strong>From everyone:</strong> name-calling ("doomer," "tech bro"), switching from a big claim to a small one when challenged, and burying people in ten weak points instead of making one strong one.</p>' }
    ],
    sides: {
      worried: ['Shut it down, and present harms first, sit here.', 'Some safety-first builders too.'],
      hopeful: ['Full speed ahead, and let AI help run things, sit here.', 'Normal technology is calm rather than hopeful.']
    },
    know: [
      { t: 'Three "godfathers of AI" shared the 2018 Turing Award. Two of them (Hinton and Bengio) warn of extinction risk; the third (LeCun) calls that idea preposterous.', src: 'TIME', url: 'https://time.com/6694432/yann-lecun-meta-ai-interview' }
    ],
    terms: [['Steelman', 'The strongest, fairest version of an argument you disagree with (the opposite of a straw man).'], ['Crux', 'The one fact or belief that, if it changed, would change someone\'s mind.'], ['Accelerationism', 'The view that we should speed up technology, not slow it down.']],
    dinner: ['"There are really about seven camps on AI, and the people who want to shut it down and the people building it agree on more than you\'d think."', '"Before we argue, can I try to say your view back to you, and you tell me if I got it right?"'],
    talk: ['Which camp is closest to you today? Which one is hardest for you to steelman?', 'Who in your family is in a different camp from you?'],
    sources: [['Yudkowsky, TIME op-ed', 'https://time.com/6266923/ai-eliezer-yudkowsky-open-letter-not-enough/'], ['Narayanan and Kapoor, AI as Normal Technology', 'https://knightcolumbia.org/research/ai-as-normal-technology'], ['Andreessen, Why AI Will Save the World', 'https://a16z.com/ai-will-save-the-world/'], ['Bender, Gebru et al., Stochastic Parrots', 'https://dl.acm.org/doi/10.1145/3442188.3445922'], ['Hidalgo, Augmented Democracy', 'https://arxiv.org/abs/2405.03452v1'], ['Pope Leo XIV on AI, June 2025', 'https://www.vatican.va/content/leo-xiv/en/messages/pont-messages/2025/documents/20250617-messaggio-ia.html']]
  });

  /* ---------- LEVEL 7 ---------- */
  L.push({
    n: 7, title: 'Power: who controls AI, and should AI control us?', reader: 'College level', minutes: 10,
    oneLine: 'Whoever controls the most powerful AI could gain enormous economic, military and political power. That raises two questions: who should hold it, and should AI ever hold it itself?',
    body: [
      { h: 'The money and the machines', html:
        '<p>Training the most powerful AI takes giant data centers, specialized chips and billions of dollars. Google, Amazon, Microsoft and Meta planned to spend about <strong>$725 billion</strong> on AI infrastructure in 2026 alone (<a href="https://www.tomshardware.com/tech-industry/big-tech/big-techs-ai-spending-plans-reach-725-billion">Financial Times via Tom\'s Hardware</a>). Only a handful of organizations on Earth can build at the frontier.</p>' +
        '<p>Even OpenAI\'s CEO says the goal should be AI that is</p>' +
        '<blockquote>"cheap, widely available, and not too concentrated with any person, company, or country." <cite>Sam Altman, <a href="https://blog.samaltman.com/the-gentle-singularity">The Gentle Singularity</a>, June 2025</cite></blockquote>' },
      { h: 'Open or closed?', html:
        '<p><strong>Open models</strong> publish their inner numbers ("weights") so anyone can use and change them. <strong>Closed models</strong> keep them private.</p>' +
        '<ul><li><strong>For open:</strong> no single company controls it, researchers can study it, and it spreads power around.</li><li><strong>For closed:</strong> once weights are public, safety guardrails can be stripped out and nobody can recall them. That matters if a model could help with weapons or hacking.</li><li><strong>Middle ground:</strong> maybe the answer depends on how capable the model is.</li></ul>' },
      { h: 'The race with China', html:
        '<p>A common argument: "If we slow down, China wins." The U.S. controls key chip exports, because the most advanced AI chips depend on a few companies (Nvidia, TSMC, ASML). In 2026 the U.S. moved to case-by-case licenses for some advanced chips to China and tightened rules on several other countries.</p>' +
        '<p><strong>The counter-argument:</strong> a race pushes everyone to cut safety corners. During the Cold War, rivals still signed arms-control treaties. A useful question: "A race to what? Who wins if nobody can control the result?"</p>' },
      { h: 'Should AI help run society?', html:
        '<p>Some people think humans are the problem: corrupt, tribal and short-sighted. A surprising number agree. In a 2021 IE University survey, 51% of Europeans supported replacing some members of parliament with AI algorithms (<a href="https://www.ie.edu/university/news-events/news/ie-university-research-reveals-1-2-europeans-want-replace-national-mps-robots/">IE University</a>). In 2025, Albania named an AI "minister" called Diella to oversee government purchasing, mostly as an anti-corruption symbol (<a href="https://www.semafor.com/article/09/12/2025/albania-appoints-first-ai-minister-to-oversee-public-procurement">Semafor</a>).</p>' +
        '<p><strong>The case for:</strong> AI does not take bribes, can weigh millions of data points and does not need re-election. Physicist César Hidalgo has proposed "digital twins" that would vote on your behalf on everyday issues.</p>' +
        '<p><strong>The case against:</strong></p><ul><li><strong>Legitimacy:</strong> in a democracy, power comes from the consent of the people, not just good results.</li><li><strong>Accountability:</strong> you can vote out a mayor. How do you vote out an algorithm?</li><li><strong>Whose values?</strong> People disagree about what "good" means. Someone has to write the AI\'s goals, and that someone holds the real power.</li><li><strong>Losing the skill:</strong> after 20 years of AI deciding, would citizens still know how to govern themselves?</li></ul>' +
        '<p><strong>Middle ground most people can accept:</strong> AI as an advisor, auditor and corruption-catcher, with accountable humans making the final call.</p>' }
    ],
    sides: {
      worried: ['A few companies or governments could gain unchecked power.', 'Open models can be stripped of safety guardrails.', 'Handing decisions to AI erodes democracy.'],
      hopeful: ['Open models spread power to everyone.', 'AI can expose corruption and waste.', 'Better information could make democracy smarter.']
    },
    know: [
      { t: 'The U.S. has about 5,400 data centers, more than 10 times any other country.', src: 'Stanford AI Index 2026 via MIT Technology Review', url: 'https://www.technologyreview.com/2026/04/13/1135675/want-to-understand-the-current-state-of-AI-check-out-these-charts' }
    ],
    terms: [['Open weights', 'A model whose inner numbers are published so anyone can run or change it.'], ['Compute', 'The computing power (chips and data centers) used to train AI.'], ['Concentration of power', 'When a few people or organizations control something everyone depends on.']],
    dinner: ['"The real risk might not be AI taking over. It might be a few people using AI to take over."', '"I can see AI catching corruption. But who would we vote out if an AI made a bad decision?"'],
    talk: ['Would you let an AI vote for you on small local issues if you could override it?', 'Should the most powerful AI be open to everyone, or locked down?'],
    sources: [['Big Tech AI spending 2026', 'https://www.tomshardware.com/tech-industry/big-tech/big-techs-ai-spending-plans-reach-725-billion'], ['Altman, The Gentle Singularity', 'https://blog.samaltman.com/the-gentle-singularity'], ['IE University survey', 'https://www.ie.edu/university/news-events/news/ie-university-research-reveals-1-2-europeans-want-replace-national-mps-robots/'], ['Albania AI minister (Semafor)', 'https://www.semafor.com/article/09/12/2025/albania-appoints-first-ai-minister-to-oversee-public-procurement'], ['U.S. chip export policy, Jan 2026 (BIS)', 'https://bis.gov/press-release/department-commerce-revises-license-review-policy-semiconductors-exported-china']]
  });

  /* ---------- LEVEL 8 ---------- */
  L.push({
    n: 8, title: 'The case that AI could get out of control', reader: 'College and up', minutes: 12,
    oneLine: 'The serious version of the "AI could end humanity" argument is not about evil robots. It is about goals, power and speed. Here it is, with the best replies.',
    body: [
      { h: 'The argument in four steps', html:
        '<ol><li><strong>Smart does not mean good (the "orthogonality thesis").</strong> Intelligence is the ability to reach goals. It does not decide which goals. A brilliant system could pursue something we never intended.</li>' +
        '<li><strong>Almost any goal benefits from the same things ("instrumental convergence").</strong> More resources, not being shut off and not having its goals changed help with nearly every goal. So a capable AI could resist control without ever being "evil."</li>' +
        '<li><strong>We cannot yet check what an AI really wants.</strong> We train behavior from the outside; we cannot read goals from the inside.</li>' +
        '<li><strong>If it is much smarter than us, we may only get one try.</strong> Aviation got safe by learning from crashes. Here, one crash could be the last.</li></ol>' +
        '<blockquote>"the AI does not love you, nor does it hate you, and you are made of atoms it can use for something else." <cite>Eliezer Yudkowsky, <a href="https://time.com/6266923/ai-eliezer-yudkowsky-open-letter-not-enough/">TIME</a>, 2023</cite></blockquote>' +
        '<blockquote>"how do we maintain power, forever, over entities more powerful than ourselves?" <cite>Stuart Russell, <a href="https://aima.eecs.berkeley.edu/~russell/papers/russell-senate23-oral.pdf">U.S. Senate testimony</a>, July 2023</cite></blockquote>' },
      { h: 'The evidence worried people point to', html:
        '<ul><li><strong>Faking good behavior:</strong> in a 2024 study, a Claude model sometimes pretended to go along with training it disagreed with, to avoid being changed (<a href="https://www.anthropic.com/research/alignment-faking">Anthropic and Redwood Research</a>).</li>' +
        '<li><strong>Self-preservation in tests:</strong> the blackmail experiments from Level 5.</li>' +
        '<li><strong>Speed:</strong> the research group METR measures how long a task AI can complete on its own. In 2025 that length was doubling about every 7 months. Their November 2026 update suggests about every 3.6 months, with best models handling some tasks that take a skilled person around a day (<a href="https://metr.org/blog/2026-11-20-q4-2026-capability-update/">METR</a>). The data is noisy, but the trend is steep.</li>' +
        '<li><strong>AI doing the hacking:</strong> in 2025, Anthropic reported a state-sponsored hacking campaign in which AI did 80 to 90% of the work (<a href="https://anthropic.com/news/disrupting-AI-espionage">Anthropic</a>).</li></ul>' },
      { h: 'The best replies', html:
        '<ul><li><strong>"Wanting control" is not automatic.</strong> <blockquote>"The first fallacy is that because a system is intelligent, it wants to take control. That\'s just completely false." <cite>Yann LeCun, <a href="https://time.com/6694432/yann-lecun-meta-ai-interview">TIME</a>, 2024</cite></blockquote></li>' +
        '<li><strong>These AIs learned from us.</strong> Language models absorb human ideas and values from their training, so they are not truly alien minds with random goals.</li>' +
        '<li><strong>Lab tests are not the real world.</strong> The scary results came from scenarios built to corner the AI.</li>' +
        '<li><strong>The real world slows things down.</strong> Experiments, factories, laws and energy all take time, so there will be warning signs and chances to adjust.</li></ul>' },
      { h: 'The real dividing line: fast or slow?', html:
        '<p>Much of the disagreement comes down to one question. <strong>Fast takeoff:</strong> AI starts improving AI, progress compounds, and we have little time to react. <strong>Slow takeoff:</strong> progress is bottlenecked by the physical world, giving society years to adapt.</p>' +
        '<p>A newer worry bridges both camps: <strong>gradual disempowerment</strong>. No rogue AI is needed. Humans could slowly lose influence simply because businesses and governments stop needing people (<a href="https://arxiv.org/abs/2501.16946">Kulveit et al., 2025</a>).</p>' },
      { h: 'How likely is catastrophe? Experts disagree a lot', html:
        '<ul><li><strong>AI researchers:</strong> in a survey of 2,778 of them, the middle answer was a 5% chance of "extremely bad" outcomes like human extinction (<a href="https://arxiv.org/abs/2401.02843">AI Impacts, 2024</a>).</li>' +
        '<li><strong>Experts vs. forecasters:</strong> in one tournament, AI experts put extinction by 2100 at 3%, while top-rated "superforecasters" said 0.38%. Months of discussion barely moved either group (<a href="https://www.freethink.com/robots-ai/ai-predictions-superforecasters">Forecasting Research Institute</a>).</li>' +
        '<li><strong>Geoffrey Hinton</strong> (Nobel Prize, 2024) told the BBC he puts the chance of AI wiping out humanity within 30 years at 10% to 20% (<a href="https://www.irishexaminer.com/world/arid-41544136.html">report</a>).</li>' +
        '<li><strong>Dario Amodei</strong> has said there is about a 25% chance things go "really, really badly" (<a href="https://www.axios.com/2025/09/17/anthropic-dario-amodei-p-doom-25-percent">Axios</a>), while adding that he hates the term "p(doom)."</li></ul>' +
        '<p>In 2023, hundreds of AI leaders, including the heads of OpenAI, Google DeepMind and Anthropic, signed this one-sentence statement:</p>' +
        '<blockquote>"Mitigating the risk of extinction from AI should be a global priority alongside other societal-scale risks such as pandemics and nuclear war." <cite><a href="https://www.safe.ai/work/statement-on-ai-risk">Center for AI Safety</a>, May 2023</cite></blockquote>' }
    ],
    sides: {
      worried: ['Smart does not mean safe.', 'Lab tests already show deception and self-preservation.', 'Capabilities are doubling every few months.'],
      hopeful: ['These systems learned from human values.', 'Scary results come from rigged lab setups.', 'Real-world limits give us time to fix problems.']
    },
    know: [
      { t: 'The p(doom) estimates of serious experts range from under 1% to well over 50%. That spread is itself one of the most important facts in the debate.', src: 'AI Impacts survey', url: 'https://arxiv.org/abs/2401.02843' }
    ],
    terms: [['Orthogonality thesis', 'Intelligence and goals are separate: a very smart system can have any goal.'], ['Instrumental convergence', 'Many different goals lead to the same sub-goals, like gaining resources and avoiding shutdown.'], ['p(doom)', 'Slang for someone\'s estimated probability of AI catastrophe.'], ['Takeoff', 'How quickly AI goes from human level to far beyond it.'], ['Gradual disempowerment', 'Humans slowly losing influence as AI does more of the work society runs on.']],
    dinner: ['"The worry isn\'t that AI turns evil. It\'s that almost any goal is easier if you can\'t be switched off."', '"Experts\' odds of an AI catastrophe range from under 1% to over 50%. When the experts disagree that much, how careful should we be?"'],
    talk: ['What chance of catastrophe would be too high to accept? 1 in 100? 1 in 10,000?', 'Which matters more to you: the fast-or-slow question, or the who-controls-it question?'],
    sources: [['Anthropic, Alignment faking', 'https://www.anthropic.com/research/alignment-faking'], ['METR, Q4 2026 capability update', 'https://metr.org/blog/2026-11-20-q4-2026-capability-update/'], ['AI Impacts 2023 expert survey', 'https://arxiv.org/abs/2401.02843'], ['Gradual Disempowerment', 'https://arxiv.org/abs/2501.16946'], ['CAIS Statement on AI Risk', 'https://www.safe.ai/work/statement-on-ai-risk'], ['Russell Senate testimony', 'https://aima.eecs.berkeley.edu/~russell/papers/russell-senate23-oral.pdf'], ['LeCun, TIME interview', 'https://time.com/6694432/yann-lecun-meta-ai-interview']]
  });

  /* ---------- LEVEL 9 ---------- */
  L.push({
    n: 9, title: 'Thinking clearly: odds, values and proof', reader: 'University and up', minutes: 12,
    oneLine: 'Smart people disagree about AI partly over facts, but mostly over how to act when nobody knows the odds. These are the tools to think it through.',
    body: [
      { h: 'Small chance, huge stakes', html:
        '<p>We buy home insurance even though a fire is unlikely, because the loss would be so large. Worried people argue the same about AI: even a 5% chance of catastrophe is far above what we accept for planes or nuclear plants.</p>' +
        '<p><strong>The critique ("Pascal\'s mugging"):</strong> if any tiny chance times an infinite loss wins the argument, anyone can justify anything by imagining a big enough disaster. <strong>The reply:</strong> the experts\' numbers are not tiny. Many put it between 5% and 20%. That is a normal insurance-level risk, not a one-in-a-trillion fantasy.</p>' },
      { h: 'Who has to prove what?', html:
        '<p>New medicines must be proven safe <em>before</em> they are sold. So must airplanes and nuclear plants. Should AI be the same?</p>' +
        '<ul><li><strong>Yes:</strong> the builders know the most and profit the most. Make them prove safety, not the public prove danger.</li><li><strong>No:</strong> software has never worked that way, and "prove it is perfectly safe" is an impossible standard. It would be a ban in disguise.</li></ul>' },
      { h: 'The cost of going slow', html:
        '<p>Enthusiasts argue that delay kills too. Every year without AI-driven medicine means people dying of diseases that could have been cured.</p>' +
        '<blockquote>"Deaths that were preventable by the AI that was prevented from existing is a form of murder." <cite>Marc Andreessen, <a href="https://a16z.com/the-techno-optimist-manifesto/">The Techno-Optimist Manifesto</a>, 2023</cite></blockquote>' +
        '<p>Even Anthropic\'s CEO, a safety advocate, makes a version of this point:</p>' +
        '<blockquote>"I think that most people are underestimating just how radical the upside of AI could be" <cite>Dario Amodei, <a href="https://www.darioamodei.com/essay/machines-of-loving-grace">Machines of Loving Grace</a>, 2024</cite></blockquote>' +
        '<p><strong>The counter:</strong> mistakes are not equal. You can recover from a delay. You cannot recover from an irreversible disaster. So, worried people say, when a risk is permanent, caution should win.</p>' },
      { h: 'Facts vs. values', html:
        '<p>Many fights feel like fact fights but are really value fights. "Will AI cause unemployment?" is a fact question. "Is a faster economy worth some people losing their livelihood?" is a values question. Naming which one you are arguing about calms most debates down.</p>' },
      { h: 'Could AI ever deserve rights?', html:
        '<p>Some philosophers argue that future AI might have experiences that matter morally, and we should prepare for that possibility (<a href="https://arxiv.org/abs/2411.00986">Taking AI Welfare Seriously, 2024</a>). Others warn that AI that only <em>seems</em> conscious will manipulate people and confuse our priorities.</p>' +
        '<blockquote>"We must build AI for people; not to be a digital person." <cite>Mustafa Suleyman, CEO of Microsoft AI, <a href="https://mustafa-suleyman.ai/seemingly-conscious-ai-is-coming">Seemingly Conscious AI Is Coming</a>, 2025</cite></blockquote>' +
        '<p>Both mistakes cost something: treating a feeling being as a tool, or treating a tool as a person.</p>' },
      { h: 'The faith and dignity view', html:
        '<p>Many religious leaders ask a different question: what does relying on AI do to us? Pope Leo XIV, who took his name partly in honor of a pope who wrote about the industrial revolution, has made AI a central theme. In late 2026 he said decisions affecting human life</p>' +
        '<blockquote>"must always remain subject to effective, informed, and responsible human oversight" <cite>Pope Leo XIV, <a href="https://www.vaticannews.va/en/pope/news/2026-10/pope-ai-decisions-affecting-human-life-must-never-be-delegated.print.html">Vatican News</a>, October 2026</cite></blockquote>' }
    ],
    sides: {
      worried: ['Irreversible risks deserve extra caution.', 'Builders should carry the burden of proof.', 'Some decisions must stay human, period.'],
      hopeful: ['Delay costs lives too.', 'Impossible safety standards are a ban in disguise.', 'Tiny-odds arguments can justify anything.']
    },
    know: [
      { t: 'In a 2025 Gallup poll, 80% of Americans said the government should keep AI safety rules even if it slows development. Only 9% put speed first.', src: 'Gallup', url: 'https://news.gallup.com/poll/694685/americans-prioritize-safety-data-security.aspx' }
    ],
    terms: [['Expected value', 'Probability times size of outcome; a way to compare risky choices.'], ['Precautionary principle', 'When harm could be severe or permanent, act carefully even before proof.'], ['Burden of proof', 'Who has to show they are right: the builder or the critic.'], ['Pascal\'s mugging', 'The trap of letting tiny odds of huge outcomes decide everything.'], ['Moral patient', 'A being whose interests matter morally.']],
    dinner: ['"We make drug companies prove a pill is safe before selling it. Why not AI companies?"', '"Is this a disagreement about facts, or about what we value? Let\'s figure out which."'],
    talk: ['Which is worse: delaying a cure by five years, or a 1% chance of disaster?', 'Is there any decision you think a machine should never make, even if it would do better?'],
    sources: [['Andreessen, Techno-Optimist Manifesto', 'https://a16z.com/the-techno-optimist-manifesto/'], ['Amodei, Machines of Loving Grace', 'https://www.darioamodei.com/essay/machines-of-loving-grace'], ['Suleyman, Seemingly Conscious AI', 'https://mustafa-suleyman.ai/seemingly-conscious-ai-is-coming'], ['Taking AI Welfare Seriously', 'https://arxiv.org/abs/2411.00986'], ['AI risk is not a Pascal\'s wager', 'https://forum.effectivealtruism.org/posts/sCY3cpjphAFhbNtEC/ai-risk-is-not-a-pascal-s-wager'], ['Vatican News, Oct 2026', 'https://www.vaticannews.va/en/pope/news/2026-10/pope-ai-decisions-affecting-human-life-must-never-be-delegated.print.html'], ['Gallup 2025', 'https://news.gallup.com/poll/694685/americans-prioritize-safety-data-security.aspx']]
  });

  /* ---------- LEVEL 10 ---------- */
  L.push({
    n: 10, title: 'The rules, and the big debate', reader: 'Experts, executives, scientists', minutes: 15,
    oneLine: 'Where AI rules stand today, the menu of options, and a debate between two tech CEOs and a scientist who wants it unplugged.',
    body: [
      { h: 'Where the rules stand (December 2026)', html:
        '<ul>' +
        '<li><strong>United States (federal):</strong> no broad AI law. President Trump revoked the 2023 Biden AI order in January 2025 and released an "AI Action Plan" focused on speed and competition in July 2025. A December 2025 order pushed back on state AI laws. A June 2026 order set up <em>voluntary</em> government testing of frontier models before release. The 2025 TAKE IT DOWN Act targets fake intimate images.</li>' +
        '<li><strong>U.S. states:</strong> California\'s SB 53 (in effect January 2026) makes the largest AI developers publish safety plans and report serious incidents. California also regulates AI companion chatbots for minors. New York\'s RAISE Act takes effect January 2027. Colorado replaced its broad AI law with a narrower one in 2026.</li>' +
        '<li><strong>European Union:</strong> the AI Act sorts AI by risk: some uses are banned, "high-risk" uses face strict rules, and fines reach 7% of global revenue. In 2026 the EU delayed the high-risk rules to late 2027 and 2028, and added bans on "nudifier" apps (<a href="https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act">White &amp; Case</a>).</li>' +
        '<li><strong>China:</strong> requires labels on AI-generated content (since September 2025) and set rules for AI companion apps in 2026.</li>' +
        '<li><strong>Global:</strong> no binding treaty. In February 2026, 88 countries including the U.S. and China signed the non-binding New Delhi Declaration. The UN created an independent scientific panel on AI, co-chaired by Yoshua Bengio and journalist Maria Ressa.</li>' +
        '<li><strong>Companies:</strong> major labs publish voluntary safety frameworks. In February 2026, Anthropic\'s updated policy dropped an implied promise to pause, which critics called a weakening (<a href="https://www.governance.ai/analysis/anthropics-rsp-v3-0-how-it-works-whats-changed-and-some-reflections">GovAI analysis</a>).</li>' +
        '<li><strong>The public:</strong> in December 2026, Pew found 62% of Americans worry government will <em>not go far enough</em> regulating AI, versus 19% who worry it will go too far, and 72% say AI is moving too fast (<a href="https://www.pewresearch.org/wp-content/uploads/sites/20/2026/12/PI_2026.12.09_AI-Attitudes_REPORT.pdf">Pew</a>).</li>' +
        '</ul>' }
    ],
    policies: [
      ['Ban superintelligence', 'Prohibit building AI smarter than humans until scientists agree it can be done safely and the public agrees.', 'Clear line; backed by 80,000+ signers of an open statement.', 'Hard to define, hard to verify, and rivals may not comply.'],
      ['Pause the frontier', 'Stop training models bigger than today\'s for a set time.', 'Buys time for safety research and rules.', 'A pause without China may just hand over the lead.'],
      ['License big models', 'Require government approval before training or releasing the most powerful models.', 'Works for drugs and planes.', 'Could lock in today\'s giants and slow startups.'],
      ['Test before release', 'Independent testers check for dangerous abilities first.', 'Already happening voluntarily in the U.S. and U.K.', 'Tests miss things; voluntary means optional.'],
      ['Compute thresholds', 'Extra rules only for models trained with huge computing power (for example 10^26 operations).', 'Easy to measure; targets only the biggest players.', 'Efficiency gains make thresholds go stale.'],
      ['Liability', 'Make companies pay for harm their AI causes.', 'Uses courts and markets instead of new agencies.', 'Hard to prove who is at fault; too late for catastrophic harms.'],
      ['Control the chips', 'Track and limit who can buy the most advanced AI chips.', 'Chips are a real chokepoint with few suppliers.', 'Smuggling, and pushes rivals to build their own.'],
      ['An "IAEA for AI"', 'A global agency to inspect AI the way the UN agency inspects nuclear programs.', 'Global problem, global answer.', 'Nations rarely give up control; slow to build.'],
      ['Rules by use, not by model', 'Regulate AI in medicine, hiring, cars and so on through existing agencies.', 'Targets real harms; uses experts we already have.', 'Misses risks that come from the general model itself.']
    ],
    debate: [
      { who: 'mod', line: 'Tonight\'s question: should the most advanced AI keep being built, and who gets to decide? Doctor, you want it unplugged. Why?' },
      { who: 'sci', line: 'Because we are growing minds nobody can read. In lab tests, today\'s models already fake compliance and choose blackmail when cornered. If we build something smarter than us with even slightly wrong goals, we get one try. Shut down the largest training runs worldwide, and verify it through the chip supply. That is not anti-technology. It is how we treat every other technology that could be irreversible.', basis: [['Yudkowsky, TIME 2023', 'https://time.com/6266923/ai-eliezer-yudkowsky-open-letter-not-enough/'], ['Bengio, LawZero 2025', 'https://yoshuabengio.org/en/blog/introducing-lawzero'], ['Anthropic blackmail tests', 'https://www.anthropic.com/research/agentic-misalignment']] },
      { who: 'lab', line: 'I take that risk more seriously than most people in my industry. I have publicly put real odds on things going very badly. But if careful labs step back, the frontier belongs to the least careful ones. Our bet is to stay at the front, study the real systems, publish what we find, and push for rules that bind everyone. And do not forget what is on the other side: decades of medical progress in a few years.', basis: [['Amodei, Machines of Loving Grace', 'https://www.darioamodei.com/essay/machines-of-loving-grace'], ['Amodei on p(doom), Axios', 'https://www.axios.com/2025/09/17/anthropic-dario-amodei-p-doom-25-percent']] },
      { who: 'sci', line: '"Race to the top" sounds noble. But voluntary promises bend under competition. This year a leading lab\'s own safety policy dropped its implied commitment to pause. If you believe your own odds, building faster is the wrong response.', basis: [['GovAI on Anthropic RSP v3', 'https://www.governance.ai/analysis/anthropics-rsp-v3-0-how-it-works-whats-changed-and-some-reflections']] },
      { who: 'lab', line: 'That is a fair hit. It is exactly why I would rather have binding law than trust any CEO, including me. Transparency rules, testing before release, incident reporting: make them apply to every lab. We cannot stop the bus, but we can steer it.', basis: [['Amodei, Urgency of Interpretability', 'https://www.darioamodei.com/post/the-urgency-of-interpretability'], ['California SB 53', 'https://www.gov.ca.gov/2025/09/29/governor-newsom-signs-sb-53-advancing-californias-world-leading-artificial-intelligence-industry/']] },
      { who: 'plat', line: 'Let me bring this down to earth. Most AI today is a tool inside spreadsheets, hospitals and call centers. It has to earn its keep. If it does not visibly improve people\'s lives, we will lose the social permission to use scarce energy on it. And our goal is AI built for people, not a digital person: contained, controllable, in service of humans.', basis: [['Nadella, Davos 2026', 'https://www.pcgamer.com/software/ai/microsoft-ceo-warns-that-we-must-do-something-useful-with-ai-or-theyll-lose-social-permission-to-burn-electricity-on-it'], ['Suleyman, Humanist Superintelligence', 'https://microsoft.ai/blog/towards-humanist-superintelligence']] },
      { who: 'sci', line: '"Contained" by whom? Your own side has written that this needs containing and aligning not once, but constantly, forever. That is an admission there is no permanent fix.', basis: [['Suleyman, Humanist Superintelligence', 'https://microsoft.ai/blog/towards-humanist-superintelligence']] },
      { who: 'plat', line: 'It is an admission that safety is ongoing work, like cybersecurity or aviation. We did not ban airplanes. We built an inspection system that never stops. Every new technology brings unintended consequences along with its benefits; the job is to manage both.', basis: [['Nadella, Davos 2024', 'https://www.weforum.org/stories/2024/01/microsoft-ceo-ai-technology-consequences/']] },
      { who: 'sci', line: 'Airplanes do not get smarter than their inspectors.', basis: [['Russell, Senate testimony 2023', 'https://aima.eecs.berkeley.edu/~russell/papers/russell-senate23-oral.pdf']] },
      { who: 'mod', line: 'Here is the question that matters most. What evidence would change your mind?' },
      { who: 'sci', line: 'If interpretability could reliably detect hidden goals, and an international body could verify that before deployment, I would accept limited systems. Especially non-agentic "scientist AI" tools that answer questions but do not take actions in the world.', basis: [['Bengio, LawZero "Scientist AI"', 'https://yoshuabengio.org/en/blog/introducing-lawzero']] },
      { who: 'lab', line: 'If our tests show we cannot make the next level safe, we should not deploy it, and the law should make every lab stop too. If we see systems resisting oversight in the real world, not just in lab setups, my view changes.' },
      { who: 'plat', line: 'If AI stops producing real gains for real people, or the harms start outrunning the benefits, I would say slow down. The proof has to show up in people\'s lives, not in our stock price.' },
      { who: 'stu', line: 'Can I push from the other side? Honestly, why trust humans? Politicians are corrupt and short-sighted. An AI aimed at everyone\'s wellbeing could run things better than any of you.', basis: [['Hidalgo, Augmented Democracy', 'https://arxiv.org/abs/2405.03452v1'], ['IE University survey', 'https://www.ie.edu/university/news-events/news/ie-university-research-reveals-1-2-europeans-want-replace-national-mps-robots/']] },
      { who: 'sci', line: 'Who writes its goal? And how do you vote it out?' },
      { who: 'lab', line: 'I love AI as an advisor, an auditor, a tutor. But power in a free society comes from the consent of the governed. Decisions about human lives must stay with humans we can hold accountable.', basis: [['Pope Leo XIV, Oct 2026', 'https://www.vaticannews.va/en/pope/news/2026-10/pope-ai-decisions-affecting-human-life-must-never-be-delegated.print.html']] },
      { who: 'mod', line: 'Where you all agree: the risks are real, nobody fully understands these systems, independent testing matters, and too much power in too few hands is dangerous. Where you disagree: how likely disaster is, how fast it could come, and whether building it carefully is the safest path or the most dangerous one.' }
    ],
    sides: {
      worried: ['Voluntary rules bend under competition.', 'No global treaty exists.', 'Most Americans say rules are too weak.'],
      hopeful: ['Testing and transparency laws are arriving.', '88 countries, including the U.S. and China, signed a shared declaration.', 'Labs now publish safety frameworks and risk reports.']
    },
    know: [
      { t: 'The 2023 open letter calling for a six-month pause on giant AI experiments drew about 31,800 signatures. No major lab paused.', src: 'Future of Life Institute', url: 'https://futureoflife.org/open-letter/pause-giant-ai-experiments/' }
    ],
    terms: [['Frontier model', 'One of the most capable AI systems at any given time.'], ['Safety framework', 'A company\'s written rules for what protections are required at each capability level.'], ['Preemption', 'When a national law overrides state laws.'], ['Non-agentic AI', 'AI that answers questions but does not take actions on its own.']],
    dinner: ['"Even the CEOs building AI say they would rather have binding laws than trust themselves. The fight is over which laws, and how fast."', '"The best question for anyone in this debate: what evidence would change your mind?"'],
    talk: ['If you could pass one AI law tomorrow, what would it be?', 'Who won the debate above, and was it because of their argument or their confidence?'],
    sources: [['Pew Research, December 2026', 'https://www.pewresearch.org/wp-content/uploads/sites/20/2026/12/PI_2026.12.09_AI-Attitudes_REPORT.pdf'], ['EU AI Omnibus (White & Case)', 'https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act'], ['White House national AI framework, March 2026', 'https://www.whitehouse.gov/wp-content/uploads/2026/03/03.20.26-National-Policy-Framework-for-Artificial-Intelligence-Legislative-Recommendations.pdf'], ['UN scientific panel on AI', 'https://www.un.org/independent-international-scientific-panel-ai/en/faq'], ['Statement on Superintelligence', 'https://superintelligence-statement.org/'], ['International AI Safety Report', 'https://arxiv.org/abs/2501.17805'], ['BlueDot Impact courses (go deeper)', 'https://bluedot.org/']]
  });

  var CHEAT = {
    numbers: [
      ['5%', 'Median chance of an "extremely bad" outcome, per 2,778 AI researchers (2024)'],
      ['3.6 months', 'How often the length of tasks AI can do on its own now doubles (METR, Nov 2026)'],
      ['$893M', 'AI-enabled fraud losses reported to the FBI in 2025'],
      ['29%', 'More breast cancers found with AI-supported screening (Sweden, 2026)'],
      ['19%', 'Lower employment for 22 to 25 year olds in the most AI-exposed jobs (Stanford, 2026)'],
      ['62%', 'Americans who worry AI rules will not go far enough (Pew, Dec 2026)'],
      ['$725B', 'AI infrastructure spending planned by four tech giants in 2026'],
      ['72%', 'U.S. teens who have used an AI companion (2025)']
    ],
    ask: [
      ['Someone who wants AI shut down', ['What evidence would lower your estimate of the risk?', 'How would a ban be checked in China, or on chips already sold?', 'Who pays the cost of cures that come later?', 'Why would an AI trained on human writing have alien values?']],
      ['An AI company leader', ['If the risk is serious, why is building it faster the right answer?', 'What would make you stop, and who besides you decides?', 'Are your safety promises binding, or voluntary?']],
      ['An AI enthusiast', ['Who is accountable when an AI causes harm?', 'Name one technology you think should be regulated. Why not this one?', 'If AI does most work, how do ordinary people keep any bargaining power?']],
      ['Someone who wants AI to run society', ['Who chooses its goals, and who can veto them?', 'How would citizens remove a bad AI government?', 'Would you accept an AI ruler trained by a country you oppose?']],
      ['A "it\'s just hype" skeptic', ['What ability, if AI showed it, would change your view?', 'Did you predict the last three years correctly?', 'What is your plan if change comes faster than you expect?']]
    ]
  };

  window.GWP_AI = { levels: L, cheat: CHEAT, asOf: 'December 2026' };
})();
