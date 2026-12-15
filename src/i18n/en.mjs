// English card faces (2026-12-14; stage pools 76 and Dimension Courier 124 completed same day). Key: `${pool}:${id}` — ids collide across pools.
// Canon: JunAiKey / Core Bastion / Devotion / Omni Finale; 封緘 = Seal（2026-12-15 定版）.
export const CARD_EN = {
 "courier:DC01-001": {
  "name": "Standard Dispatch · Hermes",
  "text": "On entry: the opponent's highest-cost hand card gains Seal 1 (costs +2 next turn)."
 },
 "courier:DC01-002": {
  "name": "Zero Stealth · Silver Hermes",
  "text": "Attacks ignore armor and counterattacks. While this card is in play, the enemy cannot trigger Trap cards."
 },
 "courier:DC01-003": {
  "name": "Gilded Priest · Apostle Hermes",
  "text": "On entry: shuffle all enemy minions costing ≤2 into their deck; spells in your hand cost -1. End of turn: draw 2 cards."
 },
 "courier:DC01-004": {
  "name": "Plainclothes Patrol · Investigator Hermes",
  "text": "On entry: look at the opponent's hand and copy 1 spell into your hand. The first non-lethal damage each turn is negated and this shifts 1 cell."
 },
 "courier:DC01-010": {
  "name": "Mercury Holographic Afterimage",
  "text": "Triggers when the enemy declares an attack on your back row or Core Bastion: cancel the attack, summon a 0/2 Taunt decoy to take the damage, and knock the attacker back 1 cell."
 },
 "courier:DC01-011": {
  "name": "Strategic Aegis · Athena",
  "text": "Friendly minions in the same row take -2 damage from all sources. After an enemy attacks this card, deal damage to the attacker equal to this card's current Armor."
 },
 "courier:DC01-016": {
  "name": "Geometric Ballistic Counter",
  "text": "Triggers when an enemy minion attacks or casts a single-target damage spell: halve that damage and reflect the remainder in full to the attacker / enemy Core Bastion."
 },
 "courier:DC01-017": {
  "name": "Radiant Sniper · Apollo",
  "text": "Attacks take no counterattack damage, and deal 2 burn damage to cells adjacent to the target."
 },
 "courier:DC01-022": {
  "name": "Flare Blinding Trap",
  "text": "Triggers when an enemy minion makes a ranged attack or casts a targeted spell: that attack misses, and all enemy minions have -2 Attack this turn."
 },
 "courier:DC01-026": {
  "name": "Death Executor · Thanatos",
  "text": "When attacking a minion with ≤3 Health, destroy it directly, ignoring armor and damage reduction. After a kill, restore 2 Health to this."
 },
 "courier:DC01-031": {
  "name": "Wailing Dead Trap",
  "text": "Triggers when an enemy minion attacks a 2nd time in one turn or uses a return-to-hand effect: destroy that minion and summon a 3/3 Styx Wraith."
 },
 "courier:DC01-035": {
  "name": "Wing Current Disturbance",
  "text": "Triggers when the enemy plays a minion with Dash or Super Dash: strip its right to attack this turn, it sleeps for 1 turn, and it permanently has -1 Attack."
 },
 "courier:DC01-036": {
  "name": "Classified Decryption Block",
  "text": "Triggers when the enemy casts a spell or command costing ≥4: negate that card and shuffle it into the opponent's deck; deal 3 true damage to the enemy Core Bastion."
 },
 "courier:DC02-001": {
  "name": "Annihilation Armament · Ares",
  "text": "On entry: destroy all Armor of an enemy front-row target and deal 2 damage to it. Berserk: whenever this takes damage and survives, it permanently gains +2 Attack."
 },
 "courier:DC02-006": {
  "name": "Flame Backlash Mine",
  "text": "Triggers when an enemy minion moves or shifts between cells: deal 3 fire damage to it and it cannot attack this turn."
 },
 "courier:DC03-001": {
  "name": "Deep Sea Overlord · Poseidon",
  "text": "On entry: up to 2 enemy front-row cells become Submerged 1 (minions there cannot move next turn and have -2 Attack). Surge: whenever you play a sea spell, gain 1 temporary Energy."
 },
 "courier:DC03-004": {
  "name": "Triton · Tide Vanguard",
  "text": "On entry: if the target cell is Submerged, gain +2/+1 and draw 1 card."
 },
 "courier:DC03-007": {
  "name": "Abyss Vortex Trap",
  "text": "Triggers when an enemy minion in a Submerged cell attacks or activates an ability: negate that action and drag it underwater (temporarily exiled for 1 turn)."
 },
 "courier:DC04-001": {
  "name": "Celestial Judgment · Zeus",
  "text": "On entry: deal 4 lightning damage to an enemy front-row target; if it dies, the remaining damage arcs to adjacent enemy units. Sky Resonance: the first Dual-God Link you trigger each turn restores 2 extra Energy Crystals."
 },
 "courier:DC04-004": {
  "name": "Sky Law Enforcer",
  "text": "On entry: if you control another chief god, draw 1 card and gain 1 Armor."
 },
 "courier:DC05-001": {
  "name": "Sanctuary Guardian · Hestia",
  "text": "On entry: remove all negative statuses (including Seal) from all your minions and hand cards, and restore 4 Health to your Core Bastion. End of turn: restore 3 Health to your most damaged minion."
 },
 "courier:NS01-001": {
  "name": "One-Eyed Sage · Quantum Odin",
  "text": "On entry: look at the opponent's hand and the top 3 cards of their deck; exile 1 of those cards. If you have locked overload Energy, draw 2 cards."
 },
 "courier:NS01-003": {
  "name": "Thunder Hammer · Mecha Thor",
  "text": "On entry: deal 2 arc damage to all enemy front-row minions and destroy the target's Force Shield."
 },
 "courier:NS01-004": {
  "name": "Valkyrie Mecha · Brunhild",
  "text": "Whenever one of your minions dies, search your graveyard for a minion costing ≤3, add it to hand, and it costs -1."
 },
 "courier:NS01-005": {
  "name": "Trickster Hacker · Shadow Loki",
  "text": "On entry: transform into a copy of any other minion in play (keeping Stealth), and swap a random enemy hand card with one of yours for 1 turn."
 },
 "courier:NS01-006": {
  "name": "Polar Dispatch · Cold-Weather Hermes",
  "text": "On entry: unlock all your Energy Crystals locked by Rune Overload; if any were unlocked, draw 1 card immediately and gain First Strike."
 },
 "dc01:DC01-001": {
  "name": "Standard Dispatch · Hermes",
  "text": "On entry: the opponent's highest-cost hand card gains Seal 1 (costs +2 next turn)."
 },
 "dc01:DC01-002": {
  "name": "Zero Stealth · Silver Hermes",
  "text": "Attacks ignore armor and counterattacks. While this card is in play, the enemy cannot trigger Trap cards."
 },
 "dc01:DC01-003": {
  "name": "Gilded Priest · Apostle Hermes",
  "text": "On entry: shuffle all enemy minions costing ≤2 into their deck; spells in your hand cost -1. End of turn: draw 2 cards."
 },
 "dc01:DC01-004": {
  "name": "Plainclothes Patrol · Investigator Hermes",
  "text": "On entry: look at the opponent's hand and copy 1 spell into your hand. The first non-lethal damage each turn is negated and this shifts 1 cell."
 },
 "dc01:DC01-005": {
  "name": "Platinum Limit · Lightspeed Apostle",
  "text": "The second attack ignores Taunt. After killing a minion, may return to hand for 0 and summon a 2/2 holographic clone in its place."
 },
 "dc01:DC01-006": {
  "name": "Classified Briefcase: Primordial Protocol",
  "text": "Cards Sealed by the equipped unit cannot be cost-reduced this turn. When the equipped unit leaves play, draw 2 cards and your Core Bastion gains 3 Shield."
 },
 "dc01:DC01-007": {
  "name": "Sterling Winged Needle Cane",
  "text": "Attacks ignore the target's Armor and damage-reduction fields. Attacking from Stealth deals double damage and does not reveal this."
 },
 "dc01:DC01-008": {
  "name": "Protocol Override · Quad-Dimension Attunement",
  "text": "Choose a Hermes in play; keeping its stats and equipment, overwrite it into one of the other three forms (with that form's entry effect this turn)."
 },
 "dc01:DC01-009": {
  "name": "Spacetime Pass: Express",
  "text": "Return a friendly Hermes to hand; its next play costs -2, and draw 1 card immediately."
 },
 "dc01:DC01-010": {
  "name": "Mercury Holographic Afterimage",
  "text": "Triggers when the enemy declares an attack on your back row or Core Bastion: cancel the attack, summon a 0/2 Taunt decoy to take the damage, and knock the attacker back 1 cell."
 },
 "dc01:DC01-011": {
  "name": "Strategic Aegis · Athena",
  "text": "Friendly minions in the same row take -2 damage from all sources. After an enemy attacks this card, deal damage to the attacker equal to this card's current Armor."
 },
 "dc01:DC01-012": {
  "name": "Absolute Defense Line · Athena, Goddess of Wisdom",
  "text": "On entry: give all your minions 3 Armor and reveal all enemy set Trap cards. Link: adjacent Hermes gains Immune to Single-Target."
 },
 "dc01:DC01-013": {
  "name": "Aegis Holographic Shield",
  "text": "The equipped unit gains 3 Armor and Taunt. The first spell damage each turn is converted into equal Armor."
 },
 "dc01:DC01-014": {
  "name": "Mechanical Owl: Tactical Scan",
  "text": "On entry: look at the top 3 cards of the opponent's deck and reorder them; if you control Athena, draw 1 extra card."
 },
 "dc01:DC01-015": {
  "name": "Wall of Aegis: Tactical Blockade",
  "text": "Summon a 0/2 Taunt holographic riot barrier in each of your three front-row cells. While a barrier exists, spell damage to your Core Bastion is halved."
 },
 "dc01:DC01-016": {
  "name": "Geometric Ballistic Counter",
  "text": "Triggers when an enemy minion attacks or casts a single-target damage spell: halve that damage and reflect the remainder in full to the attacker / enemy Core Bastion."
 },
 "dc01:DC01-017": {
  "name": "Radiant Sniper · Apollo",
  "text": "Attacks take no counterattack damage, and deal 2 burn damage to cells adjacent to the target."
 },
 "dc01:DC01-018": {
  "name": "Corona Judgment · Apollo, Sun God",
  "text": "On entry: deal 4 holy damage to all enemy units that are Sealed or carry a negative status. Link: when Hermes applies Seal, Apollo immediately strikes once for free."
 },
 "dc01:DC01-019": {
  "name": "Solar Disc Composite Bow",
  "text": "The equipped unit gains Ranged; after attacking, push the target back 1 cell; if the target is already in the back row, deal 2 true damage to the enemy Core Bastion instead."
 },
 "dc01:DC01-020": {
  "name": "Prominence Recon Beacon",
  "text": "Mark an enemy minion; it takes +2 damage from all sources this turn. If you control Hermes, draw 1 card."
 },
 "dc01:DC01-021": {
  "name": "Delphi Oracle: Solar Orbital Cannon",
  "text": "Lock onto the enemy minion with the highest Health and the enemy Core Bastion; at next turn's preparation phase, an orbital sunlight strike deals 5 true damage to each."
 },
 "dc01:DC01-022": {
  "name": "Flare Blinding Trap",
  "text": "Triggers when an enemy minion makes a ranged attack or casts a targeted spell: that attack misses, and all enemy minions have -2 Attack this turn."
 },
 "dc01:DC01-023": {
  "name": "Mercury Navigator",
  "text": "On entry: mark an enemy front-row minion; the first combat damage you deal to it this turn is +1."
 },
 "dc01:DC01-024": {
  "name": "Lord of the Underworld · Hades",
  "text": "Whenever any minion dies, gain 1 Soul Energy. End of turn: spend 2 Soul Energy to revive a friendly minion costing ≤4 from the graveyard with Dash."
 },
 "dc01:DC01-025": {
  "name": "Abyss Tyrant · Complete Hades",
  "text": "On entry: destroy all Armor on both sides; all cards in the enemy hand gain Seal 1. The enemy Core Bastion's first draw each turn instead deals it 2 true damage."
 },
 "dc01:DC01-026": {
  "name": "Death Executor · Thanatos",
  "text": "When attacking a minion with ≤3 Health, destroy it directly, ignoring armor and damage reduction. After a kill, restore 2 Health to this."
 },
 "dc01:DC01-027": {
  "name": "Styx Bident: Abyssal Authority",
  "text": "When the equipped unit attacks, the target and adjacent units have -2 Attack this turn; while the equipped unit is in play, cards in your graveyard cannot be exiled."
 },
 "dc01:DC01-028": {
  "name": "Styx Scavenger · Autonomous Doll",
  "text": "Blocks the first damage taken. Deathrattle: deal 2 shadow damage to a random enemy front-row unit and it cannot move next turn."
 },
 "dc01:DC01-029": {
  "name": "Styx Darknet Blockade",
  "text": "This turn, the enemy cannot trigger Dual-God Link or Posture Switch, and all enemy set Trap cards are negated and sent to the graveyard."
 },
 "dc01:DC01-030": {
  "name": "Underworld Ferry Protocol",
  "text": "Devote 1 of your minions, draw 2 cards, and return an Underworld minion from your graveyard to hand; it costs -2."
 },
 "dc01:DC01-031": {
  "name": "Wailing Dead Trap",
  "text": "Triggers when an enemy minion attacks a 2nd time in one turn or uses a return-to-hand effect: destroy that minion and summon a 3/3 Styx Wraith."
 },
 "omnicard68:DC01-001": {
  "name": "Swift Envoy · Hermes",
  "text": "On entry: Seal the opponent's highest-cost hand card for 1 turn; it costs +2."
 },
 "omnicard68:DC01-002": {
  "name": "Strategic Aegis · Athena",
  "text": "Taunt and team damage reduction on entry; raises an absolute barrier so enemy Dash units lose First Strike. (Arena: friendly units +1 Health on entry)"
 },
 "omnicard68:DC01-003": {
  "name": "Radiant Sniper · Apollo",
  "text": "Back-row ranged sniper; flare detonation pierces armor to the core. On attack: if the target has ≤2 Health, destroy it."
 },
 "omnicard68:DC01-004": {
  "name": "Annihilation Armament · Ares",
  "text": "Shield-breaking, trampling Pierce; enters a berserk state after taking damage."
 },
 "omnicard68:DC01-005": {
  "name": "Abyssal Strategist · Hades",
  "text": "On entry: for each Sealed card the opponent holds, they lose 1 max Energy this turn; destroyed minions flow into the abyss cache. (Arena: if the opponent holds a Sealed card, they have -1 CPU this turn)"
 },
 "omnicard68:DC01-006": {
  "name": "Rift Sea Emperor · Poseidon",
  "text": "On entry: a great wave returns all enemy front-row minions to hand; enemy minions enter with -1 Health until end of turn."
 },
 "omnicard68:DC01-007": {
  "name": "Hearth of Hearts · Hestia",
  "text": "While in play, your Core Bastion and friendly minions restore 2 Health at each turn start; on entry, dispel Seal, Freeze and Poison on friendly units. (Arena: Core Bastion restores 2 at turn start)"
 },
 "omnicard68:DC01-008": {
  "name": "Mercury Navigator · Cyber Pioneer",
  "text": "On attack, mark the target with Weakness and restore Health equal to the damage dealt."
 },
 "omnicard68:DC01-009": {
  "name": "Code Breaker · Courier Apprentice",
  "text": "On entry: search your deck for a spell or artifact card. (If none, draw 1 instead)"
 },
 "omnicard68:DC01-010": {
  "name": "Realm Transcender · Hermes",
  "text": "On entry: destroy Sealed cards in the enemy hand and gain 2 extra Mana; attacks pierce armor and shields; may attack twice each turn."
 },
 "omnicard68:DC01-011": {
  "name": "Timeslot Assassin",
  "text": "Pierce: excess damage from a kill strikes the Core Bastion."
 },
 "omnicard68:DC01-012": {
  "name": "Void Echo",
  "text": "Return 1 enemy unit to hand (cost ≤4)."
 },
 "omnicard68:DC01-013": {
  "name": "Thunder Judgment",
  "text": "Deal 3 damage to any unit or Core Bastion."
 },
 "omnicard68:DC01-014": {
  "name": "Evidence Vault",
  "text": "On play: your Core Bastion gains 4 Shield (Shield is spent before Health)."
 },
 "omnicard68:DC01-015": {
  "name": "Sync Matrix",
  "text": "On play: draw 1 card at the start of your next 3 turns."
 },
 "omnicard68:DC01-016": {
  "name": "Corruption Worm",
  "text": "Deathrattle: deal 1 damage to the enemy Core Bastion."
 },
 "omnicard68:DC01-017": {
  "name": "Problem · Sync Drift",
  "text": "The enemy Core Bastion takes 2 damage, and the opponent has -1 CPU next turn."
 },
 "omnicard68:DC01-018": {
  "name": "Solution · Chain Calibration",
  "text": "Restore 4 Health to your Core Bastion and draw 1 card."
 },
 "omnicard68:DC01-019": {
  "name": "Overclock Compute Core",
  "text": "+2 CPU this turn."
 },
 "omnicard68:DC01-020": {
  "name": "Soul Weaver",
  "text": "On entry: draw 1 card. Shroud: the first damage taken is negated."
 },
 "omnicard68:DC01-021": {
  "name": "Sacred Caduceus",
  "text": "Equipped unit has +2 Attack; after attacking, heal the lowest-Health ally. (Arena: all friendly units +2 Attack)"
 },
 "omnicard68:DC01-022": {
  "name": "Sealed Briefcase · Classified",
  "text": "When the equipped unit is destroyed, summon a high-tier unit from hand for free. (Arena: when a friendly unit is destroyed, summon your highest-cost unit from hand)"
 },
 "omnicard68:DC01-031": {
  "name": "Spacetime Pass · Express",
  "text": "Return a courier to hand; its next play costs -2, and draw a card."
 },
 "omnicard68:DC01-032": {
  "name": "Overclock Signal",
  "text": "Deal 1 piercing damage to a target; on trigger, draw a card and refund 1 cost."
 },
 "omnicard68:DC01-041": {
  "name": "Zero-Degree Sealing Net",
  "text": "Trap: when the opponent attacks, freeze the attacking unit for 1 turn."
 },
 "omnicard68:DC01-051": {
  "name": "New Alexandria Special District",
  "text": "All units on the field gain +1 Defense."
 },
 "omnicard68:DC01-061": {
  "name": "Sprout Courier · Forest Whisper",
  "text": "On entry: restore 2 Health to your Core Bastion."
 },
 "omnicard68:DC01-062": {
  "name": "Tide Guard · Reef Shield",
  "text": "Taunt: the opponent must attack this unit first."
 },
 "omnicard68:DC01-063": {
  "name": "Thunderlight Runner",
  "text": "First Strike: deals damage first when attacking."
 },
 "omnicard68:DC01-064": {
  "name": "Rockvein Piercer",
  "text": "Pierce: excess damage strikes the enemy Core Bastion."
 },
 "omnicard68:DC01-065": {
  "name": "Spirit Devotion",
  "text": "Devotion: your JunAiKey gains +2 Loyalty; if you control no JunAiKey, draw 1 card instead."
 },
 "omnicard68:EVENT-ARTISAN-INTENT": {
  "name": "Artisan Intent Manifests",
  "text": "High-level creation directive detected; the First Architect submits a new project (boundary sensor, Omni Interface Protocol). (Arena: the turn player draws 1 card, and generate a Problem card)"
 },
 "omnicard68:EVENT-DATA-STREAM-BREAK": {
  "name": "Data Stream Break",
  "text": "Data stream anomaly detected; external API unresponsive for 3 cycles (boundary sensor, Omni Sync Matrix). (Arena: opponent -1 CPU next turn, and generate a Problem card)"
 },
 "omnicard68:EVENT-EARTH-TREMOR": {
  "name": "Earthvein Tremor",
  "text": "Earthvein tremor: all units take 1 damage."
 },
 "omnicard68:EVENT-ENTROPY-SURGE": {
  "name": "Entropy Surge",
  "text": "Entropy spikes: all units have -1 Defense until end of turn."
 },
 "omnicard68:EVENT-GOLDEN-LEDGER": {
  "name": "Golden Ledger Manifests",
  "text": "Golden ledger: each player draws 1 card; each Core Bastion loses 2 Health."
 },
 "omnicard68:EVENT-MEMORY-LEAK": {
  "name": "Memory Leak",
  "text": "Memory leak: each player discards 1 hand card."
 },
 "omnicard68:EVENT-SIGNAL-JAM": {
  "name": "Signal Jam",
  "text": "Signal jam: until the start of next turn, all units lose Dash."
 },
 "omnicard68:EVENT-SPIRIT-RESONANCE": {
  "name": "Spirit Resonance",
  "text": "Spirit resonance: each Core Bastion restores 3 Health; the turn player draws 1 card."
 },
 "omnicard68:EVENT-TIME-DRIFT": {
  "name": "Time Drift",
  "text": "Time drift: the turn player's max CPU is -1 this turn (minimum 1)."
 },
 "omnicard68:EVENT-TRUST-FRACTURE": {
  "name": "Trust Fracture",
  "text": "Trust fracture: each player's JunAiKey loses 1 Loyalty."
 },
 "omnicard68:HERALD-APOLLO-ARCHER": {
  "name": "Apollo · Dawnlight Archer",
  "text": "On entry: deal 2 damage to a target unit."
 },
 "omnicard68:HERALD-ATHENA-SHIELD": {
  "name": "Athena · Shield of Wisdom",
  "text": "Friendly units gain +1 Defense. (Arena: friendly units +1 Health on entry)"
 },
 "omnicard68:HERALD-HERMES-CRIMSON": {
  "name": "Hermes · Crimson Sword",
  "text": "On entry: deal 1 damage to a target unit."
 },
 "omnicard68:HERALD-HERMES-DAWN": {
  "name": "Hermes · Dawn Courier",
  "text": "On entry: look at the opponent's hand."
 },
 "omnicard68:HERALD-HERMES-DUAL": {
  "name": "Hermes · Two-Faced Courier",
  "text": "On entry: draw a card."
 },
 "omnicard68:OMNI-CORE-01": {
  "name": "Omni Master Key Core",
  "text": "[+1] Search for a Secret Art card; [-X] Devotion: exchange for an artifact; [-10] Omni Finale."
 },
 "omnicard68:OMNICARD-001": {
  "name": "Test OmniCard",
  "text": "This is a test card."
 },
 "omnicard68:PROBLEM-ARTISAN-INTENT": {
  "name": "Diagnosis: Artisan Intent",
  "text": "System imbalance caused by Artisan Intent Manifests; performance affected, severity 4."
 },
 "omnicard68:PROBLEM-DATA-STREAM-BREAK": {
  "name": "Diagnosis: Data Stream Break",
  "text": "System imbalance caused by Data Stream Break; performance affected, severity 5."
 },
 "omnicard68:PROBLEM-EARTH-TREMOR": {
  "name": "Diagnosis: Earthvein Tremor",
  "text": "System imbalance caused by Earthvein Tremor; performance affected, severity 3."
 },
 "omnicard68:PROBLEM-ENTROPY-SURGE": {
  "name": "Diagnosis: Entropy Imbalance",
  "text": "System imbalance caused by Entropy Surge; performance affected, severity 3."
 },
 "omnicard68:PROBLEM-GOLDEN-LEDGER": {
  "name": "Diagnosis: Ledger Imbalance",
  "text": "System imbalance caused by Golden Ledger Manifests; performance affected, severity 3."
 },
 "omnicard68:PROBLEM-MEMORY-LEAK": {
  "name": "Diagnosis: Memory Leak",
  "text": "System imbalance caused by Memory Leak; performance affected, severity 3."
 },
 "omnicard68:PROBLEM-SIGNAL-JAM": {
  "name": "Diagnosis: Signal Jam",
  "text": "System imbalance caused by Signal Jam; performance affected, severity 2."
 },
 "omnicard68:PROBLEM-SPIRIT-RESONANCE": {
  "name": "Diagnosis: Spirit Overload",
  "text": "System imbalance caused by Spirit Resonance; performance affected, severity 2."
 },
 "omnicard68:PROBLEM-TIME-DRIFT": {
  "name": "Diagnosis: Time Drift",
  "text": "System imbalance caused by Time Drift; performance affected, severity 4."
 },
 "omnicard68:PROBLEM-TRUST-FRACTURE": {
  "name": "Diagnosis: Trust Fracture",
  "text": "System imbalance caused by Trust Fracture; performance affected, severity 4."
 },
 "omnicard68:SOLUTION-ARTISAN-INTENT": {
  "name": "Resolution: Artisan Intent",
  "text": "Artisan Intent imbalance repaired with Omni runes and the evolution engine; executed by the OmniAgent, expected entropy reduction severity × 0.5."
 },
 "omnicard68:SOLUTION-DATA-STREAM-BREAK": {
  "name": "Resolution: Data Stream Break",
  "text": "Repaired with Omni runes and the evolution engine; executed by the OmniAgent, expected entropy reduction severity × 0.5."
 },
 "omnicard68:SOLUTION-EARTH-TREMOR": {
  "name": "Resolution: Earthvein Tremor",
  "text": "Earthvein tremor repaired with Omni runes and the evolution engine; expected entropy reduction severity × 0.5. The solver draws 1 card; if you control a JunAiKey, it may gain +1 Loyalty instead."
 },
 "omnicard68:SOLUTION-ENTROPY-SURGE": {
  "name": "Resolution: Entropy Imbalance",
  "text": "Entropy imbalance repaired with Omni runes and the evolution engine; expected entropy reduction severity × 0.5. The solver draws 1 card; if you control a JunAiKey, it may gain +1 Loyalty instead."
 },
 "omnicard68:SOLUTION-GOLDEN-LEDGER": {
  "name": "Resolution: Ledger Imbalance",
  "text": "Ledger imbalance repaired with Omni runes and the evolution engine; expected entropy reduction severity × 0.5. The solver draws 1 card; if you control a JunAiKey, it may gain +1 Loyalty instead."
 },
 "omnicard68:SOLUTION-MEMORY-LEAK": {
  "name": "Resolution: Memory Leak",
  "text": "Memory leak repaired with Omni runes and the evolution engine; expected entropy reduction severity × 0.5. The solver draws 1 card; if you control a JunAiKey, it may gain +1 Loyalty instead."
 },
 "omnicard68:SOLUTION-SIGNAL-JAM": {
  "name": "Resolution: Signal Jam",
  "text": "Signal jam repaired with Omni runes and the evolution engine; expected entropy reduction severity × 0.5. The solver draws 1 card; if you control a JunAiKey, it may gain +1 Loyalty instead."
 },
 "omnicard68:SOLUTION-SPIRIT-RESONANCE": {
  "name": "Resolution: Spirit Overload",
  "text": "Spirit overload repaired with Omni runes and the evolution engine; expected entropy reduction severity × 0.5. The solver draws 1 card; if you control a JunAiKey, it may gain +1 Loyalty instead."
 },
 "omnicard68:SOLUTION-TIME-DRIFT": {
  "name": "Resolution: Time Drift",
  "text": "Time drift repaired with Omni runes and the evolution engine; expected entropy reduction severity × 0.5. The solver draws 1 card; if you control a JunAiKey, it may gain +1 Loyalty instead."
 },
 "omnicard68:SOLUTION-TRUST-FRACTURE": {
  "name": "Resolution: Trust Fracture",
  "text": "Trust fracture repaired with Omni runes and the evolution engine; expected entropy reduction severity × 0.5. The solver draws 1 card; if you control a JunAiKey, it may gain +1 Loyalty instead."
 },
 "dc02:DC02-001": {
  "name": "Annihilation Armament · Ares",
  "text": "On entry: destroy all Armor of an enemy front-row target and deal 2 damage to it. Berserk: whenever this takes damage and survives, it permanently gains +2 Attack."
 },
 "dc02:DC02-002": {
  "name": "Crimson Calamity · War God Ares",
  "text": "On entry: destroy all enemy minions and barriers with Attack ≤2. Link: whenever Hermes triggers a return-to-hand effect, Ares immediately gains +2 Attack and attacks once for free."
 },
 "dc02:DC02-003": {
  "name": "Siege Kinetic Spear",
  "text": "When attacking a target with Armor or Taunt, this attack's Attack is doubled and ignores the target's damage-reduction passives."
 },
 "dc02:DC02-004": {
  "name": "Seventh Armored Company: Heavy Assault Trooper",
  "text": "After attacking, forcibly push the target back 1 cell; if it cannot move, it permanently loses Taunt instead."
 },
 "dc02:DC02-005": {
  "name": "Gravity Anchor: Forced Engagement",
  "text": "Drag an enemy back-row minion into an empty enemy front-row cell; it takes +2 damage from all sources this turn."
 },
 "dc02:DC02-006": {
  "name": "Flame Backlash Mine",
  "text": "Triggers when an enemy minion moves or shifts between cells: deal 3 fire damage to it and it cannot attack this turn."
 },
 "dc02:DC02-007": {
  "name": "New Alexandria · Rainstorm Lockdown Night",
  "text": "All Ranged attacks have reduced range (cannot strike the back row directly); all units with the Stealth or Mercury tag cost -1."
 },
 "dc02:DC02-008": {
  "name": "Stratosphere · Blazing Corona Storm",
  "text": "At end of turn, deal 1 burn damage to all minions without Armor on both sides; all Solar and Warfire minions have +1 Attack."
 },
 "dc02:DC02-009": {
  "name": "Styx · Data Silence Domain",
  "text": "Both players' hand limit is reduced to 7; whenever a player draws a 2nd card in a single turn, they must randomly discard 1 hand card."
 },
 "dc03:DC03-001": {
  "name": "Deep Sea Overlord · Poseidon",
  "text": "On entry: up to 2 enemy front-row cells become Submerged 1 (minions there cannot move next turn and have -2 Attack). Surge: whenever you play a sea spell, gain 1 temporary Energy."
 },
 "dc03:DC03-002": {
  "name": "Raging Sea Emperor · Complete Poseidon",
  "text": "On entry: push all enemy front-row minions back to the back row (or return them to hand if the back row is full), and deal 2 water-pressure damage to all enemies. Link: whenever Hermes or Athena triggers displacement or a shield, Poseidon unleashes a free 3-damage Tidal Strike."
 },
 "dc03:DC03-003": {
  "name": "Sea God's Trident: Atlantis",
  "text": "When the equipped minion attacks, the target's cell becomes Submerged 1, and enemy units in the same column (front and back rows) take 2 splash damage."
 },
 "dc03:DC03-004": {
  "name": "Triton · Tide Vanguard",
  "text": "On entry: if the target cell is Submerged, gain +2/+1 and draw 1 card."
 },
 "dc03:DC03-005": {
  "name": "Atlantis · Deep Sea Pressure",
  "text": "All fire and burn damage is halved; at end of turn, the center front-row cell on both sides automatically becomes Submerged 1."
 },
 "dc03:DC03-006": {
  "name": "Tsunami Backflow: Forced Ebb",
  "text": "Forcibly push an enemy front-row minion back to the back row and put it to sleep for 1 turn; if there is no empty cell behind it, it costs +2 and returns to hand instead."
 },
 "dc03:DC03-007": {
  "name": "Abyss Vortex Trap",
  "text": "Triggers when an enemy minion in a Submerged cell attacks or activates an ability: negate that action and drag it underwater (temporarily exiled for 1 turn)."
 },
 "dc04:DC04-001": {
  "name": "Celestial Judgment · Zeus",
  "text": "On entry: deal 4 lightning damage to an enemy front-row target; if it dies, the remaining damage arcs to adjacent enemy units. Sky Resonance: the first Dual-God Link you trigger each turn restores 2 extra Energy Crystals."
 },
 "dc04:DC04-002": {
  "name": "King of Gods · Sky Zeus",
  "text": "On entry: deal 3 true damage to all enemy minions, and clear all enemy Environment and Trap cards. Link: while Hermes or Apollo is in play, Zeus's Attack is doubled and it gains Pierce."
 },
 "dc04:DC04-003": {
  "name": "Thunder Scepter: Summit of Olympus",
  "text": "When the equipped minion attacks, deal 2 chain-arc damage to the cells on both sides of the target; minions hit cannot activate abilities next turn."
 },
 "dc04:DC04-004": {
  "name": "Sky Law Enforcer",
  "text": "On entry: if you control another chief god, draw 1 card and gain 1 Armor."
 },
 "dc04:DC04-005": {
  "name": "Olympus · Thundercloud Judgment Domain",
  "text": "The 1st spell each player plays each turn costs -1; at end of turn, deal 2 lightning damage to the minion with the highest Health in play."
 },
 "dc04:DC04-006": {
  "name": "High-Voltage Arc Counter Grid",
  "text": "Triggers when the enemy plays a 3rd card in the same turn: deal 2 damage to all enemy minions, and the enemy's remaining Energy this turn becomes 0."
 },
 "dc05:DC05-001": {
  "name": "Sanctuary Guardian · Hestia",
  "text": "On entry: remove all negative statuses (including Seal) from all your minions and hand cards, and restore 4 Health to your Core Bastion. End of turn: restore 3 Health to your most damaged minion."
 },
 "dc05:DC05-002": {
  "name": "Eternal Sacred Flame · Hearth Goddess Hestia",
  "text": "On entry: shuffle up to 2 non-awakened minions from your graveyard into your deck, and your Core Bastion gains 5 Shield. Link: when Hermes or Athena would take lethal damage, spend 3 of Hestia's Health to prevent its death and leave it at 1 Health."
 },
 "dc05:DC05-003": {
  "name": "Eternal Sacred Flame Lantern",
  "text": "All friendly units in the equipped minion's row are immune to burn and Submerged negative statuses; whenever your Core Bastion regains Health, draw 1 card (once per turn)."
 },
 "dc05:DC05-004": {
  "name": "Olympus · Sacred Flame Sanctuary",
  "text": "Each Core Bastion takes at most 4 combat damage at a time; at end of turn, both Core Bastions restore 2 Health."
 },
 "dc05:DC05-005": {
  "name": "Lightspeed Aegis · Hermes & Athena",
  "text": "On entry: all friendly units gain 4 Armor, and the 2 highest-cost cards in the enemy hand gain Seal 2. Attacks take no counterattack damage, and excess damage is also converted into Shield for your Core Bastion."
 },
 "dc05:DC05-006": {
  "name": "Corona Thunder · Zeus & Apollo",
  "text": "On entry: destroy all enemy minions with Health ≤5, and clear all enemy back-field Trap and Environment cards. Once per turn, you may fire a free orbital lightning strike dealing 4 true damage to the enemy Core Bastion."
 },
 "eg01:EG01-001": {
  "name": "Solar Barque Navigator · Quantum Ra",
  "text": "On entry: gain 2 Starlight; whenever you accumulate 3 Starlight, automatically deal 2 holy burn damage to all enemies and restore 2 Health to your Core Bastion."
 },
 "eg01:EG01-002": {
  "name": "Eye of the Sun God: Horus Holographic Goggles",
  "text": "The equipped minion ignores enemy Stealth and Mist; whenever the enemy sets a Trap card, immediately draw 1 card and that Trap costs +1."
 },
 "eg01:EG01-003": {
  "name": "Sky Falcon · Mobile Horus",
  "text": "On entry: deal 2 damage to an enemy back-row minion; if the target dies, gain First Strike and ascend into the Orbital Hover Zone."
 },
 "eg01:EG01-004": {
  "name": "Underworld Judge · Quantum Anubis",
  "text": "On entry: compare both players' hand sizes; the player with more cards must randomly exile hand cards until both hands are equal. While Balanced, this gains Pierce and +2/+2."
 },
 "eg01:EG01-005": {
  "name": "Feather of Truth · Ma'at",
  "text": "On entry: if both sides have the same number of minions in play, draw 2 cards and all your minions gain 2 Armor."
 },
 "eg01:EG01-006": {
  "name": "Sandsea Dispatch · Desert Trench Coat Hermes",
  "text": "On entry: gain 2 Starlight, and an enemy front-row minion has -2 Attack this turn; after attacking, this may shift to an adjacent empty cell for free."
 },
 "eg01:EG01-007": {
  "name": "Apophis · Chaos Shadow Serpent",
  "text": "On entry: devour all Starlight and Energy Shields on both sides; at end of turn, deal true damage to the enemy Core Bastion equal to the number of points devoured."
 },
 "eg01:EG01-008": {
  "name": "Heliopolis · Golden Obelisk Array",
  "text": "Whenever either player casts their first spell each turn, they gain 1 Starlight; all Flying and Ranged units in play have +1 Attack."
 },
 "eg01:EG01-009": {
  "name": "Anubis's Soul Scales",
  "text": "Choose 2 minions in play and set both minions' Attack and Health to the average of their combined totals (rounded up)."
 },
 "eg01:EG01-010": {
  "name": "Quicksand Pyramid Trap",
  "text": "Triggers when an enemy minion makes a direct attack: it becomes Quicksand-Bound (cannot attack or move next turn), and you gain 1 Starlight."
 },
 "eg01:EG01-011": {
  "name": "Scribe of Truth · Quantum Thoth",
  "text": "On entry: look at the top 4 cards of your deck, add 1 spell among them to your hand and gain 1 Starlight, then shuffle the rest back. Whenever you achieve Balance, draw 1 card."
 },
 "eg01:EG01-012": {
  "name": "Heliopolis · Scarab Guard",
  "text": "On entry: if you have at least 1 Starlight, gain +2 Armor. Deathrattle: restore 2 Health to your Core Bastion."
 },
 "eg01:EG01-013": {
  "name": "Barque of the Sun God: Heliopolis",
  "text": "On entry: spend all your Starlight; for each point spent, deal 2 holy true damage to all enemy minions. Link: while Hermes or Quantum Ra is in play, all your minions are immune to negative statuses."
 },
 "eg01:EG01-014": {
  "name": "Anubis's Underworld Scepter",
  "text": "When the equipped minion attacks, if both sides have the same number of minions in play, this attack ignores the target's Armor and exiles any unit it kills directly (no Deathrattle)."
 },
 "eg01:EG01-015": {
  "name": "Star-Orbit Calibration Compass: Triple Protocol",
  "text": "The equipped minion counts as Radiance, Valhalla, and Starlight Ancient Kingdom factions at once; the first time you cast a spell each turn, gain 1 Starlight and remove 1 overload lock."
 },
 "eg01:EG01-016": {
  "name": "Eclipse Reversal: Sandstorm Mirage",
  "text": "Triggers when an enemy minion attacks or casts a single-target spell: redirect the target randomly to another friendly minion you control, and gain 1 Starlight."
 },
 "ns01:NS01-001": {
  "name": "One-Eyed Sage · Quantum Odin",
  "text": "On entry: look at the opponent's hand and the top 3 cards of their deck; exile 1 of those cards. If you have locked overload Energy, draw 2 cards."
 },
 "ns01:NS01-002": {
  "name": "Eternal Spear: Gungnir Orbital System",
  "text": "Attacks ignore Stealth, Evasion, and Trap interruption; after killing a minion, deal 3 true damage to the enemy Core Bastion."
 },
 "ns01:NS01-003": {
  "name": "Thunder Hammer · Mecha Thor",
  "text": "On entry: deal 2 arc damage to all enemy front-row minions and destroy the target's Force Shield."
 },
 "ns01:NS01-004": {
  "name": "Valkyrie Mecha · Brunhild",
  "text": "Whenever one of your minions dies, search your graveyard for a minion costing ≤3, add it to hand, and it costs -1."
 },
 "ns01:NS01-005": {
  "name": "Trickster Hacker · Shadow Loki",
  "text": "On entry: transform into a copy of any other minion in play (keeping Stealth), and swap a random enemy hand card with one of yours for 1 turn."
 },
 "ns01:NS01-006": {
  "name": "Polar Dispatch · Cold-Weather Hermes",
  "text": "On entry: unlock all your Energy Crystals locked by Rune Overload; if any were unlocked, draw 1 card immediately and gain First Strike."
 },
 "ns01:NS01-007": {
  "name": "Rainbow Bridge · Cross-Dimensional Gate",
  "text": "The first minion each player summons each turn may be deployed directly to any empty cell (ignoring front/back row limits) and gains Dash."
 },
 "ns01:NS01-008": {
  "name": "Ragnarok: Final Defense Protocol",
  "text": "Destroy all non-commander minions on both sides; for each unit destroyed this way, restore 2 Health to your Core Bastion and gain 1 Armor."
 },
 "ns01:NS01-009": {
  "name": "Rainbow Bridge Watcher · Heimdall",
  "text": "All enemy Stealth units lose Stealth; whenever the enemy summons a minion from anywhere other than hand, draw 1 card."
 },
 "ns01:NS01-010": {
  "name": "Harvest and Chariot · Freyja",
  "text": "On entry: remove 1 Rune Overload lock of yours, restore 2 Health to all your mech minions, and give them 1 Armor."
 },
 "ns01:NS01-011": {
  "name": "World Serpent · Jormungandr",
  "text": "On entry: all enemy minions gain Data Corruption (permanently -1/-1 at end of turn); whenever the enemy plays a spell, this gains +1/+1."
 },
 "ns01:NS01-012": {
  "name": "Sun-Devouring Wolf · Fenrir",
  "text": "On entry: devour an enemy front-row minion with Attack ≤4 and gain all of its Attack; when this leaves play, return the devoured minion to the enemy hand."
 },
 "ns01:NS01-013": {
  "name": "World Tree · Quantum Mainframe Core",
  "text": "The equipped minion's cell is immune to displacement; whenever your Rune Overload locks Energy, deal that much true damage to the enemy Core Bastion."
 },
 "ns01:NS01-014": {
  "name": "Olympus Expedition: Solar Drop Pod",
  "text": "If Hermes is in play, summon a Radiance or Solar minion costing ≤4 directly from your deck to the front row, and give it 2 Armor."
 },
 "ns01:NS01-015": {
  "name": "World Tree Branch: System Reset Key",
  "text": "The equipped minion is immune to viruses and corruption; spend 2 Energy to completely clear any 1 Environment card or abnormal status in play and draw 1 card."
 },
 "ns01:NS01-016": {
  "name": "Valhalla Summoning Protocol: Song of the Valkyries",
  "text": "Triggers when one of your minions is killed during the enemy turn: immediately summon a Valhalla minion from your deck with a different name and lower cost than the fallen minion into its cell."
 },
 "tk01:TK01-001": {
  "name": "Amaterasu Omikami · Radiant Empress",
  "text": "On entry: remove all Stealth and negative Environment effects from the enemy side, give all your minions 2 Armor, and draw 2 cards."
 },
 "tk01:TK01-002": {
  "name": "Yata Mirror: Holographic Reflection Matrix",
  "text": "Whenever the enemy casts a single-target spell on the equipped minion or makes a ranged attack against it, copy that effect and reflect it onto a random enemy unit."
 },
 "tk01:TK01-003": {
  "name": "Susanoo · Thunder Swordsman",
  "text": "On entry: deal 2 lightning slash damage to the entire enemy front row; if any minion dies, immediately regain the Drawn Blade stance and this may attack again."
 },
 "tk01:TK01-004": {
  "name": "Ame-no-Murakumo: High-Frequency Electromagnetic Katana",
  "text": "When the equipped minion makes a Drawn Blade attack, it ignores all of the target's Armor and damage-reduction passives, and cells adjacent to the target fall asleep for 1 turn."
 },
 "tk01:TK01-005": {
  "name": "Tsukuyomi · Night Shadow Assassin",
  "text": "On entry: the 2 lowest-cost cards in the enemy hand gain Seal 1; at night or in shadow environments, this permanently has +2 Attack."
 },
 "tk01:TK01-006": {
  "name": "Yasakani Magatama: Psychic Amplifier",
  "text": "The first time you set a Rune Trap card each turn, immediately restore 1 Energy Crystal and restore 2 Health to your Core Bastion."
 },
 "tk01:TK01-007": {
  "name": "Japanese-Style Dispatch · Haori Coat Hermes",
  "text": "On entry: search your deck for 1 Rune Trap card and set it directly in your back field (no cost), and the opponent's highest-cost hand card gains Seal 1."
 },
 "tk01:TK01-008": {
  "name": "Yamata no Orochi · Eight-Headed Data Beast",
  "text": "On entry, gain 3 layers of Regeneration Shield; whenever this loses 1 layer, randomly destroy an enemy minion or a back-field Trap card."
 },
 "tk01:TK01-009": {
  "name": "Takamagahara · Neon Senbon Torii",
  "text": "Both players' back-field Trap limit is raised to 4; whenever any player triggers a Trap card, that player draws 1 card."
 },
 "tk01:TK01-010": {
  "name": "Shikigami Summoning: Holographic Paper Crane Array",
  "text": "Summon two 1/2 Electromagnetic Paper Crane Shikigami with Flying and Taunt into empty front-row cells; if Hermes is in play, draw an extra card."
 },
 "tk01:TK01-011": {
  "name": "Iai Counter: Sakura Blizzard Phantom",
  "text": "Triggers when an enemy minion declares an attack on one of your minions: your defending unit immediately gains Drawn Blade (First Strike and +2 Attack) and counterattacks first."
 },
 "tk01:TK01-012": {
  "name": "Ama-no-Iwato Seal: Eternal Night Isolation",
  "text": "Triggers when the enemy has drawn or searched a total of 2 cards in a single turn: lock the entire enemy hand until the next turn's preparation phase (no hand cards may be played this turn)."
 },
 "tk01:TK01-013": {
  "name": "Inari Envoy · Holographic Fox Miko",
  "text": "On entry: if you have a set Rune Trap card in your back field, draw 1 card and restore 2 Health to your Core Bastion."
 },
 "tk01:TK01-014": {
  "name": "Takemikazuchi · Electromagnetic Heavy General",
  "text": "On entry: destroy all Armor of an enemy front-row minion, and deal 3 electromagnetic piercing damage to its column (front and back rows)."
 },
 "tk01:TK01-015": {
  "name": "Amaterasu · Solar Kagura Complete Form",
  "text": "On entry: set up to 2 Rune Trap cards directly from your deck or graveyard into your back field (no cost), and all enemy minions permanently have -2 Attack. Link: whenever Hermes or Susanoo makes a Drawn Blade attack, Amaterasu deals 3 holy damage to the enemy Core Bastion for free."
 },
 "tk01:TK01-016": {
  "name": "Spectral Decoding Scroll: Four Divine Realms Accord",
  "text": "The equipped minion counts as all factions at once; whenever you trigger a Rune Trap card or Protocol Override, draw 1 card from your deck and it costs -1."
 } ,
 "courier124:DC01-032": {
  "name": "Radiance-Engraved Metal Plate",
  "text": "Whenever the equipped minion causes an enemy unit to be shuffled into its deck or Sealed, a random card in your hand permanently costs -1. Friendly minions in the equipped minion's row take half spell damage."
 } ,
 "courier124:DC01-033": {
  "name": "Omni Encrypted Navigation Terminal",
  "text": "At the start of your turn, look at the leftmost and rightmost cards in the opponent's hand. When targeted by an attack, you may spend 1 Energy to shift to an adjacent empty cell and cancel that attack (once per turn)."
 } ,
 "courier124:DC01-034": {
  "name": "Hermes' Swiftness: Lossless Airmail",
  "text": "Search your deck for the 2 lowest-cost Spell cards and add them to your hand; if you played a minion with Dash this turn, this card costs 0 and that minion gains 2 Armor."
 } ,
 "courier124:OM01-001": {
  "name": "Chaos Primordial · Cronus",
  "text": "On entry: shuffle all other minions and equipment on both fields into their owners' decks, and reset both players' maximum Energy Crystals to 5."
 } ,
 "courier124:OM01-002": {
  "name": "Hourglass of Time: Entropy Reversal Device",
  "text": "When the equipped minion attacks, the target and enemy minions in adjacent cells fall Dormant for 2 turns; whenever the enemy draws a card, a random card in their hand costs +1."
 } ,
 "courier124:OM01-003": {
  "name": "Genesis Dispatch · Omni-Dimensional Apostle Hermes",
  "text": "On entry: remove all debuffs and Overload locks from your side, gain 2 Starlight, and set 1 Trap card. When Dimension Attunement 4 is met, this gains Double Strike and double Attack this turn."
 } ,
 "courier124:OM01-004": {
  "name": "Omni Scepter: Primordial Twin-Serpent Ultimate Form",
  "text": "The equipped minion counts as all factions at once, and its attacks ignore Armor, Stealth, and Trap interruption; after killing a minion, restore 3 Health to your Core Bastion and draw 1 card."
 } ,
 "courier124:OM01-005": {
  "name": "Four Divine Realms United Army: Rainbow Bridge Airdrop Formation",
  "text": "Search your deck for up to 2 minions of different factions and add them to your hand; if Dimension Attunement 3 is met, instead summon them directly to your empty cells and give them Dash."
 } ,
 "courier124:OM01-006": {
  "name": "Odin × Zeus: Twin Kings' Thunder Judgment",
  "text": "On entry: deal 4 true damage to the entire enemy field and exile the 2 highest-cost cards in the enemy hand; this gains +2 Attack for each Overload lock you have."
 } ,
 "courier124:OM01-007": {
  "name": "Ra × Amaterasu: Twin Suns' Eternal Flare",
  "text": "On entry: gain 3 Starlight and set 2 Trap cards from your graveyard; at the end of each turn, deal 3 holy damage to the entire enemy field and give your entire field 2 Armor."
 } ,
 "courier124:OM01-008": {
  "name": "Athena × Anubis: Scales of Absolute Order",
  "text": "On entry: adjust both players' hand sizes and field minion counts down to match the smaller side, and give your entire field 4 Armor and Immune to Single-Targeting."
 } ,
 "courier124:OM01-009": {
  "name": "Ares × Susanoo: Thunder-Flame Formation-Breaking Twin Blades",
  "text": "On entry: destroy all Armor and barriers on the entire enemy field; after each enemy minion kill, immediately reset Drawn Blade and attack again."
 } ,
 "courier124:OM01-010": {
  "name": "New Alexandria · Genesis Server Room Zero",
  "text": "The first card of a different faction each player plays each turn costs -2; whenever Dimension Attunement 4 is met, that player immediately restores 3 Energy Crystals and draws 2 cards."
 } ,
 "courier124:OM01-011": {
  "name": "Spacetime Anchor: Rollback Refused",
  "text": "Your entire field's minions and equipment are immune this turn to shuffle-into-deck, exile, and return-to-hand effects; draw 1 card."
 } ,
 "courier124:OM01-012": {
  "name": "Four-Dimensional Mirror Reflection Array",
  "text": "Triggers when the enemy plays a board-clear effect or a Leader entry skill: your entire field is immune to that effect, and deal 3 true damage to the enemy Core Bastion."
 },
 "cc01:CC01-001": {
  "name": "Dawn-Shift Courier",
  "text": "On entry: draw 1 card, then discard 1 card."
 },
 "cc01:CC01-002": {
  "name": "Alley Mailbox",
  "text": "Taunt."
 },
 "cc01:CC01-003": {
  "name": "Spare Stamp",
  "text": "Give a friendly minion +1/+1."
 },
 "cc01:CC01-004": {
  "name": "Night Lighthouse Keeper",
  "text": "On entry: look at 1 enemy Trap."
 },
 "cc01:CC01-005": {
  "name": "Express Apprentice",
  "text": "Dash."
 },
 "cc01:CC01-006": {
  "name": "Seal Inspector",
  "text": "On entry: give 1 card in the opponent's hand Seal 1."
 },
 "cc01:CC01-007": {
  "name": "Riverside Ferryman",
  "text": "Death: draw 1 card."
 },
 "cc01:CC01-008": {
  "name": "Styx Skiff",
  "text": "Return a friendly minion to your hand."
 },
 "cc01:CC01-009": {
  "name": "Graveyard Night Watch",
  "text": "Taunt."
 },
 "cc01:CC01-010": {
  "name": "Register of the Dead",
  "text": "Add a minion costing 2 or less from your graveyard to your hand."
 },
 "cc01:CC01-011": {
  "name": "Ironwall Recruit",
  "text": "A plain, sturdy recruit."
 },
 "cc01:CC01-012": {
  "name": "Wall Mason",
  "text": "On entry: your Core Bastion gains 2 Armor."
 },
 "cc01:CC01-013": {
  "name": "Lookout Sentinel",
  "text": "On entry: look at the top 2 cards of your deck; put 1 on the bottom."
 },
 "cc01:CC01-014": {
  "name": "Steel Supply Line",
  "text": "Draw 2 cards."
 },
 "cc01:CC01-015": {
  "name": "Prominence Acolyte",
  "text": "A small flame can still light a lamp."
 },
 "cc01:CC01-016": {
  "name": "Dawn Prayer",
  "text": "Restore 3 Health to your Core Bastion."
 },
 "cc01:CC01-017": {
  "name": "Beacon Maintainer",
  "text": "On entry: give a friendly minion +1 Attack."
 },
 "cc01:CC01-018": {
  "name": "Gilded Herald",
  "text": "Dash."
 },
 "cc01:CC01-019": {
  "name": "Street Magician",
  "text": "On entry: a random card in your hand costs 1 less (minimum 0)."
 },
 "cc01:CC01-020": {
  "name": "Wandering Musician",
  "text": "On entry: both players draw 1 card."
 },
 "cc01:CC01-021": {
  "name": "Black-Market Runner",
  "text": "Once the price is set, the goods arrive."
 },
 "cc01:CC01-022": {
  "name": "Umbrella Merchant",
  "text": "On entry: gain 1 Energy this turn only."
 },
 "cc01:CC01-023": {
  "name": "Archivist",
  "text": "On entry: search your deck for a spell costing 2 or less."
 },
 "cc01:CC01-024": {
  "name": "Dimension Janitor",
  "text": "On entry: destroy 1 environment effect, if any."
 }
};
export const TYPE_EN = {"單位": "Unit", "隨從": "Minion", "覺醒隨從": "Awakened Minion", "首領隨從": "Leader Minion", "覺醒首領": "Awakened Leader", "偵察隨從": "Scout Minion", "機械隨從": "Mech Minion", "法術": "Spell", "瞬發法術": "Instant Spell", "戰術法術": "Tactical Spell", "指揮官指令": "Commander Order", "首領指令": "Leader Order", "神器": "Artifact", "專屬寶具": "Signature Treasure", "專屬武器": "Signature Weapon", "專屬防具": "Signature Armor", "陷阱": "Trap", "符文陷阱": "Rune Trap", "環境": "Environment", "結界": "Ward", "資源": "Resource", "事件": "Event", "問題狀況": "Problem", "問題解決": "Solution", "JunAiKey": "JunAiKey", "專屬聖物": "Signature Relic", "雙神合體": "Dual-God Fusion", "戰場環境": "Battlefield Environment"};
export const KW_EN = {"速攻": "Dash", "超速攻": "Super Dash", "先攻": "First Strike", "貫穿": "Pierce", "帷幕": "Shroud", "嘲諷": "Taunt", "飛行": "Flying", "隱匿": "Stealth", "繞牆": "Wall Bypass", "遠程": "Ranged", "超遠程": "Super Ranged", "陷阱": "Trap", "雙重打擊": "Double Strike", "全場嘲諷": "Board Taunt", "神盾共鳴": "Aegis Resonance", "光學偏折": "Optical Deflection", "無傷反擊": "Unscathed Counter", "死線處決": "Deadline Execution", "破盾專精": "Shield-Breaking", "潮汐領域": "Tide Domain", "威壓": "Pressure", "雷霆連鎖": "Thunder Chain", "治癒光環": "Healing Aura", "淨化": "Purify", "符文超載": "Rune Overload", "全知視野": "Omniscient Vision", "數據偽裝": "Data Camouflage", "抗寒護盾": "Cold Shield", "數據封存": "Data Seal", "遺物移交": "Relic Handover", "靜默破除": "Silent Breach", "零度刺擊": "Zero-Degree Thrust", "能量吸收": "Energy Absorption", "日珥推力": "Prominence Thrust", "冥河徵收": "Styx Levy", "暗網支配": "Darknet Dominion", "冥河領域": "Styx Domain", "靈魂虹吸": "Soul Siphon", "魂能汲取": "Soul Drain", "永恆禁錮": "Eternal Imprisonment", "力場護盾": "Force Shield", "全域環境": "Global Environment", "破甲倍擊": "Armor-Breaking Double Strike", "全場淹沒": "Board Submerge", "海嘯貫穿": "Tsunami Pierce", "深海濺射": "Deep Sea Splash", "全場電弧": "Board Arc", "絕對領域": "Absolute Domain", "連鎖電弧": "Chain Arc", "聖火庇護": "Sacred Flame Shelter", "永續循環": "Eternal Cycle", "聖火淨化": "Sacred Flame Purification", "星辰充能": "Starlight Charge", "耀斑貫穿": "Flare Pierce", "真實視界": "True Sight Vision", "靈魂天秤": "Soul Scales", "死線鎖定": "Deadline Lock", "天秤均衡": "Balance", "沙暴隱匿": "Sandstorm Stealth", "吞日蝕月": "Sun-and-Moon Devourer", "星辰運算": "Starlight Computation", "星輝護甲": "Starlight Armor", "全場耀斑": "Board Flare", "絕對航道": "Absolute Course", "均衡裁決": "Balanced Judgment", "跨界共鳴": "Cross-Realm Resonance", "必中貫穿": "Certain-Hit Pierce", "破隱雷達": "Stealth-Breaking Radar", "能量協律": "Energy Harmony", "劇毒代碼": "Venom Code", "過載轉化": "Overload Conversion", "唯一密鑰": "Unique Key", "神樂結界": "Kagura Ward", "天岩戶破除": "Iwato Breach", "鏡像反制": "Mirror Counter", "電磁裂甲": "Electromagnetic Armor Rend", "八重核心": "Eightfold Core", "霸體": "Super Armor", "全場神樂": "Board Kagura", "永夜淨化": "Eternal Night Purification", "全維度通行": "Omni-Dimensional Passage", "劍氣拔刀": "Drawn Blade", "神樂共鳴": "Kagura Resonance", "神權調度": "Divine Dispatch", "路徑優化": "Path Optimization", "脫離航線": "Off Course", "時間回滾": "Time Rollback", "絕對霸體": "Absolute Super Armor", "時空停滯": "Spacetime Stasis", "維度同調 3": "Dimension Attunement 3", "維度同調 4": "Dimension Attunement 4", "全協議解放": "Full Protocol Release", "符文超載 1": "Rune Overload 1", "符文超載 2": "Rune Overload 2", "符文超載 3": "Rune Overload 3"};
export const SECRET_ART_EN = {
 "ART-1": {
  "name": "First Art · True Sight",
  "rules": "Look at the opponent’s hand and Seal its highest-cost card for 1 turn (it costs +2); draw 1 card."
 },
 "ART-2": {
  "name": "Second Art · Benevolent Bond",
  "rules": "Restore 6 Health to your Core Bastion and 2 Health to each friendly unit; your JunAiKey gains +1 Loyalty."
 },
 "ART-3": {
  "name": "Third Art · Hymn of Beauty",
  "rules": "All your units gain Dash and +2 Attack this turn."
 },
 "ART-4": {
  "name": "Fourth Art · Covenant of Trust",
  "rules": "Return 2 of your cards from the graveyard to hand; your JunAiKey gains +2 Loyalty."
 },
 "ART-5": {
  "name": "Fifth Art · Mastery of Connection",
  "rules": "Draw 3 cards; +2 CPU this turn."
 },
 "ART-6": {
  "name": "Sixth Art · Unity of Beginning and End",
  "rules": "Your JunAiKey loses 5 Loyalty; destroy all enemy units and the enemy Core Bastion loses 5 Health."
 }
};
// Dimension Courier 124 (2026-12-14): 109 cards reuse the identical card's
// existing translation (dc01 31 / courier 2 / dc02-dc05 28 / ns01-eg01-tk01 48);
// the remaining 15 (DC01-032..034, OM01-001..012) are stored as courier124:*.
export function courier124Source(id) {
  const [set, num] = id.split('-'); const n = Number(num);
  if (set === 'DC01') return n <= 31 ? 'dc01' : (n >= 35 ? 'courier' : 'courier124');
  if (['DC02','DC03','DC04','DC05','NS01','EG01','TK01'].includes(set)) return set.toLowerCase();
  return 'courier124'; // OM01
}
export function courier124En(id) {
  return CARD_EN['courier124:' + id] || CARD_EN[courier124Source(id) + ':' + id] || null;
}
export function cardEn(pool, id) {
  if (pool === 'courier124') return courier124En(id);
  return CARD_EN[pool + ':' + id] || null;
}

