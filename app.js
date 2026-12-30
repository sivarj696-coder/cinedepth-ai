// Initialize Lucide icons on load
lucide.createIcons();

const STORAGE_KEY = 'cinedepth_gemini_api_key';
const MODEL_ID = 'gemini-2.5-flash';
let serverKeyConfigured = false;

const form = document.getElementById('analyzeForm');
const movieInput = document.getElementById('movieInput');
const industryFilter = document.getElementById('industryFilter');
const toneFilter = document.getElementById('toneFilter');
const loadingState = document.getElementById('loadingState');
const resultsSection = document.getElementById('resultsSection');
const errorBox = document.getElementById('errorBox');
const errorMessage = document.getElementById('errorMessage');
const analyzeBtn = document.getElementById('analyzeBtn');
const demoNotice = document.getElementById('demoNotice');

// Preloaded Demo Data so the site works immediately even without an API key
const DEMO_MOVIES = {
    'vada chennai': {
        title: 'Vada Chennai',
        year: '2018',
        industry: 'Kollywood (Tamil)',
        genre: 'Gangster Crime Drama',
        director: 'Vetrimaaran',
        composer: 'Santhosh Narayanan',
        hook: 'Oru simple carrom player eppadi North Chennai-oda decades-long power politics, betrayal, and survival-kulla maattikkittu kingmaker-ah maaruran.',
        hashtags: ['#Vetrimaaran', '#NorthChennai', '#CarromMetaphor', '#SanthoshNarayanan', '#CultClassic'],
        titleStyle: {
            vibe: 'gangster',
            primaryColor: '#f87171',
            secondaryColor: '#f59e0b'
        },
        ott: {
            platforms: ['JioHotstar', 'Sun NXT'],
            note: 'Availability may vary by region'
        },
        scores: { overall: 9.4, storyDepth: 9.6, musicImpact: 9.5, cinematography: 9.1, rewatchValue: 9.7 },
        overview: {
            summary: 'Spanning over three decades starting in 1987, Vada Chennai follows Anbu, a talented carrom player from North Chennai who gets pulled into a brutal turf war between rival gangsters after landing in jail.',
            narrative: 'Told non-linearly across 1987, 1991, and the 2000s, the film traces the aftermath of local leader Rajan\'s betrayal by his closest aides—Guna, Senthil, Velu, and Pazhani—and how Anbu evolves from a reluctant bystander into the protector of his neighborhood.'
        },
        theme: {
            coreMessage: 'Power vacuums breed betrayal, and systemic politics/gentrification—not individual gangsters—are the true threat erasing working-class communities.',
            characterArcs: 'Anbu transforms from an ambitious sportsman into a grounded community leader, while Rajan\'s widow Chandra silently orchestrates a long-game revenge.',
            symbolism: [
                'Carrom Board & Queen: Pocketing and covering the Queen mirrors political survival and alliances in North Chennai.',
                'The Sea & Boats: Represent both livelihood and the shifting tides of power.'
            ],
            hiddenDetails: [
                'Early scenes in 1987 subtly foreshadow each traitor\'s exact motive decades later.',
                'Chandra\'s expressions and silence in Act 1 reveal her master plan on a second watch.'
            ]
        },
        music: {
            bgmMood: 'Raw, earthy, and haunting—blending North Chennai gana rhythms with heavy orchestral bass and folk percussion.',
            composerTouch: 'Santhosh Narayanan gives North Chennai a distinct sonic identity, contrasting festive street gana with tragic themes like King of the Sea.',
            songs: [
                'Goindhammavaala — Dhanush',
                'Ennadi Maayavi Nee — Sid Sriram',
                'Kaarkuzhal Kadavaiye — Sriram Parthasarathy, Vijaynarain, Ananthu, Pradeep Kumar',
                'Maadila Nikkura Maankutty — Gana Bala, Dhee',
                'Mathiya Seraiyila — Arivu'
            ],
            lyricHighlights: 'Gana Bala and Arivu\'s lyrics capture the unfiltered street slang, prison realities, and working-class pride of North Chennai.'
        },
        catchy: {
            dialogues: [
                'Naan ellam rowdy illa...',
                'Oru naal sethaalum parava illa, aana vaazhura varaikkum getha vaazhanum.'
            ],
            intervalClimax: 'The jail assassination attempt on Senthil and the climax confrontation where Anbu refuses to be a pawn and claims his own stand for his people.',
            theaterMoments: [
                'Rajan\'s sea-shore entry with King of the Sea BGM',
                'Padma\'s fearless, unfiltered banter with Anbu',
                'The non-linear reveal of Chandra\'s true motive'
            ]
        },
        rewatchAndTrailer: {
            rewatchClues: [
                '1987 boat scene-la Guna, Senthil, and Velu-voda subtle glances already hint at Rajan\'s betrayal.',
                'Chandra\'s silence in Act 1 isn\'t grief—she\'s studying every traitor\'s weakness.',
                'Carrom match angles mirror Anbu\'s shifting loyalty between Senthil and Guna.'
            ],
            pauseMoments: [
                'Background wall posters & political graffiti showing the 1987-2000s timeline shifts.',
                'Jail corridor framing during the Senthil assassination attempt.'
            ],
            trailerMusic: 'King of the Sea (Instrumental) -> transition into Vada Chennai Theme bass drop',
            trailerPacing: 'Slow atmospheric build (0:00–0:35), rising dialogue tension (0:35–1:05), hard silence cut + rapid 0.4s montage (1:05–1:40).',
            trailerBeats: [
                '0:00–0:35 (Hook): Sea waves + Rajan\'s silhouette + carrom striker break.',
                '0:35–1:05 (Conflict): Jail gates, Senthil vs Guna tension, Chandra\'s cold stare.',
                '1:05–1:40 (Climax Drop): Silence cut -> "Naan ellam rowdy illa" -> rapid street-fight & title card.'
            ],
            trailerShots: [
                'Carrom Queen pocketed in slow motion (match-cut to Anbu\'s face)',
                'Rajan walking along the shore with King of the Sea theme',
                'Single-take jail fight whip-pan + hard cut to black before title card'
            ]
        }
    },
    'vikram': {
        title: 'Vikram',
        year: '2022',
        industry: 'Kollywood (Tamil)',
        genre: 'Action Thriller',
        director: 'Lokesh Kanagaraj',
        composer: 'Anirudh Ravichander',
        hook: 'A masked vigilante squad, a ruthless drug syndicate, and a ghost from 1986 collide in an adrenaline-soaked LCU spectacle.',
        hashtags: ['#LCU', '#LokeshKanagaraj', '#AnirudhBGM', '#KamalHaasan', '#Rolex'],
        titleStyle: {
            vibe: 'action',
            primaryColor: '#fbbf24',
            secondaryColor: '#ea580c'
        },
        ott: {
            platforms: ['JioHotstar'],
            note: 'Availability may vary by region'
        },
        scores: { overall: 9.1, storyDepth: 8.6, musicImpact: 9.8, cinematography: 9.2, rewatchValue: 9.5 },
        overview: {
            summary: 'A special investigator Amar is tasked with hunting down a group of masked killers targeting high-ranking officials, only to uncover a massive narcotics syndicate and a personal vendetta.',
            narrative: 'In the first half, Amar investigates the seemingly dead Karnan through unreliable witnesses. The second half explodes into a full-scale war between Vikram\'s black-ops legacy and Sandhanam\'s cartel, tying directly into Kaithi.'
        },
        theme: {
            coreMessage: 'A drug-free society requires sacrifices that go beyond the law, while personal grief fuels relentless justice.',
            characterArcs: 'Amar shifts from a skeptical investigator to an ideological successor, while Vikram reveals his hidden vigilante identity.',
            symbolism: [
                'The Eagle & The Ghost: Vikram operates unseen until the exact moment of strike.',
                'The Baby\'s Safety: Represents the next generation Vikram fights to protect from addiction.'
            ],
            hiddenDetails: [
                'Direct crossovers with Kaithi (Dilli, Bejoy, and the seized cocaine).',
                'The 1986 Vikram theme motif subtly woven into Anirudh\'s score.'
            ]
        },
        music: {
            bgmMood: 'High-octane synth-rock, industrial bass drops, and whistle-worthy heroic themes.',
            composerTouch: 'Anirudh turns every character entry—Vikram, Amar, Sandhanam, and Rolex—into an unforgettable sonic event.',
            songs: [
                'Pathala Pathala — Kamal Haasan',
                'Vikram (Title Track) — Anirudh Ravichander',
                'Porkanda Singam — Ravi G',
                'Once Upon a Time — Anirudh Ravichander'
            ],
            lyricHighlights: 'Sharp political satire in Pathala Pathala and mythic weight in Once Upon a Time.'
        },
        catchy: {
            dialogues: [
                'Once upon a time, there lived a ghost.',
                'Sir, just call me Rolex.'
            ],
            intervalClimax: 'The iconic interval mask-off reveal with Vikram\'s theme blaring and the Rolex cameo post-climax.',
            theaterMoments: [
                'Interval block unmasking',
                'Agent Tina\'s surprise action sequence',
                'Suriya\'s electrifying Rolex cameo'
            ]
        },
        rewatchAndTrailer: {
            rewatchClues: [
                'Early scenes in Karnan\'s house subtly plant Agent Tina\'s combat readiness.',
                'Bejoy\'s dialogue connects directly to the Kaithi truck seizure timeline.'
            ],
            pauseMoments: [
                'Black Squad mask reflections and Sandhanam\'s lab details.',
                '1986 Vikram mission file Easter eggs.'
            ],
            trailerMusic: 'Once Upon a Time -> Vikram Title Track heavy synth drop',
            trailerPacing: 'Mysterious narration (0:00–0:30), rhythmic gun-cocking sync cuts (0:30–1:00), relentless bass drop montage (1:00–1:35).',
            trailerBeats: [
                '0:00–0:30 (Hook): "Once upon a time..." voiceover over masked silhouettes.',
                '0:30–1:00 (Escalation): Amar\'s investigation + Sandhanam\'s cartel.',
                '1:00–1:35 (Climax Drop): Interval mask-off + heavy artillery + Vikram title slam.'
            ],
            trailerShots: [
                'Vikram removing the mask in red-lit smoke',
                'Agent Tina\'s kitchen fight transition',
                'Final Rolex silhouette tease after the title card'
            ]
        }
    },
    'interstellar': {
        title: 'Interstellar',
        year: '2014',
        industry: 'Hollywood (English)',
        genre: 'Sci-Fi Drama',
        director: 'Christopher Nolan',
        composer: 'Hans Zimmer',
        hook: 'Love is the one thing we\'re capable of perceiving that transcends dimensions of time and space.',
        hashtags: ['#ChristopherNolan', '#HansZimmer', '#TimeDilation', '#SciFiMasterpiece', '#Gargantua'],
        titleStyle: {
            vibe: 'scifi',
            primaryColor: '#e0f2fe',
            secondaryColor: '#38bdf8'
        },
        ott: {
            platforms: ['Amazon Prime Video', 'Netflix', 'Apple TV'],
            note: 'Availability may vary by region'
        },
        scores: { overall: 9.6, storyDepth: 9.7, musicImpact: 9.9, cinematography: 9.8, rewatchValue: 9.6 },
        overview: {
            summary: 'With Earth becoming uninhabitable due to blight and dust storms, former NASA pilot Cooper joins a secret mission through a wormhole near Saturn to find humanity a new home.',
            narrative: 'Balanced between cosmic survival and a father\'s promise to his daughter Murph, the crew faces relativistic time dilation on Miller\'s planet, betrayal on Mann\'s planet, and a leap into Gargantua.'
        },
        theme: {
            coreMessage: 'Humanity\'s survival depends on both scientific curiosity and the unbreakable emotional bond between parent and child.',
            characterArcs: 'Cooper learns that letting go is part of saving those you love, while Murph grows from feeling abandoned into humanity\'s savior.',
            symbolism: [
                'The Wristwatch: Time as both the enemy and the bridge connecting Cooper and Murph.',
                'Dust & Crops: Humanity\'s fading tether to Earth.'
            ],
            hiddenDetails: [
                'The ticking sound in Mountains BGM happens every 1.25 seconds—representing a full day passing on Earth.',
                'The 5D Tesseract visualizes time as a physical library of Murph\'s bedroom.'
            ]
        },
        music: {
            bgmMood: 'Cathedral-scale pipe organ, ticking clocks, and swelling strings that evoke awe and loneliness.',
            composerTouch: 'Hans Zimmer composed the core theme around a father-child letter from Nolan without even knowing the genre.',
            songs: [
                'Cornfield Chase — Hans Zimmer',
                'Mountains — Hans Zimmer',
                'No Time for Caution — Hans Zimmer',
                'S.T.A.Y. — Hans Zimmer'
            ],
            lyricHighlights: 'Instrumental score paired with Dylan Thomas\'s poem: "Do not go gentle into that good night."'
        },
        catchy: {
            dialogues: [
                'Do not go gentle into that good night.',
                'Mankind was born on Earth. It was never meant to die here.'
            ],
            intervalClimax: 'The spinning Endurance docking scene ("No Time for Caution") and Cooper\'s plunge into the black hole.',
            theaterMoments: [
                'Docking sequence with TARS',
                'Cooper watching 23 years of missed video messages',
                'The tidal wave reveal on Miller\'s planet'
            ]
        },
        rewatchAndTrailer: {
            rewatchClues: [
                'The "ghost" knocking books off Murph\'s shelf in Act 1 is Cooper himself from the Tesseract.',
                'Watch the 1.25-second metronome tick in Mountains BGM—each tick equals 1 Earth day.'
            ],
            pauseMoments: [
                'Blackboard equations in Professor Brand\'s office.',
                'Gargantua accretion disk gravitational lensing.'
            ],
            trailerMusic: 'Cornfield Chase (build) -> No Time for Caution (organ climax)',
            trailerPacing: 'Intimate father-daughter emotional hook -> vast silent space shots -> swelling organ countdown.',
            trailerBeats: [
                '0:00–0:40 (Hook): Dust storm + Cooper\'s promise to Murph + wristwatch close-up.',
                '0:40–1:15 (Voyage): Saturn wormhole + Miller\'s planet giant wave reveal.',
                '1:15–1:50 (Climax Drop): Spinning Endurance docking + "Do not go gentle..." + silence before title.'
            ],
            trailerShots: [
                'Truck driving through cornfields match-cut to rocket launch',
                'Ranger skimming the mountain-sized wave',
                'Spinning Endurance alignment with organ peak'
            ]
        }
    },
    'kaithi': {
        title: 'Kaithi',
        year: '2019',
        industry: 'Kollywood (Tamil)',
        genre: 'Action Thriller',
        director: 'Lokesh Kanagaraj',
        composer: 'Sam C.S.',
        hook: 'One night, one truck, one ex-convict just trying to meet his daughter—and an entire drug cartel standing in his way.',
        hashtags: ['#Kaithi', '#Dilli', '#OneNightThriller', '#NoSongs', '#LCU'],
        titleStyle: {
            vibe: 'action',
            primaryColor: '#fb923c',
            secondaryColor: '#dc2626'
        },
        ott: {
            platforms: ['JioHotstar', 'Aha'],
            note: 'Availability may vary by region'
        },
        scores: { overall: 9.2, storyDepth: 8.8, musicImpact: 9.3, cinematography: 9.0, rewatchValue: 9.4 },
        overview: {
            summary: 'Freshly released from prison, Dilli just wants to meet his 10-year-old daughter for the first time. Instead, he is forced to drive a truck full of poisoned policemen to a hospital while fending off a deadly cartel.',
            narrative: 'Unfolding entirely over a single night without songs or a romantic subplot, the film splits between Dilli\'s highway survival and a besieged police station defended by Constable Napoleon and college students.'
        },
        theme: {
            coreMessage: 'Redemption isn\'t about your past label—it\'s about who you choose to protect when everyone else falls.',
            characterArcs: 'Dilli earns dignity and fatherhood through grit, while rookie constable Napoleon steps up from terrified clerk to hero.',
            symbolism: [
                'The Biryani Bucket: Represents Dilli\'s simple, pure longing for a normal life.',
                'The Gatling Gun: The ultimate equalizer in a hopeless siege.'
            ],
            hiddenDetails: [
                'Zero songs in the entire runtime to preserve real-time urgency.',
                'First chapter of the Lokesh Cinematic Universe (LCU).'
            ]
        },
        music: {
            bgmMood: 'Tense, relentless nocturnal synth and pulsing percussion.',
            composerTouch: 'Sam C.S. carries the entire emotional and adrenaline weight without a single song.',
            songs: [
                'Dilli\'s Theme (Original Score) — Sam C.S.',
                'Night is Dark (Theme) — Sam C.S.',
                'Gatling Gun Rampage (BGM) — Sam C.S.'
            ],
            lyricHighlights: 'Purely instrumental score driven by tension, silence, and thunderous drops.'
        },
        catchy: {
            dialogues: [
                '10 varushama en ponnai paarkala sir.',
                'Life-la oru vaatiyum biryani saapidaama sethura koodadhu.'
            ],
            intervalClimax: 'The police station siege and Dilli\'s Gatling gun climax rampage.',
            theaterMoments: [
                'Dilli eating biryani in the lorry',
                'Napoleon\'s phone-guided defense',
                'The Gatling gun reveal at the station gate'
            ]
        },
        rewatchAndTrailer: {
            rewatchClues: [
                'Every radio call between Bejoy and Napoleon tracks real-time minutes across one night.',
                'Dilli\'s calm breathing before fights contrasts with the panicked cartel.'
            ],
            pauseMoments: [
                'Police station map & lockup positions.',
                'Truck dashboard & highway darkness framing.'
            ],
            trailerMusic: 'Night is Dark -> Dilli\'s Theme percussive rampage',
            trailerPacing: 'Clock-ticking nocturnal tension -> headlight flashes -> relentless Gatling-gun cut.',
            trailerBeats: [
                '0:00–0:30 (Hook): Dilli\'s daughter photo + "10 varushama en ponnai paarkala sir."',
                '0:30–1:00 (Siege): Poisoned cops in the lorry + besieged police station.',
                '1:00–1:30 (Climax Drop): Lorry headlights + Gatling gun spin-up + Kaithi title hit.'
            ],
            trailerShots: [
                'Dilli eating biryani in the dark truck cabin',
                'Torchlight fight in the forest',
                'Gatling gun muzzle flash lighting up the gate'
            ]
        }
    }
};

