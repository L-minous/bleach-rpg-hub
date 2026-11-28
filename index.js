/**
 * Bleach RPG Hub — Mobile-First SillyTavern Third-Party Extension
 * Designed for Android Chrome (360px–430px viewports) on latest SillyTavern.
 *
 * All data persists in extension_settings["bleach_rpg_hub"].
 * Uses SillyTavern.getContext() with safe fallbacks across ST versions.
 */

const MODULE_NAME = 'bleach_rpg_hub';
const PROMPT_KEY = 'bleach_rpg_hub_context';
const MAX_AVATAR_PX = 128;
const AVATAR_JPEG_QUALITY = 0.78;
const SOFT_SETTINGS_WARN_BYTES = 550 * 1024; // ~550 KB soft advisory for settings.json payload

// ============================================================================
// 1. STATIC DATA & DEFAULTS (STATS, REALMS, SUB-LOCATIONS, RACES)
// ============================================================================

const STAT_DEFINITIONS = [
    { key: 'Reiatsu', label: 'Reiatsu', color: '#38bdf8' },
    { key: 'Strength', label: 'Strength', color: '#f97316' },
    { key: 'Speed', label: 'Speed', color: '#eab308' },
    { key: 'Kido', label: 'Kido', color: '#a855f7' },
    { key: 'Zanjutsu', label: 'Zanjutsu', color: '#ef4444' },
    { key: 'Hakuda', label: 'Hakuda', color: '#f43f5e' },
    { key: 'Hohō', label: 'Hohō', color: '#2dd4bf' },
    { key: 'Defense', label: 'Defense', color: '#60a5fa' },
];

const BUILTIN_RACES = {
    soul_reaper: {
        id: 'soul_reaper',
        name: 'Soul Reaper (Shinigami)',
        stages: ['Student', 'Unseated', 'Seated Officer', 'Lieutenant', 'Captain'],
    },
    hollow: {
        id: 'hollow',
        name: 'Hollow',
        stages: ['Gillian / Fishbone', 'Adjuchas', 'Vasto Lorde', 'Arrancar'],
    },
    human: {
        id: 'human',
        name: 'Human',
        stages: ['Spiritually Unaware', 'Spiritually Aware', 'Spirit Medium', 'Awakened Soul'],
    },
    quincy: {
        id: 'quincy',
        name: 'Quincy',
        stages: ['Initiate', 'Marksman', 'Soldat', 'Sternritter', 'Schutzstaffel'],
    },
    fullbringer: {
        id: 'fullbringer',
        name: 'Fullbringer',
        stages: ['Latent', 'Incomplete Fullbring', 'Completed Fullbring', 'Mastered Fullbring'],
    },
    visored: {
        id: 'visored',
        name: 'Visored',
        stages: ['Dormant Hollow', 'Inner Struggle', 'Masked', 'Hollow Mastery', 'Resurrección Hybrid'],
    },
    custom: {
        id: 'custom',
        name: 'Custom Race',
        stages: ['Stage 1', 'Stage 2', 'Stage 3'],
    },
};

const REALMS = [
    {
        id: 'seireitei',
        name: 'Seireitei',
        subtitle: 'Walled City of the Gotei 13',
        accent: '#38bdf8',
        worldNode: { x: 180, y: 120 },
        mapStyle: 'seireitei',
        locations: [
            { id: 'div_1', name: '1st Division Barracks', x: 180, y: 82, desc: 'Headquarters of the Captain-Commander and the elite command unit of the Gotei 13.' },
            { id: 'div_2', name: '2nd Division Barracks', x: 222, y: 92, desc: 'Base of the Onmitsukidō (Stealth Force), focused on espionage, reconnaissance, and rapid strikes.' },
            { id: 'div_3', name: '3rd Division Barracks', x: 256, y: 118, desc: 'Support and defense barracks marked by solemn discipline and vigilance.' },
            { id: 'div_4', name: '4th Division Barracks', x: 274, y: 158, desc: 'The medical and relief headquarters where injured Soul Reapers receive Kaido healing.' },
            { id: 'div_5', name: '5th Division Barracks', x: 272, y: 202, desc: 'Balanced Kido and combat division barracks near the southern avenues.' },
            { id: 'div_6', name: '6th Division Barracks', x: 248, y: 240, desc: 'Disciplined division led by noble tradition, enforcing Soul Society law and protocol.' },
            { id: 'div_7', name: '7th Division Barracks', x: 208, y: 266, desc: 'Stalwart front-line barracks honoring loyalty, courage, and defensive fortitude.' },
            { id: 'div_8', name: '8th Division Barracks', x: 158, y: 268, desc: 'Easygoing yet lethal veteran division quarters lined with quiet courtyards.' },
            { id: 'div_9', name: '9th Division Barracks', x: 114, y: 246, desc: 'Security division protecting Seireitei and publishing the Seireitei Communication.' },
            { id: 'div_10', name: '10th Division Barracks', x: 90, y: 208, desc: 'High-tempo investigative and patrol division handling emergencies across realms.' },
            { id: 'div_11', name: '11th Division Barracks', x: 86, y: 162, desc: 'Fierce direct-combat division where Zanjutsu and raw battle prowess reign supreme.' },
            { id: 'div_12', name: '12th Division Barracks (SRDI)', x: 102, y: 120, desc: 'Home of the Shinigami Research and Development Institute, monitoring spirit particles and portals.' },
            { id: 'div_13', name: '13th Division Barracks', x: 136, y: 92, desc: 'Division overseeing Karakura Town patrols and spiritual balance in the Human World.' },
            { id: 'senzaikyu', name: 'Senzaikyu', x: 180, y: 138, desc: 'The tall white Tower of Penitence reinforced with Sekkiseki stone that suppresses Reiatsu.' },
            { id: 'sokyoku_hill', name: 'Sokyoku Hill', x: 180, y: 184, desc: 'A towering cliffside plateau overlooking Seireitei, site of historic executions and duels.' },
            { id: 'central_46', name: 'Central 46 Chambers', x: 180, y: 226, desc: 'Restricted underground judicial complex where Soul Society laws and verdicts are issued.' },
        ],
    },
    {
        id: 'rukongai',
        name: 'Rukongai (Soul Society)',
        subtitle: 'Outer Districts 1–80',
        accent: '#60a5fa',
        worldNode: { x: 278, y: 155 },
        mapStyle: 'rukongai',
        locations: [
            { id: 'ruk_1_20', name: 'Inner Districts (1–20)', x: 180, y: 112, desc: 'Peaceful inner towns such as Junrinan (#1) with clean streets, markets, and low crime.' },
            { id: 'ruk_21_40', name: 'Mid-North & East Districts (21–40)', x: 256, y: 165, desc: 'Busy outer districts where traveling merchants, artisans, and wandering souls settle.' },
            { id: 'ruk_41_60', name: 'Mid-South & West Districts (41–60)', x: 108, y: 195, desc: 'Impoverished districts with scarce food, ragged alleys, and strained order.' },
            { id: 'ruk_61_75', name: 'Outer Frontier Districts (61–75)', x: 235, y: 245, desc: 'Harsh, largely unpoliced borderlands where only resourceful or spiritually strong souls survive.' },
            { id: 'ruk_76_80', name: 'Lawless Districts (76–80: Zaraki & Kusajishi)', x: 120, y: 268, desc: 'The most dangerous fringes of Soul Society, infamous for ruthless brawlers and stray blades.' },
            { id: 'seireitei_gates', name: 'Four Great Gates Approach', x: 180, y: 180, desc: 'The massive Sekkiseki barrier walls and gates guarded by giant gatekeepers dividing Rukongai from Seireitei.' },
        ],
    },
    {
        id: 'hueco_mundo',
        name: 'Hueco Mundo',
        subtitle: 'White Sands & Eternal Night',
        accent: '#e2e8f0',
        worldNode: { x: 92, y: 215 },
        mapStyle: 'hueco_mundo',
        locations: [
            { id: 'las_noches', name: 'Las Noches', x: 180, y: 124, desc: 'Colossal white dome fortress rising from the dunes, housing the throne halls and Espada quarters.' },
            { id: 'desert', name: 'White Sands Desert', x: 92, y: 175, desc: 'Endless expanse of chalk-white quartz dunes and petrified trees under a permanent crescent moon.' },
            { id: 'forest_of_menos', name: 'Forest of Menos', x: 180, y: 252, desc: 'Subterranean cavern beneath the sand where Gillian and Adjuchas roam among towering white roots.' },
            { id: 'tres_cifras', name: 'Tres Cifras Nest', x: 274, y: 172, desc: 'Desolate inner sector of Las Noches inhabited by demoted Privaron Espada.' },
            { id: 'garganta_rift', name: 'Garganta Dimensional Rift', x: 258, y: 248, desc: 'An unstable tear in the dark void connecting Hueco Mundo to the Human World and Soul Society.' },
        ],
    },
    {
        id: 'royal_realm',
        name: "Soul King's Palace (Royal Realm)",
        subtitle: 'Realm of the Zero Division',
        accent: '#f59e0b',
        worldNode: { x: 180, y: 42 },
        mapStyle: 'royal_realm',
        locations: [
            { id: 'royal_hall', name: 'Main Royal Palace', x: 180, y: 176, desc: 'The sacred center suspended in dense Reishi skies, housing the linchpin of all realms.' },
            { id: 'tenchuren', name: "Tenchūren (Kirinji's Hot Springs)", x: 180, y: 84, desc: 'Floating city containing restorative blood and bone springs that purge corruption and heal wounds.' },
            { id: 'gaoden', name: "Gaōden (Hikifune's Palace)", x: 272, y: 148, desc: 'Lush banquet estate where spiritual meals dramatically replenish and elevate Reiatsu.' },
            { id: 'hooden', name: "Hōōden (Ōetsu's Forge)", x: 238, y: 256, desc: 'The creator of Zanpakutō’s cliffside forge filled with Asauchi and blazing spiritual steel.' },
            { id: 'riden', name: "Riden (Senjumaru's Loom)", x: 122, y: 256, desc: 'Serene floating pavilion where Oken-grade spiritual garments and protective weaves are crafted.' },
            { id: 'ichibe_sanctum', name: "Ichibē's Sanctum", x: 88, y: 148, desc: 'Ancient ink-washed temple of the Monk Who Calls the Real Name, echoing with primordial power.' },
        ],
    },
    {
        id: 'hell',
        name: 'Hell (Jigoku)',
        subtitle: 'Abyss of the Condemned',
        accent: '#ef4444',
        worldNode: { x: 268, y: 248 },
        mapStyle: 'hell',
        locations: [
            { id: 'hell_gate', name: 'Gates of Hell', x: 180, y: 84, desc: 'Monumental skeletal doors that swing open only to drag irredeemable souls into judgment.' },
            { id: 'hell_cubes', name: 'First Layer: Shifting Cubes', x: 112, y: 148, desc: 'Floating obsidian-like monoliths drifting above an abyss patrolled by Kushānada guardians.' },
            { id: 'hell_pond', name: 'Second Layer: Crimson Pond', x: 248, y: 172, desc: 'A toxic blood-red expanse dotted with pale bone lotuses and suffocating spiritual pressure.' },
            { id: 'hell_ravine', name: 'Third Layer: Acidic Ravine', x: 124, y: 226, desc: 'Jagged chasms bathed in searing yellow haze where spiritual flesh is endlessly eroded.' },
            { id: 'punishment_realms', name: 'Deep Punishment Realms', x: 180, y: 278, desc: 'The deepest strata bound in unbreakable chains, radiating ominous Reiatsu from ancient captives.' },
        ],
    },
    {
        id: 'human_world',
        name: 'Human World (Karakura Town)',
        subtitle: 'High-Reishi Mortal Town',
        accent: '#22c55e',
        worldNode: { x: 96, y: 112 },
        mapStyle: 'human_world',
        locations: [
            { id: 'urahara_shop', name: 'Urahara Shop', x: 108, y: 118, desc: 'Unassuming candy shop hiding a massive subterranean training arena and Senkaimon gateway.' },
            { id: 'karakura_high', name: 'Karakura High School', x: 248, y: 114, desc: 'Local high school frequented by spiritually aware youths and occasional undercover Soul Reapers.' },
            { id: 'kurosaki_clinic', name: 'Kurosaki Clinic', x: 116, y: 204, desc: 'Small neighborhood medical clinic on a quiet street with faint lingering spiritual pressure.' },
            { id: 'karakura_riverbank', name: 'Karakura Riverbank', x: 196, y: 196, desc: 'Wide concrete embankments and bridges where Hollows frequently manifest after dusk.' },
            { id: 'warehouse_district', name: 'Abandoned Warehouse District', x: 264, y: 256, desc: 'Secluded industrial lots ideal for covert clashes away from mortal eyes.' },
            { id: 'karakura_plaza', name: 'Karakura Central Plaza', x: 162, y: 266, desc: 'Bustling commercial center and transit hub filled with crowds of spiritually unaware humans.' },
        ],
    },
];

