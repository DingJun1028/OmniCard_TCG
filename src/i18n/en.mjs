// English card faces (2026-12-14). Key: `${pool}:${id}` — ids collide across pools.
// Canon: JunAiKey / Core Bastion / Devotion / Omni Finale; 封緘 = Seal (pending ruling vs Embargo).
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
 }
};
export const TYPE_EN = {"單位": "Unit", "隨從": "Minion", "覺醒隨從": "Awakened Minion", "首領隨從": "Leader Minion", "覺醒首領": "Awakened Leader", "偵察隨從": "Scout Minion", "機械隨從": "Mech Minion", "法術": "Spell", "瞬發法術": "Instant Spell", "戰術法術": "Tactical Spell", "指揮官指令": "Commander Order", "首領指令": "Leader Order", "神器": "Artifact", "專屬寶具": "Signature Treasure", "專屬武器": "Signature Weapon", "專屬防具": "Signature Armor", "陷阱": "Trap", "符文陷阱": "Rune Trap", "環境": "Environment", "結界": "Ward", "資源": "Resource", "事件": "Event", "問題狀況": "Problem", "問題解決": "Solution", "JunAiKey": "JunAiKey"};
export const KW_EN = {"速攻": "Dash", "超速攻": "Super Dash", "先攻": "First Strike", "貫穿": "Pierce", "帷幕": "Shroud", "嘲諷": "Taunt", "飛行": "Flying", "隱匿": "Stealth", "繞牆": "Wall Bypass", "遠程": "Ranged", "超遠程": "Super Ranged", "陷阱": "Trap", "雙重打擊": "Double Strike", "全場嘲諷": "Board Taunt", "神盾共鳴": "Aegis Resonance", "光學偏折": "Optical Deflection", "無傷反擊": "Unscathed Counter", "死線處決": "Deadline Execution", "破盾專精": "Shield-Breaking", "潮汐領域": "Tide Domain", "威壓": "Pressure", "雷霆連鎖": "Thunder Chain", "治癒光環": "Healing Aura", "淨化": "Purify", "符文超載": "Rune Overload", "全知視野": "Omniscient Vision", "數據偽裝": "Data Camouflage", "抗寒護盾": "Cold Shield", "數據封存": "Data Seal", "遺物移交": "Relic Handover", "靜默破除": "Silent Breach", "零度刺擊": "Zero-Degree Thrust", "能量吸收": "Energy Absorption", "日珥推力": "Prominence Thrust", "冥河徵收": "Styx Levy", "暗網支配": "Darknet Dominion", "冥河領域": "Styx Domain", "靈魂虹吸": "Soul Siphon", "魂能汲取": "Soul Drain", "永恆禁錮": "Eternal Imprisonment", "力場護盾": "Force Shield"};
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
export function cardEn(pool, id) { return CARD_EN[pool + ':' + id] || null; }
