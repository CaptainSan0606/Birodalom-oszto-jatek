const startScreen = document.querySelector("#start-screen");
const gameScreen = document.querySelector("#game-screen");
const playerNameInput = document.querySelector("#player-name");
const nameError = document.querySelector("#name-error");
const levelButton = document.querySelectorAll(".level-btn");
const startBtn = document.querySelector("#start-btn");
const gameBoardContainer = document.querySelector("#jatek-ter-container");
const displayPlayer = document.querySelector("#display-player");
const displayDiff = document.querySelector("#display-diff");
const displayTimer = document.querySelector("#display-timer");
const saveBtn = document.querySelector("#save-btn");
const exitBtn = document.querySelector("#exit-btn");
const loadSavedBtn = document.querySelector("#load-saved-btn");
const leaderboardBtn = document.querySelector("#leaderboard-btn");
const rulesBtn = document.querySelector("#rules-btn");
const rulesModal = document.querySelector("#rules-modal");
const leaderboardModal = document.querySelector("#leaderboard-modal");
const victoryModal = document.querySelector("#victory-modal");
const closeModals = document.querySelectorAll(".close-modal-btn");
const errorBanner = document.querySelector("#error-banner");
const errorText = document.querySelector("#error-text");
const loadModal = document.querySelector("#load-modal");
const savedGamesContainer = document.querySelector("#saved-games-list");

let selectedLevel = "easy";
let playerName = "";
let currentPos = [];
let timerSeconds = 0;
let timerInterval = null;
let isMouseDown = false;
let dragCell = null;

levelButton.forEach(btn => {
    btn.addEventListener("click", () => {
        levelButton.forEach(b => {
            b.classList.remove("bg-slate-800", "text-white");
            b.classList.add("bg-white", "text-slate-800", "hover:bg-slate-100");
            const sub = b.querySelector("span");
            if (sub) {
                sub.classList.remove("text-slate-300");
                sub.classList.add("text-slate-600");
            }
        });
        btn.classList.remove("bg-white", "text-slate-800", "hover:bg-slate-100");
        btn.classList.add("bg-slate-800", "text-white");
        const sub = btn.querySelector("span");
        if (sub) {
            sub.classList.remove("text-slate-600");
            sub.classList.add("text-slate-300");
        }
        selectedLevel = btn.dataset.diff;
    });
});

startBtn.addEventListener("click", () => {
    const name = playerNameInput.value.trim();
    if (!name) {
        nameError.classList.remove("hidden");
        return;
    }
    nameError.classList.add("hidden");
    playerName = name;
    newGameStart(selectedLevel);
});

rulesBtn.addEventListener("click", () => rulesModal.classList.remove("hidden"));

leaderboardBtn.addEventListener("click", () => {
    renderLeaderboard("easy");
    leaderboardModal.classList.remove("hidden");
});


saveBtn.addEventListener("click", saveGame);
exitBtn.addEventListener("click", exitToMenu);
document.querySelector("#victory-home-btn").addEventListener("click", () => {
    victoryModal.classList.add("hidden");
    exitToMenu();
});

document.querySelectorAll(".lb-tab-btn").forEach(tab => {
    tab.addEventListener("click", (e) => {
        document.querySelectorAll(".lb-tab-btn").forEach(t => {
            t.classList.remove("text-slate-900", "border-b-4", "border-slate-900");
            t.classList.add("text-slate-500");
        });
        e.target.classList.remove("text-slate-500");
        e.target.classList.add("text-slate-900", "border-b-4", "border-slate-900");
        renderLeaderboard(e.target.dataset.tab);
    });
});

window.addEventListener("mouseup", () => {
    isMouseDown = false;
    dragCell = null;
});

loadSavedBtn.addEventListener("click", () => {
    renderSavedGamesList();
    loadModal.classList.remove("hidden");
});

closeModals.forEach(b => b.addEventListener("click", () => {
    rulesModal.classList.add("hidden");
    leaderboardModal.classList.add("hidden");
    loadModal.classList.add("hidden");
}));

function newGameStart(diffKey) {
    const level = LEVELS[diffKey];
    timerSeconds = 0;
    currentPos = Array(level.size).fill(null).map(() => Array(level.size).fill(0));

    level.houses.forEach(h => {
        currentPos[h.r][h.c] = 3;
    });

    setupBoard();
    startTimer();
    showGameScreen();
}