function getApiKey() {
    return (localStorage.getItem(STORAGE_KEY) || '').trim();
}

function updateApiStatusUI() {
    const key = getApiKey();
    const dot = document.getElementById('apiStatusDot');
    const text = document.getElementById('apiStatusText');
    if (key || serverKeyConfigured) {
        dot.className = 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse';
        text.textContent = 'Gemini AI Ready';
    } else {
        dot.className = 'w-2 h-2 rounded-full bg-amber-400';
        text.textContent = 'Demo Mode • Set Key';
    }
}

async function checkServerKeyStatus() {
    if (window.location.protocol === 'file:') return;
    try {
        const res = await fetch('/.netlify/functions/analyze', { method: 'GET' });
        if (!res.ok) return;
        const data = await res.json();
        serverKeyConfigured = Boolean(data?.configured);
        updateApiStatusUI();
    } catch {
        // Not running on Netlify Functions (e.g. local static server)
    }
}

function openApiKeyModal() {
    document.getElementById('apiKeyInput').value = getApiKey();
    document.getElementById('apiKeyModal').classList.remove('hidden');
}

function closeApiKeyModal() {
    document.getElementById('apiKeyModal').classList.add('hidden');
}

function saveApiKey() {
    const val = document.getElementById('apiKeyInput').value.trim();
    if (val) {
        localStorage.setItem(STORAGE_KEY, val);
    } else {
        localStorage.removeItem(STORAGE_KEY);
    }
    updateApiStatusUI();
    closeApiKeyModal();
}