const DEFAULT_SETTINGS = {
    stats: {
        Reiatsu: 35,
        Strength: 30,
        Speed: 30,
        Kido: 20,
        Zanjutsu: 35,
        Hakuda: 25,
        'Hohō': 30,
        Defense: 25,
    },
    worldRules: [
        '- Respect spiritual pressure (Reiatsu) scaling: higher Reiatsu gaps create tangible pressure and make lower-tier attacks harder to land.',
        '- Rank limits apply: Unseated and Seated Officers cannot casually use Bankai; Lieutenant-class releases require training and stamina.',
        '- Combat carries real risk: lethal wounds require 4th Division Kaido, Orihime-tier healing, or immediate retreat; no instant plot-armor recoveries.',
        '- Travel between realms (Senkaimon, Garganta, Oken) requires an appropriate method and triggers local faction awareness.',
    ].join('\n'),
    currentLocation: {
        realmId: 'seireitei',
        realmName: 'Seireitei',
        locationId: 'div_13',
        locationName: '13th Division Barracks',
    },
    cast: [],
    progression: {
        raceId: 'soul_reaper',
        stageIndex: 1,
        stagePercent: 25,
        customRaceName: 'Hybrid Soul',
        customStages: ['Awakening', 'Tempered', 'Ascendant', 'Transcendent'],
    },
};

const COLOR_PRESETS = [
    '#38bdf8', '#f97316', '#ef4444', '#a855f7',
    '#22c55e', '#eab308', '#ec4899', '#e2e8f0',
];

// ============================================================================
// 2. RUNTIME UI STATE & SILLYTAVERN API BRIDGE
// ============================================================================

const uiState = {
    isOpen: false,
    activeTab: 'system', // 'system' | 'world' | 'cast' | 'progression'
    worldView: {
        level: 'overview', // 'overview' | 'realm' | 'location'
        realmId: null,
        locationId: null,
    },
    castView: {
        mode: 'list', // 'list' | 'profile' | 'edit'
        selectedId: null,
        deleteArmedId: null,
    },
    worldInfoList: [],
    selectedLorebook: '',
    scanState: {
        running: false,
        cancelRequested: false,
        current: 0,
        total: 0,
        label: '',
    },
};

// WeakMap preserves clean SillyTavern rendered HTML per .mes_text node
// so re-formatting on Cast color/avatar changes never mutates saved chat data.
const originalMesHtmlMap = new WeakMap();
let cachedWorldInfoModule = null;
let promptApiWarned = false;

function getSTContext() {
    if (typeof SillyTavern !== 'undefined' && typeof SillyTavern.getContext === 'function') {
        return SillyTavern.getContext();
    }
    return {};
}

function getExtensionSettingsRoot() {
    const ctx = getSTContext();
    return ctx.extensionSettings || ctx.extension_settings || null;
}

function cloneDeep(obj) {
    return JSON.parse(JSON.stringify(obj));
}

function getSettings() {
    const root = getExtensionSettingsRoot();
    if (!root) {
        // Fallback in-memory container if accessed before ST finishes boot
        if (!window.__bleachRpgHubFallbackSettings) {
            window.__bleachRpgHubFallbackSettings = cloneDeep(DEFAULT_SETTINGS);
        }
        return window.__bleachRpgHubFallbackSettings;
    }

    if (!root[MODULE_NAME] || typeof root[MODULE_NAME] !== 'object') {
        root[MODULE_NAME] = cloneDeep(DEFAULT_SETTINGS);
    }

    const s = root[MODULE_NAME];
    if (!s.stats || typeof s.stats !== 'object') s.stats = cloneDeep(DEFAULT_SETTINGS.stats);
    for (const def of STAT_DEFINITIONS) {
        if (typeof s.stats[def.key] !== 'number' || Number.isNaN(s.stats[def.key])) {
            s.stats[def.key] = DEFAULT_SETTINGS.stats[def.key];
        }
    }
    if (typeof s.worldRules !== 'string') s.worldRules = DEFAULT_SETTINGS.worldRules;
    if (!s.currentLocation || typeof s.currentLocation !== 'object') {
        s.currentLocation = cloneDeep(DEFAULT_SETTINGS.currentLocation);
    }
    if (!Array.isArray(s.cast)) s.cast = [];
    if (!s.progression || typeof s.progression !== 'object') {
        s.progression = cloneDeep(DEFAULT_SETTINGS.progression);
    }
    if (!Array.isArray(s.progression.customStages) || s.progression.customStages.length === 0) {
        s.progression.customStages = [...DEFAULT_SETTINGS.progression.customStages];
    }
    if (typeof s.progression.customRaceName !== 'string') {
        s.progression.customRaceName = DEFAULT_SETTINGS.progression.customRaceName;
    }
    if (typeof s.progression.stagePercent !== 'number') {
        s.progression.stagePercent = 0;
    }

    return s;
}

function saveSettings() {
    try {
        const ctx = getSTContext();
        if (typeof ctx.saveSettingsDebounced === 'function') {
            ctx.saveSettingsDebounced();
        }
        syncExtensionPrompt();
    } catch (err) {
        console.error('[Bleach RPG Hub] Failed to save settings:', err);
        notify('error', 'Failed to save Bleach RPG Hub settings.');
    }
}

function notify(type, message) {
    try {
        if (typeof window.toastr !== 'undefined' && typeof window.toastr[type] === 'function') {
            window.toastr[type](message, 'Bleach RPG Hub');
            return;
        }
    } catch (e) {
        // Fall through to inline toast
    }
    showFallbackToast(type, message);
}