function setupBoard() {
    const level = LEVELS[selectedLevel];
    displayPlayer.textContent = playerName;
    displayDiff.textContent = level.name;

    gameBoardContainer.innerHTML = "";
    const grid = document.createElement("div");
    grid.className = "jatek-ter";
    grid.style.gridTemplateColumns = `repeat(${level.size}, 1fr)`;

    for (let r = 0; r < level.size; r++) {
        for (let c = 0; c < level.size; c++) {
            const cell = document.createElement("div");
            cell.dataset.r = r;
            cell.dataset.c = c;
            cell.className = "cella";

            if ((r + c) % 2 === 0) {
                cell.classList.add("cella-fu");
            } else {
                cell.classList.add("cella-fu-2");
            }

            cell.addEventListener("contextmenu", (e) => e.preventDefault());

            cell.addEventListener("mousedown", (e) => {
                e.preventDefault();
                const house = getHouse(r, c);
                if (house) return;

                isMouseDown = true;
                if (e.button === 0) {
                    dragCell = currentPos[r][c] === 2 ? 0 : 2;
                    currentPos[r][c] = dragCell;
                } else if (e.button === 2) {
                    dragCell = currentPos[r][c] === 1 ? 0 : 1;
                    currentPos[r][c] = dragCell;
                }
                updateBoard();
                checkGameState();
            });

            cell.addEventListener("mouseenter", () => {
                if (isMouseDown && dragCell !== null) {
                    if (currentPos[r][c] !== 3) {
                        currentPos[r][c] = dragCell;
                        updateBoard();
                        checkGameState();
                    }
                }
            });

            grid.appendChild(cell);
        }
    }
    gameBoardContainer.appendChild(grid);
    updateBoard();
}

function updateBoard() {
    const cells = gameBoardContainer.querySelectorAll(".cella");

    cells.forEach(cell => {
        const r = parseInt(cell.dataset.r);
        const c = parseInt(cell.dataset.c);
        const state = currentPos[r][c];

        cell.className = "cella " + ((r + c) % 2 === 0 ? "cella-fu" : "cella-fu-2");
        cell.innerHTML = "";

        if (state === 2) {
            cell.classList.add("cella-fal");
        } else if (state === 1) {
            const dot = document.createElement("div");
            dot.className = "jelolt-ter";
            cell.appendChild(dot);
        } else if (state === 3) {
            const house = getHouse(r, c);

            const houseBg = document.createElement("div");
            houseBg.className = "egesz-haz";
            houseBg.innerHTML = `
            <div class="hazteto"></div>
            <div class="hazfal"></div>
            `;

            const badge = document.createElement("span");
            badge.className = "hazszam";
            badge.textContent = house.land;

            cell.appendChild(houseBg);
            cell.appendChild(badge);
        }
    });
}

function getHouse(r, c) {
    return LEVELS[selectedLevel].houses.find(h => h.r === r && h.c === c);
}

function startTimer() {
    clearInterval(timerInterval);
    updateTimerDisplay();
    timerInterval = setInterval(() => {
        timerSeconds++;
        updateTimerDisplay();
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
}

function updateTimerDisplay() {
    const mins = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
    const secs = String(timerSeconds % 60).padStart(2, "0");
    displayTimer.textContent = `${mins}:${secs}`;
}

function checkGameState() {
    const level = LEVELS[selectedLevel];
    const size = level.size;
    const errors = [];
    const errorCells = new Set();

    gameBoardContainer.querySelectorAll(".cella").forEach(el => el.classList.remove("cella-hiba"));

    for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
            if (currentPos[r][c] === 2 && currentPos[r + 1][c] === 2 &&
                currentPos[r][c + 1] === 2 && currentPos[r + 1][c + 1] === 2) {
                errors.push("Szabálytalan 2x2-es faltömb található!");
                errorCells.add(`${r},${c}`);
                errorCells.add(`${r + 1},${c}`);
                errorCells.add(`${r},${c + 1}`);
                errorCells.add(`${r + 1},${c + 1}`);
            }
        }
    }

    const visitedLand = Array(size).fill(null).map(() => Array(size).fill(false));

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (currentPos[r][c] !== 2 && !visitedLand[r][c]) {
                const region = [];
                const queue = [[r, c]];
                visitedLand[r][c] = true;
                let housesInRegion = [];

                while (queue.length > 0) {
                    const [currR, currC] = queue.shift();
                    region.push([currR, currC]);

                    const house = getHouse(currR, currC);
                    if (house) housesInRegion.push(house);

                    const neighbors = getNeighbors(currR, currC, size);
                    for (const [nr, nc] of neighbors) {
                        if (currentPos[nr][nc] !== 2) {
                            if (!visitedLand[nr][nc]) {
                                visitedLand[nr][nc] = true;
                                queue.push([nr, nc]);
                            }
                        }
                    }
                }

                if (housesInRegion.length > 1) {
                    errors.push("Több ház tartozik ugyanahhoz a birtokhoz!");
                    region.forEach(([er, ec]) => errorCells.add(`${er},${ec}`));
                } else if (housesInRegion.length === 1) {
                    const target = housesInRegion[0].land;
                    if (region.length > target) {
                        errors.push("Túl nagy birtok!");
                        region.forEach(([er, ec]) => errorCells.add(`${er},${ec}`));
                    } else if (region.length < target) {
                        let canExpand = false;
                        for (const [cellR, cellC] of region) {
                            const neighs = getNeighbors(cellR, cellC, size);
                            for (const [nr, nc] of neighs) {
                                if (currentPos[nr][nc] !== 2 && !region.some(([rr, cc]) => rr === nr && cc === nc)) {
                                    canExpand = true;
                                }
                            }
                        }
                        if (!canExpand) {
                            errors.push("Túl kicsi birtok (körülzárva)!");
                            region.forEach(([er, ec]) => errorCells.add(`${er},${ec}`));
                        }
                    }
                }
            }
        }
    }

    errorCells.forEach(key => {
        const [r, c] = key.split(",");
        const cellEl = gameBoardContainer.querySelector(`[data-r="${r}"][data-c="${c}"]`);
        if (cellEl) cellEl.classList.add("cella-hiba");
    });

    if (errors.length > 0) {
        errorText.textContent = errors[0];
        errorBanner.classList.remove("hidden");
    } else {
        errorBanner.classList.add("hidden");
    }

    checkVictoryCondition(errors.length === 0);
}