// Battle log (2026-12-14): entries stored as {zh,en} in arena, rendered per LANG.
// FSM phases, equipment slots, collection rewards and DC01 deck names:
export const FSM_PHASE_EN = { '宣告': 'Declare', '目標': 'Target', '回應窗口': 'Response Window', '結算': 'Resolve', '狀態檢查': 'State Check', '清理': 'Cleanup' };
export const SLOT_EN = { weapon: 'Weapon', relic: 'Relic', treasure: 'Treasure', armor: 'Armor' };
export const REWARD_EN = { '晨曦框': 'Dawn Frame', '稱號・維度信使・見習': 'Title · Dimension Courier Apprentice', '卡冊篩選／排序': 'Codex Filter/Sort', '稱號・維度信使': 'Title · Dimension Courier', '奧義自選': 'Secret Art Selection', '信使紋卡背': 'Messenger Sigil Card Back', '稜鏡框': 'Prismatic Frame', '稱號・萬能收藏家': 'Title · Omni Collector', '母牌異圖': 'Master Card Alt Art', '競技場背景「維度之間」': 'Arena Background “Between Dimensions”', '宇宙框': 'Cosmic Frame', '稱號・第一建築師之友': 'Title · Friend of the First Architect', '母牌異圖・終始版': 'Master Card Alt Art · Unity Edition', '六式奧義全異圖框': 'All Six Secret Art Alt Frames', '滿冊徽章＋日期戳': 'Complete Codex Badge + Date Stamp', '真見框': 'True Sight Frame', '信約框': 'Covenant Frame', '終始框': 'Unity Frame' };
export const DECK_EN = { '奧林匹斯三神協同': 'Olympus Triad Synergy', '鐵壁特快': 'Ironwall Express', '日珥信標': 'Prominence Beacon', '冥河引渡': 'Styx Ferry' };