function showFallbackToast(type, message) {
    let container = document.getElementById('brh-toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'brh-toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `brh-toast brh-toast-${type || 'info'}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3400);
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getActiveRaceInfo(progression) {
    if (progression.raceId === 'custom') {
        const stages = (progression.customStages || []).map(s => s.trim()).filter(Boolean);
        return {
            id: 'custom',
            name: (progression.customRaceName || 'Custom Race').trim() || 'Custom Race',
            stages: stages.length ? stages : ['Stage 1'],
        };
    }
    return BUILTIN_RACES[progression.raceId] || BUILTIN_RACES.soul_reaper;
}

/**
 * Builds and injects the complete RPG state into SillyTavern's prompt pipeline
 * using setExtensionPrompt().
 */
function buildExtensionPromptText() {
    const s = getSettings();
    const ctx = getSTContext();
    const userName = ctx.name1 || '{{user}}';
    const race = getActiveRaceInfo(s.progression);
    const clampedIdx = Math.max(0, Math.min(s.progression.stageIndex || 0, race.stages.length - 1));
    const currentStage = race.stages[clampedIdx] || race.stages[0];
    const nextStage = race.stages[clampedIdx + 1] || 'Peak / Mastered';
    const pct = Math.max(0, Math.min(100, Math.round(s.progression.stagePercent || 0)));

    const statsLine = STAT_DEFINITIONS
        .map(d => `${d.label}: ${s.stats[d.key]}`)
        .join(' | ');

    const loc = s.currentLocation || DEFAULT_SETTINGS.currentLocation;
    const castNames = s.cast.map(c => c.name).filter(Boolean);

    const lines = [
        '[Bleach RPG Hub — Active State (Follow Strictly)]',
        `Player (${userName}) Race & Progression: ${race.name} — Stage ${clampedIdx + 1}/${race.stages.length}: ${currentStage} (${pct}% toward ${nextStage})`,
        `Player Stats (0-100 scale): ${statsLine}`,
        `Current Location: ${loc.locationName}, ${loc.realmName}`,
    ];

    if (s.worldRules && s.worldRules.trim()) {
        lines.push('World Rules:\n' + s.worldRules.trim());
    }

    lines.push(
        'Cast Dialogue Format Rule: Whenever any cast character speaks dialogue, ALWAYS format their spoken line on its own line as Name: "Dialogue text."'
    );
    if (castNames.length > 0) {
        lines.push(`Known Cast Names: ${castNames.join(', ')}`);
    }

    return lines.join('\n');
}

function syncExtensionPrompt() {
    const ctx = getSTContext();
    if (typeof ctx.setExtensionPrompt !== 'function') {
        if (!promptApiWarned) {
            promptApiWarned = true;
            console.warn('[Bleach RPG Hub] setExtensionPrompt is not available on getContext().');
        }
        return false;
    }

    try {
        const promptText = buildExtensionPromptText();
        // extensionPromptTypes.IN_CHAT (1) at depth 1 with SYSTEM role (0)
        // keeps RPG state fresh right near the active turn.
        const position = ctx.extensionPromptTypes?.IN_CHAT ?? 1;
        const depth = 1;
        const scan = false;
        const role = ctx.extensionPromptRoles?.SYSTEM ?? 0;

        ctx.setExtensionPrompt(PROMPT_KEY, promptText, position, depth, scan, role);
        return true;
    } catch (err) {
        console.error('[Bleach RPG Hub] setExtensionPrompt failed:', err);
        return false;
    }
}

/**
 * Loads SillyTavern's world-info.js module dynamically when available.
 * Safe fallback if path depth differs between user-scoped and global installs.
 */
async function tryLoadWorldInfoModule() {
    if (cachedWorldInfoModule) return cachedWorldInfoModule;
    const candidatePaths = [
        '../../../world-info.js',
        '../../../../scripts/world-info.js',
    ];
    for (const path of candidatePaths) {
        try {
            const mod = await import(path);
            if (mod) {
                cachedWorldInfoModule = mod;
                return mod;
            }
        } catch {
            // Try next candidate path
        }
    }
    return null;
}

/**
 * Returns the real list of existing SillyTavern World Info / Lorebook files.
 */
async function listWorldInfoBooks() {
    const names = new Set();

    // 1. Real SillyTavern world_names export
    try {
        const mod = await tryLoadWorldInfoModule();
        if (mod && Array.isArray(mod.world_names)) {
            mod.world_names.forEach(n => {
                if (typeof n === 'string' && n.trim()) names.add(n.trim());
            });
        }
    } catch (err) {
        console.warn('[Bleach RPG Hub] Could not read world_names from world-info.js:', err);
    }

    // 2. Fallback: SillyTavern's real World Info select elements in the DOM
    try {
        const selectors = ['#world_editor_select option', '#world_info option'];
        for (const sel of selectors) {
            document.querySelectorAll(sel).forEach(opt => {
                const text = (opt.textContent || '').trim();
                const val = (opt.value || '').trim();
                if (!text || !val || val === 'none' || /^---\s*/.test(text) || /^select/i.test(text)) {
                    return;
                }
                names.add(text);
            });
        }
    } catch (err) {
        console.warn('[Bleach RPG Hub] DOM fallback for world info list failed:', err);
    }

    return Array.from(names).sort((a, b) => a.localeCompare(b));
}

/**
 * Loads full entries for a given World Info / Lorebook name.
 */
async function fetchWorldInfoBook(bookName) {
    const ctx = getSTContext();

    // 1. Prefer context.loadWorldInfo if exposed
    if (typeof ctx.loadWorldInfo === 'function') {
        const data = await ctx.loadWorldInfo(bookName);
        if (data && data.entries) return data;
    }

    // 2. Try world-info.js loadWorldInfo
    const mod = await tryLoadWorldInfoModule();
    if (mod && typeof mod.loadWorldInfo === 'function') {
        const data = await mod.loadWorldInfo(bookName);
        if (data && data.entries) return data;
    }

    // 3. Real SillyTavern backend endpoint using getRequestHeaders()
    const headers = typeof ctx.getRequestHeaders === 'function'
        ? ctx.getRequestHeaders()
        : { 'Content-Type': 'application/json' };

    const res = await fetch('/api/worldinfo/get', {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: bookName }),
    });

    if (!res.ok) {
        throw new Error(`HTTP ${res.status} loading lorebook "${bookName}"`);
    }
    return await res.json();
}

/**
 * Calls SillyTavern's active AI via generateRaw (preferred, isolated from chat)
 * with safe fallback to generateQuietPrompt.
 */
async function runAiJsonExtraction(entryTitle, entryContent) {
    const ctx = getSTContext();
    const systemPrompt = [
        'You extract RPG character profiles from Bleach lorebook entries.',
        'Return ONLY a single valid JSON object with NO markdown fences and NO extra commentary.',
        'Schema:',
        '{"isCharacter": boolean, "name": string, "description": string, "abilities": string[]}',
        'Rules:',
        '- Set isCharacter to true ONLY if this entry describes a specific character/person (not a location, item, faction, or rule).',
        '- Keep description concise (1-2 sentences, max 220 characters).',
        '- Extract up to 10 specific moves, Shikai/Bankai, Kido, Resurrección, Quincy, or combat abilities mentioned in the text.',
    ].join('\n');

    const userPrompt = [
        `Entry Title: ${entryTitle}`,
        'Entry Text:',
        String(entryContent).slice(0, 3500),
        '',
        'Respond with valid JSON only:',
    ].join('\n');

    let rawText = '';

    if (typeof ctx.generateRaw === 'function') {
        rawText = await ctx.generateRaw({
            prompt: userPrompt,
            systemPrompt,
            quietToLoud: false,
        });
    } else if (typeof ctx.generateQuietPrompt === 'function') {
        rawText = await ctx.generateQuietPrompt({
            quietPrompt: `${systemPrompt}\n\n${userPrompt}`,
            skipWIAN: true,
        });
    } else {
        throw new Error('Neither generateRaw nor generateQuietPrompt is available in SillyTavern context.');
    }

    return parseAndValidateCharacterJson(rawText, entryTitle);
}

function parseAndValidateCharacterJson(rawText, fallbackName) {
    if (typeof rawText !== 'string' || !rawText.trim()) {
        throw new Error('Empty AI response');
    }

    let cleaned = rawText.trim();
    // Strip markdown code fences if the model wrapped JSON
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

    // Extract outermost JSON object if surrounded by stray text
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
        cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    }

    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Parsed JSON is not an object');
    }

    if (parsed.isCharacter === false) {
        return { isCharacter: false };
    }

    const name = typeof parsed.name === 'string' && parsed.name.trim()
        ? parsed.name.trim().slice(0, 80)
        : String(fallbackName || '').trim().slice(0, 80);

    if (!name) {
        throw new Error('Missing character name');
    }

    const description = typeof parsed.description === 'string'
        ? parsed.description.trim().slice(0, 400)
        : '';

    const abilities = Array.isArray(parsed.abilities)
        ? Array.from(new Set(
            parsed.abilities
                .filter(a => typeof a === 'string' && a.trim())
                .map(a => a.trim().slice(0, 120))
        )).slice(0, 15)
        : [];

    return {
        isCharacter: true,
        name,
        description,
        abilities,
    };
}

/**
 * Sends "{{user}} has traveled to [Location], [Realm]." to chat and triggers generation.
 */
async function sendTravelMessage(locationName, realmName) {
    const ctx = getSTContext();
    const safeLoc = String(locationName).replace(/[|]/g, '-').trim();
    const safeRealm = String(realmName).replace(/[|]/g, '-').trim();
    const travelText = `{{user}} has traveled to ${safeLoc}, ${safeRealm}.`;

    try {
        if (typeof ctx.executeSlashCommandsWithOptions === 'function') {
            await ctx.executeSlashCommandsWithOptions(`/send ${travelText} | /trigger`);
            return true;
        }
        if (typeof ctx.executeSlashCommands === 'function') {
            await ctx.executeSlashCommands(`/send ${travelText} | /trigger`);
            return true;
        }
    } catch (err) {
        console.warn('[Bleach RPG Hub] Slash command travel failed, trying chat input fallback:', err);
    }

    // Safe DOM fallback using SillyTavern's real chat textarea & send button
    try {
        const textarea = document.getElementById('send_textarea');
        const sendBtn = document.getElementById('send_but');
        if (textarea && sendBtn) {
            const resolvedName = ctx.name1 || 'User';
            textarea.value = travelText.replace(/\{\{user\}\}/gi, resolvedName);
            textarea.dispatchEvent(new Event('input', { bubbles: true }));
            sendBtn.click();
            return true;
        }
    } catch (err) {
        console.error('[Bleach RPG Hub] Chat input fallback failed:', err);
    }

    notify('warning', 'Location updated, but could not auto-send message. Send manually in chat.');
    return false;
}

/**
 * Registers /bleach-hub and /bleach-travel using SlashCommandParser (with registerSlashCommand fallback).
 */
function registerHubSlashCommands() {
    const ctx = getSTContext();
    try {
        if (ctx.SlashCommandParser && ctx.SlashCommand && typeof ctx.SlashCommand.fromProps === 'function') {
            ctx.SlashCommandParser.addCommandObject(ctx.SlashCommand.fromProps({
                name: 'bleach-hub',
                callback: () => {
                    openOverlay();
                    return '';
                },
                helpString: 'Opens the Bleach RPG Hub mobile overlay.',
            }));

            ctx.SlashCommandParser.addCommandObject(ctx.SlashCommand.fromProps({
                name: 'bleach-travel',
                callback: async (_args, value) => {
                    const query = String(value || '').trim().toLowerCase();
                    if (!query) {
                        openOverlay('world');
                        return '';
                    }
                    for (const realm of REALMS) {
                        const found = realm.locations.find(l => l.name.toLowerCase().includes(query));
                        if (found) {
                            await performTravel(realm, found);
                            return `Traveled to ${found.name}, ${realm.name}.`;
                        }
                    }
                    notify('warning', `No Bleach location matched "${value}".`);
                    return '';
                },
                helpString: 'Travel to a Bleach RPG Hub location by name (or open the World map if empty).',
                unnamedArgumentList: ctx.SlashCommandArgument && ctx.ARGUMENT_TYPE
                    ? [
                        ctx.SlashCommandArgument.fromProps({
                            description: 'Location name (e.g., Las Noches, Sokyoku Hill)',
                            typeList: [ctx.ARGUMENT_TYPE.STRING],
                            isRequired: false,
                        }),
                    ]
                    : [],
            }));
            return;
        }

        if (typeof ctx.registerSlashCommand === 'function') {
            ctx.registerSlashCommand('bleach-hub', () => {
                openOverlay();
                return '';
            }, [], 'Opens the Bleach RPG Hub overlay.', true, true);
        }
    } catch (err) {
        console.warn('[Bleach RPG Hub] Could not register slash commands:', err);
    }
}

// ============================================================================
// 3. CHAT DIALOGUE DOM POST-PROCESSOR (NEVER MODIFIES SAVED CHAT TEXT)
// ============================================================================

function getInitials(name) {
    const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function buildCastLookup() {
    const cast = getSettings().cast || [];
    const map = new Map();
    for (const member of cast) {
        if (!member || !member.name) continue;
        map.set(member.name.trim().toLowerCase(), member);
    }
    return map;
}

function buildDialogueRowHtml(member, speechText) {
    const safeColor = /^#[0-9a-fA-F]{6}$/.test(member.color || '') ? member.color : '#38bdf8';
    const safeName = escapeHtml(member.name);
    const safeSpeech = escapeHtml(speechText);
    const avatarHtml = member.avatar
        ? `<img class="brh-chat-avatar" src="${escapeHtml(member.avatar)}" alt="${safeName}" loading="lazy">`
        : `<span class="brh-chat-avatar brh-chat-avatar-initials" style="background:${safeColor}22;color:${safeColor};border-color:${safeColor}88;">${escapeHtml(getInitials(member.name))}</span>`;

    return (
        `<div class="brh-dialogue-row" style="--brh-char-color:${safeColor};">` +
            avatarHtml +
            `<div class="brh-dialogue-body">` +
                `<span class="brh-dialogue-name">${safeName}</span>` +
                `<span class="brh-dialogue-speech">${safeSpeech}</span>` +
            `</div>` +
        `</div>`
    );
}

function matchCastDialogueLine(lineText, castMap) {
    if (!lineText || castMap.size === 0) return null;
    // Matches: Name: "Example text." or Name: “Example text.”
    const match = lineText.match(/^\s*([^\n:]{1,64}?)\s*:\s*([\s\S]+)$/);
    if (!match) return null;

    const rawSpeaker = match[1].replace(/^[\s*_[\]()]+|[\s*_[\]()]+$/g, '').trim();
    const rawSpeech = match[2].trim();

    if (!rawSpeaker || !rawSpeech) return null;

    // Require quoted dialogue so narration labels like "Location: Seireitei" are not converted
    const hasQuotes = /^["“«']/.test(rawSpeech) || /["”»]/.test(rawSpeech);
    if (!hasQuotes) return null;

    const member = castMap.get(rawSpeaker.toLowerCase());
    if (!member) return null;

    return { member, speech: rawSpeech };
}

function formatMessageTextElement(mesTextEl, castMap) {
    if (!mesTextEl) return;

    try {
        // Restore or capture clean baseline HTML so re-styling works cleanly
        const currentPlain = mesTextEl.textContent || '';
        const stored = originalMesHtmlMap.get(mesTextEl);
        if (stored && stored.plain === currentPlain) {
            mesTextEl.innerHTML = stored.html;
        } else if (!mesTextEl.querySelector('.brh-dialogue-row')) {
            originalMesHtmlMap.set(mesTextEl, {
                html: mesTextEl.innerHTML,
                plain: currentPlain,
            });
        }

        if (castMap.size === 0) return;

        const paragraphs = Array.from(mesTextEl.querySelectorAll('p'));
        const targets = paragraphs.length > 0 ? paragraphs : [mesTextEl];

        for (const block of targets) {
            if (block.closest('.brh-dialogue-row')) continue;

            const parts = block.innerHTML.split(/<br\s*\/?>/gi);
            let blockChanged = false;
            const rebuiltParts = [];

            for (const partHtml of parts) {
                const temp = document.createElement('div');
                temp.innerHTML = partHtml;
                const plainLine = (temp.textContent || '').trim();
                const matched = matchCastDialogueLine(plainLine, castMap);

                if (matched) {
                    blockChanged = true;
                    rebuiltParts.push(buildDialogueRowHtml(matched.member, matched.speech));
                } else {
                    rebuiltParts.push(partHtml);
                }
            }

            if (blockChanged) {
                // Join non-dialogue lines with <br> while keeping dialogue blocks clean
                block.innerHTML = rebuiltParts.join('');
            }
        }
    } catch (err) {
        console.error('[Bleach RPG Hub] Error formatting message DOM:', err);
    }
}

function formatMessageById(messageId) {
    try {
        const castMap = buildCastLookup();
        const mesEl = document.querySelector(`#chat .mes[mesid="${messageId}"] .mes_text`);
        if (mesEl) {
            formatMessageTextElement(mesEl, castMap);
        }
    } catch (err) {
        console.error('[Bleach RPG Hub] formatMessageById failed:', err);
    }
}