function clearApiKey() {
    localStorage.removeItem(STORAGE_KEY);
    document.getElementById('apiKeyInput').value = '';
    updateApiStatusUI();
    closeApiKeyModal();
}

// Quick-pick sample helper
function quickPick(name, industry) {
    movieInput.value = name;
    industryFilter.value = industry;
    form.dispatchEvent(new Event('submit'));
}

function resetApp() {
    resultsSection.classList.add('hidden');
    loadingState.classList.add('hidden');
    errorBox.classList.add('hidden');
    demoNotice.classList.add('hidden');
    movieInput.value = '';
    movieInput.focus();
}

function showError(msg) {
    errorMessage.textContent = msg;
    errorBox.classList.remove('hidden');
    loadingState.classList.add('hidden');
}

function hideError() {
    errorBox.classList.add('hidden');
}

// Switch interactive tabs
function switchTab(tabId) {
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
    document.getElementById(`tab-${tabId}`).classList.remove('hidden');

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('tab-active');
        btn.classList.add('text-zinc-400');
    });

    const activeBtn = document.getElementById(`tabBtn-${tabId}`);
    activeBtn.classList.add('tab-active');
    activeBtn.classList.remove('text-zinc-400');
}

// Exponential backoff fetch wrapper
async function fetchWithRetry(url, options, retries = 2, delay = 1000) {
    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            const msg = errData?.error?.message || `HTTP error! status: ${response.status}`;
            throw new Error(msg);
        }
        return await response.json();
    } catch (err) {
        if (retries > 0) {
            await new Promise(res => setTimeout(res, delay));
            return fetchWithRetry(url, options, retries - 1, delay * 2);
        }
        throw err;
    }
}