function checkVictoryCondition(noRealTimeErrors) {
    if (!noRealTimeErrors) return;

    const level = LEVELS[selectedLevel];
    const size = level.size;

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (currentPos[r][c] === 0) {
                return;
            }
        }
    }

    for (const house of level.houses) {
        const region = getConnectedLand(house.r, house.c, size);
        if (region.length !== house.land) return;
    }

    let totalWalls = 0;
    let startWall = null;

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (currentPos[r][c] === 2) {
                totalWalls++;
                if (!startWall) startWall = [r, c];
            }
        }
    }

    if (totalWalls === 0) return;

    const visitedWalls = Array(size).fill(null).map(() => Array(size).fill(false));
    const q = [startWall];
    visitedWalls[startWall[0]][startWall[1]] = true;
    let reachedWalls = 0;

    while (q.length > 0) {
        const [r, c] = q.shift();
        reachedWalls++;

        const neighbors = getNeighbors(r, c, size);
        for (const [nr, nc] of neighbors) {
            if (currentPos[nr][nc] === 2 && !visitedWalls[nr][nc]) {
                visitedWalls[nr][nc] = true;
                q.push([nr, nc]);
            }
        }
    }

    if (reachedWalls !== totalWalls) return;

    triggerVictory();
}

function getConnectedLand(startR, startC, size) {
    const visited = Array(size).fill(null).map(() => Array(size).fill(false));
    const region = [];
    const q = [[startR, startC]];
    visited[startR][startC] = true;

    while (q.length > 0) {
        const [r, c] = q.shift();
        region.push([r, c]);

        const neighbors = getNeighbors(r, c, size);
        for (const [nr, nc] of neighbors) {
            if (currentPos[nr][nc] !== 2 && !visited[nr][nc]) {
                visited[nr][nc] = true;
                q.push([nr, nc]);
            }
        }
    }
    return region;
}

function getNeighbors(r, c, size) {
    const list = [];
    if (r > 0) list.push([r - 1, c]);
    if (r < size - 1) list.push([r + 1, c]);
    if (c > 0) list.push([r, c - 1]);
    if (c < size - 1) list.push([r, c + 1]);
    return list;
}

function triggerVictory() {
    stopTimer();
    saveToLeaderboard(playerName, selectedLevel, timerSeconds);

    document.querySelector("#vic-player").textContent = playerName;
    document.querySelector("#vic-diff").textContent = LEVELS[selectedLevel].name;
    document.querySelector("#vic-time").textContent = displayTimer.textContent;

    victoryModal.classList.remove("hidden");
}

function saveGame() {
      const savesRaw = localStorage.getItem("nevenincs_saves");
    let saves = savesRaw ? JSON.parse(savesRaw) : [];

    const currentGame = {
        id: Date.now(),
        playerName,
        selectedLevel,
        currentPos,
        timerSeconds,
        dateString: new Date().toLocaleString("hu-HU")
    };

    saves.push(currentGame);
    localStorage.setItem("nevenincs_saves", JSON.stringify(saves));
    showToast("Játékállás sikeresen elmentve!");
}