function formatAllMessages() {
    try {
        const castMap = buildCastLookup();
        document.querySelectorAll('#chat .mes .mes_text').forEach(el => {
            formatMessageTextElement(el, castMap);
        });
    } catch (err) {
        console.error('[Bleach RPG Hub] formatAllMessages failed:', err);
    }
}

// ============================================================================
// 4. IMAGE RESIZE & COMPRESSION (128x128 CANVAS -> BASE64)
// ============================================================================

function compressAvatarFile(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith('image/')) {
            reject(new Error('Please select a valid image file.'));
            return;
        }

        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Could not read the selected image file.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Could not decode the selected image.'));
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = MAX_AVATAR_PX;
                    canvas.height = MAX_AVATAR_PX;
                    const ctx2d = canvas.getContext('2d');
                    if (!ctx2d) {
                        reject(new Error('Canvas 2D context unavailable.'));
                        return;
                    }

                    // Center-crop to square before scaling to 128x128
                    const side = Math.min(img.width, img.height);
                    const sx = Math.floor((img.width - side) / 2);
                    const sy = Math.floor((img.height - side) / 2);

                    ctx2d.fillStyle = '#0f131b';
                    ctx2d.fillRect(0, 0, MAX_AVATAR_PX, MAX_AVATAR_PX);
                    ctx2d.imageSmoothingEnabled = true;
                    ctx2d.imageSmoothingQuality = 'high';
                    ctx2d.drawImage(img, sx, sy, side, side, 0, 0, MAX_AVATAR_PX, MAX_AVATAR_PX);

                    const base64 = canvas.toDataURL('image/jpeg', AVATAR_JPEG_QUALITY);
                    resolve(base64);
                } catch (err) {
                    reject(err);
                }
            };
            img.src = String(reader.result || '');
        };
        reader.readAsDataURL(file);
    });
}

function checkSettingsPayloadSize() {
    try {
        const bytes = new Blob([JSON.stringify(getSettings())]).size;
        if (bytes > SOFT_SETTINGS_WARN_BYTES) {
            const kb = Math.round(bytes / 1024);
            notify('warning', `Bleach RPG Hub data is ~${kb} KB (mostly avatars). Consider removing unused cast portraits to keep saves fast.`);
        }
    } catch {
        // Non-fatal
    }
}

// ============================================================================
// 5. LOREBOOK SCANNER (DETECT CHARACTERS & ABILITIES VIA AI JSON)
// ============================================================================