// Form submit handler
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const movieName = movieInput.value.trim();
    if (!movieName) return;

    const apiKey = getApiKey();
    const normalized = movieName.toLowerCase();

    hideError();
    demoNotice.classList.add('hidden');

    // If neither local key nor Netlify server key is available, serve demo data if available
    if (!apiKey && !serverKeyConfigured) {
        const demoMatch = DEMO_MOVIES[normalized];
        if (demoMatch) {
            resultsSection.classList.add('hidden');
            loadingState.classList.remove('hidden');
            document.getElementById('loadingTitle').textContent = `Loading demo for "${demoMatch.title}"...`;
            setTimeout(() => {
                demoNotice.classList.remove('hidden');
                renderResults(demoMatch);
            }, 450);
            return;
        }
        showError('No Gemini API key set. Click "Demo Mode • Set Key" in the top bar to add your key, or try one of the quick picks (Vikram, Vada Chennai, Interstellar, Kaithi).');
        return;
    }

    const industry = industryFilter.value;
    const tone = toneFilter.value;

    resultsSection.classList.add('hidden');
    loadingState.classList.remove('hidden');
    analyzeBtn.disabled = true;
    analyzeBtn.classList.add('opacity-70');

    document.getElementById('loadingTitle').textContent = `Analyzing "${movieName}"...`;

    const promptText = `Analyze the movie "${movieName}" (Industry filter: ${industry}).
Write ALL descriptive text values strictly in this language/tone: ${tone}.
Provide a deep, accurate, cinema-lover-grade breakdown of the movie's theme, depth, plot (spoiler-free summary), music/BGM, catchy highlights, known OTT streaming platforms (keep platform names in English, e.g. Netflix, Amazon Prime Video, JioHotstar, Aha, Sun NXT, SonyLIV, ZEE5, Apple TV), and a practical Rewatch Radar + Fan Trailer Cut Sheet (with foreshadowing clues, pause-worthy cues, recommended edit BGM, pacing, 3-act trailer beats, and money shots/dialogue stingers).`;

    const payload = {
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: 'OBJECT',
                properties: {
                    title: { type: 'STRING' },
                    year: { type: 'STRING' },
                    industry: { type: 'STRING' },
                    genre: { type: 'STRING' },
                    director: { type: 'STRING' },
                    composer: { type: 'STRING' },
                    hook: { type: 'STRING' },
                    hashtags: { type: 'ARRAY', items: { type: 'STRING' } },
                    scores: {
                        type: 'OBJECT',
                        properties: {
                            overall: { type: 'NUMBER' },
                            storyDepth: { type: 'NUMBER' },
                            musicImpact: { type: 'NUMBER' },
                            cinematography: { type: 'NUMBER' },
                            rewatchValue: { type: 'NUMBER' }
                        },
                        required: ['overall', 'storyDepth', 'musicImpact', 'cinematography', 'rewatchValue']
                    },
                    overview: {
                        type: 'OBJECT',
                        properties: {
                            summary: { type: 'STRING' },
                            narrative: { type: 'STRING' }
                        },
                        required: ['summary', 'narrative']
                    },
                    theme: {
                        type: 'OBJECT',
                        properties: {
                            coreMessage: { type: 'STRING' },
                            characterArcs: { type: 'STRING' },
                            symbolism: { type: 'ARRAY', items: { type: 'STRING' } },
                            hiddenDetails: { type: 'ARRAY', items: { type: 'STRING' } }
                        },
                        required: ['coreMessage', 'characterArcs', 'symbolism', 'hiddenDetails']
                    },
                    music: {
                        type: 'OBJECT',
                        properties: {
                            bgmMood: { type: 'STRING' },
                            composerTouch: { type: 'STRING' },
                            songs: { type: 'ARRAY', items: { type: 'STRING' } },
                            lyricHighlights: { type: 'STRING' }
                        },
                        required: ['bgmMood', 'composerTouch', 'songs', 'lyricHighlights']
                    },
                    catchy: {
                        type: 'OBJECT',
                        properties: {
                            dialogues: { type: 'ARRAY', items: { type: 'STRING' } },
                            intervalClimax: { type: 'STRING' },
                            theaterMoments: { type: 'ARRAY', items: { type: 'STRING' } }
                        },
                        required: ['dialogues', 'intervalClimax', 'theaterMoments']
                    },
                    ott: {
                        type: 'OBJECT',
                        properties: {
                            platforms: { type: 'ARRAY', items: { type: 'STRING' } },
                            note: { type: 'STRING' }
                        },
                        required: ['platforms', 'note']
                    },
                    titleStyle: {
                        type: 'OBJECT',
                        properties: {
                            vibe: { type: 'STRING', description: 'One of: gangster, action, scifi, epic, romance, horror, classic' },
                            primaryColor: { type: 'STRING', description: 'Hex color matching the movie title logo' },
                            secondaryColor: { type: 'STRING', description: 'Hex accent color matching the movie title logo' }
                        },
                        required: ['vibe', 'primaryColor', 'secondaryColor']
                    },
                    rewatchAndTrailer: {
                        type: 'OBJECT',
                        properties: {
                            rewatchClues: { type: 'ARRAY', items: { type: 'STRING' } },
                            pauseMoments: { type: 'ARRAY', items: { type: 'STRING' } },
                            trailerMusic: { type: 'STRING' },
                            trailerPacing: { type: 'STRING' },
                            trailerBeats: { type: 'ARRAY', items: { type: 'STRING' } },
                            trailerShots: { type: 'ARRAY', items: { type: 'STRING' } }
                        },
                        required: ['rewatchClues', 'pauseMoments', 'trailerMusic', 'trailerPacing', 'trailerBeats', 'trailerShots']
                    }
                },
                required: ['title', 'year', 'industry', 'genre', 'director', 'composer', 'hook', 'hashtags', 'scores', 'overview', 'theme', 'music', 'catchy', 'ott', 'titleStyle', 'rewatchAndTrailer']
            }
        }
    };

    const useProxy = !apiKey && serverKeyConfigured;
    const targetUrl = useProxy
        ? '/.netlify/functions/analyze'
        : `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_ID}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const requestBody = useProxy ? JSON.stringify({ payload }) : JSON.stringify(payload);

    try {
        const result = await fetchWithRetry(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: requestBody
        });

        const jsonText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!jsonText) throw new Error('Empty response from AI. Please try again.');

        const data = JSON.parse(jsonText);
        renderResults(data);
    } catch (err) {
        console.error(err);
        showError(`Could not analyze the movie: ${err.message}`);
    } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.classList.remove('opacity-70');
    }
});

function renderResults(data) {
    loadingState.classList.add('hidden');
    resultsSection.classList.remove('hidden');

    // 1) Hero Card
    const titleEl = document.getElementById('resTitle');
    titleEl.textContent = data.title || 'Unknown Title';
    applyMovieTitleStyle(titleEl, data);
    document.getElementById('resYear').textContent = data.year || '—';
    document.getElementById('resIndustry').textContent = data.industry || 'Cinema';
    document.getElementById('resGenre').textContent = data.genre || 'Drama';
    document.getElementById('resDirector').textContent = data.director || '—';
    document.getElementById('resComposer').textContent = data.composer || '—';
    document.getElementById('resHook').textContent = `"${data.hook || ''}"`;
    document.getElementById('resOverallScore').textContent = Number(data.scores?.overall || 0).toFixed(1);

    // Load movie poster from Wikipedia (free, no API key required)
    loadMoviePoster(data.title, data.year);

    const tagsEl = document.getElementById('resTags');
    tagsEl.innerHTML = '';
    (data.hashtags || []).forEach(tag => {
        const formatted = tag.startsWith('#') ? tag : `#${tag}`;
        const span = document.createElement('span');
        span.className = 'text-xs px-2.5 py-0.5 rounded-sm bg-white/10 text-zinc-200 border border-white/10 font-medium';
        span.textContent = formatted;
        tagsEl.appendChild(span);
    });

    // OTT Watch Links & Trailer
    renderOttLinks(data.title, data.ott, data.year);

    // 2) Vibe Meter Progress Bars (animate from 0)
    const s = data.scores || {};
    const setBar = (textId, barId, val) => {
        const clamped = Math.max(0, Math.min(10, Number(val || 0)));
        document.getElementById(textId).textContent = `${clamped}/10`;
        const bar = document.getElementById(barId);
        bar.style.width = '0%';
        setTimeout(() => { bar.style.width = `${clamped * 10}%`; }, 80);
    };
    setBar('scoreDepthText', 'barDepth', s.storyDepth);
    setBar('scoreMusicText', 'barMusic', s.musicImpact);
    setBar('scoreCinemaText', 'barCinema', s.cinematography);
    setBar('scoreRewatchText', 'barRewatch', s.rewatchValue);

    // 3) Tab 1: Overview
    document.getElementById('resSummary').textContent = data.overview?.summary || '';
    document.getElementById('resNarrative').textContent = data.overview?.narrative || '';

    // Tab 2: Theme & Depth
    document.getElementById('resCoreMessage').textContent = data.theme?.coreMessage || '';
    document.getElementById('resCharacterArcs').textContent = data.theme?.characterArcs || '';
    populateList('resSymbolism', data.theme?.symbolism || []);
    populateList('resHiddenDetails', data.theme?.hiddenDetails || []);

    // Tab 3: Music & Songs
    document.getElementById('resBgmMood').textContent = data.music?.bgmMood || '';
    document.getElementById('resComposerTouch').textContent = data.music?.composerTouch || '';
    document.getElementById('resLyrics').textContent = data.music?.lyricHighlights || '';
    const songsEl = document.getElementById('resSongs');
    songsEl.innerHTML = '';
    (data.music?.songs || []).forEach(song => {
        const div = document.createElement('div');
        div.className = 'flex items-center gap-3 bg-[#181818] px-4 py-2.5 rounded-lg border border-white/5 text-sm text-zinc-200';
        div.innerHTML = `<span class="w-2 h-2 rounded-full bg-[#FACC15] shrink-0"></span><span>${escapeHtml(song)}</span>`;
        songsEl.appendChild(div);
    });

    // Tab 4: Catchy Elements
    const dialoguesEl = document.getElementById('resDialogues');
    dialoguesEl.innerHTML = '';
    (data.catchy?.dialogues || []).forEach(d => {
        const card = document.createElement('div');
        card.className = 'bg-[#181818] p-4 rounded-lg border-l-2 border-[#FACC15] text-sm text-zinc-100 italic';
        card.textContent = `"${d}"`;
        dialoguesEl.appendChild(card);
    });
    document.getElementById('resIntervalClimax').textContent = data.catchy?.intervalClimax || '';
    populateList('resTheaterMoments', data.catchy?.theaterMoments || []);

    // Tab 5: Rewatch & Trailer Cut
    const rt = data.rewatchAndTrailer || {};
    populateList('resRewatchClues', rt.rewatchClues || []);
    populateList('resPauseMoments', rt.pauseMoments || []);
    document.getElementById('resTrailerMusic').textContent = rt.trailerMusic || '';
    document.getElementById('resTrailerPacing').textContent = rt.trailerPacing || '';
    populateList('resTrailerShots', rt.trailerShots || []);

    const beatsEl = document.getElementById('resTrailerBeats');
    beatsEl.innerHTML = '';
    (rt.trailerBeats || []).forEach(beat => {
        const div = document.createElement('div');
        div.className = 'bg-[#111111] px-3.5 py-2.5 rounded-md border-l-2 border-[#FACC15] text-sm text-zinc-200';
        div.textContent = beat;
        beatsEl.appendChild(div);
    });

    window.__lastTrailerSheet = [
        `=== ${data.title || 'Movie'} — REWATCH & TRAILER CUT SHEET ===`,
        `Recommended BGM: ${rt.trailerMusic || '-'}`,
        `Pacing: ${rt.trailerPacing || '-'}`,
        '',
        '3-ACT TRAILER BEATS:',
        ...(rt.trailerBeats || []).map(b => `- ${b}`),
        '',
        'MONEY SHOTS & STINGERS:',
        ...(rt.trailerShots || []).map(s => `- ${s}`),
        '',
        'REWATCH FORESHADOWING:',
        ...(rt.rewatchClues || []).map(c => `- ${c}`)
    ].join('\n');

    // Default to overview tab
    switchTab('overview');
    lucide.createIcons();
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function populateList(elementId, items) {
    const el = document.getElementById(elementId);
    el.innerHTML = '';
    items.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        el.appendChild(li);
    });
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

