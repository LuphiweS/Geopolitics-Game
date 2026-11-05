// ============================================
// GAME BRAIN & DATABASE HELPERS
// ============================================

const COUNTRY_DATA = [
  { name: "India",         soldiers: 9 },
  { name: "China",         soldiers: 10 },
  { name: "United States", soldiers: 8 },
  { name: "Brazil",        soldiers: 6 },
  { name: "Nigeria",       soldiers: 5 },
  { name: "South Africa",  soldiers: 4 },
  { name: "Germany",       soldiers: 3 },
  { name: "Australia",     soldiers: 2 },
  { name: "Canada",        soldiers: 2 },
  { name: "Vatican City",  soldiers: 1 },
];

class Country {
  constructor(name, soldiers, ownerId) {
    this.name = name;
    this.soldiers = soldiers;
    this.ownerId = ownerId;
  }
}

class Player {
  constructor(id, name, isNPC) {
    this.id = id;
    this.name = name;
    this.isNPC = isNPC;
    this.eliminated = false;
    this.countries = [];
  }
}

class Game {
  constructor() {
    this.countries = [];
    this.players = [];
    this.currentPlayerIndex = 0;
    this.round = 1;
    this.gameOver = false;
    this.winner = null;
    this.battleLog = [];
    this.truces = {};
  }
  
   async generateBattleCommentary(attackerName, defenderName, attackerLosses, defenderLosses) {
    const GEMINI_API_KEY = "API_KEY_HIDDEN"; 
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const prompt = `You are a dramatic, cinematic war correspondent. Write exactly ONE short, intense paragraph (maximum 30 words) describing a battle where ${attackerName} attacked ${defenderName}. The attacker lost ${attackerLosses} soldiers, and the defender lost ${defenderLosses} soldiers. Make it sound epic and action-packed.`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(JSON.stringify(errorData));
      }

