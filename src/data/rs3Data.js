/**
 * RuneScape 3 Specific Data
 * 
 * Comprehensive data for RS3-specific content including elite skills,
 * high-tier equipment, bosses, and unique game mechanics.
 */

/**
 * RS3 Elite Skills with comprehensive information
 */
export const RS3_ELITE_SKILLS = {
  invention: {
    name: 'Invention',
    description: 'The first elite skill, focusing on augmenting equipment and creating perks',
    requirements: { crafting: 80, smithing: 80, divination: 80 },
    maxLevel: 120,
    releaseDate: '2016-01-25',
    keyFeatures: ['Augmentation', 'Perks', 'Gizmos', 'Disassembly', 'Ancient Invention'],
    trainingMethods: [
      { 
        levels: [1, 27], 
        method: 'Augment and siphon equipment', 
        xpRate: 50000,
        cost: 'Medium',
        description: 'Augment weapons/armor and siphon at level 12'
      },
      { 
        levels: [27, 60], 
        method: 'Disassemble items and create items', 
        xpRate: 150000,
        cost: 'High',
        description: 'Disassemble for components, create gizmos and devices'
      },
      { 
        levels: [60, 99], 
        method: 'High-level augmented equipment', 
        xpRate: 400000,
        cost: 'Very High',
        description: 'Augment T90+ equipment, elite dungeons'
      },
      { 
        levels: [99, 120], 
        method: 'Ancient Invention and elite content', 
        xpRate: 600000,
        cost: 'Extreme',
        description: 'Ancient gizmos, high-level PvM, archaeology materials'
      }
    ],
    notablePerks: [
      { name: 'Precise', ranks: 6, effect: 'Increases minimum damage' },
      { name: 'Equilibrium', ranks: 4, effect: 'Reduces max damage, increases min damage' },
      { name: 'Aftershock', ranks: 4, effect: 'Chance for AoE damage after abilities' },
      { name: 'Biting', ranks: 4, effect: 'Chance for critical hits' },
      { name: 'Crackling', ranks: 4, effect: 'Chance for AoE damage when taking damage' }
    ]
  },
  
  archaeology: {
    name: 'Archaeology',
    description: 'Uncover ancient mysteries and powerful relics from RuneScape\'s past',
    requirements: {},
    maxLevel: 120,
    releaseDate: '2020-03-30',
    keyFeatures: ['Excavation', 'Screening', 'Research', 'Relics', 'Mysteries'],
    digSites: [
      {
        name: 'Kharid-et',
        levels: [1, 20],
        theme: 'Zarosian fortress',
        location: 'Al Kharid',
        notableRewards: ['Pontifex shadow ring', 'Ancient summoning']
      },
      {
        name: 'Infernal Source',
        levels: [20, 40],
        theme: 'Infernal demons',
        location: 'Morytania',
        notableRewards: ['Demon slayer equipment', 'Infernal puzzle box']
      },
      {
        name: 'Everlight',
        levels: [40, 70],
        theme: 'Saradominist city',
        location: 'Anachronia',
        notableRewards: ['Inquisitor equipment', 'Saradomin mysteries']
      },
      {
        name: 'Stormguard Citadel',
        levels: [70, 99],
        theme: 'Armadylean fortress',
        location: 'Anachronia',
        notableRewards: ['Armadyl equipment', 'Tempest abilities']
      },
      {
        name: 'Warforge! Dig Site',
        levels: [99, 120],
        theme: 'Ancient battlefield',
        location: 'Wilderness',
        notableRewards: ['Leng artefacts', 'Ancient warriors equipment']
      }
    ],
    relics: [
      { name: 'Berserker\'s Fury', effect: 'Increases damage as health decreases' },
      { name: 'Font of Life', effect: 'Increases maximum life points' },
      { name: 'Fury of the Small', effect: 'Increases damage against lower-level enemies' },
      { name: 'Death Ward', effect: 'Chance to survive fatal damage' },
      { name: 'Persistent Rage', effect: 'Adrenaline drains slower outside combat' }
    ]
  },
  
  necromancy: {
    name: 'Necromancy',
    description: 'Master the dark arts of death magic and undead conjuration',
    requirements: {},
    maxLevel: 120,
    releaseDate: '2023-08-07',
    keyFeatures: ['Rituals', 'Conjures', 'Incantations', 'Necroplasm', 'Soul Attraction'],
    combatTriangle: {
      strong: 'Magic',
      weak: 'Ranged',
      description: 'Necromancy is strong against Magic, weak to Ranged'
    },
    rituals: [
      { name: 'Soul Attraction I', level: 1, effect: 'Attracts souls for necroplasm' },
      { name: 'Multiply I', level: 20, effect: 'Multiplies ritual output' },
      { name: 'Multiply II', level: 40, effect: 'Greater multiplication effect' },
      { name: 'Multiply III', level: 60, effect: 'Maximum multiplication effect' },
      { name: 'Focus Sight', level: 80, effect: 'Improves ritual success rate' }
    ],
    conjures: [
      { name: 'Conjure Skeleton Warrior', level: 1, effect: 'Summons skeleton warrior' },
      { name: 'Conjure Putrid Zombie', level: 16, effect: 'Summons zombie with poison' },
      { name: 'Conjure Vengeful Ghost', level: 32, effect: 'Summons ghost with special attacks' },
      { name: 'Conjure Undead Army', level: 84, effect: 'Summons multiple undead minions' }
    ],
    equipment: [
      { name: 'Death Guard', tier: 'T95', type: 'Weapon', effect: 'Highest tier necromancy weapon' },
      { name: 'Skull Lantern', tier: 'T95', type: 'Off-hand', effect: 'Highest tier necromancy off-hand' },
      { name: 'First Necromancer robes', tier: 'T95', type: 'Armour', effect: 'Highest tier necromancy armour' }
    ]
  }
};

