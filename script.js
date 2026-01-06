/**
 * Game Logic: Ultimate Score Master
 * Version: 3.0 (Professional)
 */

let players = [];
let currentPlayerIndex = 0;
let targetScore = 100;
let roundRemainder = 15;
let turnStep = 1;

// DOM Elements
const setupScreen = document.getElementById('setup-screen');
const gameScreen = document.getElementById('game-screen');
const playerCountSelect = document.getElementById('player-count');

// Toggle P3 Input
playerCountSelect.addEventListener('change', (e) => {
    document.getElementById('p3-name').classList.toggle('hidden', e.target.value == 2);
});

document.getElementById('start-btn').addEventListener('click', () => {
    const count = parseInt(playerCountSelect.value);
    const names = [
        document.getElementById('p1-name').value || 'Player 1',
        document.getElementById('p2-name').value || 'Player 2'
    ];
    if (count === 3) names.push(document.getElementById('p3-name').value || 'Player 3');

    players = names.map(n => ({ name: n, score: 0, active: true }));
    setupScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');

    renderScoreboard();
    createButtons();
    updateUI();
});

function createButtons() {
    const grid = document.getElementById('button-grid');
    grid.innerHTML = '';
    for (let i = 0; i <= 15; i++) {
        const btn = document.createElement('button');
        btn.className = 'num-btn';
        btn.innerText = i;
        btn.style.backgroundColor = getDynamicColor(i);
        btn.onclick = () => processTurn(i);
        grid.appendChild(btn);
    }
}

function getDynamicColor(val) {
    // Elegant color grading from Crimson to Emerald
    if (val === 0) return '#4c0519';
    if (val <= 5) return `hsl(0, 70%, ${50 - val*3}%)`;
    if (val <= 12) return `hsl(35, 80%, ${50 - (val-6)*2}%)`;
    return `hsl(150, 80%, ${40 - (val-13)*5}%)`;
}

function processTurn(points) {
    const activePlayers = players.filter(p => p.active);
    
    // --- Logic for 2 Players ---
    if (activePlayers.length === 2) {
        players[currentPlayerIndex].score += points;
        let other = players.findIndex((p, idx) => p.active && idx !== currentPlayerIndex);
        players[other].score += (15 - points);
        
        checkGameStatus();
        finalizeRound();
    } 
    // --- Logic for 3 Players ---
    else {
        // CLEAN SWEEP: If 1st player takes all 15
        if (points === 15 && turnStep === 1) {
            players[currentPlayerIndex].score += 15;
            checkGameStatus();
            finalizeRound();
        } 
        else if (turnStep === 1) {
            players[currentPlayerIndex].score += points;
            roundRemainder = 15 - points;
            turnStep = 2;
            currentPlayerIndex = getNextIndex(currentPlayerIndex);
            syncButtonStates();
        } 
        else if (turnStep === 2) {
            players[currentPlayerIndex].score += points;
            let lastIdx = getNextIndex(currentPlayerIndex);
            players[lastIdx].score += (roundRemainder - points);
            
            checkGameStatus();
            finalizeRound();
        }
    }
    renderScoreboard();
    updateUI();
}

function finalizeRound() {
    turnStep = 1;
    roundRemainder = 15;
    currentPlayerIndex = getNextIndex(currentPlayerIndex);
    resetAllButtons();
}

function getNextIndex(current) {
    let next = (current + 1) % players.length;
    while (!players[next].active) next = (next + 1) % players.length;
    return next;
}

function syncButtonStates() {
    document.querySelectorAll('.num-btn').forEach(b => {
        if (parseInt(b.innerText) > roundRemainder) b.disabled = true;
    });
}

function resetAllButtons() {
    document.querySelectorAll('.num-btn').forEach(b => b.disabled = false);
}

function renderScoreboard() {
    const sb = document.getElementById('scoreboard');
    sb.innerHTML = '';
    players.forEach((p, i) => {
        if (!p.active) return;
        sb.innerHTML += `
            <div class="player-card ${i === currentPlayerIndex ? 'active' : ''}">
                <div style="color: var(--text-dim); font-size: 12px">${p.name}</div>
                <span class="score-num">${p.score}</span>
            </div>
        `;
    });
}

function updateUI() {
    if(!players[currentPlayerIndex]) return;
    document.getElementById('instruction-text').innerText = `${players[currentPlayerIndex].name}'s Turn`;
    document.getElementById('target-display').innerText = targetScore;
    document.getElementById('status-badge').innerText = turnStep === 1 ? "Start of Round" : "Remainder Round";
}

function checkGameStatus() {
    let winners = players.filter(p => p.active && p.score >= targetScore);
    
    if (winners.length > 1) {
        targetScore += 50;
        if (players.filter(p => p.active).length === 3) {
            let scores = players.filter(p => p.active).map(p => p.score);
            let min = Math.min(...scores);
            let loserIdx = players.findIndex(p => p.active && p.score === min);
            players[loserIdx].active = false;
            alert(`TIE! Goal is now ${targetScore}. ${players[loserIdx].name} eliminated.`);
        } else {
            alert(`TIE! Goal is now ${targetScore}.`);
        }
    } else if (winners.length === 1) {
        document.getElementById('win-overlay').classList.remove('hidden');
        document.getElementById('winner-text').innerText = `🏆 ${winners[0].name} Wins!`;
    }
}