      const data = await response.json();
      return data.candidates[0].content.parts[0].text;
    } catch (error) {
      console.error("AI Error details:", error);
      return "The battlefield fell silent as the dust settled."; 
    }
  }

  setupGame(humanCountryName) {
    let shuffled = [...COUNTRY_DATA].sort(() => Math.random() - 0.5);
    let chosen = shuffled.slice(0, 10);

    if (!chosen.find(c => c.name === humanCountryName)) {
      chosen[0] = COUNTRY_DATA.find(c => c.name === humanCountryName);
    }

    const human = new Player(0, "You", false);
    this.players.push(human);
    for (let i = 1; i < 10; i++) {
      this.players.push(new Player(i, `NPC-${i}`, true));
    }

    chosen.forEach((c, index) => {
      const owner = this.players[index];
      this.countries.push(new Country(c.name, c.soldiers, owner.id));
      owner.countries.push(c.name);
    });

    this.currentPlayerIndex = Math.floor(Math.random() * 10);
    this.log(`Game started. ${this.players[this.currentPlayerIndex].name} goes first.`);
  }

  log(message) {
    this.battleLog.push({ round: this.round, message });
    console.log(`[Round ${this.round}] ${message}`);
  }

  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  getCountriesOwnedBy(playerId) {
    return this.countries.filter(c => c.ownerId === playerId);
  }

  getCountryByName(name) {
    return this.countries.find(c => c.name === name);
  }

  rollDice(n) {
    return Array.from({ length: n }, () => Math.floor(Math.random() * 6) + 1);
  }

  resolveBattlePhase(attackerSoldiers, defenderSoldiers) {
    const diceCount = Math.min(attackerSoldiers, defenderSoldiers);
    const attackerRolls = this.rollDice(diceCount);
    const defenderRolls = this.rollDice(diceCount);

    let attackerLosses = 0;
    let defenderLosses = 0;

    for (let i = 0; i < diceCount; i++) {
      if (attackerRolls[i] > defenderRolls[i]) defenderLosses++;
      else if (defenderRolls[i] > attackerRolls[i]) attackerLosses++;
    }

    return { attackerRolls, defenderRolls, attackerLosses, defenderLosses };
  }

  executeAttack(attackerName, defenderName) {
    const attacker = this.getCountryByName(attackerName);
    const defender = this.getCountryByName(defenderName);

    if (!attacker || !defender) throw new Error("Country not found");
    if (attacker.ownerId === defender.ownerId) throw new Error("Can't attack your own country");
    if (attacker.soldiers < 2) throw new Error("Need at least 2 soldiers to attack");

    const summary = { attacker: attacker.name, defender: defender.name, phases: [], conquered: false };
    const originalDefenderSoldiers = defender.soldiers;

    while (true) {
      const attackerAvailable = attacker.soldiers - 1;
      const defenderAvailable = defender.soldiers;

      const phase = this.resolveBattlePhase(attackerAvailable, defenderAvailable);
      summary.phases.push(phase);

            // Track losses for analytics
      if (attacker.ownerId === 0) {
          this.totalLosses = (this.totalLosses || 0) + phase.attackerLosses;
      }

      attacker.soldiers -= phase.attackerLosses;
      defender.soldiers -= phase.defenderLosses;

      this.log(`${attacker.name} rolls [${phase.attackerRolls.join(",")}] vs ${defender.name} [${phase.defenderRolls.join(",")}] → Atk loses ${phase.attackerLosses}, Def loses ${phase.defenderLosses}`);

      if (defender.soldiers <= 0) {
        summary.conquered = true;
        this.conquerCountry(attacker, defender, originalDefenderSoldiers);
        break;
      }

      if (attacker.soldiers <= 1) {
        break;
      }
    }
    return summary;
  }

  conquerCountry(attacker, defender, originalDefenderSoldiers) {
    const defenderPlayer = this.players.find(p => p.id === defender.ownerId);
    const attackerPlayer = this.players.find(p => p.id === attacker.ownerId);

    const gained = Math.max(2, Math.floor(originalDefenderSoldiers / 2));
    
    defender.soldiers = gained;
    defender.ownerId = attacker.ownerId;

    defenderPlayer.countries = defenderPlayer.countries.filter(c => c !== defender.name);
    attackerPlayer.countries.push(defender.name);

    this.log(`${attacker.name} conquered ${defender.name}! They gain ${gained} soldiers.`);

    if (defenderPlayer.countries.length === 0) {
      defenderPlayer.eliminated = true;
      this.log(`${defenderPlayer.name} has been eliminated.`);
    }

    if (attackerPlayer.countries.length === 10) {
      this.gameOver = true;
      this.winner = attackerPlayer;
      this.log(`${attackerPlayer.name} WINS THE GAME!`);
    }
  }

  endTurn() {
    if (this.gameOver) return;

    do {
      this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
    } while (this.players[this.currentPlayerIndex].eliminated);

        if (this.currentPlayerIndex === 0) {
      this.round++;
      
      // Countdown truces
      for (let npcId in this.truces) {
        this.truces[npcId]--;
        if (this.truces[npcId] <= 0) {
          delete this.truces[npcId];
          this.log(`Truce with NPC-${npcId} has expired.`);
        }
      }
    }

    this.log(`It's ${this.getCurrentPlayer().name}'s turn.`);
  }

  reinforce() {
    if (this.round === 1) return;
    const player = this.getCurrentPlayer();
    const owned = this.getCountriesOwnedBy(player.id);
    owned.forEach(c => c.soldiers += 2);
    this.log(`${player.name} reinforced all their countries with 2 soldiers.`);
  }

    npcTakeTurn() {
    const npc = this.getCurrentPlayer();
    if (!npc.isNPC || npc.eliminated) return;

    this.reinforce();

    const myCountries = this.getCountriesOwnedBy(npc.id);
    const attacker = myCountries.reduce((a, b) => a.soldiers > b.soldiers ? a : b);

    if (attacker.soldiers < 2) {
      this.log(`${npc.name} has no country strong enough to attack. Skipping.`);
      this.endTurn();
      return;
    }

    // Find enemies, but skip the human if there is an active truce
    const enemies = this.countries.filter(c => {
        if (c.ownerId === npc.id) return false;
        if (c.ownerId === 0 && this.truces[npc.id]) return false; // Ignore player if truce is active
        return true;
    });

    if (enemies.length === 0) { 
        this.log(`${npc.name} has no valid targets (Truce active). Skipping.`);
        this.endTurn(); 
        return; 
    }
    
    const target = enemies.reduce((a, b) => a.soldiers < b.soldiers ? a : b);

    this.log(`${npc.name} attacks ${target.name} from ${attacker.name}.`);
    this.executeAttack(attacker.name, target.name);
    this.endTurn();
  }

  // DATABASE HELPERS
  
   toJSON() {
    return {
      // Add .map to convert the class objects into plain objects
      countries: this.countries.map(c => ({ name: c.name, soldiers: c.soldiers, ownerId: c.ownerId })),
      players: this.players.map(p => ({ id: p.id, name: p.name, isNPC: p.isNPC, eliminated: p.eliminated, countries: p.countries })),
      currentPlayerIndex: this.currentPlayerIndex,
      round: this.round,
      gameOver: this.gameOver,
      winner: this.winner ? { id: this.winner.id, name: this.winner.name } : null,
      battleLog: this.battleLog
    };
  }

  static fromJSON(data) {
    const game = new Game();
    game.countries = data.countries;
    game.players = data.players;
    game.currentPlayerIndex = data.currentPlayerIndex;
    game.round = data.round;
    game.gameOver = data.gameOver;
    game.winner = data.winner;
    game.battleLog = data.battleLog;
    return game;
  }
}