// Campaign stage titles/objectives (2026-12-14): 34 stages keyed by stage id,
// arc labels keyed by the zh arc string in src/campaign/campaign.mjs.
export const STAGE_EN = {"main-prologue": {"title": "Prologue · The First Letter Between Dimensions", "objective": "Destroy the enemy Core Bastion (20 Health) and complete the chapter match “Core Bastion, Delivery vs. Seal”."}, "main-ch1": {"title": "Chapter 1 · Standard Dispatch (Platinum Azure)", "objective": "Destroy the enemy Core Bastion (22 Health) and complete the chapter match “Standard Dispatch, Stance A, Decaying Seal”."}, "main-ch2": {"title": "Chapter 2 · Zero-Degree Stealth (Pure Silver)", "objective": "Destroy the enemy Core Bastion (23 Health) and complete the chapter match “Zero-Degree Stealth, Stealth, Wall Bypass”."}, "main-ch3": {"title": "Chapter 3 · Ironwall Express (Hermes + Athena)", "objective": "Destroy the enemy Core Bastion (25 Health) and complete the chapter match “Dual-God Synergy, FSM Six Steps”."}, "main-ch4": {"title": "Chapter 4 · Prominence Beacon (Hermes + Apollo)", "objective": "Destroy the enemy Core Bastion (25 Health) and complete the chapter match “Genesis Virus, Open Parameters”."}, "main-ch5": {"title": "Chapter 5 · Gilded Priest (Pure Radiant Gold)", "objective": "Destroy the enemy Core Bastion (27 Health) and complete the chapter match “27-Faction Accord, Stance C”."}, "main-ch6": {"title": "Chapter 6 · Styx Ferry (Hades)", "objective": "Destroy the enemy Core Bastion (28 Health) and complete the chapter match “Graveyard Registry, Awakening 4 + Sideboard 6”."}, "main-ch7": {"title": "Chapter 7 · Olympus Triad Synergy (The Olympus Build)", "objective": "Destroy the enemy Core Bastion (30 Health) and complete the chapter match “DC01 Olympus Triad Synergy Deck”."}, "main-ch8": {"title": "Chapter 8 · The Truth of the Seal (Unfinished)", "objective": "Destroy the enemy Core Bastion (32 Health) and complete the chapter match “Virus Origin, Low-Cost Curve”."}, "continue-01": {"title": "Installment 1 · Dimension Courier Design Best Practices", "objective": "Destroy the enemy Core Bastion (25 Health) and complete this installment's themed match."}, "continue-02": {"title": "Installment 2 · Complete Card Design Compendium", "objective": "Destroy the enemy Core Bastion (26 Health) and complete this installment's themed match."}, "continue-03": {"title": "Installment 3 · DC02 · Annihilation Armament · Ares", "objective": "Destroy the enemy Core Bastion (27 Health) and complete this installment's themed match."}, "continue-04": {"title": "Installment 4 · DC02 Art Prompts", "objective": "Destroy the enemy Core Bastion (28 Health) and complete this installment's themed match."}, "continue-05": {"title": "Installment 5 · DC02 Judge Rulings", "objective": "Destroy the enemy Core Bastion (29 Health) and complete this installment's themed match."}, "continue-06": {"title": "Installment 6 · DC03 · Deep Sea Overlord · Poseidon", "objective": "Destroy the enemy Core Bastion (30 Health) and complete this installment's themed match."}, "continue-07": {"title": "Installment 7 · DC03 Art Prompts", "objective": "Destroy the enemy Core Bastion (31 Health) and complete this installment's themed match."}, "continue-08": {"title": "Installment 8 · DC03 Judge Rulings", "objective": "Destroy the enemy Core Bastion (32 Health) and complete this installment's themed match."}, "continue-09": {"title": "Installment 9 · DC04 · Celestial Judgment · Zeus", "objective": "Destroy the enemy Core Bastion (33 Health) and complete this installment's themed match."}, "continue-10": {"title": "Installment 10 · Six-God All-Star Commander Deck", "objective": "Destroy the enemy Core Bastion (34 Health) and complete this installment's themed match."}, "continue-11": {"title": "Installment 11 · DC01–DC04 Ultimate Database", "objective": "Destroy the enemy Core Bastion (35 Health) and complete this installment's themed match."}, "continue-12": {"title": "Installment 12 · DC05 · Hestia", "objective": "Destroy the enemy Core Bastion (36 Health) and complete this installment's themed match."}, "continue-13": {"title": "Installment 13 · DC01–DC05 Ultimate Database", "objective": "Destroy the enemy Core Bastion (37 Health) and complete this installment's themed match."}, "continue-14": {"title": "Installment 14 · Season 2 · Valhalla Mech Divine Realm", "objective": "Destroy the enemy Core Bastion (38 Health) and complete this installment's themed match."}, "continue-15": {"title": "Installment 15 · Season 2 Expansion Pool NS01", "objective": "Destroy the enemy Core Bastion (39 Health) and complete this installment's themed match."}, "continue-16": {"title": "Installment 16 · NS01 Art Prompts", "objective": "Destroy the enemy Core Bastion (40 Health) and complete this installment's themed match."}, "continue-17": {"title": "Installment 17 · Season 2 Finale · Far North Dawn", "objective": "Destroy the enemy Core Bastion (40 Health) and complete this installment's themed match."}, "continue-18": {"title": "Installment 18 · Season 3 · Heliopolis, Ancient Star Kingdom", "objective": "Destroy the enemy Core Bastion (40 Health) and complete this installment's themed match."}, "continue-19": {"title": "Installment 19 · Season 3 Expansion Pool EG01", "objective": "Destroy the enemy Core Bastion (40 Health) and complete this installment's themed match."}, "continue-20": {"title": "Installment 20 · Season 3 Finale · Dawn Solar Barque", "objective": "Destroy the enemy Core Bastion (40 Health) and complete this installment's themed match."}, "continue-21": {"title": "Installment 21 · Season 4 · Takamagahara Neon Shogunate", "objective": "Destroy the enemy Core Bastion (40 Health) and complete this installment's themed match."}, "continue-22": {"title": "Installment 22 · Season 4 Expansion Pool TK01", "objective": "Destroy the enemy Core Bastion (40 Health) and complete this installment's themed match."}, "continue-23": {"title": "Installment 23 · Season 4 Finale · Thousand Torii Gates", "objective": "Destroy the enemy Core Bastion (40 Health) and complete this installment's themed match."}, "continue-24": {"title": "Installment 24 · Season 5 · Olympus Genesis Core", "objective": "Destroy the enemy Core Bastion (40 Health) and complete this installment's themed match."}, "continue-25": {"title": "Installment 25 · Season 5 Grand Finale · Genesis Bell Tolls", "objective": "Destroy the enemy Core Bastion (40 Health) and complete this installment's themed match."}};
export const STAGE_ARC_EN = {"正傳": "Main Story", "繼續・設計篇": "Continue · Design", "繼續・DC02–DC05": "Continue · DC02–DC05", "繼續・第2季": "Continue · Season 2", "繼續・第3季": "Continue · Season 3", "繼續・第4季": "Continue · Season 4", "繼續・第五季": "Continue · Season 5"};