async function fetchWikiPoster(query, movieTitle) {
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=5&prop=pageimages&piprop=thumbnail&pithumbsize=600&pilicense=any&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
    const lowerTitle = (movieTitle || '').toLowerCase();
    const exactFilm = pages.find(p => p.thumbnail?.source && p.title?.toLowerCase().includes(lowerTitle));
    const withImage = exactFilm || pages.find(p => p.thumbnail?.source);
    return withImage?.thumbnail?.source || null;
}

async function loadMoviePoster(title, year) {
    const imgEl = document.getElementById('resPoster');
    const fallbackEl = document.getElementById('resPosterFallback');
    const fallbackTitleEl = document.getElementById('resPosterFallbackTitle');

    imgEl.classList.add('hidden');
    imgEl.src = '';
    fallbackEl.classList.remove('hidden');
    fallbackTitleEl.textContent = title || 'Movie Poster';

    if (!title) return;

    try {
        const cleanYear = year && year !== '—' ? year : '';
        let posterUrl = await fetchWikiPoster(`${title} ${cleanYear} film`.trim(), title);
        if (!posterUrl) {
            posterUrl = await fetchWikiPoster(`${title} film`, title);
        }
        if (posterUrl) {
            imgEl.onload = () => {
                imgEl.classList.remove('hidden');
                fallbackEl.classList.add('hidden');
            };
            imgEl.onerror = () => {
                imgEl.classList.add('hidden');
                fallbackEl.classList.remove('hidden');
            };
            imgEl.src = posterUrl;
            imgEl.alt = `${title} Poster`;
        }
    } catch (err) {
        console.warn('Poster lookup failed:', err);
    }
}