async function scanSelectedLorebook() {
    if (uiState.scanState.running) return;

    const bookName = uiState.selectedLorebook;
    if (!bookName) {
        notify('warning', 'Select a lorebook first.');
        return;
    }

    uiState.scanState = {
        running: true,
        cancelRequested: false,
        current: 0,
        total: 0,
        label: `Loading "${bookName}"...`,
    };
    renderActiveTab();

    try {
        const bookData = await fetchWorldInfoBook(bookName);
        const rawEntries = bookData?.entries
            ? (Array.isArray(bookData.entries) ? bookData.entries : Object.values(bookData.entries))
            : [];

        const validEntries = rawEntries.filter(e => {
            if (!e || e.disable) return false;
            const content = String(e.content || '').trim();
            return content.length >= 15;
        });

        if (validEntries.length === 0) {
            notify('info', `No active text entries found in "${bookName}".`);
            return;
        }

        uiState.scanState.total = validEntries.length;
        const s = getSettings();
        const existingNames = new Set(s.cast.map(c => String(c.name || '').trim().toLowerCase()));
        let addedCount = 0;
        let skippedCount = 0;
        let failedCount = 0;

        for (let i = 0; i < validEntries.length; i++) {
            if (uiState.scanState.cancelRequested) {
                notify('info', `Scan stopped early. Added ${addedCount} character(s).`);
                break;
            }

            const entry = validEntries[i];
            const entryName = String(
                entry.comment ||
                (Array.isArray(entry.key) && entry.key[0]) ||
                `Entry ${i + 1}`
            ).trim();

            uiState.scanState.current = i + 1;
            uiState.scanState.label = `Scanning ${i + 1}/${validEntries.length}: ${entryName}`;
            updateScanProgressDom();

            // Skip obvious duplicates before spending an AI call
            if (existingNames.has(entryName.toLowerCase())) {
                skippedCount++;
                continue;
            }

            try {
                const extracted = await runAiJsonExtraction(entryName, entry.content);
                if (!extracted.isCharacter) {
                    skippedCount++;
                    continue;
                }

                const normName = extracted.name.toLowerCase();
                if (existingNames.has(normName)) {
                    skippedCount++;
                    continue;
                }

                const paletteColor = COLOR_PRESETS[(s.cast.length + addedCount) % COLOR_PRESETS.length];
                s.cast.push({
                    id: `cast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                    name: extracted.name,
                    description: extracted.description,
                    abilities: extracted.abilities,
                    avatar: '',
                    color: paletteColor,
                    sourceLorebook: bookName,
                });
                existingNames.add(normName);
                addedCount++;
                saveSettings();
                formatAllMessages();
            } catch (entryErr) {
                failedCount++;
                console.warn(`[Bleach RPG Hub] Failed scanning entry "${entryName}":`, entryErr);
            }
        }

        if (!uiState.scanState.cancelRequested) {
            notify(
                'success',
                `Scan complete: ${addedCount} added, ${skippedCount} skipped${failedCount ? `, ${failedCount} failed` : ''}.`
            );
        }
    } catch (err) {
        console.error('[Bleach RPG Hub] Lorebook scan failed:', err);
        notify('error', `Lorebook scan failed: ${err.message || 'Unknown error'}`);
    } finally {
        uiState.scanState.running = false;
        uiState.scanState.cancelRequested = false;
        renderActiveTab();
    }
}

function updateScanProgressDom() {
    const bar = document.getElementById('brh-scan-bar-fill');
    const text = document.getElementById('brh-scan-status-text');
    if (bar && uiState.scanState.total > 0) {
        const pct = Math.round((uiState.scanState.current / uiState.scanState.total) * 100);
        bar.style.width = `${pct}%`;
    }
    if (text) {
        text.textContent = uiState.scanState.label;
    }
}

// ============================================================================
// 6. SVG MAP GENERATORS (ORIGINAL GEOMETRIC VECTOR ARTWORK)
// ============================================================================

function renderWorldOverviewSvg(currentLoc) {
    const links = [
        ['royal_realm', 'seireitei'],
        ['seireitei', 'rukongai'],
        ['seireitei', 'human_world'],
        ['human_world', 'hueco_mundo'],
        ['human_world', 'hell'],
        ['seireitei', 'hell'],
    ];

    const realmById = Object.fromEntries(REALMS.map(r => [r.id, r]));

    const linesSvg = links.map(([aId, bId]) => {
        const a = realmById[aId].worldNode;
        const b = realmById[bId].worldNode;
        return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#334155" stroke-width="2" stroke-dasharray="5 5" />`;
    }).join('');

    const nodesSvg = REALMS.map(r => {
        const isCurrent = currentLoc?.realmId === r.id;
        const shortLabel = r.name.replace(/\s*\(.*\)/, '');
        return `
            <g class="brh-svg-node" data-realm-id="${r.id}" role="button" tabindex="0">
                <circle cx="${r.worldNode.x}" cy="${r.worldNode.y}" r="26" fill="transparent" />
                ${isCurrent ? `<circle cx="${r.worldNode.x}" cy="${r.worldNode.y}" r="21" fill="none" stroke="${r.accent}" stroke-width="2" opacity="0.65" />` : ''}
                <circle cx="${r.worldNode.x}" cy="${r.worldNode.y}" r="15" fill="#111827" stroke="${r.accent}" stroke-width="${isCurrent ? '3' : '2'}" />
                <circle cx="${r.worldNode.x}" cy="${r.worldNode.y}" r="5" fill="${r.accent}" />
                <text x="${r.worldNode.x}" y="${r.worldNode.y + 30}" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="600">${escapeHtml(shortLabel)}</text>
            </g>
        `;
    }).join('');

    return `
        <svg class="brh-map-svg" viewBox="0 0 360 305" xmlns="http://www.w3.org/2000/svg" aria-label="Bleach Realms Map">
            <defs>
                <radialGradient id="brhWorldBg" cx="50%" cy="45%" r="60%">
                    <stop offset="0%" stop-color="#1e293b" />
                    <stop offset="100%" stop-color="#090d16" />
                </radialGradient>
            </defs>
            <rect width="360" height="305" rx="14" fill="url(#brhWorldBg)" />
            <circle cx="180" cy="155" r="126" fill="none" stroke="#1e293b" stroke-width="1" />
            <circle cx="180" cy="155" r="78" fill="none" stroke="#1e293b" stroke-width="1" />
            ${linesSvg}
            ${nodesSvg}
        </svg>
    `;
}

function renderRealmBackdropSvg(realm) {
    switch (realm.mapStyle) {
        case 'seireitei':
            return `
                <circle cx="180" cy="176" r="118" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5" opacity="0.85" />
                <circle cx="180" cy="176" r="74" fill="none" stroke="#1e3a5f" stroke-width="1.5" stroke-dasharray="4 4" />
                <line x1="180" y1="58" x2="180" y2="294" stroke="#1e293b" stroke-width="1.5" />
                <line x1="62" y1="176" x2="298" y2="176" stroke="#1e293b" stroke-width="1.5" />
                <polygon points="180,152 204,176 180,200 156,176" fill="#172554" stroke="#38bdf8" stroke-width="1.5" opacity="0.7" />
            `;
        case 'rukongai':
            return `
                <rect x="28" y="42" width="304" height="252" rx="16" fill="#0f172a" stroke="#334155" stroke-width="1.5" />
                <circle cx="180" cy="178" r="108" fill="none" stroke="#1e3a5f" stroke-width="1.5" stroke-dasharray="6 4" />
                <circle cx="180" cy="178" r="52" fill="#172554" stroke="#60a5fa" stroke-width="2" opacity="0.8" />
                <line x1="28" y1="178" x2="332" y2="178" stroke="#1e293b" stroke-width="1.5" />
                <line x1="180" y1="42" x2="180" y2="294" stroke="#1e293b" stroke-width="1.5" />
            `;
        case 'hueco_mundo':
            return `
                <path d="M292,54 A24,24 0 1,0 318,84 A18,18 0 1,1 292,54 Z" fill="#e2e8f0" opacity="0.75" />
                <path d="M0,196 Q90,170 180,192 T360,188 L360,315 L0,315 Z" fill="#1e293b" opacity="0.7" />
                <path d="M126,154 Q180,82 234,154 Z" fill="#334155" stroke="#cbd5e1" stroke-width="2" />
                <line x1="30" y1="224" x2="330" y2="224" stroke="#475569" stroke-width="1" stroke-dasharray="4 4" />
            `;
        case 'royal_realm':
            return `
                <circle cx="180" cy="176" r="98" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.6" />
                <polygon points="180,84 272,148 238,256 122,256 88,148" fill="none" stroke="#78350f" stroke-width="1.5" />
                <circle cx="180" cy="176" r="32" fill="#451a03" stroke="#f59e0b" stroke-width="2" opacity="0.85" />
            `;
        case 'hell':
            return `
                <polygon points="180,58 310,108 278,286 82,286 50,108" fill="#1c0d10" stroke="#7f1d1d" stroke-width="2" />
                <line x1="60" y1="132" x2="300" y2="132" stroke="#450a0a" stroke-width="1.5" />
                <line x1="72" y1="196" x2="288" y2="196" stroke="#450a0a" stroke-width="1.5" />
                <line x1="84" y1="252" x2="276" y2="252" stroke="#450a0a" stroke-width="1.5" />
            `;
        default: // human_world
            return `
                <rect x="24" y="42" width="312" height="252" rx="12" fill="#0d1814" stroke="#14532d" stroke-width="1.5" />
                <path d="M24,225 Q130,185 205,205 T336,162" fill="none" stroke="#1d4ed8" stroke-width="14" opacity="0.55" />
                <line x1="24" y1="145" x2="336" y2="145" stroke="#1e293b" stroke-width="2" />
                <line x1="172" y1="42" x2="172" y2="294" stroke="#1e293b" stroke-width="2" />
            `;
    }
}

function renderRealmMapSvg(realm, selectedLocationId, currentLoc) {
    const markers = realm.locations.map((loc, idx) => {
        const isSelected = selectedLocationId === loc.id;
        const isCurrent = currentLoc?.realmId === realm.id && currentLoc?.locationId === loc.id;
        const badge = idx + 1;
        return `
            <g class="brh-svg-node" data-loc-id="${loc.id}" role="button" tabindex="0">
                <circle cx="${loc.x}" cy="${loc.y}" r="22" fill="transparent" />
                ${(isSelected || isCurrent) ? `<circle cx="${loc.x}" cy="${loc.y}" r="16" fill="none" stroke="${isCurrent ? '#22c55e' : realm.accent}" stroke-width="2" />` : ''}
                <circle cx="${loc.x}" cy="${loc.y}" r="11" fill="${isSelected ? realm.accent : '#0f172a'}" stroke="${isCurrent ? '#22c55e' : realm.accent}" stroke-width="2" />
                <text x="${loc.x}" y="${loc.y + 4}" text-anchor="middle" fill="${isSelected ? '#090d16' : '#f8fafc'}" font-size="10" font-weight="700">${badge}</text>
            </g>
        `;
    }).join('');

    return `
        <svg class="brh-map-svg" viewBox="0 0 360 315" xmlns="http://www.w3.org/2000/svg" aria-label="${escapeHtml(realm.name)} Map">
            <rect width="360" height="315" rx="14" fill="#090d16" />
            ${renderRealmBackdropSvg(realm)}
            ${markers}
        </svg>
    `;
}

// ============================================================================
// 7. OVERLAY UI SHELL & TAB RENDERERS
// ============================================================================

function ensureOverlayMounted() {
    if (!document.getElementById('brh-fab')) {
        const fab = document.createElement('button');
        fab.id = 'brh-fab';
        fab.type = 'button';
        fab.setAttribute('aria-label', 'Open Bleach RPG Hub');
        fab.innerHTML = `
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
                <path d="M13 19l6-6" />
                <path d="M16 16l4 4" />
                <path d="M19 21l2-2" />
            </svg>
        `;
        fab.addEventListener('click', () => openOverlay());
        document.body.appendChild(fab);
    }

    if (!document.getElementById('brh-overlay')) {
        const overlay = document.createElement('div');
        overlay.id = 'brh-overlay';
        overlay.className = 'brh-hidden';
        overlay.innerHTML = `
            <header class="brh-header">
                <div class="brh-header-title-wrap">
                    <span class="brh-badge-dot"></span>
                    <div>
                        <h2 class="brh-title">Bleach RPG Hub</h2>
                        <div class="brh-subtitle" id="brh-header-sub">Soul Society Overlay</div>
                    </div>
                </div>
                <button type="button" class="brh-icon-btn" id="brh-close-btn" aria-label="Close Bleach RPG Hub">✕</button>
            </header>

            <main class="brh-body" id="brh-body"></main>

            <nav class="brh-tabbar" aria-label="RPG Hub Navigation">
                <button type="button" class="brh-tab-btn" data-tab="system">
                    <span class="brh-tab-icon">⚡</span>
                    <span>System</span>
                </button>
                <button type="button" class="brh-tab-btn" data-tab="world">
                    <span class="brh-tab-icon">🗺️</span>
                    <span>World</span>
                </button>
                <button type="button" class="brh-tab-btn" data-tab="cast">
                    <span class="brh-tab-icon">👥</span>
                    <span>Cast</span>
                </button>
                <button type="button" class="brh-tab-btn" data-tab="progression">
                    <span class="brh-tab-icon">⚔️</span>
                    <span>Progress</span>
                </button>
            </nav>
        `;
        document.body.appendChild(overlay);

        overlay.querySelector('#brh-close-btn').addEventListener('click', closeOverlay);
        overlay.querySelectorAll('.brh-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                uiState.activeTab = btn.dataset.tab;
                renderActiveTab();
            });
        });
    }
}

function openOverlay(tabName) {
    ensureOverlayMounted();
    if (tabName) uiState.activeTab = tabName;
    uiState.isOpen = true;
    const overlay = document.getElementById('brh-overlay');
    const fab = document.getElementById('brh-fab');
    overlay.classList.remove('brh-hidden');
    fab.classList.add('brh-hidden');
    renderActiveTab();
}

function closeOverlay() {
    uiState.isOpen = false;
    const overlay = document.getElementById('brh-overlay');
    const fab = document.getElementById('brh-fab');
    if (overlay) overlay.classList.add('brh-hidden');
    if (fab) fab.classList.remove('brh-hidden');
}

function updateHeaderSubtitle() {
    const sub = document.getElementById('brh-header-sub');
    if (!sub) return;
    const s = getSettings();
    const loc = s.currentLocation || DEFAULT_SETTINGS.currentLocation;
    sub.textContent = `${loc.locationName} · ${loc.realmName}`;
}

function renderActiveTab() {
    const overlay = document.getElementById('brh-overlay');
    const body = document.getElementById('brh-body');
    if (!overlay || !body) return;

    updateHeaderSubtitle();

    overlay.querySelectorAll('.brh-tab-btn').forEach(btn => {
        btn.classList.toggle('brh-tab-active', btn.dataset.tab === uiState.activeTab);
    });

    body.scrollTop = 0;

    switch (uiState.activeTab) {
        case 'system':
            renderSystemTab(body);
            break;
        case 'world':
            renderWorldTab(body);
            break;
        case 'cast':
            renderCastTab(body);
            break;
        case 'progression':
            renderProgressionTab(body);
            break;
    }
}

// ----------------------------------------------------------------------------
// TAB 1: SYSTEM
// ----------------------------------------------------------------------------