window.loadSpecificGame = function(id) {
    const savesRaw = localStorage.getItem("nevenincs_saves");
    if (!savesRaw) return;

    const saves = JSON.parse(savesRaw);
    const save = saves.find(s => s.id === id);

    if (save) {
        playerName = save.playerName;
        selectedLevel = save.selectedLevel;
        currentPos = save.currentPos;
        timerSeconds = save.timerSeconds;
        loadModal.classList.add("hidden");
        setupBoard();
        startTimer();
        showGameScreen();
        showToast("Játékállás betöltve!");
    }
};

window.deleteSpecificGame = function(id) {
    let savesRaw = localStorage.getItem("nevenincs_saves");
    if (!savesRaw) return;

    let saves = JSON.parse(savesRaw);
    saves = saves.filter(s => s.id !== id);
    localStorage.setItem("nevenincs_saves", JSON.stringify(saves));
    
    renderSavedGamesList();
    showToast("Mentés törölve.");
};

function renderSavedGamesList() {
    const savesRaw = localStorage.getItem("nevenincs_saves");
    const saves = savesRaw ? JSON.parse(savesRaw) : [];

    if (saves.length === 0) {
        savedGamesContainer.innerHTML = `<p class="text-slate-500 text-center text-sm py-8 font-semibold">Nincs elmentett játékállás.</p>`;
        return;
    }

    let html = `<div class="space-y-2">`;
    saves.forEach((save) => {
    const mins = String(Math.floor(save.timerSeconds / 60)).padStart(2, "0");
    const secs = String(save.timerSeconds % 60).padStart(2, "0");
    const diffName = LEVELS[save.selectedLevel].name;

    html += `
        <div class="flex justify-between items-center p-3 bg-slate-100 border-2 border-slate-700 text-sm">
            <div>
                <span class="font-bold text-slate-900 block">${save.playerName} (${diffName})</span>
                <span class="text-xs text-slate-600">Idő: ${mins}:${secs} | Mentve: ${save.dateString}</span>
            </div>
            <div class="flex gap-2">
                <button type="button" onclick="loadSpecificGame(${save.id})" class="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs border border-slate-900 transition">
                Folytatás
            </button>
            <button type="button" onclick="deleteSpecificGame(${save.id})" class="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs border border-slate-900 transition">
                Törlés
            </button>
            </div>
        </div>
    `;
    });
    html += `</div>`;
    savedGamesContainer.innerHTML = html;
}

function saveToLeaderboard(name, diff, time) {
    const key = `nevenincs_lb_${diff}`;
    const raw = localStorage.getItem(key);
    let list = raw ? JSON.parse(raw) : [];

    list.push({name, time, date: new Date().toISOString()});
    list.sort((a, b) => a.time - b.time);
    list = list.slice(0, 10);

    localStorage.setItem(key, JSON.stringify(list));
}

function renderLeaderboard(diff) {
    const key = `nevenincs_lb_${diff}`;
    const raw = localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    const container = document.querySelector("#lb-content");

    if (list.length === 0) {
        container.innerHTML = `<p class="text-slate-500 text-center text-sm py-8 font-semibold">Még nincs elért eredmény ezen a szinten.</p>`;
        return;
    }

    let html = `<div class="space-y-2">`;
    list.forEach((item, index) => {
        const mins = String(Math.floor(item.time / 60)).padStart(2, "0");
        const secs = String(item.time % 60).padStart(2, "0");
        html += `
        <div class="flex justify-between items-center p-2.5 bg-slate-100 border-2 border-slate-700 text-sm">
            <div class="flex items-center gap-3">
                <span class="font-black w-5 text-slate-500 text-center">${index + 1}.</span>
                <span class="font-bold text-slate-800">${item.name}</span>
            </div>
            <span class="font-mono font-bold text-slate-900">${mins}:${secs}</span>
        </div>
        `;
    });
    html += `</div>`;
    container.innerHTML = html;
}

function exitToMenu() {
    stopTimer();
    startScreen.classList.remove("hidden");
    gameScreen.classList.add("hidden");
}

function showGameScreen() {
    startScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");
}

function showToast(msg) {
    const toast = document.querySelector("#toast");
    toast.textContent = msg;
    toast.classList.remove("opacity-0", "pointer-events-none");
    setTimeout(() => {
        toast.classList.add("opacity-0", "pointer-events-none");
    }, 2500);
}