function getOttSearchUrl(platform, movieTitle) {
    const q = encodeURIComponent(movieTitle || '');
    const p = (platform || '').toLowerCase();
    if (p.includes('netflix')) return `https://www.netflix.com/search?q=${q}`;
    if (p.includes('prime') || p.includes('amazon')) return `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${q}`;
    if (p.includes('hotstar') || p.includes('jio')) return `https://www.hotstar.com/in/explore?search_query=${q}`;
    if (p.includes('aha')) return `https://www.aha.video/search?q=${q}`;
    if (p.includes('sun')) return `https://www.sunnxt.com/search?q=${q}`;
    if (p.includes('sony')) return `https://www.sonyliv.com/search?q=${q}`;
    if (p.includes('zee')) return `https://www.zee5.com/search?q=${q}`;
    if (p.includes('apple')) return `https://tv.apple.com/search?term=${q}`;
    if (p.includes('youtube')) return `https://www.youtube.com/results?search_query=${q}+full+movie`;
    return `https://www.justwatch.com/in/search?q=${q}`;
}

function renderOttLinks(movieTitle, ott, year) {
    const container = document.getElementById('resOttContainer');
    container.innerHTML = '';

    const cleanYear = year && year !== '—' ? ` ${year}` : '';

    const streamBtn = document.createElement('button');
    streamBtn.type = 'button';
    streamBtn.onclick = () => openStreamModal(movieTitle, ott, year);
    streamBtn.className = 'text-xs px-4 py-2 rounded-md bg-[#FACC15] hover:bg-[#EAB308] text-black font-extrabold inline-flex items-center gap-1.5 transition shadow-md cursor-pointer';
    streamBtn.innerHTML = `<i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i><span>Stream Now</span>`;
    container.appendChild(streamBtn);

    const trailerBtn = document.createElement('a');
    trailerBtn.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${movieTitle || ''}${cleanYear} official trailer`)}`;
    trailerBtn.target = '_blank';
    trailerBtn.rel = 'noopener noreferrer';
    trailerBtn.className = 'text-xs px-4 py-2 rounded-md bg-white hover:bg-zinc-200 text-black font-bold inline-flex items-center gap-1.5 transition shadow-md';
    trailerBtn.innerHTML = `<i data-lucide="youtube" class="w-3.5 h-3.5"></i><span>Watch Trailer</span>`;
    container.appendChild(trailerBtn);

    const label = document.createElement('span');
    label.className = 'text-xs text-zinc-400 font-medium flex items-center gap-1.5 ml-1';
    label.innerHTML = `<i data-lucide="tv" class="w-3.5 h-3.5 text-[#FACC15]"></i> Watch on:`;
    container.appendChild(label);

    const platforms = ott?.platforms || [];
    platforms.forEach(platform => {
        const a = document.createElement('a');
        a.href = getOttSearchUrl(platform, movieTitle);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'text-xs px-3 py-2 rounded-md bg-white/15 hover:bg-white/25 text-white border border-white/15 font-semibold inline-flex items-center gap-1.5 transition';
        a.innerHTML = `<span>${escapeHtml(platform)}</span><i data-lucide="external-link" class="w-3 h-3 opacity-70"></i>`;
        container.appendChild(a);
    });

    const justWatch = document.createElement('a');
    justWatch.href = `https://www.justwatch.com/in/search?q=${encodeURIComponent(movieTitle || '')}`;
    justWatch.target = '_blank';
    justWatch.rel = 'noopener noreferrer';
    justWatch.className = 'text-xs px-3 py-2 rounded-md bg-white/5 hover:bg-white/15 text-zinc-300 border border-white/10 font-medium inline-flex items-center gap-1.5 transition';
    justWatch.innerHTML = `<span>Check JustWatch</span><i data-lucide="external-link" class="w-3 h-3 opacity-70"></i>`;
    container.appendChild(justWatch);
}