/**
 * RS3 High-tier Bosses with detailed information
 */
export const RS3_BOSSES = {
  telos: {
    name: 'Telos, the Warden',
    combatLevel: 2000,
    type: 'Solo',
    difficulty: 'Very High',
    location: 'Heart of Gielinor',
    releaseDate: '2016-06-27',
    mechanics: [
      'Enrage system (0-4000%)',
      'Phase transitions with different mechanics',
      'Minion spawns (golems)',
      'Environmental hazards (beams, fonts)',
      'Hold Still and Freedom requirements',
      'Virus and cleansing'
    ],
    phases: [
      { phase: 1, description: 'Basic attacks, tendrils, hold still' },
      { phase: 2, description: 'Virus, beams, minions' },
      { phase: 3, description: 'Golems, freedom requirements' },
      { phase: 4, description: 'Fonts, instakill mechanics' },
      { phase: 5, description: 'All mechanics combined, enrage scaling' }
    ],
    drops: [
      { item: 'Orb of the Black Stone', rarity: 'Very Rare', use: 'T92 staff creation' },
      { item: 'Reprisal Ability Codex', rarity: 'Very Rare', use: 'Ultimate ability unlock' },
      { item: 'Telos weapons (dormant)', rarity: 'Rare', use: 'T92 weapon creation' }
    ],
    strategy: 'Requires mastery of all combat styles, defensive abilities, and precise timing'
  },
  
  solak: {
    name: 'Solak',
    combatLevel: 2000,
    type: 'Group (2-7 players)',
    difficulty: 'Very High',
    location: 'Lost Grove',
    releaseDate: '2018-05-29',
    mechanics: [
      'Root system and cleansing',
      'Mind control mechanics',
      'Blight bombs and positioning',
      'Phase coordination requirements',
      'Erethdor (mind realm)',
      'Manifestation phases'
    ],
    phases: [
      { phase: 1, description: 'Root clearing, blight bombs, mind control' },
      { phase: 2, description: 'Erethdor fight in mind realm' },
      { phase: 3, description: 'Manifestations, coordination required' },
      { phase: 4, description: 'Final phase with all mechanics' }
    ],
    drops: [
      { item: 'Grimoire pages', rarity: 'Common', use: 'Grimoire creation/charging' },
      { item: 'Solak weapons', rarity: 'Very Rare', use: 'T92 weapon upgrades' },
      { item: 'Blightbound crossbow pieces', rarity: 'Very Rare', use: 'T92 crossbow creation' }
    ],
    strategy: 'Team coordination essential, requires strong DPS and defensive play'
  },
  
  raksha: {
    name: 'Raksha, the Shadow Colossus',
    combatLevel: 1200,
    type: 'Solo',
    difficulty: 'High',
    location: 'Anachronia',
    releaseDate: '2020-12-07',
    mechanics: [
      'Shadow pools and positioning',
      'Tail swipe attacks',
      'Charge attacks with stuns',
      'Minion phases (Erebus)',
      'Shadow bomb mechanics',
      'Rockfall phases'
    ],
    phases: [
      { phase: 1, description: 'Basic attacks, shadow pools, tail swipes' },
      { phase: 2, description: 'Erebus minions, shadow bombs' },
      { phase: 3, description: 'Charge attacks, rockfalls' },
      { phase: 4, description: 'All mechanics, increased damage' }
    ],
    drops: [
      { item: 'Greater Ricochet', rarity: 'Very Rare', use: 'Ability upgrade' },
      { item: 'Greater Chain', rarity: 'Very Rare', use: 'Ability upgrade' },
      { item: 'Laceration Boots', rarity: 'Rare', use: 'T90 boots with bleed effect' },
      { item: 'Shadow Spike', rarity: 'Rare', use: 'T90 ammunition' }
    ],
    strategy: 'Mobile combat required, positioning crucial for avoiding mechanics'
  },
  
  kerapac: {
    name: 'Kerapac, the Bound',
    combatLevel: 1800,
    type: 'Solo/Group',
    difficulty: 'Very High',
    location: 'Nodon Front',
    releaseDate: '2021-07-26',
    mechanics: [
      'Time rift manipulation',
      'Clone phases',
      'Lightning attacks',
      'Warp mechanics',
      'P4 time loop',
      'Insta-kill mechanics'
    ],
    modes: [
      { mode: 'Normal', description: '4 phases, group or solo' },
      { mode: 'Hard Mode', description: 'Enhanced mechanics, solo only' }
    ],
    drops: [
      { item: 'Staff of Armadyl pieces', rarity: 'Very Rare', use: 'T95 staff creation' },
      { item: 'Concentrated Blast', rarity: 'Very Rare', use: 'Ability upgrade' },
      { item: 'Kerapac\'s wrist wraps', rarity: 'Rare', use: 'T90 gloves' }
    ],
    strategy: 'Complex mechanics requiring precise timing and positioning'
  }
};

