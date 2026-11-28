/**
 * Bleach RPG Hub v2.0.0 — Mobile-First SillyTavern Extension (Android Chrome)
 * Persists all data in extension_settings["bleach_rpg_hub"] with safe v1->v2 migration.
 */

const MODULE_NAME = 'bleach_rpg_hub';
const PROMPT_KEY = 'bleach_rpg_hub_context';
const MAX_AVATAR_PX = 128;
const AVATAR_JPEG_QUALITY = 0.78;
const SOFT_SETTINGS_WARN_BYTES = 650 * 1024;
const RECENT_CHAT_SCAN = 6;

// ============================================================================
// 1. STATIC DATA & DEFAULTS
// ============================================================================

const STAT_DEFS = [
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
    soul_reaper: { id: 'soul_reaper', name: 'Soul Reaper (Shinigami)', stages: ['Student', 'Unseated', 'Seated Officer', 'Lieutenant', 'Captain'] },
    hollow: { id: 'hollow', name: 'Hollow', stages: ['Gillian / Fishbone', 'Adjuchas', 'Vasto Lorde', 'Arrancar'] },
    human: { id: 'human', name: 'Human', stages: ['Spiritually Unaware', 'Spiritually Aware', 'Spirit Medium', 'Awakened Soul'] },
    quincy: { id: 'quincy', name: 'Quincy', stages: ['Initiate', 'Marksman', 'Soldat', 'Sternritter', 'Schutzstaffel'] },
    fullbringer: { id: 'fullbringer', name: 'Fullbringer', stages: ['Latent', 'Incomplete Fullbring', 'Completed Fullbring', 'Mastered Fullbring'] },
    visored: { id: 'visored', name: 'Visored', stages: ['Dormant Hollow', 'Inner Struggle', 'Masked', 'Hollow Mastery', 'Resurrección Hybrid'] },
    custom: { id: 'custom', name: 'Custom Race', stages: ['Stage 1', 'Stage 2', 'Stage 3'] },
};

const CAST_RACES = ['Soul Reaper', 'Hollow', 'Arrancar', 'Quincy', 'Human', 'Fullbringer', 'Visored', 'Other'];
const CAST_RANKS = [
    'Captain-Commander', 'Captain', 'Lieutenant', 'Seated Officer', 'Unseated', 'Zero Division',
    'Espada #', 'Privaron Espada', 'Fracción', 'Arrancar', 'Vasto Lorde', 'Adjuchas',
    'Quincy Sternritter', 'Schutzstaffel', 'Soldat', 'Fullbringer', 'Visored', 'Civilian', 'Custom',
];
const ABILITY_TYPES = ['Shikai', 'Bankai', 'Kido', 'Cero', 'Resurrección', 'Schrift', 'Vollständig', 'Fullbring', 'Hollow Mask', 'Zanjutsu', 'Hakuda', 'Hohō', 'Passive', 'Technique'];
const POWER_LEVELS = ['Low', 'Moderate', 'High', 'Lieutenant-Class', 'Captain-Class', 'Transcendent'];
const RELATIONSHIPS = ['Stranger', 'Friend', 'Close Friend', 'Ally', 'Admiration', 'Lover', 'Rival', 'Jealousy', 'Hatred', 'Enemy', 'Nemesis', 'Mentor', 'Student', 'Family', 'Custom'];
const ZANPAKUTO_STAGES = ['Sealed', 'Zanpakutō Spirit Contact', 'Shikai', 'False Bankai', 'True Bankai'];
const COLOR_PRESETS = ['#38bdf8', '#f97316', '#ef4444', '#a855f7', '#22c55e', '#eab308', '#ec4899', '#e2e8f0'];

const OTHER_RACE_POWERS = {
    hollow: { title: 'Hollow / Arrancar Powers', l1: 'Resurrección Name & Command', l2: 'Cero Types (Cero, Gran Rey, Oscuras)', stages: ['Hollow Instinct', 'Cero Awakening', 'Mask Fracture', 'Resurrección', 'Segunda Etapa'] },
    quincy: { title: 'Quincy Schrift & Vollständig', l1: 'Schrift Letter & Name', l2: 'Vollständig & Spirit Weapon', stages: ['Reishi Gathering', 'Spirit Bow', 'Blut Vene / Arterie', 'Schrift Awakening', 'Vollständig'] },
    fullbringer: { title: 'Fullbring Mastery', l1: 'Fullbring Name & Focus Object', l2: 'Bringer Light & Secondary Traits', stages: ['Object Affinity', 'Bringer Light', 'Incomplete Fullbring', 'Completed Fullbring', 'Mastered Fullbring'] },
    visored: { title: 'Visored Hollowification', l1: 'Hollow Mask Pattern & Zanpakutō', l2: 'Mask Duration & Cero Traits', stages: ['Inner Hollow Stirring', 'Subjugation Trial', 'Brief Mask', 'Sustained Mask & Cero', 'Resurrección Hybrid'] },
    human: { title: 'Awakened Human Spirit', l1: 'Awakened Power / Artifact', l2: 'Spiritual Limits & Traits', stages: ['Spirit Sense', 'Reishi Sight', 'Spiritual Barrier', 'Awakened Technique'] },
    custom: { title: 'Custom Race Powers', l1: 'Signature Power / Form', l2: 'Secondary Technique / Release', stages: ['Dormant', 'Awakened', 'Refined', 'Mastered', 'Transcendent'] },
};

const INNER_WORLD_THEMES = [
    { id: 'skyscrapers', name: 'Endless Sideways Skyscrapers', subtitle: 'Gravity-defying steel towers drifting in pale mist' },
    { id: 'tundra', name: 'Frozen Tundra', subtitle: 'Crystalline ice plains under an aurora sky' },
    { id: 'desert', name: 'Burning Desert', subtitle: 'Scorching crimson dunes beneath a blazing sun' },
    { id: 'forest', name: 'Dark Forest', subtitle: 'Moonlit towering pines veiled in fog' },
    { id: 'ocean', name: 'Endless Ocean', subtitle: 'Mirror-dark waters reflecting fractured stars' },
    { id: 'storm', name: 'Stormy Sky', subtitle: 'Crackling violet thunderclouds and slanted rain' },
    { id: 'blossoms', name: 'Cherry Blossom Field', subtitle: 'Twilight winds carrying luminous drifting petals' },
    { id: 'temple', name: 'Ruined Temple', subtitle: 'Shattered stone pillars glowing with floating embers' },
];

const REALMS = [
    {
        id: 'seireitei', name: 'Seireitei', subtitle: 'Walled City of the Gotei 13', accent: '#38bdf8', worldNode: { x: 180, y: 120 }, mapStyle: 'seireitei',
        locations: [
            { id: 'div_1', name: '1st Division Barracks', x: 180, y: 82, desc: 'Headquarters of the Captain-Commander and elite command unit.' },
            { id: 'div_2', name: '2nd Division Barracks', x: 222, y: 92, desc: 'Base of the Onmitsukidō (Stealth Force) for espionage and rapid strikes.' },
            { id: 'div_3', name: '3rd Division Barracks', x: 256, y: 118, desc: 'Support and defense barracks marked by solemn vigilance.' },
            { id: 'div_4', name: '4th Division Barracks', x: 274, y: 158, desc: 'Medical and relief headquarters providing Kaido healing.' },
            { id: 'div_5', name: '5th Division Barracks', x: 272, y: 202, desc: 'Balanced Kido and combat division along the southern avenues.' },
            { id: 'div_6', name: '6th Division Barracks', x: 248, y: 240, desc: 'Noble-tradition division enforcing Soul Society law and protocol.' },
            { id: 'div_7', name: '7th Division Barracks', x: 208, y: 266, desc: 'Stalwart front-line quarters honoring loyalty and defense.' },
            { id: 'div_8', name: '8th Division Barracks', x: 158, y: 268, desc: 'Quiet courtyards housing veteran, unorthodox swordsmen.' },
            { id: 'div_9', name: '9th Division Barracks', x: 114, y: 246, desc: 'Security division guarding Seireitei and publishing the Communication.' },
            { id: 'div_10', name: '10th Division Barracks', x: 90, y: 208, desc: 'High-tempo investigative and rapid-response patrol division.' },
            { id: 'div_11', name: '11th Division Barracks', x: 86, y: 162, desc: 'Fierce combat division where Zanjutsu and raw battle strength rule.' },
            { id: 'div_12', name: '12th Division (SRDI)', x: 102, y: 120, desc: 'Shinigami Research & Development Institute tracking spirit portals.' },
            { id: 'div_13', name: '13th Division Barracks', x: 136, y: 92, desc: 'Division overseeing Karakura Town patrols and Mortal World balance.' },
            { id: 'senzaikyu', name: 'Senzaikyu', x: 180, y: 138, desc: 'White Tower of Penitence built with Reiatsu-suppressing Sekkiseki stone.' },
            { id: 'sokyoku_hill', name: 'Sokyoku Hill', x: 180, y: 184, desc: 'Cliffside plateau overlooking Seireitei, site of executions and duels.' },
            { id: 'central_46', name: 'Central 46 Chambers', x: 180, y: 226, desc: 'Restricted underground judicial complex ruling Soul Society law.' },
        ],
    },
    {
        id: 'rukongai', name: 'Rukongai (Soul Society)', subtitle: 'Outer Districts 1–80', accent: '#60a5fa', worldNode: { x: 278, y: 155 }, mapStyle: 'rukongai',
        locations: [
            { id: 'ruk_1_20', name: 'Inner Districts (1–20)', x: 180, y: 112, desc: 'Peaceful inner towns like Junrinan (#1) with markets and order.' },
            { id: 'ruk_21_40', name: 'Mid-North & East (21–40)', x: 256, y: 165, desc: 'Busy outer districts of merchants, artisans, and wandering souls.' },
            { id: 'ruk_41_60', name: 'Mid-South & West (41–60)', x: 108, y: 195, desc: 'Impoverished districts with scarce food and strained order.' },
            { id: 'ruk_61_75', name: 'Outer Frontier (61–75)', x: 235, y: 245, desc: 'Harsh, largely unpoliced borderlands where only the strong endure.' },
            { id: 'ruk_76_80', name: 'Lawless Districts (76–80: Zaraki)', x: 120, y: 268, desc: 'Infamous fringes including Kusajishi (#79) and Zaraki (#80).' },
            { id: 'seireitei_gates', name: 'Four Great Gates Approach', x: 180, y: 180, desc: 'Massive Sekkiseki walls and giant-guarded gates bordering Seireitei.' },
        ],
    },
    {
        id: 'hueco_mundo', name: 'Hueco Mundo', subtitle: 'White Sands & Eternal Night', accent: '#e2e8f0', worldNode: { x: 92, y: 215 }, mapStyle: 'hueco_mundo',
        locations: [
            { id: 'las_noches', name: 'Las Noches', x: 180, y: 124, desc: 'Colossal white dome fortress housing the throne halls and Espada.' },
            { id: 'desert', name: 'White Sands Desert', x: 92, y: 175, desc: 'Endless quartz dunes and petrified trees under a crescent moon.' },
            { id: 'forest_of_menos', name: 'Forest of Menos', x: 180, y: 252, desc: 'Subterranean cavern beneath the dunes stalked by Gillian and Adjuchas.' },
            { id: 'tres_cifras', name: 'Tres Cifras Nest', x: 274, y: 172, desc: 'Desolate inner sector inhabited by Privaron Espada.' },
            { id: 'garganta_rift', name: 'Garganta Dimensional Rift', x: 258, y: 248, desc: 'Unstable tear in the void linking Hueco Mundo to other realms.' },
        ],
    },
    {
        id: 'royal_realm', name: "Soul King's Palace (Royal Realm)", subtitle: 'Realm of the Zero Division', accent: '#f59e0b', worldNode: { x: 180, y: 42 }, mapStyle: 'royal_realm',
        locations: [
            { id: 'royal_hall', name: 'Main Royal Palace', x: 180, y: 176, desc: 'Sacred center suspended in dense Reishi skies.' },
            { id: 'tenchuren', name: "Tenchūren (Kirinji's Springs)", x: 180, y: 84, desc: 'Restorative blood and bone springs purging corruption and wounds.' },
            { id: 'gaoden', name: "Gaōden (Hikifune's Palace)", x: 272, y: 148, desc: 'Banquet estate where spiritual cuisine elevates Reiatsu.' },
            { id: 'hooden', name: "Hōōden (Ōetsu's Forge)", x: 238, y: 256, desc: 'Cliffside forge of the Zanpakutō creator filled with Asauchi.' },
            { id: 'riden', name: "Riden (Senjumaru's Loom)", x: 122, y: 256, desc: 'Serene pavilion where Oken-grade spiritual garments are woven.' },
            { id: 'ichibe_sanctum', name: "Ichibē's Sanctum", x: 88, y: 148, desc: 'Ancient ink-washed shrine of the Monk Who Calls the Real Name.' },
        ],
    },
    {
        id: 'hell', name: 'Hell (Jigoku)', subtitle: 'Abyss of the Condemned', accent: '#ef4444', worldNode: { x: 268, y: 248 }, mapStyle: 'hell',
        locations: [
            { id: 'hell_gate', name: 'Gates of Hell', x: 180, y: 84, desc: 'Monumental skeletal doors claiming irredeemable souls.' },
            { id: 'hell_cubes', name: 'Layer I: Shifting Cubes', x: 112, y: 148, desc: 'Floating monoliths patrolled by towering Kushānada guardians.' },
            { id: 'hell_pond', name: 'Layer II: Crimson Pond', x: 248, y: 172, desc: 'Toxic blood-red expanse dotted with pale bone lotuses.' },
            { id: 'hell_ravine', name: 'Layer III: Acidic Ravine', x: 124, y: 226, desc: 'Jagged chasms filled with searing haze and spiritual erosion.' },
            { id: 'punishment_realms', name: 'Deep Punishment Realms', x: 180, y: 278, desc: 'Deepest chained strata radiating ominous ancient Reiatsu.' },
        ],
    },
    {
        id: 'human_world', name: 'Human World (Karakura Town)', subtitle: 'High-Reishi Mortal Town', accent: '#22c55e', worldNode: { x: 96, y: 112 }, mapStyle: 'human_world',
        locations: [
            { id: 'urahara_shop', name: 'Urahara Shop', x: 108, y: 118, desc: 'Candy shop concealing a subterranean training arena and Senkaimon.' },
            { id: 'karakura_high', name: 'Karakura High School', x: 248, y: 114, desc: 'Local school frequented by spiritually aware youths.' },
            { id: 'kurosaki_clinic', name: 'Kurosaki Clinic', x: 116, y: 204, desc: 'Quiet neighborhood clinic carrying faint spiritual pressure.' },
            { id: 'karakura_riverbank', name: 'Karakura Riverbank', x: 196, y: 196, desc: 'Concrete embankments where Hollows often appear after dusk.' },
            { id: 'warehouse_district', name: 'Abandoned Warehouses', x: 264, y: 256, desc: 'Secluded industrial lots for covert spiritual clashes.' },
            { id: 'karakura_plaza', name: 'Karakura Central Plaza', x: 162, y: 266, desc: 'Bustling commercial hub crowded with unaware humans.' },
        ],
    },
];

const DEFAULT_SETTINGS = {
    schemaVersion: 2,
    autoInjectCast: true,
    stats: { Reiatsu: 35, Strength: 30, Speed: 30, Kido: 20, Zanjutsu: 35, Hakuda: 25, 'Hohō': 30, Defense: 25 },
    worldRules: [
        '- Respect Reiatsu scaling: higher spiritual pressure gaps create tangible suppression.',
        '- Rank limits apply: Unseated/Seated officers cannot casually use Bankai; releases drain stamina.',
        '- Lethal injuries require 4th Division Kaido, high-tier healing, or retreat.',
        '- Cross-realm travel requires Senkaimon, Garganta, or Oken and draws faction notice.',
    ].join('\n'),
    currentLocation: { realmId: 'seireitei', realmName: 'Seireitei', locationId: 'div_13', locationName: '13th Division Barracks' },
    castFolders: [],
    cast: [],
    progression: { raceId: 'soul_reaper', stageIndex: 1, stagePercent: 25, customRaceName: 'Hybrid Soul', customStages: ['Awakening', 'Tempered', 'Ascendant', 'Transcendent'] },
    spiritPower: {
        zanpakuto: {
            spiritName: 'Unnamed Spirit', swordName: 'Asauchi', shikaiName: '', shikaiCommand: '', bankaiName: '',
            personality: 'Stoic, sharp-tongued, and fiercely protective when tested.',
            appearance: 'A tall silhouette wrapped in twilight cloth surrounded by faint Reiatsu embers.',
            avatar: '', color: '#38bdf8', notes: '', stageIndex: 0, stagePercent: 15, abilities: [],
        },
        otherRaces: {},
        innerWorldHistory: [],
    },
};