function renderSystemTab(container) {
    const s = getSettings();

    const statsRows = STAT_DEFINITIONS.map(def => {
        const val = s.stats[def.key] ?? 0;
        const pct = Math.max(0, Math.min(100, val));
        return `
            <div class="brh-stat-card">
                <div class="brh-stat-top">
                    <span class="brh-stat-label">${escapeHtml(def.label)}</span>
                    <div class="brh-stepper">
                        <button type="button" class="brh-step-btn" data-stat="${escapeHtml(def.key)}" data-delta="-5" aria-label="Decrease ${escapeHtml(def.label)} by 5">-5</button>
                        <button type="button" class="brh-step-btn" data-stat="${escapeHtml(def.key)}" data-delta="-1" aria-label="Decrease ${escapeHtml(def.label)}">−</button>
                        <input type="number" inputmode="numeric" class="brh-stat-input" data-stat-input="${escapeHtml(def.key)}" value="${val}" min="0" max="999" />
                        <button type="button" class="brh-step-btn" data-stat="${escapeHtml(def.key)}" data-delta="1" aria-label="Increase ${escapeHtml(def.label)}">+</button>
                        <button type="button" class="brh-step-btn" data-stat="${escapeHtml(def.key)}" data-delta="5" aria-label="Increase ${escapeHtml(def.label)} by 5">+5</button>
                    </div>
                </div>
                <div class="brh-bar-track">
                    <div class="brh-bar-fill" data-stat-bar="${escapeHtml(def.key)}" style="width:${pct}%;background:${def.color};"></div>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = `
        <section class="brh-section">
            <h3 class="brh-section-title">Combat &amp; Spiritual Stats</h3>
            <p class="brh-hint">Stats are injected into every AI message so combat and Reiatsu checks stay consistent.</p>
            <div class="brh-stack">${statsRows}</div>
        </section>

        <section class="brh-section">
            <h3 class="brh-section-title">World Rules</h3>
            <p class="brh-hint">Define power scaling, death rules, rank limits, or Bankai restrictions.</p>
            <textarea id="brh-world-rules" class="brh-textarea" rows="6">${escapeHtml(s.worldRules)}</textarea>
        </section>

        <div class="brh-sticky-actions">
            <button type="button" id="brh-save-system-btn" class="brh-btn brh-btn-primary brh-btn-full">
                Save &amp; Sync to AI Context
            </button>
        </div>
    `;

    const updateStatValue = (key, nextVal) => {
        const clamped = Math.max(0, Math.min(999, Math.round(Number(nextVal) || 0)));
        s.stats[key] = clamped;
        const input = container.querySelector(`[data-stat-input="${CSS.escape(key)}"]`);
        if (input) input.value = String(clamped);
        const bar = container.querySelector(`[data-stat-bar="${CSS.escape(key)}"]`);
        if (bar) bar.style.width = `${Math.min(100, clamped)}%`;
    };

    container.querySelectorAll('.brh-step-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.stat;
            const delta = Number(btn.dataset.delta || 0);
            updateStatValue(key, (s.stats[key] || 0) + delta);
        });
    });

    container.querySelectorAll('.brh-stat-input').forEach(input => {
        input.addEventListener('change', () => {
            updateStatValue(input.dataset.statInput, input.value);
        });
    });

    container.querySelector('#brh-save-system-btn').addEventListener('click', () => {
        try {
            container.querySelectorAll('.brh-stat-input').forEach(input => {
                updateStatValue(input.dataset.statInput, input.value);
            });
            s.worldRules = container.querySelector('#brh-world-rules').value;
            saveSettings();
            notify('success', 'Stats and World Rules saved & synced to AI context.');
        } catch (err) {
            console.error('[Bleach RPG Hub] Save system failed:', err);
            notify('error', 'Failed to save system settings.');
        }
    });
}

// ----------------------------------------------------------------------------
// TAB 2: WORLD
// ----------------------------------------------------------------------------

async function performTravel(realm, location) {
    try {
        const s = getSettings();
        s.currentLocation = {
            realmId: realm.id,
            realmName: realm.name,
            locationId: location.id,
            locationName: location.name,
        };
        saveSettings();
        updateHeaderSubtitle();
        notify('success', `Traveled to ${location.name}, ${realm.name}.`);
        closeOverlay();
        await sendTravelMessage(location.name, realm.name);
    } catch (err) {
        console.error('[Bleach RPG Hub] Travel failed:', err);
        notify('error', 'Could not complete travel action.');
    }
}

function renderWorldTab(container) {
    const s = getSettings();
    const loc = s.currentLocation || DEFAULT_SETTINGS.currentLocation;

    const currentBanner = `
        <div class="brh-location-banner">
            <span class="brh-banner-label">Current Location</span>
            <strong>${escapeHtml(loc.locationName)}</strong>
            <span class="brh-banner-realm">${escapeHtml(loc.realmName)}</span>
        </div>
    `;

    // LEVEL 1: TOP-LEVEL REALMS OVERVIEW
    if (uiState.worldView.level === 'overview') {
        const cards = REALMS.map(r => {
            const isHere = loc.realmId === r.id;
            return `
                <button type="button" class="brh-realm-card ${isHere ? 'brh-card-active' : ''}" data-open-realm="${r.id}">
                    <span class="brh-realm-dot" style="background:${r.accent};"></span>
                    <div class="brh-realm-card-text">
                        <strong>${escapeHtml(r.name)}</strong>
                        <span>${escapeHtml(r.subtitle)} · ${r.locations.length} sites</span>
                    </div>
                    <span class="brh-chevron">›</span>
                </button>
            `;
        }).join('');

        container.innerHTML = `
            ${currentBanner}
            <section class="brh-section">
                <h3 class="brh-section-title">Realms Atlas</h3>
                <p class="brh-hint">Tap a realm on the diagram or list below to explore its map.</p>
                <div class="brh-map-frame">${renderWorldOverviewSvg(loc)}</div>
                <div class="brh-stack">${cards}</div>
            </section>
        `;

        const openRealm = realmId => {
            uiState.worldView = { level: 'realm', realmId, locationId: null };
            renderActiveTab();
        };

        container.querySelectorAll('[data-realm-id]').forEach(node => {
            node.addEventListener('click', () => openRealm(node.dataset.realmId));
        });
        container.querySelectorAll('[data-open-realm]').forEach(btn => {
            btn.addEventListener('click', () => openRealm(btn.dataset.openRealm));
        });
        return;
    }

    const realm = REALMS.find(r => r.id === uiState.worldView.realmId) || REALMS[0];

    // LEVEL 2: REALM MAP WITH SUB-LOCATIONS
    if (uiState.worldView.level === 'realm') {
        const locListHtml = realm.locations.map((item, idx) => {
            const isHere = loc.realmId === realm.id && loc.locationId === item.id;
            return `
                <button type="button" class="brh-loc-row ${isHere ? 'brh-card-active' : ''}" data-open-loc="${item.id}">
                    <span class="brh-loc-num" style="border-color:${realm.accent};color:${realm.accent};">${idx + 1}</span>
                    <div class="brh-loc-row-text">
                        <strong>${escapeHtml(item.name)}</strong>
                        <span>${isHere ? 'You are here' : escapeHtml(item.desc.slice(0, 68) + (item.desc.length > 68 ? '…' : ''))}</span>
                    </div>
                    <span class="brh-chevron">›</span>
                </button>
            `;
        }).join('');

        container.innerHTML = `
            <div class="brh-nav-row">
                <button type="button" class="brh-btn brh-btn-ghost" id="brh-world-back-overview">← Back to Realms</button>
            </div>
            ${currentBanner}
            <section class="brh-section">
                <h3 class="brh-section-title" style="color:${realm.accent};">${escapeHtml(realm.name)}</h3>
                <p class="brh-hint">Tap a numbered marker or location below to inspect and travel.</p>
                <div class="brh-map-frame">${renderRealmMapSvg(realm, null, loc)}</div>
                <div class="brh-stack">${locListHtml}</div>
            </section>
        `;

        container.querySelector('#brh-world-back-overview').addEventListener('click', () => {
            uiState.worldView = { level: 'overview', realmId: null, locationId: null };
            renderActiveTab();
        });

        const openLocation = locationId => {
            uiState.worldView = { level: 'location', realmId: realm.id, locationId };
            renderActiveTab();
        };

        container.querySelectorAll('[data-loc-id]').forEach(node => {
            node.addEventListener('click', () => openLocation(node.dataset.locId));
        });
        container.querySelectorAll('[data-open-loc]').forEach(btn => {
            btn.addEventListener('click', () => openLocation(btn.dataset.openLoc));
        });
        return;
    }

    // LEVEL 3: LOCATION DETAIL + TRAVEL BUTTON
    const location = realm.locations.find(l => l.id === uiState.worldView.locationId) || realm.locations[0];
    const isHere = loc.realmId === realm.id && loc.locationId === location.id;

    container.innerHTML = `
        <div class="brh-nav-row">
            <button type="button" class="brh-btn brh-btn-ghost" id="brh-world-back-realm">← Back to ${escapeHtml(realm.name)}</button>
        </div>
        <section class="brh-section">
            <div class="brh-map-frame">${renderRealmMapSvg(realm, location.id, loc)}</div>
            <div class="brh-detail-card">
                <span class="brh-pill-tag" style="border-color:${realm.accent};color:${realm.accent};">${escapeHtml(realm.name)}</span>
                <h3 class="brh-detail-title">${escapeHtml(location.name)}</h3>
                <p class="brh-detail-desc">${escapeHtml(location.desc)}</p>
                <button type="button" id="brh-travel-btn" class="brh-btn brh-btn-primary brh-btn-full">
                    ${isHere ? 'Travel Again (Announce Arrival)' : `TRAVEL to ${escapeHtml(location.name)}`}
                </button>
            </div>
        </section>
    `;

    container.querySelector('#brh-world-back-realm').addEventListener('click', () => {
        uiState.worldView = { level: 'realm', realmId: realm.id, locationId: null };
        renderActiveTab();
    });

    container.querySelectorAll('[data-loc-id]').forEach(node => {
        node.addEventListener('click', () => {
            uiState.worldView = { level: 'location', realmId: realm.id, locationId: node.dataset.locId };
            renderActiveTab();
        });
    });

    container.querySelector('#brh-travel-btn').addEventListener('click', () => {
        performTravel(realm, location);
    });
}

// ----------------------------------------------------------------------------
// TAB 3: CAST (LOREBOOK SCANNER, LIST, PROFILE, EDITOR)
// ----------------------------------------------------------------------------

function renderCastAvatar(member, sizeClass = '') {
    const color = member.color || '#38bdf8';
    if (member.avatar) {
        return `<img class="brh-avatar ${sizeClass}" src="${escapeHtml(member.avatar)}" alt="${escapeHtml(member.name)}">`;
    }
    return `<div class="brh-avatar brh-avatar-initials ${sizeClass}" style="background:${color}22;color:${color};border-color:${color}88;">${escapeHtml(getInitials(member.name))}</div>`;
}

async function refreshLorebooksIntoUi() {
    try {
        const list = await listWorldInfoBooks();
        uiState.worldInfoList = list;
        if (!uiState.selectedLorebook && list.length > 0) {
            uiState.selectedLorebook = list[0];
        }
        if (uiState.activeTab === 'cast' && uiState.castView.mode === 'list') {
            renderActiveTab();
        }
    } catch (err) {
        console.error('[Bleach RPG Hub] Failed refreshing lorebook list:', err);
        notify('error', 'Could not fetch World Info lorebook list.');
    }
}

function renderCastTab(container) {
    const s = getSettings();

    // VIEW A: CHARACTER PROFILE
    if (uiState.castView.mode === 'profile') {
        const member = s.cast.find(c => c.id === uiState.castView.selectedId);
        if (!member) {
            uiState.castView = { mode: 'list', selectedId: null, deleteArmedId: null };
            renderCastTab(container);
            return;
        }

        const abilitiesHtml = member.abilities && member.abilities.length > 0
            ? member.abilities.map(ab => `<li class="brh-ability-item">${escapeHtml(ab)}</li>`).join('')
            : '<li class="brh-ability-empty">No abilities recorded yet.</li>';

        container.innerHTML = `
            <div class="brh-nav-row brh-nav-split">
                <button type="button" class="brh-btn brh-btn-ghost" id="brh-cast-back">← Back to Cast</button>
                <button type="button" class="brh-btn brh-btn-secondary" id="brh-cast-open-edit">Edit</button>
            </div>
            <section class="brh-section">
                <div class="brh-profile-hero" style="border-color:${escapeHtml(member.color || '#38bdf8')}66;">
                    ${renderCastAvatar(member, 'brh-avatar-lg')}
                    <h3 class="brh-profile-name" style="color:${escapeHtml(member.color || '#38bdf8')};">${escapeHtml(member.name)}</h3>
                    <div class="brh-color-tag">
                        <span class="brh-swatch-dot" style="background:${escapeHtml(member.color || '#38bdf8')};"></span>
                        <span>Chat Dialogue Colour: ${escapeHtml(member.color || '#38bdf8')}</span>
                    </div>
                    <p class="brh-profile-desc">${escapeHtml(member.description || 'No description yet.')}</p>
                </div>

                <h4 class="brh-subsection-title">Abilities &amp; Moves (${(member.abilities || []).length})</h4>
                <ul class="brh-ability-list">${abilitiesHtml}</ul>
            </section>
        `;

        container.querySelector('#brh-cast-back').addEventListener('click', () => {
            uiState.castView = { mode: 'list', selectedId: null, deleteArmedId: null };
            renderActiveTab();
        });
        container.querySelector('#brh-cast-open-edit').addEventListener('click', () => {
            uiState.castView = { mode: 'edit', selectedId: member.id, deleteArmedId: null };
            renderActiveTab();
        });
        return;
    }

    // VIEW B: EDIT CHARACTER
    if (uiState.castView.mode === 'edit') {
        const member = s.cast.find(c => c.id === uiState.castView.selectedId);
        if (!member) {
            uiState.castView = { mode: 'list', selectedId: null, deleteArmedId: null };
            renderCastTab(container);
            return;
        }

        const isDeleteArmed = uiState.castView.deleteArmedId === member.id;
        const presetsHtml = COLOR_PRESETS.map(hex => `
            <button type="button" class="brh-color-preset ${member.color === hex ? 'brh-preset-active' : ''}" data-preset-color="${hex}" style="background:${hex};" aria-label="Select colour ${hex}"></button>
        `).join('');

        container.innerHTML = `
            <div class="brh-nav-row">
                <button type="button" class="brh-btn brh-btn-ghost" id="brh-edit-back">← Back</button>
            </div>
            <section class="brh-section">
                <h3 class="brh-section-title">Edit Character</h3>

                <div class="brh-avatar-editor">
                    <div id="brh-edit-avatar-preview">${renderCastAvatar(member, 'brh-avatar-lg')}</div>
                    <div class="brh-avatar-actions">
                        <label class="brh-btn brh-btn-secondary brh-file-label">
                            Choose Picture
                            <input type="file" id="brh-avatar-file" accept="image/*" hidden />
                        </label>
                        ${member.avatar ? '<button type="button" id="brh-avatar-clear" class="brh-btn brh-btn-ghost">Remove Photo</button>' : ''}
                        <span class="brh-hint">Resized to 128×128 JPEG automatically.</span>
                    </div>
                </div>

                <label class="brh-field">
                    <span>Character Name</span>
                    <input type="text" id="brh-edit-name" class="brh-input" value="${escapeHtml(member.name)}" maxlength="80" />
                </label>

                <label class="brh-field">
                    <span>Chat Dialogue Colour</span>
                    <div class="brh-color-row">
                        <input type="color" id="brh-edit-color" class="brh-color-input" value="${escapeHtml(member.color || '#38bdf8')}" />
                        <span id="brh-edit-color-hex" class="brh-mono">${escapeHtml(member.color || '#38bdf8')}</span>
                    </div>
                    <div class="brh-preset-grid">${presetsHtml}</div>
                </label>

                <label class="brh-field">
                    <span>Short Description</span>
                    <textarea id="brh-edit-desc" class="brh-textarea" rows="3">${escapeHtml(member.description || '')}</textarea>
                </label>

                <label class="brh-field">
                    <span>Abilities / Moves (one per line)</span>
                    <textarea id="brh-edit-abilities" class="brh-textarea" rows="6">${escapeHtml((member.abilities || []).join('\n'))}</textarea>
                </label>

                <div class="brh-stack">
                    <button type="button" id="brh-edit-save" class="brh-btn brh-btn-primary brh-btn-full">Save Character</button>
                    <button type="button" id="brh-edit-delete" class="brh-btn brh-btn-danger brh-btn-full">
                        ${isDeleteArmed ? 'Tap Again to Confirm Delete' : 'Delete Character'}
                    </button>
                </div>
            </section>
        `;

        let pendingAvatar = member.avatar || '';

        container.querySelector('#brh-edit-back').addEventListener('click', () => {
            uiState.castView = { mode: 'profile', selectedId: member.id, deleteArmedId: null };
            renderActiveTab();
        });

        container.querySelector('#brh-avatar-file').addEventListener('change', async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
                pendingAvatar = await compressAvatarFile(file);
                const preview = container.querySelector('#brh-edit-avatar-preview');
                if (preview) {
                    preview.innerHTML = `<img class="brh-avatar brh-avatar-lg" src="${escapeHtml(pendingAvatar)}" alt="Preview">`;
                }
                notify('info', 'Picture compressed to 128×128. Tap Save Character to keep it.');
            } catch (err) {
                console.error('[Bleach RPG Hub] Avatar compression failed:', err);
                notify('error', err.message || 'Could not process image.');
            }
        });

        const clearBtn = container.querySelector('#brh-avatar-clear');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                pendingAvatar = '';
                const preview = container.querySelector('#brh-edit-avatar-preview');
                if (preview) {
                    preview.innerHTML = renderCastAvatar({ ...member, avatar: '' }, 'brh-avatar-lg');
                }
            });
        }

        const colorInput = container.querySelector('#brh-edit-color');
        const hexSpan = container.querySelector('#brh-edit-color-hex');
        colorInput.addEventListener('input', () => {
            hexSpan.textContent = colorInput.value;
        });

        container.querySelectorAll('[data-preset-color]').forEach(btn => {
            btn.addEventListener('click', () => {
                const hex = btn.dataset.presetColor;
                colorInput.value = hex;
                hexSpan.textContent = hex;
            });
        });

        container.querySelector('#brh-edit-save').addEventListener('click', () => {
            const newName = container.querySelector('#brh-edit-name').value.trim();
            if (!newName) {
                notify('warning', 'Character name cannot be empty.');
                return;
            }
            member.name = newName;
            member.color = colorInput.value || '#38bdf8';
            member.description = container.querySelector('#brh-edit-desc').value.trim();
            member.abilities = container.querySelector('#brh-edit-abilities').value
                .split('\n')
                .map(line => line.trim())
                .filter(Boolean);
            member.avatar = pendingAvatar;

            saveSettings();
            checkSettingsPayloadSize();
            formatAllMessages();
            notify('success', `Saved ${member.name}.`);
            uiState.castView = { mode: 'profile', selectedId: member.id, deleteArmedId: null };
            renderActiveTab();
        });

        container.querySelector('#brh-edit-delete').addEventListener('click', () => {
            if (uiState.castView.deleteArmedId !== member.id) {
                uiState.castView.deleteArmedId = member.id;
                renderActiveTab();
                return;
            }
            s.cast = s.cast.filter(c => c.id !== member.id);
            saveSettings();
            formatAllMessages();
            notify('info', `Deleted ${member.name}.`);
            uiState.castView = { mode: 'list', selectedId: null, deleteArmedId: null };
            renderActiveTab();
        });
        return;
    }

    // VIEW C: CAST LIST + LOREBOOK SCANNER
    if (uiState.worldInfoList.length === 0) {
        // Trigger async discovery once without blocking initial paint
        listWorldInfoBooks().then(list => {
            if (list.length > 0) {
                uiState.worldInfoList = list;
                if (!uiState.selectedLorebook) uiState.selectedLorebook = list[0];
                if (uiState.isOpen && uiState.activeTab === 'cast' && uiState.castView.mode === 'list') {
                    renderActiveTab();
                }
            }
        });
    }

    const lorebookOptions = uiState.worldInfoList.length > 0
        ? uiState.worldInfoList.map(name =>
            `<option value="${escapeHtml(name)}" ${uiState.selectedLorebook === name ? 'selected' : ''}>${escapeHtml(name)}</option>`
        ).join('')
        : '<option value="">No lorebooks found (tap Refresh)</option>';

    const scanProgressHtml = uiState.scanState.running
        ? `
            <div class="brh-scan-progress">
                <div class="brh-scan-progress-top">
                    <span id="brh-scan-status-text">${escapeHtml(uiState.scanState.label)}</span>
                    <button type="button" id="brh-scan-cancel" class="brh-btn brh-btn-danger brh-btn-sm">Stop</button>
                </div>
                <div class="brh-bar-track">
                    <div id="brh-scan-bar-fill" class="brh-bar-fill" style="width:${uiState.scanState.total ? Math.round((uiState.scanState.current / uiState.scanState.total) * 100) : 5}%;background:#38bdf8;"></div>
                </div>
            </div>
        `
        : '';

    const castCardsHtml = s.cast.length > 0
        ? s.cast.map(member => `
            <div class="brh-cast-row">
                <button type="button" class="brh-cast-main" data-open-cast="${member.id}">
                    ${renderCastAvatar(member)}
                    <div class="brh-cast-info">
                        <strong style="color:${escapeHtml(member.color || '#f8fafc')};">${escapeHtml(member.name)}</strong>
                        <span>${(member.abilities || []).length} ${(member.abilities || []).length === 1 ? 'ability' : 'abilities'}</span>
                    </div>
                </button>
                <button type="button" class="brh-btn brh-btn-secondary brh-btn-sm" data-edit-cast="${member.id}">Edit</button>
            </div>
        `).join('')
        : `<div class="brh-empty-box">No cast characters yet. Scan a Lorebook above or add one manually.</div>`;

    container.innerHTML = `
        <section class="brh-section">
            <h3 class="brh-section-title">Scan Lorebook</h3>
            <p class="brh-hint">Pick a SillyTavern World Info file to auto-detect Bleach characters &amp; moves.</p>
            <div class="brh-lorebook-row">
                <select id="brh-lorebook-select" class="brh-select" ${uiState.scanState.running ? 'disabled' : ''}>
                    ${lorebookOptions}
                </select>
                <button type="button" id="brh-refresh-lorebooks" class="brh-btn brh-btn-secondary" ${uiState.scanState.running ? 'disabled' : ''} aria-label="Refresh lorebooks">↻</button>
            </div>
            <div class="brh-btn-row">
                <button type="button" id="brh-scan-lorebook-btn" class="brh-btn brh-btn-primary" ${uiState.scanState.running || uiState.worldInfoList.length === 0 ? 'disabled' : ''}>
                    ${uiState.scanState.running ? 'Scanning...' : 'Scan Lorebook'}
                </button>
                <button type="button" id="brh-add-cast-btn" class="brh-btn brh-btn-secondary">+ Add Character</button>
            </div>
            ${scanProgressHtml}
        </section>

        <section class="brh-section">
            <h3 class="brh-section-title">Cast (${s.cast.length})</h3>
            <p class="brh-hint">AI dialogue written as <code>Name: "Dialogue"</code> shows their saved avatar &amp; colour in chat.</p>
            <div class="brh-stack">${castCardsHtml}</div>
        </section>
    `;

    container.querySelector('#brh-lorebook-select').addEventListener('change', (e) => {
        uiState.selectedLorebook = e.target.value;
    });
    container.querySelector('#brh-refresh-lorebooks').addEventListener('click', refreshLorebooksIntoUi);
    container.querySelector('#brh-scan-lorebook-btn').addEventListener('click', scanSelectedLorebook);

    const cancelBtn = container.querySelector('#brh-scan-cancel');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            uiState.scanState.cancelRequested = true;
            cancelBtn.disabled = true;
            cancelBtn.textContent = 'Stopping...';
        });
    }

    container.querySelector('#brh-add-cast-btn').addEventListener('click', () => {
        const newMember = {
            id: `cast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: 'New Character',
            description: '',
            abilities: [],
            avatar: '',
            color: COLOR_PRESETS[s.cast.length % COLOR_PRESETS.length],
        };
        s.cast.push(newMember);
        saveSettings();
        uiState.castView = { mode: 'edit', selectedId: newMember.id, deleteArmedId: null };
        renderActiveTab();
    });

    container.querySelectorAll('[data-open-cast]').forEach(btn => {
        btn.addEventListener('click', () => {
            uiState.castView = { mode: 'profile', selectedId: btn.dataset.openCast, deleteArmedId: null };
            renderActiveTab();
        });
    });

    container.querySelectorAll('[data-edit-cast]').forEach(btn => {
        btn.addEventListener('click', () => {
            uiState.castView = { mode: 'edit', selectedId: btn.dataset.editCast, deleteArmedId: null };
            renderActiveTab();
        });
    });
}