/**
 * RS3 High-tier Equipment Categories
 */
export const RS3_EQUIPMENT_TIERS = {
  t95: {
    tier: 95,
    description: 'Highest tier equipment in RS3',
    weapons: [
      { name: 'Fractured Staff of Armadyl', style: 'Magic', source: 'Kerapac HM' },
      { name: 'Leng swords', style: 'Melee', source: 'Archaeology + ED4' },
      { name: 'Death Guard', style: 'Necromancy', source: 'Necromancy skill' }
    ],
    armour: [
      { name: 'Cryptbloom armour', style: 'Magic', source: 'Croesus' },
      { name: 'First Necromancer robes', style: 'Necromancy', source: 'Necromancy skill' }
    ]
  },
  
  t92: {
    tier: 92,
    description: 'Elite tier equipment',
    weapons: [
      { name: 'Seren Godbow', style: 'Ranged', source: 'Telos' },
      { name: 'Staff of Sliske', style: 'Magic', source: 'Telos' },
      { name: 'Zaros Godsword', style: 'Melee', source: 'Telos' },
      { name: 'Eldritch Crossbow', style: 'Ranged', source: 'Solak/ED3' },
      { name: 'Blightbound Crossbow', style: 'Ranged', source: 'Solak' }
    ],
    armour: [
      { name: 'Elite Tectonic', style: 'Magic', source: 'Upgraded Tectonic' },
      { name: 'Elite Sirenic', style: 'Ranged', source: 'Upgraded Sirenic' }
    ]
  },
  
  t90: {
    tier: 90,
    description: 'High-tier equipment',
    weapons: [
      { name: 'Noxious weapons', style: 'All', source: 'Araxxor' },
      { name: 'Ascension Crossbows', style: 'Ranged', source: 'Legiones' },
      { name: 'Seismic weapons', style: 'Magic', source: 'Vorago' },
      { name: 'Drygore weapons', style: 'Melee', source: 'Kalphite King' }
    ],
    armour: [
      { name: 'Tectonic armour', style: 'Magic', source: 'Vorago' },
      { name: 'Sirenic armour', style: 'Ranged', source: 'Legiones' },
      { name: 'Malevolent armour', style: 'Melee', source: 'Barrows - Rise of the Six' }
    ]
  }
};

/**
 * RS3 Quest Series Information
 */