// ============================================================================
// 2. STATE, CONTEXT BRIDGE & SAFE MIGRATION
// ============================================================================

const uiState = {
    isOpen: false,
    activeTab: 'system',
    worldView: { level: 'overview', realmId: null, locationId: null },
    castView: { mode: 'list', selectedId: null, deleteArmedId: null, searchQuery: '', activeFolderId: 'all', manageFoldersOpen: false },
    spiritView: { inInnerWorld: false, theme: null, generating: false, clearArmed: false },
    worldInfoList: [],
    selectedLorebook: '',
    scanState: { running: false, cancelRequested: false, current: 0, total: 0, label: '' },
};

let castStyleRevision = 1;
let isApplyingChatStyles = false;
let chatObserver = null;
let chatObserverTimer = null;
let cachedWorldInfoModule = null;
let promptApiWarned = false;

const getSTContext = () => (typeof SillyTavern !== 'undefined' && typeof SillyTavern.getContext === 'function') ? SillyTavern.getContext() : {};
const cloneDeep = obj => JSON.parse(JSON.stringify(obj));
const escapeHtml = str => String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const escapeRegex = str => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function getInitials(name) {
    const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function makeInitialsAvatarDataUri(name, hex) {
    const c = /^#[0-9a-fA-F]{6}$/.test(hex || '') ? hex : '#38bdf8';
    const ini = getInitials(name).replace(/[<>&"']/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56"><rect width="56" height="56" rx="28" fill="#111827"/><circle cx="28" cy="28" r="26" fill="none" stroke="${c}" stroke-width="4"/><text x="28" y="34" text-anchor="middle" fill="${c}" font-family="sans-serif" font-size="20" font-weight="700">${ini}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function normalizeAbility(raw) {
    if (typeof raw === 'string') {
        const name = raw.trim().slice(0, 100);
        return name ? { name, type: 'Technique', howItWorks: '', visual: '', powerLevel: 'Moderate' } : null;
    }
    if (!raw || typeof raw !== 'object') return null;
    const name = String(raw.name || '').trim().slice(0, 100);
    if (!name) return null;
    return {
        name,
        type: String(raw.type || 'Technique').trim().slice(0, 50) || 'Technique',
        howItWorks: String(raw.howItWorks || raw.mechanics || '').trim().slice(0, 500),
        visual: String(raw.visual || raw.visualDescription || '').trim().slice(0, 400),
        powerLevel: String(raw.powerLevel || 'Moderate').trim().slice(0, 40) || 'Moderate',
    };
}

function normalizeCastMember(m, idx = 0) {
    if (!m || typeof m !== 'object') return null;
    const rel = m.relationship && typeof m.relationship === 'object' ? m.relationship : {};
    return {
        id: m.id || `cast_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        name: String(m.name || 'Unnamed').trim().slice(0, 80),
        description: String(m.description || '').trim(),
        rank: String(m.rank || '').trim(),
        race: String(m.race || 'Soul Reaper').trim() || 'Soul Reaper',
        customRace: String(m.customRace || '').trim(),
        folderId: String(m.folderId || ''),
        avatar: String(m.avatar || ''),
        color: /^#[0-9a-fA-F]{6}$/.test(m.color || '') ? m.color : COLOR_PRESETS[idx % COLOR_PRESETS.length],
        abilities: Array.isArray(m.abilities) ? m.abilities.map(normalizeAbility).filter(Boolean) : [],
        relationship: {
            type: String(rel.type || 'Stranger'),
            customType: String(rel.customType || ''),
            intensity: Math.max(0, Math.min(100, Number(rel.intensity ?? 20) || 0)),
            notes: String(rel.notes || ''),
        },
        sourceLorebook: String(m.sourceLorebook || ''),
    };
}

function getOtherRaceEntry(s, raceId) {
    if (!s.spiritPower.otherRaces || typeof s.spiritPower.otherRaces !== 'object') s.spiritPower.otherRaces = {};
    if (!s.spiritPower.otherRaces[raceId]) {
        s.spiritPower.otherRaces[raceId] = { special1: '', special2: '', stageIndex: 0, stagePercent: 10, notes: '', abilities: [] };
    }
    const e = s.spiritPower.otherRaces[raceId];
    if (!Array.isArray(e.abilities)) e.abilities = [];
    e.abilities = e.abilities.map(normalizeAbility).filter(Boolean);
    return e;
}

function migrateSettings(s) {
    if (typeof s.autoInjectCast !== 'boolean') s.autoInjectCast = true;
    if (!s.stats || typeof s.stats !== 'object') s.stats = cloneDeep(DEFAULT_SETTINGS.stats);
    STAT_DEFS.forEach(d => { if (typeof s.stats[d.key] !== 'number' || Number.isNaN(s.stats[d.key])) s.stats[d.key] = DEFAULT_SETTINGS.stats[d.key]; });
    if (typeof s.worldRules !== 'string') s.worldRules = DEFAULT_SETTINGS.worldRules;
    if (!s.currentLocation || typeof s.currentLocation !== 'object') s.currentLocation = cloneDeep(DEFAULT_SETTINGS.currentLocation);
    s.castFolders = Array.isArray(s.castFolders) ? s.castFolders.filter(f => f?.id && f?.name).map(f => ({ id: String(f.id), name: String(f.name).trim().slice(0, 48) })) : [];
    s.cast = Array.isArray(s.cast) ? s.cast.map((m, i) => normalizeCastMember(m, i)).filter(Boolean) : [];
    if (!s.progression || typeof s.progression !== 'object') s.progression = cloneDeep(DEFAULT_SETTINGS.progression);
    if (!Array.isArray(s.progression.customStages) || !s.progression.customStages.length) s.progression.customStages = [...DEFAULT_SETTINGS.progression.customStages];
    if (typeof s.progression.customRaceName !== 'string') s.progression.customRaceName = DEFAULT_SETTINGS.progression.customRaceName;
    if (typeof s.progression.stagePercent !== 'number') s.progression.stagePercent = 0;

    if (!s.spiritPower || typeof s.spiritPower !== 'object') s.spiritPower = cloneDeep(DEFAULT_SETTINGS.spiritPower);
    if (!s.spiritPower.zanpakuto || typeof s.spiritPower.zanpakuto !== 'object') s.spiritPower.zanpakuto = cloneDeep(DEFAULT_SETTINGS.spiritPower.zanpakuto);
    const z = s.spiritPower.zanpakuto;
    const zDef = DEFAULT_SETTINGS.spiritPower.zanpakuto;
    for (const k of ['spiritName', 'swordName', 'shikaiName', 'shikaiCommand', 'bankaiName', 'personality', 'appearance', 'avatar', 'notes']) {
        if (typeof z[k] !== 'string') z[k] = zDef[k];
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(z.color || '')) z.color = '#38bdf8';
    z.stageIndex = Math.max(0, Math.min(ZANPAKUTO_STAGES.length - 1, Number(z.stageIndex || 0)));
    z.stagePercent = Math.max(0, Math.min(100, Number(z.stagePercent || 0)));
    z.abilities = Array.isArray(z.abilities) ? z.abilities.map(normalizeAbility).filter(Boolean) : [];
    if (!s.spiritPower.otherRaces || typeof s.spiritPower.otherRaces !== 'object') s.spiritPower.otherRaces = {};
    if (!Array.isArray(s.spiritPower.innerWorldHistory)) s.spiritPower.innerWorldHistory = [];
    s.schemaVersion = 2;
    return s;
}

function getSettings() {
    const ctx = getSTContext();
    const root = ctx.extensionSettings || ctx.extension_settings || null;
    if (!root) {
        if (!window.__brhFallbackSettings) window.__brhFallbackSettings = cloneDeep(DEFAULT_SETTINGS);
        return migrateSettings(window.__brhFallbackSettings);
    }
    if (!root[MODULE_NAME] || typeof root[MODULE_NAME] !== 'object') root[MODULE_NAME] = cloneDeep(DEFAULT_SETTINGS);
    return migrateSettings(root[MODULE_NAME]);
}

function saveSettings({ bumpCastRevision = false } = {}) {
    try {
        if (bumpCastRevision) castStyleRevision++;
        const ctx = getSTContext();
        if (typeof ctx.saveSettingsDebounced === 'function') ctx.saveSettingsDebounced();
        syncExtensionPrompt();
    } catch (err) {
        console.error('[BleachHub] Save error:', err);
        notify('error', 'Failed to save Bleach RPG Hub settings.');
    }
}

function notify(type, message) {
    try {
        if (typeof window.toastr !== 'undefined' && typeof window.toastr[type] === 'function') {
            window.toastr[type](message, 'Bleach RPG Hub');
            return;
        }
    } catch { /* fallback below */ }
    let box = document.getElementById('brh-toast-container');
    if (!box) {
        box = document.createElement('div');
        box.id = 'brh-toast-container';
        document.body.appendChild(box);
    }
    const el = document.createElement('div');
    el.className = `brh-toast brh-toast-${type || 'info'}`;
    el.textContent = message;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3400);
}

const getActiveRaceInfo = prog => prog.raceId === 'custom'
    ? { id: 'custom', name: (prog.customRaceName || 'Custom Race').trim() || 'Custom Race', stages: (prog.customStages || []).map(x => x.trim()).filter(Boolean) || ['Stage 1'] }
    : (BUILTIN_RACES[prog.raceId] || BUILTIN_RACES.soul_reaper);

const getMemberRace = m => (m.race === 'Other' && m.customRace) ? m.customRace : (m.race || 'Unknown');
const getMemberRel = m => {
    const r = m.relationship || { type: 'Stranger', customType: '', intensity: 20, notes: '' };
    return { label: r.type === 'Custom' && r.customType ? r.customType : (r.type || 'Stranger'), intensity: r.intensity ?? 20, notes: r.notes || '' };
};

// ============================================================================
// 3. AI CONTEXT INJECTION & PRESENT-CAST SCANNER
// ============================================================================

function findPresentCast(s) {
    if (!s.autoInjectCast || !s.cast.length) return [];
    const ctx = getSTContext();
    const chunks = [];
    if (Array.isArray(ctx.chat)) {
        ctx.chat.slice(-RECENT_CHAT_SCAN).forEach(msg => {
            if (typeof msg?.mes === 'string') chunks.push(msg.mes);
            if (typeof msg?.name === 'string') chunks.push(msg.name);
        });
    }
    const draft = document.getElementById('send_textarea')?.value;
    if (typeof draft === 'string' && draft.trim()) chunks.push(draft);
    const haystack = chunks.join('\n');
    if (!haystack.trim()) return [];

    return s.cast.filter(m => {
        const full = String(m.name || '').trim();
        if (full.length < 2) return false;
        const patFull = new RegExp(`(^|[^\\p{L}\\p{N}_])${escapeRegex(full)}([^\\p{L}\\p{N}_]|$)`, 'iu');
        if (patFull.test(haystack)) return true;
        const first = full.split(/\s+/)[0];
        if (first && first.length >= 3 && first !== full) {
            return new RegExp(`(^|[^\\p{L}\\p{N}_])${escapeRegex(first)}([^\\p{L}\\p{N}_]|$)`, 'iu').test(haystack);
        }
        return false;
    });
}

function buildSpiritContextLine(s) {
    const raceId = s.progression.raceId || 'soul_reaper';
    if (raceId === 'soul_reaper') {
        const z = s.spiritPower.zanpakuto;
        const p = [`Zanpakutō: Sword="${z.swordName}", Spirit="${z.spiritName}", Stage=${ZANPAKUTO_STAGES[z.stageIndex]} (${z.stagePercent}%)`];
        if (z.shikaiName || z.shikaiCommand) p.push(`Shikai: ${z.shikaiName || 'Unnamed'}${z.shikaiCommand ? ` ("${z.shikaiCommand}")` : ''}`);
        if (z.bankaiName) p.push(`Bankai: ${z.bankaiName}`);
        if (z.personality) p.push(`Spirit Personality: ${z.personality.slice(0, 150)}`);
        if (z.abilities.length) p.push('Abilities: ' + z.abilities.slice(0, 5).map(a => `${a.name}${a.howItWorks ? ` [${a.howItWorks.slice(0, 100)}]` : ''}${a.visual ? ` (Visual: ${a.visual.slice(0, 80)})` : ''}`).join('; '));
        if (z.notes) p.push(`Notes: ${z.notes.slice(0, 140)}`);
        return p.join(' | ');
    }
    const path = OTHER_RACE_POWERS[raceId] || OTHER_RACE_POWERS.custom;
    const e = getOtherRaceEntry(s, raceId);
    const stage = path.stages[Math.min(e.stageIndex, path.stages.length - 1)] || path.stages[0];
    const p = [`${path.title}: Stage=${stage} (${e.stagePercent}%)`];
    if (e.special1) p.push(`${path.l1}: ${e.special1.slice(0, 120)}`);
    if (e.special2) p.push(`${path.l2}: ${e.special2.slice(0, 120)}`);
    if (e.abilities.length) p.push('Abilities: ' + e.abilities.slice(0, 5).map(a => `${a.name}${a.howItWorks ? ` [${a.howItWorks.slice(0, 100)}]` : ''}${a.visual ? ` (Visual: ${a.visual.slice(0, 80)})` : ''}`).join('; '));
    if (e.notes) p.push(`Notes: ${e.notes.slice(0, 140)}`);
    return p.join(' | ');
}

function buildExtensionPromptText() {
    const s = getSettings();
    const ctx = getSTContext();
    const userName = ctx.name1 || '{{user}}';
    const race = getActiveRaceInfo(s.progression);
    const idx = Math.max(0, Math.min(s.progression.stageIndex || 0, race.stages.length - 1));
    const curStage = race.stages[idx] || race.stages[0];
    const nextStage = race.stages[idx + 1] || 'Peak';
    const loc = s.currentLocation || DEFAULT_SETTINGS.currentLocation;

    const lines = [
        '[Bleach RPG Hub — Active State]',
        `Player (${userName}): ${race.name} — Stage ${idx + 1}/${race.stages.length} ${curStage} (${Math.round(s.progression.stagePercent || 0)}% toward ${nextStage})`,
        `Player Special Power: ${buildSpiritContextLine(s)}`,
        `Player Stats: ${STAT_DEFS.map(d => `${d.label}:${s.stats[d.key]}`).join(' | ')}`,
        `Location: ${loc.locationName}, ${loc.realmName}`,
    ];

    if (s.worldRules.trim()) lines.push('World Rules:\n' + s.worldRules.trim());

    const present = findPresentCast(s);
    if (present.length) {
        const castLines = present.slice(0, 8).map(m => {
            const rel = getMemberRel(m);
            const head = `- ${m.name} (${getMemberRace(m)}${m.rank ? `, ${m.rank}` : ''}) | Rel w/ ${userName}: ${rel.label} ${rel.intensity}/100${rel.notes ? ` (${rel.notes.slice(0, 100)})` : ''}`;
            const notes = m.description ? `  Notes: ${m.description.slice(0, 160)}` : '';
            const abs = m.abilities.length
                ? '  Abilities: ' + m.abilities.slice(0, 5).map(a => `${a.name} [${a.type}/${a.powerLevel}]${a.howItWorks ? ` Works:${a.howItWorks.slice(0, 110)}` : ''}${a.visual ? ` Visual:${a.visual.slice(0, 90)}` : ''}`).join(' ; ')
                : '';
            return [head, notes, abs].filter(Boolean).join('\n');
        });
        lines.push(`[Active Cast In Scene]\n${castLines.join('\n')}`);
    }

    lines.push('Cast Dialogue Rule: Always write cast dialogue on its own line as Name: "Dialogue text."');
    if (s.cast.length) lines.push(`Cast Names: ${s.cast.map(c => c.name).join(', ')}`);
    return lines.join('\n');
}

function syncExtensionPrompt() {
    const ctx = getSTContext();
    if (typeof ctx.setExtensionPrompt !== 'function') {
        if (!promptApiWarned) {
            promptApiWarned = true;
            console.warn('[BleachHub] setExtensionPrompt not found on getContext().');
        }
        return false;
    }
    try {
        ctx.setExtensionPrompt(
            PROMPT_KEY,
            buildExtensionPromptText(),
            ctx.extensionPromptTypes?.IN_CHAT ?? 1,
            1,
            false,
            ctx.extensionPromptRoles?.SYSTEM ?? 0
        );
        return true;
    } catch (err) {
        console.error('[BleachHub] setExtensionPrompt failed:', err);
        return false;
    }
}

// ============================================================================
// 4. CHAT FORMATTER — REAL SILLYTAVERN DOM (<p> text node "Name: " + <q>)
// ============================================================================

function buildCastMap() {
    const map = new Map();
    for (const m of (getSettings().cast || [])) {
        if (m?.name) map.set(m.name.trim().toLowerCase(), m);
    }
    return map;
}

function forceQuoteColor(qEl, color) {
    qEl.style.setProperty('color', color, 'important');
    qEl.style.setProperty('--SmartThemeQuoteColor', color, 'important');
    qEl.querySelectorAll('*').forEach(el => el.style.setProperty('color', color, 'important'));
}

function createInlineAvatarImg(member) {
    const img = document.createElement('img');
    img.className = 'brh-inline-avatar';
    img.dataset.brhAvatar = '1';
    img.alt = member.name;
    img.width = 28;
    img.height = 28;
    img.src = member.avatar || makeInitialsAvatarDataUri(member.name, member.color);
    img.style.setProperty('border-color', member.color, 'important');
    return img;
}

function resetStyledParagraph(p) {
    p.querySelectorAll('img[data-brh-avatar="1"]').forEach(el => el.remove());
    p.querySelectorAll('span[data-brh-speaker="1"]').forEach(span => span.replaceWith(document.createTextNode(span.textContent || '')));
    p.querySelectorAll('q').forEach(q => { delete q.dataset.brhStyled; });
    delete p.dataset.brhStyled;
    delete p.dataset.brhQCount;
    p.normalize();
}

function findSpeakerBeforeQuote(qEl, castMap) {
    let prev = qEl.previousSibling;
    while (prev && prev.nodeType === Node.TEXT_NODE && prev.nodeValue === '') prev = prev.previousSibling;
    if (!prev) return null;

    if (prev.nodeType === Node.TEXT_NODE) {
        const val = prev.nodeValue || '';
        const match = val.match(/(^|[\n\r])(\s*)([^:\n\r]{1,64}?)\s*:\s*$/);
        if (match) {
            const rawName = match[3].replace(/^[\s*_[\]()]+|[\s*_[\]()]+$/g, '').trim();
            const member = castMap.get(rawName.toLowerCase());
            if (member) {
                const splitAt = match.index + match[1].length + match[2].length;
                return { mode: 'text', textNode: prev, before: val.slice(0, splitAt), label: val.slice(splitAt), member };
            }
        }
        if (/^\s*:\s*$/.test(val) && prev.previousSibling?.nodeType === Node.ELEMENT_NODE) {
            const el = prev.previousSibling;
            if (!el.matches('img[data-brh-avatar="1"], q')) {
                const rawName = (el.textContent || '').replace(/^[\s*_[\]()]+|[\s*_[\]()]+$/g, '').trim();
                const member = castMap.get(rawName.toLowerCase());
                if (member) return { mode: 'element', el, member };
            }
        }
    }

    if (prev.nodeType === Node.ELEMENT_NODE && !prev.matches('img[data-brh-avatar="1"], q')) {
        const m = (prev.textContent || '').trim().match(/^([^:\n\r]{1,64}?)\s*:\s*$/);
        if (m) {
            const member = castMap.get(m[1].replace(/^[\s*_[\]()]+|[\s*_[\]()]+$/g, '').trim().toLowerCase());
            if (member) return { mode: 'element', el: prev, member };
        }
    }
    return null;
}

function processParagraph(p, castMap) {
    if (!p || !castMap.size) return;
    const rev = String(castStyleRevision);
    const quotes = Array.from(p.querySelectorAll('q'));
    if (!quotes.length) return;
    if (p.dataset.brhStyled === rev && p.dataset.brhQCount === String(quotes.length)) return;
    if (p.dataset.brhStyled && p.dataset.brhStyled !== rev) resetStyledParagraph(p);

    for (const qEl of quotes) {
        if (qEl.dataset.brhStyled === rev) continue;
        const found = findSpeakerBeforeQuote(qEl, castMap);
        if (!found) continue;
        const { member } = found;
        const img = createInlineAvatarImg(member);

        if (found.mode === 'text' && found.textNode.parentNode) {
            const frag = document.createDocumentFragment();
            if (found.before) frag.appendChild(document.createTextNode(found.before));
            frag.appendChild(img);
            const sp = document.createElement('span');
            sp.className = 'brh-inline-speaker';
            sp.dataset.brhSpeaker = '1';
            sp.textContent = found.label;
            sp.style.setProperty('color', member.color, 'important');
            frag.appendChild(sp);
            found.textNode.parentNode.replaceChild(frag, found.textNode);
        } else if (found.mode === 'element' && found.el.parentNode) {
            found.el.parentNode.insertBefore(img, found.el);
            found.el.style.setProperty('color', member.color, 'important');
        }

        forceQuoteColor(qEl, member.color);
        qEl.dataset.brhStyled = rev;
        console.log('[BleachHub] styled', member.name);
    }

    p.dataset.brhStyled = rev;
    p.dataset.brhQCount = String(quotes.length);
}

function formatMessageById(messageId) {
    if (isApplyingChatStyles) return;
    try {
        isApplyingChatStyles = true;
        const map = buildCastMap();
        if (!map.size) return;
        const mesText = document.querySelector(`#chat .mes[mesid="${messageId}"] .mes_text`);
        mesText?.querySelectorAll('p').forEach(p => processParagraph(p, map));
    } catch (err) {
        console.error('[BleachHub] formatMessageById error:', err);
    } finally {
        isApplyingChatStyles = false;
    }
}

function formatAllMessages() {
    if (isApplyingChatStyles) return;
    try {
        isApplyingChatStyles = true;
        const chatEl = document.getElementById('chat');
        if (!chatEl) return;
        const map = buildCastMap();
        if (!map.size) {
            chatEl.querySelectorAll('.mes_text p[data-brh-styled]').forEach(resetStyledParagraph);
            return;
        }
        chatEl.querySelectorAll('.mes .mes_text p').forEach(p => processParagraph(p, map));
    } catch (err) {
        console.error('[BleachHub] formatAllMessages error:', err);
    } finally {
        isApplyingChatStyles = false;
    }
}

function startChatMutationObserver() {
    try {
        const chatEl = document.getElementById('chat');
        if (!chatEl) return false;
        if (chatObserver) chatObserver.disconnect();
        chatObserver = new MutationObserver(mutations => {
            if (isApplyingChatStyles) return;
            if (!mutations.some(m => m.type === 'childList' && (m.addedNodes.length || m.removedNodes.length))) return;
            if (chatObserverTimer) clearTimeout(chatObserverTimer);
            chatObserverTimer = setTimeout(() => { chatObserverTimer = null; formatAllMessages(); }, 60);
        });
        chatObserver.observe(chatEl, { childList: true, subtree: true });
        return true;
    } catch (err) {
        console.error('[BleachHub] MutationObserver error:', err);
        return false;
    }
}

// ============================================================================
// 5. WORLD INFO, AI CALLS, TRAVEL & SLASH COMMANDS
// ============================================================================

async function tryLoadWorldInfoModule() {
    if (cachedWorldInfoModule) return cachedWorldInfoModule;
    for (const p of ['../../../world-info.js', '../../../../scripts/world-info.js']) {
        try {
            const mod = await import(p);
            if (mod) { cachedWorldInfoModule = mod; return mod; }
        } catch { /* next */ }
    }
    return null;
}

async function listWorldInfoBooks() {
    const names = new Set();
    try {
        const mod = await tryLoadWorldInfoModule();
        if (Array.isArray(mod?.world_names)) mod.world_names.forEach(n => typeof n === 'string' && n.trim() && names.add(n.trim()));
    } catch { /* fallback */ }
    try {
        for (const sel of ['#world_editor_select option', '#world_info option']) {
            document.querySelectorAll(sel).forEach(opt => {
                const t = (opt.textContent || '').trim(), v = (opt.value || '').trim();
                if (t && v && v !== 'none' && !/^---\s*/.test(t) && !/^select/i.test(t)) names.add(t);
            });
        }
    } catch { /* ignore */ }
    return Array.from(names).sort((a, b) => a.localeCompare(b));
}

async function fetchWorldInfoBook(name) {
    const ctx = getSTContext();
    if (typeof ctx.loadWorldInfo === 'function') {
        const d = await ctx.loadWorldInfo(name);
        if (d?.entries) return d;
    }
    const mod = await tryLoadWorldInfoModule();
    if (typeof mod?.loadWorldInfo === 'function') {
        const d = await mod.loadWorldInfo(name);
        if (d?.entries) return d;
    }
    const headers = typeof ctx.getRequestHeaders === 'function' ? ctx.getRequestHeaders() : { 'Content-Type': 'application/json' };
    const res = await fetch('/api/worldinfo/get', { method: 'POST', headers, body: JSON.stringify({ name }) });
    if (!res.ok) throw new Error(`HTTP ${res.status} loading "${name}"`);
    return await res.json();
}

async function callBackgroundAi(systemPrompt, userPrompt) {
    const ctx = getSTContext();
    if (typeof ctx.generateRaw === 'function') {
        return await ctx.generateRaw({ prompt: userPrompt, systemPrompt, quietToLoud: false });
    }
    if (typeof ctx.generateQuietPrompt === 'function') {
        return await ctx.generateQuietPrompt({ quietPrompt: `${systemPrompt}\n\n${userPrompt}`, skipWIAN: true });
    }
    throw new Error('Neither generateRaw nor generateQuietPrompt is available.');
}

async function extractCharacterFromEntry(title, content) {
    const sys = [
        'Extract a Bleach RPG character sheet from the lorebook entry. Return ONLY valid JSON (no markdown fences):',
        '{"isCharacter":boolean,"name":string,"race":"Soul Reaper"|"Hollow"|"Arrancar"|"Quincy"|"Human"|"Fullbringer"|"Visored"|"Other","rank":string,"description":string,"abilities":[{"name":string,"type":string,"howItWorks":string,"visual":string,"powerLevel":"Low"|"Moderate"|"High"|"Lieutenant-Class"|"Captain-Class"|"Transcendent"}]}',
        'Set isCharacter=true ONLY for specific characters. In howItWorks explain mechanics/limits/costs; in visual explain colours/sounds/Reiatsu effects.',
    ].join('\n');
    const raw = await callBackgroundAi(sys, `Title: ${title}\nText:\n${String(content).slice(0, 3400)}\nJSON:`);
    let cleaned = String(raw || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const sIdx = cleaned.indexOf('{'), eIdx = cleaned.lastIndexOf('}');
    if (sIdx !== -1 && eIdx > sIdx) cleaned = cleaned.slice(sIdx, eIdx + 1);
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid JSON object');
    if (parsed.isCharacter === false) return { isCharacter: false };
    const name = (typeof parsed.name === 'string' && parsed.name.trim()) ? parsed.name.trim().slice(0, 80) : title.slice(0, 80);
    if (!name) throw new Error('Missing name');
    const raceRaw = typeof parsed.race === 'string' ? parsed.race.trim() : 'Soul Reaper';
    const race = CAST_RACES.includes(raceRaw) ? raceRaw : 'Other';
    const seen = new Set();
    const abilities = (Array.isArray(parsed.abilities) ? parsed.abilities : [])
        .map(normalizeAbility)
        .filter(a => a && !seen.has(a.name.toLowerCase()) && seen.add(a.name.toLowerCase()))
        .slice(0, 12);
    return {
        isCharacter: true,
        name,
        race,
        customRace: race === 'Other' && raceRaw !== 'Other' ? raceRaw.slice(0, 50) : '',
        rank: typeof parsed.rank === 'string' ? parsed.rank.trim().slice(0, 60) : '',
        description: typeof parsed.description === 'string' ? parsed.description.trim().slice(0, 450) : '',
        abilities,
    };
}

async function sendTravelMessage(locationName, realmName) {
    const ctx = getSTContext();
    const msg = `{{user}} has traveled to ${String(locationName).replace(/[|]/g, '-')}, ${String(realmName).replace(/[|]/g, '-')}.`;
    try {
        if (typeof ctx.executeSlashCommandsWithOptions === 'function') { await ctx.executeSlashCommandsWithOptions(`/send ${msg} | /trigger`); return true; }
        if (typeof ctx.executeSlashCommands === 'function') { await ctx.executeSlashCommands(`/send ${msg} | /trigger`); return true; }
    } catch (err) { console.warn('[BleachHub] Slash travel fallback:', err); }
    try {
        const ta = document.getElementById('send_textarea'), btn = document.getElementById('send_but');
        if (ta && btn) {
            ta.value = msg.replace(/\{\{user\}\}/gi, ctx.name1 || 'User');
            ta.dispatchEvent(new Event('input', { bubbles: true }));
            btn.click();
            return true;
        }
    } catch (err) { console.error('[BleachHub] Textarea fallback failed:', err); }
    notify('warning', 'Location saved, but could not auto-send chat message.');
    return false;
}

function registerHubSlashCommands() {
    const ctx = getSTContext();
    try {
        if (ctx.SlashCommandParser && ctx.SlashCommand?.fromProps) {
            ctx.SlashCommandParser.addCommandObject(ctx.SlashCommand.fromProps({
                name: 'bleach-hub',
                callback: () => { openOverlay(); return ''; },
                helpString: 'Opens the Bleach RPG Hub overlay.',
            }));
            ctx.SlashCommandParser.addCommandObject(ctx.SlashCommand.fromProps({
                name: 'bleach-travel',
                callback: async (_a, val) => {
                    const q = String(val || '').trim().toLowerCase();
                    if (!q) { openOverlay('world'); return ''; }
                    for (const r of REALMS) {
                        const loc = r.locations.find(l => l.name.toLowerCase().includes(q));
                        if (loc) { await performTravel(r, loc); return `Traveled to ${loc.name}, ${r.name}.`; }
                    }
                    notify('warning', `No location matched "${val}".`);
                    return '';
                },
                helpString: 'Travel to a Bleach location by name.',
                unnamedArgumentList: ctx.SlashCommandArgument && ctx.ARGUMENT_TYPE
                    ? [ctx.SlashCommandArgument.fromProps({ description: 'Location name', typeList: [ctx.ARGUMENT_TYPE.STRING], isRequired: false })]
                    : [],
            }));
        } else if (typeof ctx.registerSlashCommand === 'function') {
            ctx.registerSlashCommand('bleach-hub', () => { openOverlay(); return ''; }, [], 'Opens Bleach RPG Hub.', true, true);
        }
    } catch (err) { console.warn('[BleachHub] Slash registration warning:', err); }
}

// ============================================================================
// 6. IMAGE COMPRESSION & TOUCH-FRIENDLY RGB COLOUR WHEEL
// ============================================================================

function compressAvatarFile(file) {
    return new Promise((resolve, reject) => {
        if (!file?.type?.startsWith('image/')) return reject(new Error('Please pick a valid image file.'));
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Failed reading image file.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Could not decode image.'));
            img.onload = () => {
                try {
                    const c = document.createElement('canvas');
                    c.width = MAX_AVATAR_PX; c.height = MAX_AVATAR_PX;
                    const g = c.getContext('2d');
                    const side = Math.min(img.width, img.height);
                    g.fillStyle = '#0f131b'; g.fillRect(0, 0, MAX_AVATAR_PX, MAX_AVATAR_PX);
                    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
                    g.drawImage(img, Math.floor((img.width - side) / 2), Math.floor((img.height - side) / 2), side, side, 0, 0, MAX_AVATAR_PX, MAX_AVATAR_PX);
                    resolve(c.toDataURL('image/jpeg', AVATAR_JPEG_QUALITY));
                } catch (e) { reject(e); }
            };
            img.src = String(reader.result || '');
        };
        reader.readAsDataURL(file);
    });
}

function checkPayloadSize() {
    try {
        const bytes = new Blob([JSON.stringify(getSettings())]).size;
        if (bytes > SOFT_SETTINGS_WARN_BYTES) notify('warning', `Hub data is ~${Math.round(bytes / 1024)} KB. Remove unused avatars to keep saves fast.`);
    } catch { /* ignore */ }
}

const hexToRgb = hex => {
    const h = /^#[0-9a-fA-F]{6}$/.test(hex || '') ? hex.slice(1) : '38bdf8';
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
};
const rgbToHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(Number(v) || 0))).toString(16).padStart(2, '0')).join('');
function hsvToRgb(h, s, v) {
    const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
    const [r1, g1, b1] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return { r: Math.round((r1 + m) * 255), g: Math.round((g1 + m) * 255), b: Math.round((b1 + m) * 255) };
}
function rgbToHsv(r, g, b) {
    const rn = r / 255, gn = g / 255, bn = b / 255, max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn), d = max - min;
    let h = d === 0 ? 0 : max === rn ? 60 * (((gn - bn) / d) % 6) : max === gn ? 60 * ((bn - rn) / d + 2) : 60 * ((rn - gn) / d + 4);
    return { h: h < 0 ? h + 360 : h, s: max === 0 ? 0 : d / max, v: max };
}