function openStreamModal(movieTitle, ott, year) {
    document.getElementById('streamModalTitle').textContent = movieTitle || 'Movie';
    const platformsEl = document.getElementById('streamModalPlatforms');
    const moreEl = document.getElementById('streamModalMore');
    platformsEl.innerHTML = '';
    moreEl.innerHTML = '';

    const platforms = ott?.platforms || [];
    if (platforms.length === 0) {
        platformsEl.innerHTML = '<p class="text-xs text-zinc-400 col-span-2">No specific OTT detected — check the streaming links below.</p>';
    } else {
        platforms.forEach(platform => {
            const a = document.createElement('a');
            a.href = getOttSearchUrl(platform, movieTitle);
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.className = 'flex items-center justify-between px-4 py-3 rounded-lg bg-[#181818] hover:bg-[#222222] border border-yellow-400/25 text-sm font-semibold text-white transition';
            a.innerHTML = `<span class="flex items-center gap-2"><span class="w-2 h-2 rounded-full bg-[#FACC15]"></span>${escapeHtml(platform)}</span><i data-lucide="external-link" class="w-4 h-4 text-[#FACC15]"></i>`;
            platformsEl.appendChild(a);
        });
    }

    const q = encodeURIComponent(movieTitle || '');
    const qYear = encodeURIComponent(`${movieTitle || ''}${year && year !== '—' ? ' ' + year : ''}`);
    const moreLinks = [
        { name: 'YouTube Movies / Free', url: `https://www.youtube.com/results?search_query=${qYear}+full+movie` },
        { name: 'MX Player', url: `https://www.mxplayer.in/search?q=${q}` },
        { name: 'JustWatch (All OTTs)', url: `https://www.justwatch.com/in/search?q=${q}` },
        { name: 'Google Watch Now', url: `https://www.google.com/search?q=watch+${qYear}+online` }
    ];

    moreLinks.forEach(item => {
        const a = document.createElement('a');
        a.href = item.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'flex items-center justify-between px-4 py-2.5 rounded-lg bg-[#181818] hover:bg-[#222222] border border-white/10 text-xs font-medium text-zinc-200 transition';
        a.innerHTML = `<span>${escapeHtml(item.name)}</span><i data-lucide="external-link" class="w-3.5 h-3.5 text-zinc-400"></i>`;
        moreEl.appendChild(a);
    });

    document.getElementById('streamModal').classList.remove('hidden');
    lucide.createIcons();
}