// ----------------------------------------------------------------------------
// TAB 4: PROGRESSION
// ----------------------------------------------------------------------------

function renderProgressionTab(container) {
    const s = getSettings();
    const prog = s.progression;
    const ctx = getSTContext();
    const userName = ctx.name1 || '{{user}}';
    const race = getActiveRaceInfo(prog);

    const maxIdx = Math.max(0, race.stages.length - 1);
    prog.stageIndex = Math.max(0, Math.min(prog.stageIndex || 0, maxIdx));
    const stagePct = Math.max(0, Math.min(100, Math.round(prog.stagePercent || 0)));

    // Overall progress across all stages (0..100%)
    const overallPct = maxIdx === 0
        ? stagePct
        : Math.min(100, Math.round(((prog.stageIndex + (stagePct / 100)) / race.stages.length) * 100));

    const raceOptions = Object.values(BUILTIN_RACES).map(r =>
        `<option value="${r.id}" ${prog.raceId === r.id ? 'selected' : ''}>${escapeHtml(r.name)}</option>`
    ).join('');

    const stageLabelsHtml = race.stages.map((label, idx) => {
        const stateClass = idx < prog.stageIndex
            ? 'brh-stage-done'
            : idx === prog.stageIndex
                ? 'brh-stage-current'
                : '';
        return `
            <button type="button" class="brh-stage-chip ${stateClass}" data-stage-idx="${idx}">
                <span class="brh-stage-num">${idx + 1}</span>
                <span>${escapeHtml(label)}</span>
            </button>
        `;
    }).join('');

    const customEditorHtml = prog.raceId === 'custom'
        ? `
            <section class="brh-section brh-custom-race-box">
                <h3 class="brh-section-title">Custom Race Builder</h3>
                <label class="brh-field">
                    <span>Custom Race Name</span>
                    <input type="text" id="brh-custom-race-name" class="brh-input" value="${escapeHtml(prog.customRaceName)}" maxlength="60" />
                </label>
                <label class="brh-field">
                    <span>Stages (one per line, in progression order)</span>
                    <textarea id="brh-custom-stages" class="brh-textarea" rows="5">${escapeHtml(prog.customStages.join('\n'))}</textarea>
                </label>
                <button type="button" id="brh-save-custom-race" class="brh-btn brh-btn-secondary brh-btn-full">Apply Custom Race</button>
            </section>
        `
        : '';

    container.innerHTML = `
        <section class="brh-section">
            <div class="brh-prog-header">
                <span class="brh-banner-label">${escapeHtml(userName)} · Progression</span>
                <h3 class="brh-prog-race-title">${escapeHtml(race.name)}</h3>
                <div class="brh-prog-stage-now">
                    Current Stage: <strong>${escapeHtml(race.stages[prog.stageIndex])}</strong>
                    <span>(${stagePct}% mastery)</span>
                </div>
            </div>

            <div class="brh-prog-bar-wrap">
                <div class="brh-bar-track brh-bar-lg">
                    <div class="brh-bar-fill" id="brh-prog-overall-fill" style="width:${overallPct}%;background:linear-gradient(90deg,#38bdf8,#a855f7);"></div>
                </div>
                <div class="brh-prog-meta">
                    <span>Stage ${prog.stageIndex + 1} of ${race.stages.length}</span>
                    <span id="brh-prog-overall-label">${overallPct}% Overall</span>
                </div>
            </div>

            <label class="brh-field">
                <span>Race Path</span>
                <select id="brh-race-select" class="brh-select">${raceOptions}</select>
            </label>
        </section>

        ${customEditorHtml}

        <section class="brh-section">
            <h3 class="brh-section-title">Select Stage</h3>
            <div class="brh-stage-list">${stageLabelsHtml}</div>

            <div class="brh-field brh-slider-block">
                <div class="brh-slider-top">
                    <span>Mastery Within Current Stage</span>
                    <strong id="brh-stage-pct-val">${stagePct}%</strong>
                </div>
                <input type="range" id="brh-stage-slider" class="brh-slider" min="0" max="100" step="5" value="${stagePct}" />
                <div class="brh-btn-row">
                    <button type="button" id="brh-stage-prev" class="brh-btn brh-btn-secondary">− Prev Stage</button>
                    <button type="button" id="brh-stage-next" class="brh-btn brh-btn-primary">+ Next Stage</button>
                </div>
            </div>
        </section>
    `;

    container.querySelector('#brh-race-select').addEventListener('change', (e) => {
        prog.raceId = e.target.value;
        prog.stageIndex = 0;
        prog.stagePercent = 0;
        saveSettings();
        notify('info', `Race changed to ${getActiveRaceInfo(prog).name}.`);
        renderActiveTab();
    });

    container.querySelectorAll('[data-stage-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
            prog.stageIndex = Number(btn.dataset.stageIdx || 0);
            saveSettings();
            renderActiveTab();
        });
    });

    const slider = container.querySelector('#brh-stage-slider');
    slider.addEventListener('input', () => {
        prog.stagePercent = Number(slider.value || 0);
        const pctEl = container.querySelector('#brh-stage-pct-val');
        if (pctEl) pctEl.textContent = `${prog.stagePercent}%`;

        const nextOverall = maxIdx === 0
            ? prog.stagePercent
            : Math.min(100, Math.round(((prog.stageIndex + (prog.stagePercent / 100)) / race.stages.length) * 100));
        const fillEl = container.querySelector('#brh-prog-overall-fill');
        const labelEl = container.querySelector('#brh-prog-overall-label');
        if (fillEl) fillEl.style.width = `${nextOverall}%`;
        if (labelEl) labelEl.textContent = `${nextOverall}% Overall`;
    });
    slider.addEventListener('change', () => {
        saveSettings();
    });

    container.querySelector('#brh-stage-prev').addEventListener('click', () => {
        if (prog.stageIndex > 0) {
            prog.stageIndex--;
            saveSettings();
            renderActiveTab();
        }
    });

    container.querySelector('#brh-stage-next').addEventListener('click', () => {
        if (prog.stageIndex < maxIdx) {
            prog.stageIndex++;
            saveSettings();
            renderActiveTab();
        }
    });

    const saveCustomBtn = container.querySelector('#brh-save-custom-race');
    if (saveCustomBtn) {
        saveCustomBtn.addEventListener('click', () => {
            const customName = container.querySelector('#brh-custom-race-name').value.trim();
            const customStages = container.querySelector('#brh-custom-stages').value
                .split('\n')
                .map(x => x.trim())
                .filter(Boolean);

            if (!customName || customStages.length === 0) {
                notify('warning', 'Enter a custom race name and at least one stage.');
                return;
            }
            prog.customRaceName = customName;
            prog.customStages = customStages;
            prog.stageIndex = Math.min(prog.stageIndex, customStages.length - 1);
            saveSettings();
            notify('success', `Custom race "${customName}" saved.`);
            renderActiveTab();
        });
    }
}