function mountRgbColorPicker(hostEl, initialHex, onChange) {
    let curHex = /^#[0-9a-fA-F]{6}$/.test(initialHex || '') ? initialHex.toLowerCase() : '#38bdf8';
    const init = hexToRgb(curHex);

    hostEl.innerHTML = `
        <div class="brh-wheel-box">
            <div class="brh-wheel-top">
                <canvas class="brh-color-wheel" width="176" height="176" aria-label="RGB Colour Wheel"></canvas>
                <div class="brh-wheel-side">
                    <div class="brh-color-swatch" style="background:${curHex};"></div>
                    <input type="color" class="brh-color-input" value="${curHex}" aria-label="System colour picker" />
                    <input type="text" class="brh-input brh-hex-input" value="${curHex}" maxlength="7" aria-label="Hex colour" />
                </div>
            </div>
            <div class="brh-rgb-sliders">
                <label class="brh-rgb-row"><span>R</span><input type="range" class="brh-slider brh-r" min="0" max="255" value="${init.r}"><strong class="brh-rv">${init.r}</strong></label>
                <label class="brh-rgb-row"><span>G</span><input type="range" class="brh-slider brh-g" min="0" max="255" value="${init.g}"><strong class="brh-gv">${init.g}</strong></label>
                <label class="brh-rgb-row"><span>B</span><input type="range" class="brh-slider brh-b" min="0" max="255" value="${init.b}"><strong class="brh-bv">${init.b}</strong></label>
            </div>
            <div class="brh-preset-grid">${COLOR_PRESETS.map(h => `<button type="button" class="brh-color-preset" data-preset="${h}" style="background:${h};"></button>`).join('')}</div>
        </div>
    `;

    const canvas = hostEl.querySelector('.brh-color-wheel'), g = canvas.getContext('2d');
    const swatch = hostEl.querySelector('.brh-color-swatch'), native = hostEl.querySelector('.brh-color-input'), hexIn = hostEl.querySelector('.brh-hex-input');
    const rS = hostEl.querySelector('.brh-r'), gS = hostEl.querySelector('.brh-g'), bS = hostEl.querySelector('.brh-b');
    const rV = hostEl.querySelector('.brh-rv'), gV = hostEl.querySelector('.brh-gv'), bV = hostEl.querySelector('.brh-bv');

    const sz = canvas.width, rad = sz / 2, bmp = g.createImageData(sz, sz);
    for (let y = 0; y < sz; y++) {
        for (let x = 0; x < sz; x++) {
            const dx = x - rad, dy = y - rad, dist = Math.hypot(dx, dy), i = (y * sz + x) * 4;
            if (dist <= rad - 2) {
                let ang = Math.atan2(dy, dx) * 180 / Math.PI;
                if (ang < 0) ang += 360;
                const rgb = hsvToRgb(ang, Math.min(1, dist / (rad - 2)), 1);
                bmp.data[i] = rgb.r; bmp.data[i + 1] = rgb.g; bmp.data[i + 2] = rgb.b; bmp.data[i + 3] = 255;
            }
        }
    }

    function drawCursor(hex) {
        g.clearRect(0, 0, sz, sz); g.putImageData(bmp, 0, 0);
        const rgb = hexToRgb(hex), hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
        const a = hsv.h * Math.PI / 180, d = hsv.s * (rad - 4);
        const cx = rad + Math.cos(a) * d, cy = rad + Math.sin(a) * d;
        g.beginPath(); g.arc(cx, cy, 8, 0, Math.PI * 2); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
        g.beginPath(); g.arc(cx, cy, 9.5, 0, Math.PI * 2); g.strokeStyle = '#090d16'; g.lineWidth = 1.5; g.stroke();
    }

    function sync(hex, skipHex = false) {
        curHex = hex.toLowerCase();
        const rgb = hexToRgb(curHex);
        swatch.style.background = curHex; native.value = curHex;
        if (!skipHex) hexIn.value = curHex;
        rS.value = rgb.r; gS.value = rgb.g; bS.value = rgb.b;
        rV.textContent = rgb.r; gV.textContent = rgb.g; bV.textContent = rgb.b;
        drawCursor(curHex);
        hostEl.querySelectorAll('.brh-color-preset').forEach(b => b.classList.toggle('brh-preset-active', b.dataset.preset === curHex));
        onChange?.(curHex);
    }

    const pick = (cx, cy) => {
        const rect = canvas.getBoundingClientRect();
        const dx = (cx - rect.left) * (sz / rect.width) - rad;
        const dy = (cy - rect.top) * (sz / rect.height) - rad;
        let ang = Math.atan2(dy, dx) * 180 / Math.PI;
        if (ang < 0) ang += 360;
        const curV = Math.max(0.4, rgbToHsv(...Object.values(hexToRgb(curHex))).v);
        const rgb = hsvToRgb(ang, Math.min(1, Math.hypot(dx, dy) / (rad - 2)), curV);
        sync(rgbToHex(rgb.r, rgb.g, rgb.b));
    };

    let drag = false;
    canvas.addEventListener('pointerdown', e => { drag = true; canvas.setPointerCapture?.(e.pointerId); pick(e.clientX, e.clientY); });
    canvas.addEventListener('pointermove', e => { if (drag) pick(e.clientX, e.clientY); });
    canvas.addEventListener('pointerup', () => { drag = false; });
    canvas.addEventListener('pointercancel', () => { drag = false; });

    native.addEventListener('input', () => sync(native.value));
    hexIn.addEventListener('input', () => {
        const c = hexIn.value.trim().startsWith('#') ? hexIn.value.trim() : '#' + hexIn.value.trim();
        if (/^#[0-9a-fA-F]{6}$/.test(c)) sync(c, true);
    });
    const onRgb = () => sync(rgbToHex(rS.value, gS.value, bS.value));
    [rS, gS, bS].forEach(el => el.addEventListener('input', onRgb));
    hostEl.querySelectorAll('.brh-color-preset').forEach(b => b.addEventListener('click', () => sync(b.dataset.preset)));

    drawCursor(curHex);
    return { getHex: () => curHex };
}

// ============================================================================
// 7. SHARED UI WIDGETS (ABILITY LIST EDITOR & PROGRESS TRACKER)
// ============================================================================

function mountAbilitiesEditor(hostEl, abilitiesArr, { showTypeAndPower = true, emptyText = 'No abilities added yet.' } = {}) {
    function draw() {
        if (!abilitiesArr.length) {
            hostEl.innerHTML = `<div class="brh-ability-empty">${escapeHtml(emptyText)}</div>`;
            return;
        }
        hostEl.innerHTML = abilitiesArr.map((ab, idx) => `
            <div class="brh-ab-edit-card" data-idx="${idx}">
                <div class="brh-nav-split" style="margin-bottom:8px;">
                    <strong>Ability #${idx + 1}</strong>
                    <button type="button" class="brh-btn brh-btn-danger brh-btn-sm" data-del="${idx}">Remove</button>
                </div>
                <input type="text" class="brh-input brh-ab-name" placeholder="Ability Name" value="${escapeHtml(ab.name)}" style="margin-bottom:8px;" />
                ${showTypeAndPower ? `
                    <div class="brh-two-col" style="margin-bottom:8px;">
                        <select class="brh-select brh-ab-type">${ABILITY_TYPES.map(t => `<option value="${escapeHtml(t)}" ${ab.type === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}</select>
                        <select class="brh-select brh-ab-pow">${POWER_LEVELS.map(p => `<option value="${escapeHtml(p)}" ${ab.powerLevel === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}</select>
                    </div>
                ` : ''}
                <textarea class="brh-textarea brh-ab-works" rows="2" placeholder="How It Works (mechanics, limits, costs, cooldowns)" style="min-height:66px;margin-bottom:8px;">${escapeHtml(ab.howItWorks)}</textarea>
                <textarea class="brh-textarea brh-ab-vis" rows="2" placeholder="Visual Description (colours, sounds, Reiatsu effects)" style="min-height:66px;">${escapeHtml(ab.visual)}</textarea>
            </div>
        `).join('');

        hostEl.querySelectorAll('.brh-ab-edit-card').forEach(card => {
            const idx = Number(card.dataset.idx);
            card.querySelector('.brh-ab-name').addEventListener('input', e => { abilitiesArr[idx].name = e.target.value; });
            card.querySelector('.brh-ab-type')?.addEventListener('change', e => { abilitiesArr[idx].type = e.target.value; });
            card.querySelector('.brh-ab-pow')?.addEventListener('change', e => { abilitiesArr[idx].powerLevel = e.target.value; });
            card.querySelector('.brh-ab-works').addEventListener('input', e => { abilitiesArr[idx].howItWorks = e.target.value; });
            card.querySelector('.brh-ab-vis').addEventListener('input', e => { abilitiesArr[idx].visual = e.target.value; });
            card.querySelector('[data-del]').addEventListener('click', () => { abilitiesArr.splice(idx, 1); draw(); });
        });
    }
    draw();
    return { add: () => { abilitiesArr.push({ name: '', type: 'Technique', howItWorks: '', visual: '', powerLevel: 'Moderate' }); draw(); } };
}

function mountStageTracker(hostEl, { stages, stageIndex, stagePercent, gradient, sliderLabel, onUpdate }) {
    const maxIdx = Math.max(0, stages.length - 1);
    const idx = Math.max(0, Math.min(stageIndex || 0, maxIdx));
    const pct = Math.max(0, Math.min(100, Math.round(stagePercent || 0)));
    const calcOverall = (i, p) => maxIdx === 0 ? p : Math.min(100, Math.round(((i + p / 100) / stages.length) * 100));
    const overall = calcOverall(idx, pct);

    hostEl.innerHTML = `
        <div class="brh-prog-bar-wrap">
            <div class="brh-bar-track brh-bar-lg"><div class="brh-bar-fill brh-tr-fill" style="width:${overall}%;background:${gradient};"></div></div>
            <div class="brh-prog-meta"><span>Stage ${idx + 1}/${stages.length}: ${escapeHtml(stages[idx])}</span><span class="brh-tr-overall">${overall}% Overall</span></div>
        </div>
        <div class="brh-stage-list">
            ${stages.map((lbl, i) => `<button type="button" class="brh-stage-chip ${i < idx ? 'brh-stage-done' : i === idx ? 'brh-stage-current' : ''}" data-st="${i}"><span class="brh-stage-num">${i + 1}</span><span>${escapeHtml(lbl)}</span></button>`).join('')}
        </div>
        <div class="brh-slider-block">
            <div class="brh-slider-top"><span>${escapeHtml(sliderLabel)}</span><strong class="brh-tr-pct">${pct}%</strong></div>
            <input type="range" class="brh-slider brh-tr-slider" min="0" max="100" step="5" value="${pct}" />
            <div class="brh-btn-row">
                <button type="button" class="brh-btn brh-btn-secondary brh-tr-prev">− Prev Stage</button>
                <button type="button" class="brh-btn brh-btn-primary brh-tr-next">+ Next Stage</button>
            </div>
        </div>
    `;

    hostEl.querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => onUpdate(Number(b.dataset.st), pct, true)));
    const slider = hostEl.querySelector('.brh-tr-slider');
    slider.addEventListener('input', () => {
        const nextP = Number(slider.value || 0);
        hostEl.querySelector('.brh-tr-pct').textContent = `${nextP}%`;
        const ov = calcOverall(idx, nextP);
        hostEl.querySelector('.brh-tr-fill').style.width = `${ov}%`;
        hostEl.querySelector('.brh-tr-overall').textContent = `${ov}% Overall`;
        onUpdate(idx, nextP, false);
    });
    slider.addEventListener('change', () => onUpdate(idx, Number(slider.value || 0), true));
    hostEl.querySelector('.brh-tr-prev').addEventListener('click', () => { if (idx > 0) onUpdate(idx - 1, pct, true); });
    hostEl.querySelector('.brh-tr-next').addEventListener('click', () => { if (idx < maxIdx) onUpdate(idx + 1, pct, true); });
}

// ============================================================================
// 8. SVG MAPS & INNER WORLD SCENERY
// ============================================================================

function renderWorldOverviewSvg(curLoc) {
    const links = [['royal_realm', 'seireitei'], ['seireitei', 'rukongai'], ['seireitei', 'human_world'], ['human_world', 'hueco_mundo'], ['human_world', 'hell'], ['seireitei', 'hell']];
    const byId = Object.fromEntries(REALMS.map(r => [r.id, r]));
    return `<svg class="brh-map-svg" viewBox="0 0 360 305" xmlns="http://www.w3.org/2000/svg">
        <defs><radialGradient id="brhWbg" cx="50%" cy="45%" r="60%"><stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#090d16"/></radialGradient></defs>
        <rect width="360" height="305" rx="14" fill="url(#brhWbg)"/>
        <circle cx="180" cy="155" r="126" fill="none" stroke="#1e293b"/><circle cx="180" cy="155" r="78" fill="none" stroke="#1e293b"/>
        ${links.map(([a, b]) => `<line x1="${byId[a].worldNode.x}" y1="${byId[a].worldNode.y}" x2="${byId[b].worldNode.x}" y2="${byId[b].worldNode.y}" stroke="#334155" stroke-width="2" stroke-dasharray="5 5"/>`).join('')}
        ${REALMS.map(r => {
            const cur = curLoc?.realmId === r.id;
            return `<g class="brh-svg-node" data-realm-id="${r.id}" role="button" tabindex="0">
                <circle cx="${r.worldNode.x}" cy="${r.worldNode.y}" r="26" fill="transparent"/>
                ${cur ? `<circle cx="${r.worldNode.x}" cy="${r.worldNode.y}" r="21" fill="none" stroke="${r.accent}" stroke-width="2" opacity="0.65"/>` : ''}
                <circle cx="${r.worldNode.x}" cy="${r.worldNode.y}" r="15" fill="#111827" stroke="${r.accent}" stroke-width="${cur ? 3 : 2}"/>
                <circle cx="${r.worldNode.x}" cy="${r.worldNode.y}" r="5" fill="${r.accent}"/>
                <text x="${r.worldNode.x}" y="${r.worldNode.y + 30}" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="600">${escapeHtml(r.name.replace(/\s*\(.*\)/, ''))}</text>
            </g>`;
        }).join('')}
    </svg>`;
}

function renderRealmMapSvg(realm, selId, curLoc) {
    const bg = {
        seireitei: '<circle cx="180" cy="176" r="118" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/><circle cx="180" cy="176" r="74" fill="none" stroke="#1e3a5f" stroke-dasharray="4 4"/><polygon points="180,152 204,176 180,200 156,176" fill="#172554" stroke="#38bdf8"/>',
        rukongai: '<rect x="28" y="42" width="304" height="252" rx="16" fill="#0f172a" stroke="#334155"/><circle cx="180" cy="178" r="108" fill="none" stroke="#1e3a5f" stroke-dasharray="6 4"/><circle cx="180" cy="178" r="52" fill="#172554" stroke="#60a5fa" stroke-width="2"/>',
        hueco_mundo: '<path d="M292,54 A24,24 0 1,0 318,84 A18,18 0 1,1 292,54 Z" fill="#e2e8f0" opacity="0.75"/><path d="M0,196 Q90,170 180,192 T360,188 L360,315 L0,315 Z" fill="#1e293b" opacity="0.7"/><path d="M126,154 Q180,82 234,154 Z" fill="#334155" stroke="#cbd5e1" stroke-width="2"/>',
        royal_realm: '<circle cx="180" cy="176" r="98" fill="none" stroke="#f59e0b" stroke-dasharray="5 5" opacity="0.65"/><polygon points="180,84 272,148 238,256 122,256 88,148" fill="none" stroke="#78350f"/><circle cx="180" cy="176" r="32" fill="#451a03" stroke="#f59e0b" stroke-width="2"/>',
        hell: '<polygon points="180,58 310,108 278,286 82,286 50,108" fill="#1c0d10" stroke="#7f1d1d" stroke-width="2"/><line x1="60" y1="132" x2="300" y2="132" stroke="#450a0a"/><line x1="72" y1="196" x2="288" y2="196" stroke="#450a0a"/>',
        human_world: '<rect x="24" y="42" width="312" height="252" rx="12" fill="#0d1814" stroke="#14532d"/><path d="M24,225 Q130,185 205,205 T336,162" fill="none" stroke="#1d4ed8" stroke-width="14" opacity="0.55"/>',
    }[realm.mapStyle] || '';

    return `<svg class="brh-map-svg" viewBox="0 0 360 315" xmlns="http://www.w3.org/2000/svg">
        <rect width="360" height="315" rx="14" fill="#090d16"/>${bg}
        ${realm.locations.map((l, i) => {
            const sel = selId === l.id, cur = curLoc?.realmId === realm.id && curLoc?.locationId === l.id;
            return `<g class="brh-svg-node" data-loc-id="${l.id}" role="button" tabindex="0">
                <circle cx="${l.x}" cy="${l.y}" r="22" fill="transparent"/>
                ${(sel || cur) ? `<circle cx="${l.x}" cy="${l.y}" r="16" fill="none" stroke="${cur ? '#22c55e' : realm.accent}" stroke-width="2"/>` : ''}
                <circle cx="${l.x}" cy="${l.y}" r="11" fill="${sel ? realm.accent : '#0f172a'}" stroke="${cur ? '#22c55e' : realm.accent}" stroke-width="2"/>
                <text x="${l.x}" y="${l.y + 4}" text-anchor="middle" fill="${sel ? '#090d16' : '#f8fafc'}" font-size="10" font-weight="700">${i + 1}</text>
            </g>`;
        }).join('')}
    </svg>`;
}

function renderInnerWorldSvg(id) {
    const shapes = {
        skyscrapers: '<g opacity="0.28" fill="#38bdf8"><rect x="-20" y="70" width="210" height="44"/><rect x="-10" y="140" width="270" height="58"/><rect x="190" y="240" width="240" height="50"/><rect x="140" y="340" width="280" height="64"/><rect x="-30" y="450" width="230" height="52"/></g>',
        tundra: '<polygon points="0,420 95,310 195,410 310,280 400,390 400,600 0,600" fill="#1e3a5f" opacity="0.45"/><polygon points="0,480 140,380 265,450 400,360 400,600 0,600" fill="#0f172a" opacity="0.6"/>',
        desert: '<circle cx="300" cy="130" r="64" fill="#fb923c" opacity="0.28"/><path d="M0,410 Q120,350 240,400 T400,380 L400,600 L0,600 Z" fill="#7c2d12" opacity="0.55"/><path d="M0,480 Q150,430 290,485 T400,460 L400,600 L0,600 Z" fill="#431407" opacity="0.7"/>',
        forest: '<circle cx="200" cy="110" r="46" fill="#dcfce7" opacity="0.22"/><g fill="#052e16" opacity="0.78"><polygon points="40,600 75,300 110,600"/><polygon points="100,600 145,250 190,600"/><polygon points="220,600 265,270 310,600"/><polygon points="300,600 345,310 390,600"/></g>',
        ocean: '<line x1="0" y1="330" x2="400" y2="330" stroke="#38bdf8" stroke-width="2" opacity="0.35"/><path d="M0,380 Q100,355 200,380 T400,380 L400,600 L0,600 Z" fill="#0c4a6e" opacity="0.45"/><path d="M0,460 Q100,435 200,460 T400,460 L400,600 L0,600 Z" fill="#082f49" opacity="0.65"/>',
        storm: '<polyline points="260,30 225,155 255,155 205,295" fill="none" stroke="#c084fc" stroke-width="3" opacity="0.45"/><g stroke="#94a3b8" opacity="0.25"><line x1="40" y1="0" x2="10" y2="180"/><line x1="160" y1="40" x2="130" y2="220"/><line x1="310" y1="60" x2="280" y2="240"/></g>',
        blossoms: '<g fill="#f9a8d4" opacity="0.45"><ellipse cx="70" cy="110" rx="8" ry="4" transform="rotate(25 70 110)"/><ellipse cx="190" cy="170" rx="7" ry="3.5" transform="rotate(-20 190 170)"/><ellipse cx="320" cy="130" rx="9" ry="4" transform="rotate(40 320 130)"/><ellipse cx="120" cy="310" rx="7" ry="3.5" transform="rotate(15 120 310)"/><ellipse cx="290" cy="370" rx="8" ry="4" transform="rotate(-35 290 370)"/></g>',
        temple: '<g fill="#f59e0b" opacity="0.22"><rect x="60" y="130" width="280" height="16" rx="4"/><rect x="85" y="164" width="230" height="12" rx="3"/><rect x="108" y="146" width="22" height="290"/><rect x="270" y="146" width="22" height="210"/></g>',
    };
    return `<svg class="brh-iw-svg" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${shapes[id] || shapes.temple}</svg>`;
}

// ============================================================================
// 9. ENTRY POINTS (FAB, #extensions_settings2 DRAWER, #leftSendForm BUTTON)
// ============================================================================

const BLADE_SVG = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>`;

function mountExtensionsDrawer() {
    try {
        if (document.getElementById('brh-ext-drawer')) return true;
        const host = document.getElementById('extensions_settings2');
        if (!host) return false;
        const div = document.createElement('div');
        div.id = 'brh-ext-drawer';
        div.className = 'inline-drawer';
        div.innerHTML = `
            <div class="inline-drawer-toggle inline-drawer-header">
                <b>Bleach RPG Hub</b>
                <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
            </div>
            <div class="inline-drawer-content">
                <p style="margin:6px 0 10px;opacity:0.85;font-size:0.9em;">Stats, Bleach realms, Cast profiles, Zanpakutō Spirit &amp; Inner World.</p>
                <button type="button" id="brh-drawer-open-btn" class="menu_button brh-drawer-btn">Open Bleach Hub</button>
            </div>
        `;
        host.appendChild(div);
        div.querySelector('#brh-drawer-open-btn').addEventListener('click', () => openOverlay());
        return true;
    } catch (err) { console.error('[BleachHub] Drawer mount failed:', err); return false; }
}

function mountLeftSendFormButton() {
    try {
        if (document.getElementById('brh-left-send-btn')) return true;
        const leftForm = document.getElementById('leftSendForm');
        if (!leftForm) return false;
        const btn = document.createElement('div');
        btn.id = 'brh-left-send-btn';
        btn.className = 'interactable brh-left-send-btn';
        btn.setAttribute('role', 'button');
        btn.setAttribute('tabindex', '0');
        btn.setAttribute('title', 'Open Bleach RPG Hub');
        btn.setAttribute('aria-label', 'Open Bleach RPG Hub');
        btn.innerHTML = BLADE_SVG;
        btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openOverlay(); });
        btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openOverlay(); } });
        leftForm.appendChild(btn);
        return true;
    } catch (err) { console.error('[BleachHub] #leftSendForm mount failed:', err); return false; }
}

function ensureOverlayMounted() {
    if (!document.getElementById('brh-fab')) {
        const fab = document.createElement('button');
        fab.id = 'brh-fab';
        fab.type = 'button';
        fab.setAttribute('aria-label', 'Open Bleach RPG Hub');
        fab.innerHTML = BLADE_SVG;
        fab.addEventListener('click', () => openOverlay());
        document.body.appendChild(fab);
    }
    mountExtensionsDrawer();
    mountLeftSendFormButton();

    if (!document.getElementById('brh-overlay')) {
        const ov = document.createElement('div');
        ov.id = 'brh-overlay';
        ov.className = 'brh-hidden';
        ov.innerHTML = `
            <header class="brh-header" id="brh-main-header">
                <div class="brh-header-title-wrap">
                    <span class="brh-badge-dot"></span>
                    <div><h2 class="brh-title">Bleach RPG Hub</h2><div class="brh-subtitle" id="brh-header-sub">Soul Society</div></div>
                </div>
                <button type="button" class="brh-icon-btn" id="brh-close-btn" aria-label="Close">✕</button>
            </header>
            <main class="brh-body" id="brh-body"></main>
            <nav class="brh-tabbar" id="brh-main-tabbar">
                <button type="button" class="brh-tab-btn" data-tab="system"><span class="brh-tab-icon">⚡</span><span>System</span></button>
                <button type="button" class="brh-tab-btn" data-tab="world"><span class="brh-tab-icon">🗺️</span><span>World</span></button>
                <button type="button" class="brh-tab-btn" data-tab="cast"><span class="brh-tab-icon">👥</span><span>Cast</span></button>
                <button type="button" class="brh-tab-btn" data-tab="spirit"><span class="brh-tab-icon">🌀</span><span>Spirit</span></button>
                <button type="button" class="brh-tab-btn" data-tab="progression"><span class="brh-tab-icon">⚔️</span><span>Progress</span></button>
            </nav>
        `;
        document.body.appendChild(ov);
        ov.querySelector('#brh-close-btn').addEventListener('click', closeOverlay);
        ov.querySelectorAll('.brh-tab-btn').forEach(b => b.addEventListener('click', () => {
            uiState.spiritView.inInnerWorld = false;
            uiState.activeTab = b.dataset.tab;
            renderActiveTab();
        }));
    }
}

function openOverlay(tab) {
    ensureOverlayMounted();
    if (tab) uiState.activeTab = tab;
    uiState.isOpen = true;
    document.getElementById('brh-overlay')?.classList.remove('brh-hidden');
    document.getElementById('brh-fab')?.classList.add('brh-hidden');
    renderActiveTab();
}

function closeOverlay() {
    uiState.isOpen = false;
    uiState.spiritView.inInnerWorld = false;
    document.getElementById('brh-overlay')?.classList.add('brh-hidden');
    document.getElementById('brh-fab')?.classList.remove('brh-hidden');
}

function renderActiveTab() {
    const ov = document.getElementById('brh-overlay'), body = document.getElementById('brh-body');
    if (!ov || !body) return;
    const inIW = uiState.activeTab === 'spirit' && uiState.spiritView.inInnerWorld;
    document.getElementById('brh-main-header')?.classList.toggle('brh-hidden', inIW);
    document.getElementById('brh-main-tabbar')?.classList.toggle('brh-hidden', inIW);
    body.classList.toggle('brh-body-innerworld', inIW);

    const loc = getSettings().currentLocation || DEFAULT_SETTINGS.currentLocation;
    const sub = document.getElementById('brh-header-sub');
    if (sub) sub.textContent = `${loc.locationName} · ${loc.realmName}`;

    ov.querySelectorAll('.brh-tab-btn').forEach(b => b.classList.toggle('brh-tab-active', b.dataset.tab === uiState.activeTab));
    if (!inIW) body.scrollTop = 0;

    if (uiState.activeTab === 'system') renderSystemTab(body);
    else if (uiState.activeTab === 'world') renderWorldTab(body);
    else if (uiState.activeTab === 'cast') renderCastTab(body);
    else if (uiState.activeTab === 'spirit') inIW ? renderInnerWorldScreen(body) : renderSpiritTab(body);
    else renderProgressionTab(body);
}

// ============================================================================
// 10. TAB 1: SYSTEM
// ============================================================================

function renderSystemTab(container) {
    const s = getSettings();
    container.innerHTML = `
        <section class="brh-section">
            <h3 class="brh-section-title">AI Context Options</h3>
            <label class="brh-toggle-card">
                <div class="brh-toggle-text">
                    <strong>Auto-Inject Present Cast Profiles</strong>
                    <span>Before each generation, inject rank, race, abilities &amp; relationship for cast characters present in recent chat or draft input.</span>
                </div>
                <input type="checkbox" id="brh-auto-cast" class="brh-switch" ${s.autoInjectCast ? 'checked' : ''} />
            </label>
        </section>
        <section class="brh-section">
            <h3 class="brh-section-title">Combat &amp; Spiritual Stats</h3>
            <div class="brh-stack">
                ${STAT_DEFS.map(d => {
                    const v = s.stats[d.key] ?? 0;
                    return `<div class="brh-stat-card">
                        <div class="brh-stat-top">
                            <span class="brh-stat-label">${escapeHtml(d.label)}</span>
                            <div class="brh-stepper">
                                <button type="button" class="brh-step-btn" data-st="${escapeHtml(d.key)}" data-d="-5">-5</button>
                                <button type="button" class="brh-step-btn" data-st="${escapeHtml(d.key)}" data-d="-1">−</button>
                                <input type="number" inputmode="numeric" class="brh-stat-input" data-in="${escapeHtml(d.key)}" value="${v}" min="0" max="999"/>
                                <button type="button" class="brh-step-btn" data-st="${escapeHtml(d.key)}" data-d="1">+</button>
                                <button type="button" class="brh-step-btn" data-st="${escapeHtml(d.key)}" data-d="5">+5</button>
                            </div>
                        </div>
                        <div class="brh-bar-track"><div class="brh-bar-fill" data-bar="${escapeHtml(d.key)}" style="width:${Math.min(100, v)}%;background:${d.color};"></div></div>
                    </div>`;
                }).join('')}
            </div>
        </section>
        <section class="brh-section">
            <h3 class="brh-section-title">World Rules</h3>
            <textarea id="brh-world-rules" class="brh-textarea" rows="6">${escapeHtml(s.worldRules)}</textarea>
        </section>
        <button type="button" id="brh-save-sys" class="brh-btn brh-btn-primary brh-btn-full">Save &amp; Sync to AI Context</button>
    `;

    const setStat = (k, val) => {
        const c = Math.max(0, Math.min(999, Math.round(Number(val) || 0)));
        s.stats[k] = c;
        const inp = container.querySelector(`[data-in="${CSS.escape(k)}"]`); if (inp) inp.value = c;
        const bar = container.querySelector(`[data-bar="${CSS.escape(k)}"]`); if (bar) bar.style.width = `${Math.min(100, c)}%`;
    };

    container.querySelector('#brh-auto-cast').addEventListener('change', e => {
        s.autoInjectCast = e.target.checked;
        saveSettings();
        notify('info', s.autoInjectCast ? 'Present-cast injection ON.' : 'Present-cast injection OFF.');
    });
    container.querySelectorAll('.brh-step-btn').forEach(b => b.addEventListener('click', () => setStat(b.dataset.st, (s.stats[b.dataset.st] || 0) + Number(b.dataset.d))));
    container.querySelectorAll('.brh-stat-input').forEach(i => i.addEventListener('change', () => setStat(i.dataset.in, i.value)));
    container.querySelector('#brh-save-sys').addEventListener('click', () => {
        container.querySelectorAll('.brh-stat-input').forEach(i => setStat(i.dataset.in, i.value));
        s.worldRules = container.querySelector('#brh-world-rules').value;
        s.autoInjectCast = container.querySelector('#brh-auto-cast').checked;
        saveSettings();
        notify('success', 'System stats & World Rules synced to AI.');
    });
}

// ============================================================================
// 11. TAB 2: WORLD
// ============================================================================

async function performTravel(realm, loc) {
    try {
        const s = getSettings();
        s.currentLocation = { realmId: realm.id, realmName: realm.name, locationId: loc.id, locationName: loc.name };
        saveSettings();
        notify('success', `Traveled to ${loc.name}, ${realm.name}.`);
        closeOverlay();
        await sendTravelMessage(loc.name, realm.name);
    } catch (err) {
        console.error('[BleachHub] Travel error:', err);
        notify('error', 'Travel failed.');
    }
}

function renderWorldTab(container) {
    const loc = getSettings().currentLocation || DEFAULT_SETTINGS.currentLocation;
    const banner = `<div class="brh-location-banner"><span class="brh-banner-label">Current Location</span><strong>${escapeHtml(loc.locationName)}</strong><span class="brh-banner-realm">${escapeHtml(loc.realmName)}</span></div>`;

    if (uiState.worldView.level === 'overview') {
        container.innerHTML = `${banner}<section class="brh-section"><h3 class="brh-section-title">Realms Atlas</h3><div class="brh-map-frame">${renderWorldOverviewSvg(loc)}</div><div class="brh-stack">${REALMS.map(r => `<button type="button" class="brh-realm-card ${loc.realmId === r.id ? 'brh-card-active' : ''}" data-open-r="${r.id}"><span class="brh-realm-dot" style="background:${r.accent};"></span><div class="brh-realm-card-text"><strong>${escapeHtml(r.name)}</strong><span>${escapeHtml(r.subtitle)} · ${r.locations.length} sites</span></div><span class="brh-chevron">›</span></button>`).join('')}</div></section>`;
        const go = id => { uiState.worldView = { level: 'realm', realmId: id, locationId: null }; renderActiveTab(); };
        container.querySelectorAll('[data-realm-id]').forEach(n => n.addEventListener('click', () => go(n.dataset.realmId)));
        container.querySelectorAll('[data-open-r]').forEach(b => b.addEventListener('click', () => go(b.dataset.openR)));
        return;
    }

    const realm = REALMS.find(r => r.id === uiState.worldView.realmId) || REALMS[0];
    if (uiState.worldView.level === 'realm') {
        container.innerHTML = `<div class="brh-nav-row"><button type="button" class="brh-btn brh-btn-ghost" id="brh-wb-ov">← Back to Realms</button></div>${banner}<section class="brh-section"><h3 class="brh-section-title" style="color:${realm.accent};">${escapeHtml(realm.name)}</h3><div class="brh-map-frame">${renderRealmMapSvg(realm, null, loc)}</div><div class="brh-stack">${realm.locations.map((item, i) => `<button type="button" class="brh-loc-row ${loc.locationId === item.id ? 'brh-card-active' : ''}" data-open-l="${item.id}"><span class="brh-loc-num" style="border-color:${realm.accent};color:${realm.accent};">${i + 1}</span><div class="brh-loc-row-text"><strong>${escapeHtml(item.name)}</strong><span>${loc.locationId === item.id ? 'You are here' : escapeHtml(item.desc)}</span></div><span class="brh-chevron">›</span></button>`).join('')}</div></section>`;
        container.querySelector('#brh-wb-ov').addEventListener('click', () => { uiState.worldView = { level: 'overview', realmId: null, locationId: null }; renderActiveTab(); });
        const goLoc = id => { uiState.worldView = { level: 'location', realmId: realm.id, locationId: id }; renderActiveTab(); };
        container.querySelectorAll('[data-loc-id]').forEach(n => n.addEventListener('click', () => goLoc(n.dataset.locId)));
        container.querySelectorAll('[data-open-l]').forEach(b => b.addEventListener('click', () => goLoc(b.dataset.openL)));
        return;
    }

    const item = realm.locations.find(l => l.id === uiState.worldView.locationId) || realm.locations[0];
    container.innerHTML = `<div class="brh-nav-row"><button type="button" class="brh-btn brh-btn-ghost" id="brh-wb-r">← Back to ${escapeHtml(realm.name)}</button></div><section class="brh-section"><div class="brh-map-frame">${renderRealmMapSvg(realm, item.id, loc)}</div><div class="brh-detail-card"><span class="brh-pill-tag" style="border-color:${realm.accent};color:${realm.accent};">${escapeHtml(realm.name)}</span><h3 class="brh-detail-title">${escapeHtml(item.name)}</h3><p class="brh-detail-desc">${escapeHtml(item.desc)}</p><button type="button" id="brh-travel-btn" class="brh-btn brh-btn-primary brh-btn-full">TRAVEL to ${escapeHtml(item.name)}</button></div></section>`;
    container.querySelector('#brh-wb-r').addEventListener('click', () => { uiState.worldView = { level: 'realm', realmId: realm.id, locationId: null }; renderActiveTab(); });
    container.querySelectorAll('[data-loc-id]').forEach(n => n.addEventListener('click', () => { uiState.worldView.locationId = n.dataset.locId; renderActiveTab(); }));
    container.querySelector('#brh-travel-btn').addEventListener('click', () => performTravel(realm, item));
}

// ============================================================================
// 12. TAB 3: CAST (SEARCH, FOLDERS, RGB WHEEL, RANK/RACE, ABILITIES, RELATION)
// ============================================================================

const renderAvatarImg = (name, avatar, color, cls = '') =>
    `<img class="brh-avatar ${cls}" src="${escapeHtml(avatar || makeInitialsAvatarDataUri(name, color))}" alt="${escapeHtml(name)}" style="border-color:${escapeHtml(color || '#38bdf8')};">`;

async function scanSelectedLorebook() {
    if (uiState.scanState.running) return;
    const book = uiState.selectedLorebook;
    if (!book) return notify('warning', 'Select a lorebook first.');
    uiState.scanState = { running: true, cancelRequested: false, current: 0, total: 0, label: `Loading "${book}"...` };
    renderActiveTab();
    try {
        const data = await fetchWorldInfoBook(book);
        const raw = data?.entries ? (Array.isArray(data.entries) ? data.entries : Object.values(data.entries)) : [];
        const entries = raw.filter(e => e && !e.disable && String(e.content || '').trim().length >= 15);
        if (!entries.length) { notify('info', `No active entries found in "${book}".`); return; }

        uiState.scanState.total = entries.length;
        const s = getSettings();
        const existing = new Set(s.cast.map(c => c.name.trim().toLowerCase()));
        let added = 0, skipped = 0, failed = 0;

        for (let i = 0; i < entries.length; i++) {
            if (uiState.scanState.cancelRequested) { notify('info', `Stopped early. Added ${added}.`); break; }
            const e = entries[i];
            const title = String(e.comment || (Array.isArray(e.key) && e.key[0]) || `Entry ${i + 1}`).trim();
            uiState.scanState.current = i + 1;
            uiState.scanState.label = `Scanning ${i + 1}/${entries.length}: ${title}`;
            const bar = document.getElementById('brh-scan-bar-fill'), txt = document.getElementById('brh-scan-status-text');
            if (bar) bar.style.width = `${Math.round(((i + 1) / entries.length) * 100)}%`;
            if (txt) txt.textContent = uiState.scanState.label;

            if (existing.has(title.toLowerCase())) { skipped++; continue; }
            try {
                const res = await extractCharacterFromEntry(title, e.content);
                if (!res.isCharacter || existing.has(res.name.toLowerCase())) { skipped++; continue; }
                s.cast.push(normalizeCastMember({ ...res, color: COLOR_PRESETS[(s.cast.length + added) % COLOR_PRESETS.length], sourceLorebook: book }, s.cast.length + added));
                existing.add(res.name.toLowerCase());
                added++;
                saveSettings({ bumpCastRevision: true });
                formatAllMessages();
            } catch (err) {
                failed++;
                console.warn(`[BleachHub] Scan entry "${title}" failed:`, err);
            }
        }
        if (!uiState.scanState.cancelRequested) notify('success', `Scan done: ${added} added, ${skipped} skipped${failed ? `, ${failed} failed` : ''}.`);
    } catch (err) {
        console.error('[BleachHub] Lorebook scan error:', err);
        notify('error', `Scan failed: ${err.message}`);
    } finally {
        uiState.scanState.running = false;
        uiState.scanState.cancelRequested = false;
        renderActiveTab();
    }
}

function renderCastCardsHtml(s) {
    const q = (uiState.castView.searchQuery || '').trim().toLowerCase();
    const fid = uiState.castView.activeFolderId || 'all';
    const folderMap = Object.fromEntries(s.castFolders.map(f => [f.id, f.name]));

    const filtered = s.cast.filter(m => {
        if (fid === 'unfiled' && m.folderId) return false;
        if (fid !== 'all' && fid !== 'unfiled' && m.folderId !== fid) return false;
        if (!q) return true;
        return (m.name || '').toLowerCase().includes(q) || (m.rank || '').toLowerCase().includes(q) || getMemberRace(m).toLowerCase().includes(q) || (folderMap[m.folderId] || '').toLowerCase().includes(q);
    });

    if (!filtered.length) return `<div class="brh-empty-box">${s.cast.length ? 'No characters match your filter.' : 'No cast yet. Scan a Lorebook or tap + Add Character.'}</div>`;

    return filtered.map(m => {
        const rel = getMemberRel(m);
        const meta = [getMemberRace(m), m.rank || null, folderMap[m.folderId] ? `📁 ${folderMap[m.folderId]}` : null, `${m.abilities.length} abilities`].filter(Boolean).join(' · ');
        return `<div class="brh-cast-row">
            <button type="button" class="brh-cast-main" data-open-c="${m.id}">
                ${renderAvatarImg(m.name, m.avatar, m.color)}
                <div class="brh-cast-info">
                    <strong style="color:${escapeHtml(m.color)};">${escapeHtml(m.name)}</strong>
                    <span>${escapeHtml(meta)}</span>
                    <span class="brh-cast-rel-mini">${escapeHtml(rel.label)} (${rel.intensity}/100)</span>
                </div>
            </button>
            <button type="button" class="brh-btn brh-btn-secondary brh-btn-sm" data-edit-c="${m.id}">Edit</button>
        </div>`;
    }).join('');
}

function bindCastCards(host) {
    host.querySelectorAll('[data-open-c]').forEach(b => b.addEventListener('click', () => { uiState.castView.mode = 'profile'; uiState.castView.selectedId = b.dataset.openC; renderActiveTab(); }));
    host.querySelectorAll('[data-edit-c]').forEach(b => b.addEventListener('click', () => { uiState.castView.mode = 'edit'; uiState.castView.selectedId = b.dataset.editC; uiState.castView.deleteArmedId = null; renderActiveTab(); }));
}

function renderCastTab(container) {
    const s = getSettings();
    const userName = getSTContext().name1 || '{{user}}';

    // PROFILE VIEW
    if (uiState.castView.mode === 'profile') {
        const m = s.cast.find(c => c.id === uiState.castView.selectedId);
        if (!m) { uiState.castView.mode = 'list'; return renderCastTab(container); }
        const rel = getMemberRel(m);
        const fName = s.castFolders.find(f => f.id === m.folderId)?.name || '';
        container.innerHTML = `
            <div class="brh-nav-row brh-nav-split">
                <button type="button" class="brh-btn brh-btn-ghost" id="brh-cb">← Back</button>
                <button type="button" class="brh-btn brh-btn-secondary" id="brh-ce">Edit</button>
            </div>
            <div class="brh-profile-hero" style="border-color:${escapeHtml(m.color)}66;">
                ${renderAvatarImg(m.name, m.avatar, m.color, 'brh-avatar-lg')}
                <h3 class="brh-profile-name" style="color:${escapeHtml(m.color)};">${escapeHtml(m.name)}</h3>
                <div class="brh-profile-badges">
                    <span class="brh-mini-badge">${escapeHtml(getMemberRace(m))}</span>
                    ${m.rank ? `<span class="brh-mini-badge brh-mini-badge-gold">${escapeHtml(m.rank)}</span>` : ''}
                    ${fName ? `<span class="brh-mini-badge">📁 ${escapeHtml(fName)}</span>` : ''}
                </div>
                <p class="brh-profile-desc">${escapeHtml(m.description || 'No personality/bio notes yet.')}</p>
            </div>
            <div class="brh-rel-card">
                <div class="brh-rel-top"><span>With ${escapeHtml(userName)}</span><strong>${escapeHtml(rel.label)} (${rel.intensity}/100)</strong></div>
                <div class="brh-bar-track"><div class="brh-bar-fill" style="width:${rel.intensity}%;background:${escapeHtml(m.color)};"></div></div>
                ${rel.notes ? `<p class="brh-rel-notes">${escapeHtml(rel.notes)}</p>` : ''}
            </div>
            <h4 class="brh-subsection-title">Abilities (${m.abilities.length})</h4>
            <div class="brh-stack">
                ${m.abilities.length ? m.abilities.map(a => `<div class="brh-ability-card">
                    <div class="brh-ability-head"><strong>${escapeHtml(a.name)}</strong><div class="brh-ability-badges"><span class="brh-mini-badge">${escapeHtml(a.type)}</span><span class="brh-mini-badge brh-mini-badge-gold">${escapeHtml(a.powerLevel)}</span></div></div>
                    ${a.howItWorks ? `<p class="brh-ability-detail"><strong>How It Works:</strong> ${escapeHtml(a.howItWorks)}</p>` : ''}
                    ${a.visual ? `<p class="brh-ability-detail"><strong>Visual:</strong> ${escapeHtml(a.visual)}</p>` : ''}
                </div>`).join('') : '<div class="brh-ability-empty">No abilities recorded yet.</div>'}
            </div>
        `;
        container.querySelector('#brh-cb').addEventListener('click', () => { uiState.castView.mode = 'list'; renderActiveTab(); });
        container.querySelector('#brh-ce').addEventListener('click', () => { uiState.castView.mode = 'edit'; uiState.castView.deleteArmedId = null; renderActiveTab(); });
        return;
    }

    // EDIT VIEW
    if (uiState.castView.mode === 'edit') {
        const m = s.cast.find(c => c.id === uiState.castView.selectedId);
        if (!m) { uiState.castView.mode = 'list'; return renderCastTab(container); }
        const rel = m.relationship || { type: 'Stranger', customType: '', intensity: 20, notes: '' };
        const rankSel = !m.rank ? '' : (CAST_RANKS.includes(m.rank) ? m.rank : 'Custom');
        const workingAbs = cloneDeep(m.abilities || []);
        let pendingAvatar = m.avatar || '';
        const armed = uiState.castView.deleteArmedId === m.id;

        container.innerHTML = `
            <div class="brh-nav-row"><button type="button" class="brh-btn brh-btn-ghost" id="brh-eb">← Back</button></div>
            <section class="brh-section">
                <h3 class="brh-section-title">Edit Character</h3>
                <div class="brh-avatar-editor">
                    <div id="brh-eprev">${renderAvatarImg(m.name, m.avatar, m.color, 'brh-avatar-lg')}</div>
                    <div class="brh-avatar-actions">
                        <label class="brh-btn brh-btn-secondary brh-file-label">Choose Picture<input type="file" id="brh-efile" accept="image/*" hidden/></label>
                        ${m.avatar ? '<button type="button" id="brh-eclear" class="brh-btn brh-btn-ghost">Remove Photo</button>' : ''}
                        <span class="brh-hint" style="margin:0;">128×128 JPEG base64</span>
                    </div>
                </div>
                <label class="brh-field"><span>Name</span><input type="text" id="brh-ename" class="brh-input" value="${escapeHtml(m.name)}" maxlength="80"/></label>
                <div class="brh-two-col">
                    <label class="brh-field"><span>Race</span><select id="brh-erace" class="brh-select">${CAST_RACES.map(r => `<option value="${escapeHtml(r)}" ${m.race === r ? 'selected' : ''}>${escapeHtml(r)}</option>`).join('')}</select></label>
                    <label class="brh-field"><span>Folder</span><select id="brh-efolder" class="brh-select"><option value="">Unfiled</option>${s.castFolders.map(f => `<option value="${escapeHtml(f.id)}" ${m.folderId === f.id ? 'selected' : ''}>${escapeHtml(f.name)}</option>`).join('')}</select></label>
                </div>
                <label class="brh-field ${m.race === 'Other' ? '' : 'brh-hidden'}" id="brh-ecrace-w"><span>Custom Race</span><input type="text" id="brh-ecrace" class="brh-input" value="${escapeHtml(m.customRace || '')}"/></label>
                <label class="brh-field"><span>Rank</span><select id="brh-erank-s" class="brh-select"><option value="">— Select —</option>${CAST_RANKS.map(r => `<option value="${escapeHtml(r)}" ${rankSel === r ? 'selected' : ''}>${escapeHtml(r)}</option>`).join('')}</select><input type="text" id="brh-erank" class="brh-input" value="${escapeHtml(m.rank || '')}" placeholder="Editable rank (e.g. Espada #4, 6th Div Captain)"/></label>
                <div class="brh-field"><span>Chat Colour (RGB Wheel)</span><div id="brh-ewheel"></div></div>
                <label class="brh-field"><span>Personality &amp; Notes</span><textarea id="brh-edesc" class="brh-textarea" rows="3">${escapeHtml(m.description)}</textarea></label>
                <div class="brh-card-group">
                    <h4 class="brh-subsection-title" style="margin-top:0;">Relationship with ${escapeHtml(userName)}</h4>
                    <label class="brh-field"><span>Type</span><select id="brh-erel-t" class="brh-select">${RELATIONSHIPS.map(r => `<option value="${escapeHtml(r)}" ${rel.type === r ? 'selected' : ''}>${escapeHtml(r)}</option>`).join('')}</select></label>
                    <label class="brh-field ${rel.type === 'Custom' ? '' : 'brh-hidden'}" id="brh-erel-cw"><span>Custom Relationship</span><input type="text" id="brh-erel-c" class="brh-input" value="${escapeHtml(rel.customType || '')}"/></label>
                    <div class="brh-field"><div class="brh-slider-top"><span>Intensity</span><strong id="brh-erel-v">${rel.intensity}/100</strong></div><input type="range" id="brh-erel-i" class="brh-slider" min="0" max="100" value="${rel.intensity}"/></div>
                    <label class="brh-field" style="margin-bottom:0;"><span>Relationship Notes</span><textarea id="brh-erel-n" class="brh-textarea" rows="2">${escapeHtml(rel.notes || '')}</textarea></label>
                </div>
                <div class="brh-card-group">
                    <div class="brh-nav-split" style="margin-bottom:10px;"><h4 class="brh-subsection-title" style="margin:0;">Detailed Abilities</h4><button type="button" id="brh-eadd-ab" class="brh-btn brh-btn-secondary brh-btn-sm">+ Add</button></div>
                    <div id="brh-eab-host" class="brh-stack"></div>
                </div>
                <div class="brh-stack">
                    <button type="button" id="brh-esave" class="brh-btn brh-btn-primary brh-btn-full">Save Character</button>
                    <button type="button" id="brh-edel" class="brh-btn brh-btn-danger brh-btn-full">${armed ? 'Tap Again to Confirm Delete' : 'Delete Character'}</button>
                </div>
            </section>
        `;

        const picker = mountRgbColorPicker(container.querySelector('#brh-ewheel'), m.color);
        const abEd = mountAbilitiesEditor(container.querySelector('#brh-eab-host'), workingAbs, { showTypeAndPower: true });
        container.querySelector('#brh-eadd-ab').addEventListener('click', () => abEd.add());
        container.querySelector('#brh-erace').addEventListener('change', e => container.querySelector('#brh-ecrace-w').classList.toggle('brh-hidden', e.target.value !== 'Other'));
        container.querySelector('#brh-erank-s').addEventListener('change', e => { if (e.target.value && e.target.value !== 'Custom') container.querySelector('#brh-erank').value = e.target.value; });
        container.querySelector('#brh-erel-t').addEventListener('change', e => container.querySelector('#brh-erel-cw').classList.toggle('brh-hidden', e.target.value !== 'Custom'));
        container.querySelector('#brh-erel-i').addEventListener('input', e => { container.querySelector('#brh-erel-v').textContent = `${e.target.value}/100`; });
        container.querySelector('#brh-eb').addEventListener('click', () => { uiState.castView.mode = 'profile'; renderActiveTab(); });

        container.querySelector('#brh-efile').addEventListener('change', async e => {
            const f = e.target.files?.[0]; if (!f) return;
            try {
                pendingAvatar = await compressAvatarFile(f);
                container.querySelector('#brh-eprev').innerHTML = renderAvatarImg(m.name, pendingAvatar, picker.getHex(), 'brh-avatar-lg');
                notify('info', 'Picture compressed to 128×128. Tap Save Character.');
            } catch (err) { notify('error', err.message); }
        });
        container.querySelector('#brh-eclear')?.addEventListener('click', () => {
            pendingAvatar = '';
            container.querySelector('#brh-eprev').innerHTML = renderAvatarImg(m.name, '', picker.getHex(), 'brh-avatar-lg');
        });
        container.querySelector('#brh-esave').addEventListener('click', () => {
            const nm = container.querySelector('#brh-ename').value.trim();
            if (!nm) return notify('warning', 'Name cannot be empty.');
            m.name = nm;
            m.race = container.querySelector('#brh-erace').value;
            m.customRace = container.querySelector('#brh-ecrace').value.trim();
            m.folderId = container.querySelector('#brh-efolder').value;
            m.rank = container.querySelector('#brh-erank').value.trim();
            m.color = picker.getHex();
            m.description = container.querySelector('#brh-edesc').value.trim();
            m.avatar = pendingAvatar;
            m.relationship = {
                type: container.querySelector('#brh-erel-t').value,
                customType: container.querySelector('#brh-erel-c').value.trim(),
                intensity: Number(container.querySelector('#brh-erel-i').value || 0),
                notes: container.querySelector('#brh-erel-n').value.trim(),
            };
            m.abilities = workingAbs.map(normalizeAbility).filter(Boolean);
            saveSettings({ bumpCastRevision: true });
            checkPayloadSize();
            formatAllMessages();
            notify('success', `Saved ${m.name}.`);
            uiState.castView.mode = 'profile';
            renderActiveTab();
        });
        container.querySelector('#brh-edel').addEventListener('click', () => {
            if (uiState.castView.deleteArmedId !== m.id) { uiState.castView.deleteArmedId = m.id; return renderActiveTab(); }
            s.cast = s.cast.filter(c => c.id !== m.id);
            saveSettings({ bumpCastRevision: true });
            formatAllMessages();
            notify('info', `Deleted ${m.name}.`);
            uiState.castView.mode = 'list'; uiState.castView.selectedId = null;
            renderActiveTab();
        });
        return;
    }

    // LIST VIEW
    if (!uiState.worldInfoList.length) {
        listWorldInfoBooks().then(list => {
            if (list.length) {
                uiState.worldInfoList = list;
                if (!uiState.selectedLorebook) uiState.selectedLorebook = list[0];
                if (uiState.isOpen && uiState.activeTab === 'cast' && uiState.castView.mode === 'list') renderActiveTab();
            }
        });
    }

    container.innerHTML = `
        <section class="brh-section">
            <h3 class="brh-section-title">Scan Lorebook</h3>
            <div class="brh-lorebook-row">
                <select id="brh-lb-sel" class="brh-select" ${uiState.scanState.running ? 'disabled' : ''}>
                    ${uiState.worldInfoList.length ? uiState.worldInfoList.map(n => `<option value="${escapeHtml(n)}" ${uiState.selectedLorebook === n ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('') : '<option value="">No lorebooks found (tap ↻)</option>'}
                </select>
                <button type="button" id="brh-lb-ref" class="brh-btn brh-btn-secondary" ${uiState.scanState.running ? 'disabled' : ''}>↻</button>
            </div>
            <div class="brh-btn-row">
                <button type="button" id="brh-lb-scan" class="brh-btn brh-btn-primary" ${uiState.scanState.running || !uiState.worldInfoList.length ? 'disabled' : ''}>${uiState.scanState.running ? 'Scanning...' : 'Scan Lorebook'}</button>
                <button type="button" id="brh-add-c" class="brh-btn brh-btn-secondary">+ Add Character</button>
            </div>
            ${uiState.scanState.running ? `<div class="brh-scan-progress"><div class="brh-scan-progress-top"><span id="brh-scan-status-text">${escapeHtml(uiState.scanState.label)}</span><button type="button" id="brh-lb-stop" class="brh-btn brh-btn-danger brh-btn-sm">Stop</button></div><div class="brh-bar-track"><div id="brh-scan-bar-fill" class="brh-bar-fill" style="width:${uiState.scanState.total ? Math.round((uiState.scanState.current / uiState.scanState.total) * 100) : 5}%;background:#38bdf8;"></div></div></div>` : ''}
        </section>
        <section class="brh-section">
            <div class="brh-nav-split" style="margin-bottom:8px;">
                <h3 class="brh-section-title" style="margin:0;">Cast (${s.cast.length})</h3>
                <button type="button" id="brh-fld-tog" class="brh-btn brh-btn-ghost brh-btn-sm">${uiState.castView.manageFoldersOpen ? 'Done Folders' : '📁 Folders'}</button>
            </div>
            <input type="search" id="brh-c-search" class="brh-input" value="${escapeHtml(uiState.castView.searchQuery)}" placeholder="Search name, rank, race, or folder..." style="margin-bottom:10px;"/>
            <div class="brh-folder-strip">
                <button type="button" class="brh-folder-chip ${uiState.castView.activeFolderId === 'all' ? 'brh-chip-active' : ''}" data-ff="all">All (${s.cast.length})</button>
                ${s.castFolders.map(f => `<button type="button" class="brh-folder-chip ${uiState.castView.activeFolderId === f.id ? 'brh-chip-active' : ''}" data-ff="${escapeHtml(f.id)}">📁 ${escapeHtml(f.name)} (${s.cast.filter(c => c.folderId === f.id).length})</button>`).join('')}
                <button type="button" class="brh-folder-chip ${uiState.castView.activeFolderId === 'unfiled' ? 'brh-chip-active' : ''}" data-ff="unfiled">Unfiled (${s.cast.filter(c => !c.folderId).length})</button>
            </div>
            ${uiState.castView.manageFoldersOpen ? `<div class="brh-card-group" style="margin-top:10px;">
                <div class="brh-lorebook-row" style="margin-bottom:10px;"><input type="text" id="brh-fld-new" class="brh-input" placeholder="New folder (e.g. Gotei 13, Espada)" maxlength="48"/><button type="button" id="brh-fld-add" class="brh-btn brh-btn-primary brh-btn-sm">Add</button></div>
                <div class="brh-stack">${s.castFolders.map(f => `<div class="brh-folder-manage-row" data-fid="${escapeHtml(f.id)}"><input type="text" class="brh-input brh-fld-in" value="${escapeHtml(f.name)}" maxlength="48"/><button type="button" class="brh-btn brh-btn-secondary brh-btn-sm brh-fld-sv">Save</button><button type="button" class="brh-btn brh-btn-danger brh-btn-sm brh-fld-dl">✕</button></div>`).join('') || '<div class="brh-hint" style="margin:0;">No folders yet.</div>'}</div>
            </div>` : ''}
            <div id="brh-c-slot" class="brh-stack" style="margin-top:12px;">${renderCastCardsHtml(s)}</div>
        </section>
    `;

    container.querySelector('#brh-lb-sel').addEventListener('change', e => { uiState.selectedLorebook = e.target.value; });
    container.querySelector('#brh-lb-ref').addEventListener('click', async () => {
        uiState.worldInfoList = await listWorldInfoBooks();
        if (!uiState.selectedLorebook && uiState.worldInfoList.length) uiState.selectedLorebook = uiState.worldInfoList[0];
        renderActiveTab();
    });
    container.querySelector('#brh-lb-scan').addEventListener('click', scanSelectedLorebook);
    container.querySelector('#brh-lb-stop')?.addEventListener('click', e => { uiState.scanState.cancelRequested = true; e.target.disabled = true; });
    container.querySelector('#brh-add-c').addEventListener('click', () => {
        const m = normalizeCastMember({ name: 'New Character', folderId: (uiState.castView.activeFolderId !== 'all' && uiState.castView.activeFolderId !== 'unfiled') ? uiState.castView.activeFolderId : '', color: COLOR_PRESETS[s.cast.length % COLOR_PRESETS.length] }, s.cast.length);
        s.cast.push(m); saveSettings({ bumpCastRevision: true });
        uiState.castView.mode = 'edit'; uiState.castView.selectedId = m.id; renderActiveTab();
    });
    container.querySelector('#brh-fld-tog').addEventListener('click', () => { uiState.castView.manageFoldersOpen = !uiState.castView.manageFoldersOpen; renderActiveTab(); });
    container.querySelectorAll('[data-ff]').forEach(c => c.addEventListener('click', () => { uiState.castView.activeFolderId = c.dataset.ff; renderActiveTab(); }));
    container.querySelector('#brh-fld-add')?.addEventListener('click', () => {
        const nm = container.querySelector('#brh-fld-new').value.trim();
        if (!nm) return notify('warning', 'Enter a folder name.');
        s.castFolders.push({ id: `fld_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, name: nm.slice(0, 48) });
        saveSettings(); renderActiveTab();
    });
    container.querySelectorAll('.brh-folder-manage-row').forEach(row => {
        const fid = row.dataset.fid;
        row.querySelector('.brh-fld-sv').addEventListener('click', () => {
            const nm = row.querySelector('.brh-fld-in').value.trim();
            const f = s.castFolders.find(x => x.id === fid);
            if (f && nm) { f.name = nm.slice(0, 48); saveSettings(); notify('success', `Renamed to "${f.name}".`); renderActiveTab(); }
        });
        row.querySelector('.brh-fld-dl').addEventListener('click', () => {
            s.castFolders = s.castFolders.filter(x => x.id !== fid);
            s.cast.forEach(c => { if (c.folderId === fid) c.folderId = ''; });
            if (uiState.castView.activeFolderId === fid) uiState.castView.activeFolderId = 'all';
            saveSettings(); renderActiveTab();
        });
    });

    const slot = container.querySelector('#brh-c-slot');
    container.querySelector('#brh-c-search').addEventListener('input', e => {
        uiState.castView.searchQuery = e.target.value;
        slot.innerHTML = renderCastCardsHtml(s);
        bindCastCards(slot);
    });
    bindCastCards(slot);
}

// ============================================================================
// 13. TAB 4: SPIRIT / POWER & INNER WORLD
// ============================================================================

function renderSpiritTab(container) {
    const s = getSettings();
    const raceId = s.progression.raceId || 'soul_reaper';

    if (raceId === 'soul_reaper') {
        const z = s.spiritPower.zanpakuto;
        const workingAbs = cloneDeep(z.abilities || []);
        let pendingAvatar = z.avatar || '';

        container.innerHTML = `
            <section class="brh-section">
                <div class="brh-iw-launch-card">
                    <div class="brh-iw-launch-top">
                        ${renderAvatarImg(z.spiritName || 'Spirit', z.avatar, z.color, 'brh-avatar-lg')}
                        <div>
                            <span class="brh-banner-label">Zanpakutō Spirit</span>
                            <h3 style="margin:2px 0;color:${escapeHtml(z.color)};">${escapeHtml(z.spiritName)}</h3>
                            <span class="brh-hint" style="margin:0;">${escapeHtml(z.swordName)} · ${escapeHtml(ZANPAKUTO_STAGES[z.stageIndex])}</span>
                        </div>
                    </div>
                    <button type="button" id="brh-iw-enter" class="brh-btn brh-btn-primary brh-btn-full">🌀 Enter Inner World</button>
                </div>
            </section>
            <section class="brh-section"><h3 class="brh-section-title">Zanpakutō Progression</h3><div id="brh-z-track"></div></section>
            <section class="brh-section">
                <h3 class="brh-section-title">Spirit Profile</h3>
                <div class="brh-avatar-editor">
                    <div id="brh-zprev">${renderAvatarImg(z.spiritName, z.avatar, z.color, 'brh-avatar-lg')}</div>
                    <div class="brh-avatar-actions">
                        <label class="brh-btn brh-btn-secondary brh-file-label">Spirit Picture<input type="file" id="brh-zfile" accept="image/*" hidden/></label>
                        ${z.avatar ? '<button type="button" id="brh-zclr" class="brh-btn brh-btn-ghost">Remove Photo</button>' : ''}
                    </div>
                </div>
                <div class="brh-two-col">
                    <label class="brh-field"><span>Spirit Name</span><input type="text" id="brh-zsn" class="brh-input" value="${escapeHtml(z.spiritName)}"/></label>
                    <label class="brh-field"><span>Sword Name</span><input type="text" id="brh-zsw" class="brh-input" value="${escapeHtml(z.swordName)}"/></label>
                </div>
                <div class="brh-two-col">
                    <label class="brh-field"><span>Shikai Name</span><input type="text" id="brh-zsh" class="brh-input" value="${escapeHtml(z.shikaiName)}"/></label>
                    <label class="brh-field"><span>Shikai Command</span><input type="text" id="brh-zcmd" class="brh-input" value="${escapeHtml(z.shikaiCommand)}"/></label>
                </div>
                <label class="brh-field"><span>Bankai Name</span><input type="text" id="brh-zbk" class="brh-input" value="${escapeHtml(z.bankaiName)}"/></label>
                <label class="brh-field"><span>Spirit Chat Colour</span><div class="brh-color-row"><input type="color" id="brh-zcol" class="brh-color-input" value="${escapeHtml(z.color)}"/><span id="brh-zchex" class="brh-mono">${escapeHtml(z.color)}</span></div></label>
                <label class="brh-field"><span>Personality</span><textarea id="brh-zper" class="brh-textarea" rows="3">${escapeHtml(z.personality)}</textarea></label>
                <label class="brh-field"><span>Appearance</span><textarea id="brh-zapp" class="brh-textarea" rows="3">${escapeHtml(z.appearance)}</textarea></label>
                <label class="brh-field"><span>Notes</span><textarea id="brh-znot" class="brh-textarea" rows="2">${escapeHtml(z.notes)}</textarea></label>
                <div class="brh-card-group">
                    <div class="brh-nav-split" style="margin-bottom:10px;"><h4 class="brh-subsection-title" style="margin:0;">Zanpakutō Abilities</h4><button type="button" id="brh-zadd" class="brh-btn brh-btn-secondary brh-btn-sm">+ Add</button></div>
                    <div id="brh-zab" class="brh-stack"></div>
                </div>
                <button type="button" id="brh-zsave" class="brh-btn brh-btn-primary brh-btn-full">Save Zanpakutō &amp; Sync to AI</button>
            </section>
        `;

        mountStageTracker(container.querySelector('#brh-z-track'), {
            stages: ZANPAKUTO_STAGES, stageIndex: z.stageIndex, stagePercent: z.stagePercent,
            gradient: `linear-gradient(90deg,${z.color},#a855f7)`, sliderLabel: 'Resonance Within Stage',
            onUpdate: (i, p, commit) => { z.stageIndex = i; z.stagePercent = p; if (commit) { saveSettings(); renderActiveTab(); } },
        });
        const abEd = mountAbilitiesEditor(container.querySelector('#brh-zab'), workingAbs, { showTypeAndPower: false });
        container.querySelector('#brh-zadd').addEventListener('click', () => abEd.add());
        container.querySelector('#brh-iw-enter').addEventListener('click', () => {
            uiState.spiritView.theme = INNER_WORLD_THEMES[Math.floor(Math.random() * INNER_WORLD_THEMES.length)];
            uiState.spiritView.inInnerWorld = true;
            uiState.spiritView.clearArmed = false;
            renderActiveTab();
        });
        container.querySelector('#brh-zcol').addEventListener('input', e => { container.querySelector('#brh-zchex').textContent = e.target.value; });
        container.querySelector('#brh-zfile').addEventListener('change', async e => {
            const f = e.target.files?.[0]; if (!f) return;
            try { pendingAvatar = await compressAvatarFile(f); container.querySelector('#brh-zprev').innerHTML = renderAvatarImg(z.spiritName, pendingAvatar, z.color, 'brh-avatar-lg'); notify('info', 'Compressed to 128×128. Tap Save.'); }
            catch (err) { notify('error', err.message); }
        });
        container.querySelector('#brh-zclr')?.addEventListener('click', () => { pendingAvatar = ''; container.querySelector('#brh-zprev').innerHTML = renderAvatarImg(z.spiritName, '', z.color, 'brh-avatar-lg'); });
        container.querySelector('#brh-zsave').addEventListener('click', () => {
            z.spiritName = container.querySelector('#brh-zsn').value.trim() || 'Unnamed Spirit';
            z.swordName = container.querySelector('#brh-zsw').value.trim() || 'Asauchi';
            z.shikaiName = container.querySelector('#brh-zsh').value.trim();
            z.shikaiCommand = container.querySelector('#brh-zcmd').value.trim();
            z.bankaiName = container.querySelector('#brh-zbk').value.trim();
            z.color = container.querySelector('#brh-zcol').value || '#38bdf8';
            z.personality = container.querySelector('#brh-zper').value.trim();
            z.appearance = container.querySelector('#brh-zapp').value.trim();
            z.notes = container.querySelector('#brh-znot').value.trim();
            z.avatar = pendingAvatar;
            z.abilities = workingAbs.map(normalizeAbility).filter(Boolean);
            saveSettings(); checkPayloadSize(); notify('success', 'Zanpakutō profile saved & synced.'); renderActiveTab();
        });
        return;
    }

    // OTHER RACES POWER TAB
    const path = OTHER_RACE_POWERS[raceId] || OTHER_RACE_POWERS.custom;
    const e = getOtherRaceEntry(s, raceId);
    const workingAbs = cloneDeep(e.abilities || []);

    container.innerHTML = `
        <section class="brh-section">
            <div class="brh-prog-header"><span class="brh-banner-label">Race Special Power</span><h3 class="brh-prog-race-title">${escapeHtml(path.title)}</h3></div>
            <div id="brh-op-track"></div>
        </section>
        <section class="brh-section">
            <label class="brh-field"><span>${escapeHtml(path.l1)}</span><input type="text" id="brh-op1" class="brh-input" value="${escapeHtml(e.special1 || '')}"/></label>
            <label class="brh-field"><span>${escapeHtml(path.l2)}</span><input type="text" id="brh-op2" class="brh-input" value="${escapeHtml(e.special2 || '')}"/></label>
            <label class="brh-field"><span>Notes</span><textarea id="brh-opn" class="brh-textarea" rows="3">${escapeHtml(e.notes || '')}</textarea></label>
            <div class="brh-card-group">
                <div class="brh-nav-split" style="margin-bottom:10px;"><h4 class="brh-subsection-title" style="margin:0;">My Abilities</h4><button type="button" id="brh-opadd" class="brh-btn brh-btn-secondary brh-btn-sm">+ Add</button></div>
                <div id="brh-opab" class="brh-stack"></div>
            </div>
            <button type="button" id="brh-opsave" class="brh-btn brh-btn-primary brh-btn-full">Save Power Profile &amp; Sync to AI</button>
        </section>
    `;

    mountStageTracker(container.querySelector('#brh-op-track'), {
        stages: path.stages, stageIndex: e.stageIndex, stagePercent: e.stagePercent,
        gradient: 'linear-gradient(90deg,#f59e0b,#ef4444)', sliderLabel: 'Mastery Within Stage',
        onUpdate: (i, p, commit) => { e.stageIndex = i; e.stagePercent = p; if (commit) { saveSettings(); renderActiveTab(); } },
    });
    const abEd = mountAbilitiesEditor(container.querySelector('#brh-opab'), workingAbs, { showTypeAndPower: false });
    container.querySelector('#brh-opadd').addEventListener('click', () => abEd.add());
    container.querySelector('#brh-opsave').addEventListener('click', () => {
        e.special1 = container.querySelector('#brh-op1').value.trim();
        e.special2 = container.querySelector('#brh-op2').value.trim();
        e.notes = container.querySelector('#brh-opn').value.trim();
        e.abilities = workingAbs.map(normalizeAbility).filter(Boolean);
        saveSettings(); notify('success', `${path.title} saved & synced.`); renderActiveTab();
    });
}

async function sendInnerWorldMsg(text) {
    const clean = String(text || '').trim();
    if (!clean || uiState.spiritView.generating) return;
    const s = getSettings(), z = s.spiritPower.zanpakuto, userName = getSTContext().name1 || 'Wielder';
    const theme = uiState.spiritView.theme || INNER_WORLD_THEMES[0];

    s.spiritPower.innerWorldHistory.push({ role: 'user', text: clean, ts: Date.now() });
    saveSettings();
    uiState.spiritView.generating = true;
    renderActiveTab();

    try {
        const sys = [
            `You are ${z.spiritName}, the living Zanpakutō spirit of ${userName}'s blade "${z.swordName}" in Bleach.`,
            `Stage: ${ZANPAKUTO_STAGES[z.stageIndex]} (${z.stagePercent}%).`,
            z.shikaiName ? `Shikai: ${z.shikaiName} (${z.shikaiCommand}).` : '',
            z.bankaiName ? `Bankai: ${z.bankaiName}.` : '',
            z.personality ? `Personality: ${z.personality}` : '',
            z.appearance ? `Appearance: ${z.appearance}` : '',
            z.abilities.length ? `Abilities: ${z.abilities.map(a => `${a.name} (${a.howItWorks})`).join('; ')}` : '',
            z.notes ? `Notes: ${z.notes}` : '',
            `Inner World right now: ${theme.name} — ${theme.subtitle}.`,
            'Reply in character as the Zanpakutō spirit speaking 1-on-1 inside the Inner World (1-3 paragraphs). Never write dialogue for the wielder.',
        ].filter(Boolean).join('\n');

        const convo = s.spiritPower.innerWorldHistory.slice(-14).map(m => m.role === 'user' ? `${userName}: ${m.text}` : `${z.spiritName}: ${m.text}`).join('\n\n');
        const reply = String(await callBackgroundAi(sys, `${convo}\n\n${z.spiritName}:`) || '').trim();
        if (!reply) throw new Error('Empty response from spirit.');
        s.spiritPower.innerWorldHistory.push({ role: 'spirit', text: reply, ts: Date.now() });
        saveSettings();
    } catch (err) {
        console.error('[BleachHub] Inner World error:', err);
        notify('error', `Inner World error: ${err.message}`);
    } finally {
        uiState.spiritView.generating = false;
        renderActiveTab();
    }
}

function renderInnerWorldScreen(container) {
    const s = getSettings(), z = s.spiritPower.zanpakuto, userName = getSTContext().name1 || 'You';
    const theme = uiState.spiritView.theme || INNER_WORLD_THEMES[0];
    const hist = s.spiritPower.innerWorldHistory || [];
    const avSrc = z.avatar || makeInitialsAvatarDataUri(z.spiritName || 'Spirit', z.color);

    container.innerHTML = `
        <div class="brh-iw-screen brh-iw-theme-${escapeHtml(theme.id)}">
            ${renderInnerWorldSvg(theme.id)}
            <header class="brh-iw-header">
                <div class="brh-iw-header-left"><strong style="color:${escapeHtml(z.color)};">${escapeHtml(z.spiritName)}</strong><span>${escapeHtml(theme.name)}</span></div>
                <div class="brh-iw-header-actions">
                    <button type="button" id="brh-iw-clr" class="brh-btn brh-btn-danger brh-btn-sm">${uiState.spiritView.clearArmed ? 'Confirm' : 'Reset'}</button>
                    <button type="button" id="brh-iw-exit" class="brh-btn brh-btn-secondary brh-btn-sm">Exit</button>
                </div>
            </header>
            <div class="brh-iw-messages" id="brh-iw-msgs">
                ${hist.length ? hist.map(m => m.role === 'user'
                    ? `<div class="brh-iw-msg brh-iw-msg-user"><div class="brh-iw-bubble brh-iw-bubble-user"><span class="brh-iw-sender">${escapeHtml(userName)}</span><div class="brh-iw-text">${escapeHtml(m.text)}</div></div></div>`
                    : `<div class="brh-iw-msg brh-iw-msg-spirit"><img class="brh-iw-avatar" src="${escapeHtml(avSrc)}" alt="${escapeHtml(z.spiritName)}" style="border-color:${escapeHtml(z.color)};"><div class="brh-iw-bubble brh-iw-bubble-spirit" style="border-color:${escapeHtml(z.color)}66;"><span class="brh-iw-sender" style="color:${escapeHtml(z.color)};">${escapeHtml(z.spiritName)}</span><div class="brh-iw-text">${escapeHtml(m.text)}</div></div></div>`
                ).join('') : `<div class="brh-iw-welcome"><img class="brh-avatar brh-avatar-lg" src="${escapeHtml(avSrc)}" style="border-color:${escapeHtml(z.color)};"><strong style="color:${escapeHtml(z.color)};font-size:18px;">${escapeHtml(z.spiritName)}</strong><p>You enter your Inner World — <em>${escapeHtml(theme.name)}</em>.</p></div>`}
                ${uiState.spiritView.generating ? `<div class="brh-iw-typing" style="color:${escapeHtml(z.color)};">${escapeHtml(z.spiritName)} is resonating...</div>` : ''}
            </div>
            <form class="brh-iw-composer" id="brh-iw-form">
                <textarea id="brh-iw-in" class="brh-iw-textarea" rows="1" placeholder="Speak to ${escapeHtml(z.spiritName)}..." ${uiState.spiritView.generating ? 'disabled' : ''}></textarea>
                <button type="submit" class="brh-btn brh-btn-primary brh-btn-sm" ${uiState.spiritView.generating ? 'disabled' : ''}>Send</button>
            </form>
        </div>
    `;

    const box = container.querySelector('#brh-iw-msgs');
    if (box) box.scrollTop = box.scrollHeight;
    container.querySelector('#brh-iw-exit').addEventListener('click', () => { uiState.spiritView.inInnerWorld = false; renderActiveTab(); });
    container.querySelector('#brh-iw-clr').addEventListener('click', () => {
        if (!uiState.spiritView.clearArmed) { uiState.spiritView.clearArmed = true; return renderActiveTab(); }
        s.spiritPower.innerWorldHistory = []; uiState.spiritView.clearArmed = false; saveSettings(); notify('info', 'Inner World history cleared.'); renderActiveTab();
    });
    container.querySelector('#brh-iw-form').addEventListener('submit', e => {
        e.preventDefault();
        const inp = container.querySelector('#brh-iw-in');
        const v = inp.value.trim(); if (!v) return;
        inp.value = '';
        sendInnerWorldMsg(v);
    });
}

// ============================================================================
// 14. TAB 5: PROGRESSION
// ============================================================================

function renderProgressionTab(container) {
    const s = getSettings(), prog = s.progression, race = getActiveRaceInfo(prog);
    const userName = getSTContext().name1 || '{{user}}';

    container.innerHTML = `
        <section class="brh-section">
            <div class="brh-prog-header"><span class="brh-banner-label">${escapeHtml(userName)} · Progression</span><h3 class="brh-prog-race-title">${escapeHtml(race.name)}</h3></div>
            <label class="brh-field"><span>Race Path (syncs with Spirit / Power tab)</span><select id="brh-race-sel" class="brh-select">${Object.values(BUILTIN_RACES).map(r => `<option value="${r.id}" ${prog.raceId === r.id ? 'selected' : ''}>${escapeHtml(r.name)}</option>`).join('')}</select></label>
        </section>
        ${prog.raceId === 'custom' ? `<section class="brh-section brh-custom-race-box"><h3 class="brh-section-title">Custom Race Builder</h3><label class="brh-field"><span>Name</span><input type="text" id="brh-cr-n" class="brh-input" value="${escapeHtml(prog.customRaceName)}" maxlength="60"/></label><label class="brh-field"><span>Stages (one per line)</span><textarea id="brh-cr-s" class="brh-textarea" rows="4">${escapeHtml(prog.customStages.join('\n'))}</textarea></label><button type="button" id="brh-cr-sv" class="brh-btn brh-btn-secondary brh-btn-full">Apply Custom Race</button></section>` : ''}
        <section class="brh-section"><h3 class="brh-section-title">Stage &amp; Mastery</h3><div id="brh-p-track"></div></section>
    `;

    mountStageTracker(container.querySelector('#brh-p-track'), {
        stages: race.stages, stageIndex: prog.stageIndex, stagePercent: prog.stagePercent,
        gradient: 'linear-gradient(90deg,#38bdf8,#a855f7)', sliderLabel: 'Mastery Within Current Stage',
        onUpdate: (i, p, commit) => { prog.stageIndex = i; prog.stagePercent = p; if (commit) { saveSettings(); renderActiveTab(); } },
    });

    container.querySelector('#brh-race-sel').addEventListener('change', e => {
        prog.raceId = e.target.value; prog.stageIndex = 0; prog.stagePercent = 0;
        saveSettings(); notify('info', `Race set to ${getActiveRaceInfo(prog).name}.`); renderActiveTab();
    });
    container.querySelector('#brh-cr-sv')?.addEventListener('click', () => {
        const nm = container.querySelector('#brh-cr-n').value.trim();
        const st = container.querySelector('#brh-cr-s').value.split('\n').map(x => x.trim()).filter(Boolean);
        if (!nm || !st.length) return notify('warning', 'Enter a name and at least one stage.');
        prog.customRaceName = nm; prog.customStages = st; prog.stageIndex = Math.min(prog.stageIndex, st.length - 1);
        saveSettings(); notify('success', `Custom race "${nm}" saved.`); renderActiveTab();
    });
}

// ============================================================================
// 15. INITIALIZATION & SILLYTAVERN EVENT HOOKS
// ============================================================================

function bindEvents() {
    const ctx = getSTContext();
    const es = ctx.eventSource, et = ctx.eventTypes || ctx.event_types || {};
    if (!es?.on) return;

    const onMsg = id => { (id !== undefined && id !== null) ? formatMessageById(id) : formatAllMessages(); syncExtensionPrompt(); };
    ['CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED']
        .forEach(k => { if (et[k]) es.on(et[k], onMsg); });

    if (et.CHAT_CHANGED) es.on(et.CHAT_CHANGED, () => { syncExtensionPrompt(); startChatMutationObserver(); setTimeout(formatAllMessages, 120); });
    if (et.GENERATION_STARTED) es.on(et.GENERATION_STARTED, () => syncExtensionPrompt());
    if (et.GENERATION_AFTER_COMMANDS) es.on(et.GENERATION_AFTER_COMMANDS, () => syncExtensionPrompt());
    if (et.APP_READY) es.on(et.APP_READY, () => { getSettings(); mountExtensionsDrawer(); mountLeftSendFormButton(); startChatMutationObserver(); syncExtensionPrompt(); setTimeout(formatAllMessages, 150); });
}

function bindDraftSync() {
    const btn = document.getElementById('send_but'), ta = document.getElementById('send_textarea');
    if (btn && !btn.dataset.brhB) { btn.dataset.brhB = '1'; btn.addEventListener('click', () => syncExtensionPrompt(), true); }
    if (ta && !ta.dataset.brhB) { ta.dataset.brhB = '1'; ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) syncExtensionPrompt(); }, true); }
}

function initExtension() {
    try {
        getSettings();
        ensureOverlayMounted();
        bindEvents();
        bindDraftSync();
        registerHubSlashCommands();
        startChatMutationObserver();
        syncExtensionPrompt();
        setTimeout(() => { mountExtensionsDrawer(); mountLeftSendFormButton(); bindDraftSync(); startChatMutationObserver(); formatAllMessages(); }, 400);
    } catch (err) {
        console.error('[BleachHub] Init error:', err);
        notify('error', 'Bleach RPG Hub failed to initialize.');
    }
}

if (typeof jQuery !== 'undefined') jQuery(() => initExtension());
else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initExtension);
else initExtension();