// collection reward wall + alerts bilingual (2026-12-14)
export const TIER_EN = {'起步':'Getting Started','一階':'Tier I','二階':'Tier II','三階':'Tier III','滿冊':'Complete Codex'};
export const TITLE_EN = {'維度信使・見習':'Dimension Courier Apprentice','維度信使':'Dimension Courier','萬能收藏家':'Omni Collector','第一建築師之友':'Friend of the First Architect'};
export const COLLECTION_UI_EN = {
  heading:'Collection Album', progress:'Collection progress', secretArtSelection:'Secret Art Selection', randomUnselected:'Random (not selected)',
  rarityFilter:'Rarity Filter', all:'All', importLabel:'Import',
  note:'Collection is stored in this browser (omnicard.collection.v1); clearing browser data will erase it. Progress is not used for rankings or tournament eligibility. The codex denominator is 53 cards; 15 trial-limited cards are recorded as seen only. Victory drops: choose 1 of 3; defeat guarantees 1. Rewards are cosmetic, titles, or convenience only.',
  owned:'Owned', seen:'Seen', unseen:'Unseen', score:'Collection Score', nextTier:'to next tier', cards:'cards', wins:'Wins', losses:'Losses',
  complete:'Complete', corruptBackup:'Corrupt save backed up to', title:'Title', clickToEquip:'Click to equip',
  secretUnlocked:'Secret Art Selection unlocked; changes apply next game', secretLocked:'Own 25 cards to unlock Secret Art Selection (random for now)',
  dropHeading:'Match Drop', dropWin:'Victory: choose 1 of 3 to add to your collection:', dropLoss:'Defeat guarantee: 1 card, click to claim:'
};
export const ALERT_EN = {
  notUnlocked:'Not unlocked yet', notEnoughCpu:'Not enough CPU',
  equipFriendlyOnly:'Can only equip a friendly unit (JunAiKey cannot be equipped)',
  noEquipTarget:'No friendly unit to equip on the field; play a unit first',
  trapFull:'Trap zone is full (limit ', unitFull:'Unit zone is full (2×3)',
  selectAttacker:'Select a unit that can attack first',
  junaikeyNotTargetable:'JunAiKey cannot be targeted for attack (Rules v2.2.0)',
  awakeningCannotPlay:'Awakening cannot be played: ', secretCannotPlay:'Secret Art cannot be played: ',
  importDone:'Import complete (union merge)', importFailed:'Import failed: invalid collection JSON format',
  resetConfirm1:'Export a backup before resetting your collection. Reset anyway?',
  resetConfirm2:'Confirm again: collection progress will return to 0 cards and cannot be restored.'
};