// ============================================================================
// 8. INITIALIZATION & SILLYTAVERN EVENT HOOKS
// ============================================================================

function bindSillyTavernEvents() {
    const ctx = getSTContext();
    const eventSource = ctx.eventSource;
    const eventTypes = ctx.eventTypes || ctx.event_types || {};

    if (!eventSource || typeof eventSource.on !== 'function') {
        console.warn('[Bleach RPG Hub] eventSource not available on getContext().');
        return;
    }

    const onRender = (messageId) => {
        if (messageId !== undefined && messageId !== null) {
            formatMessageById(messageId);
        } else {
            formatAllMessages();
        }
    };

    if (eventTypes.CHARACTER_MESSAGE_RENDERED) {
        eventSource.on(eventTypes.CHARACTER_MESSAGE_RENDERED, onRender);
    }
    if (eventTypes.USER_MESSAGE_RENDERED) {
        eventSource.on(eventTypes.USER_MESSAGE_RENDERED, onRender);
    }
    if (eventTypes.MESSAGE_EDITED) {
        eventSource.on(eventTypes.MESSAGE_EDITED, onRender);
    }
    if (eventTypes.MESSAGE_SWIPED) {
        eventSource.on(eventTypes.MESSAGE_SWIPED, onRender);
    }
    if (eventTypes.CHAT_CHANGED) {
        eventSource.on(eventTypes.CHAT_CHANGED, () => {
            syncExtensionPrompt();
            setTimeout(formatAllMessages, 120);
        });
    }
    if (eventTypes.GENERATION_STARTED) {
        eventSource.on(eventTypes.GENERATION_STARTED, () => {
            syncExtensionPrompt();
        });
    }
    if (eventTypes.APP_READY) {
        eventSource.on(eventTypes.APP_READY, () => {
            getSettings();
            syncExtensionPrompt();
            formatAllMessages();
        });
    }
}

function initExtension() {
    try {
        getSettings();
        ensureOverlayMounted();
        bindSillyTavernEvents();
        registerHubSlashCommands();
        syncExtensionPrompt();
        setTimeout(formatAllMessages, 250);
    } catch (err) {
        console.error('[Bleach RPG Hub] Initialization error:', err);
        notify('error', 'Bleach RPG Hub encountered an error during startup.');
    }
}

if (typeof jQuery !== 'undefined') {
    jQuery(() => initExtension());
} else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initExtension);
} else {
    initExtension();
}