export const RS3_QUEST_SERIES = {
  elder_gods: {
    name: 'Elder Gods',
    description: 'The epic conclusion to the Elder Gods storyline',
    quests: [
      'Desperate Measures',
      'Battle of the Monolith',
      'City of Senntisten',
      'Azzanadra\'s Quest',
      'Extinction'
    ],
    keyCharacters: ['Azzanadra', 'Zaros', 'Seren', 'Kerapac', 'Jas'],
    rewards: ['Ancient Magicks upgrades', 'Archaeology unlocks', 'High-tier equipment access']
  },
  
  world_guardian: {
    name: 'World Guardian',
    description: 'Your journey as the World Guardian',
    quests: [
      'The World Wakes',
      'Missing, Presumed Death',
      'Fate of the Gods',
      'Hero\'s Welcome',
      'Sliske\'s Endgame'
    ],
    keyCharacters: ['Guthix', 'Sliske', 'Zaros', 'Seren', 'Death'],
    rewards: ['World Guardian abilities', 'God emissary access', 'Ancient powers']
  },
  
  mahjarrat: {
    name: 'Mahjarrat',
    description: 'The story of the Mahjarrat race',
    quests: [
      'Temple of Ikov',
      'The Dig Site',
      'Desert Treasure',
      'Enakhra\'s Lament',
      'The Curse of Arrav',
      'Ritual of the Mahjarrat',
      'The Fate of the Gods',
      'Children of Mah'
    ],
    keyCharacters: ['Zaros', 'Azzanadra', 'Lucien', 'Sliske', 'Wahisietel'],
    rewards: ['Ancient Magicks', 'Barrows access', 'High-level spells']
  }
};

/**
 * RS3 Player-Owned Farm Information
 */
export const RS3_POF_DATA = {
  manor_farm: {
    name: 'Player-owned Farm',
    location: 'North of Ardougne',
    requirements: { farming: 17 },
    animals: [
      {
        type: 'Chickens',
        breeds: ['Common chicken', 'Araxyte spider', 'Raven'],
        produce: ['Eggs', 'Feathers'],
        breedingTime: '4 hours'
      },
      {
        type: 'Cows',
        breeds: ['Dairy cow', 'Yak', 'Sacred yak'],
        produce: ['Milk', 'Hides'],
        breedingTime: '6 hours'
      },
      {
        type: 'Dragons',
        breeds: ['Green dragon', 'Blue dragon', 'Royal dragon'],
        produce: ['Dragon scales', 'Dragon bones'],
        breedingTime: '12 hours'
      }
    ]
  },
  
  ranch_out_of_time: {
    name: 'Ranch Out of Time',
    location: 'Anachronia',
    requirements: { farming: 42, archaeology: 90 },
    animals: [
      {
        type: 'Dinosaurs',
        breeds: ['Brutish dinosaur', 'Malicious dinosaur', 'Venomous dinosaur'],
        produce: ['Dinosaur hide', 'Dinosaur bones'],
        breedingTime: '24 hours'
      },
      {
        type: 'Jadinkos',
        breeds: ['Common jadinko', 'Shadow jadinko', 'Diseased jadinko'],
        produce: ['Jadinko scales', 'Herblore secondaries'],
        breedingTime: '18 hours'
      }
    ]
  }
};

/**
 * RS3 Skill Calculators and Formulas
 */
export const RS3_SKILL_FORMULAS = {
  /**
   * Calculate XP required for a level (RS3 uses same formula as OSRS up to 99, then different for 99-120)
   */
  calculateXPForLevel: (level) => {
    if (level <= 1) return 0;
    if (level <= 99) {
      // Standard formula for levels 1-99
      let xp = 0;
      for (let i = 1; i < level; i++) {
        xp += Math.floor(i + 300 * Math.pow(2, i / 7));
      }
      return Math.floor(xp / 4);
    } else {
      // Extended formula for levels 99-120
      const xpAt99 = 13034431;
      let additionalXP = 0;
      for (let i = 99; i < level; i++) {
        additionalXP += Math.floor(i * 1000 + 300 * Math.pow(2, i / 7));
      }
      return xpAt99 + Math.floor(additionalXP / 4);
    }
  },
  
  /**
   * Calculate combat level for RS3 (different from OSRS)
   */
  calculateRS3CombatLevel: (stats) => {
    const { attack = 1, strength = 1, defence = 1, constitution = 10, ranged = 1, magic = 1, prayer = 1, summoning = 1 } = stats;
    
    // RS3 combat level formula
    const meleeLevel = (attack + strength) * 0.325;
    const rangedLevel = ranged * 0.325 * 1.5;
    const magicLevel = magic * 0.325 * 1.5;
    const defenceLevel = defence * 0.25;
    const constitutionLevel = constitution * 0.25;
    const prayerLevel = prayer * 0.125;
    const summoningLevel = summoning * 0.125;
    
    const combatLevel = Math.max(meleeLevel, rangedLevel, magicLevel) + defenceLevel + constitutionLevel + prayerLevel + summoningLevel;
    
    return Math.floor(combatLevel);
  }
};

export default {
  RS3_ELITE_SKILLS,
  RS3_BOSSES,
  RS3_EQUIPMENT_TIERS,
  RS3_QUEST_SERIES,
  RS3_POF_DATA,
  RS3_SKILL_FORMULAS
};