function closeStreamModal() {
    document.getElementById('streamModal').classList.add('hidden');
}

function applyMovieTitleStyle(el, data) {
    const vibe = (data.titleStyle?.vibe || data.genre || '').toLowerCase();
    const pColor = data.titleStyle?.primaryColor || '#fbbf24';
    const sColor = data.titleStyle?.secondaryColor || '#ea580c';

    // Pick font family & letter-spacing matching the movie's title card vibe
    let fontFamily = "'Cinzel', 'Noto Sans Tamil', serif";
    let letterSpacing = '0.03em';
    let textTransform = 'uppercase';

    if (vibe.includes('gangster') || vibe.includes('crime')) {
        fontFamily = "'Bebas Neue', 'Noto Sans Tamil', sans-serif";
        letterSpacing = '0.08em';
    } else if (vibe.includes('action') || vibe.includes('thriller') || vibe.includes('war')) {
        fontFamily = "'Black Ops One', 'Noto Sans Tamil', sans-serif";
        letterSpacing = '0.05em';
    } else if (vibe.includes('sci') || vibe.includes('cyber') || vibe.includes('space')) {
        fontFamily = "'Orbitron', 'Noto Sans Tamil', sans-serif";
        letterSpacing = '0.12em';
    } else if (vibe.includes('epic') || vibe.includes('history') || vibe.includes('myth')) {
        fontFamily = "'Cinzel Decorative', 'Noto Sans Tamil', serif";
        letterSpacing = '0.06em';
    } else if (vibe.includes('rom') || vibe.includes('love') || vibe.includes('drama') || vibe.includes('classic')) {
        fontFamily = "'Playfair Display', 'Noto Sans Tamil', serif";
        letterSpacing = '0.01em';
        textTransform = 'none';
    }

    el.style.fontFamily = fontFamily;
    el.style.letterSpacing = letterSpacing;
    el.style.textTransform = textTransform;
    el.style.backgroundImage = `linear-gradient(135deg, ${pColor}, ${sColor})`;
    el.style.webkitBackgroundClip = 'text';
    el.style.backgroundClip = 'text';
    el.style.color = 'transparent';
    el.style.filter = `drop-shadow(0 4px 18px ${sColor}55)`;
}

function copyTrailerSheet() {
    if (!window.__lastTrailerSheet) return;
    navigator.clipboard.writeText(window.__lastTrailerSheet).then(() => {
        const textEl = document.getElementById('copyCutBtnText');
        textEl.textContent = 'Copied!';
        setTimeout(() => { textEl.textContent = 'Copy Cut Sheet'; }, 1800);
    }).catch(() => {});
}

// Initialize status badge on load
updateApiStatusUI();
checkServerKeyStatus();
