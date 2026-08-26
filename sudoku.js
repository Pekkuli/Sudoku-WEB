let modal = null;
let clockInterval = null;
let secondsElapsed = 0;

// window.onload = function () {
//     modal = document.getElementById("WinLoseScreen");
// };

function loadSudoku(difficulty) {
    clearInterval(clockInterval);
    secondsElapsed = 0;
    updateClock();

    const table = document.getElementById("game");
    table.innerHTML = "";

    const solved = [
        [5,3,4,6,7,8,9,1,2],
        [6,7,2,1,9,5,3,4,8],
        [1,9,8,3,4,2,5,6,7],
        [8,5,9,7,6,1,4,2,3],
        [4,2,6,8,5,3,7,9,1],
        [7,1,3,9,2,4,8,5,6],
        [9,6,1,5,3,7,2,8,4],
        [2,8,7,4,1,9,6,3,5],
        [3,4,5,2,8,6,1,7,9]
    ];

    const puzzle = makePuzzle(solved, difficulty);
    buildGrid(table, puzzle, solved);
    startClock();
    updateGivenCounter(puzzle);
}

function makePuzzle(solved, difficulty) {
    const puzzle = solved.map(row => row.slice());
    let removeCount;

    switch (difficulty) {
        case "easy": removeCount = 30; break;
        case "medium": removeCount = 40; break;
        case "hard": removeCount = 60; break;
        default: removeCount = 40;
    }

    const positions = [];
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            positions.push({ r, c });
        }
    }

    shuffleArray(positions);

    for (let i = 0; i < removeCount && i < positions.length; i++) {
        const { r, c } = positions[i];
        puzzle[r][c] = 0;
    }

    return puzzle;
}

function buildGrid(table, puzzle, solved) {
    for (let r = 0; r < 9; r++) {
        const tr = document.createElement("tr");
        for (let c = 0; c < 9; c++) {
            const td = document.createElement("td");
            td.classList.add("sudoku-cell");

            // subgrid borders
            if (r % 3 === 0) td.classList.add("sudoku-subgrid-border-top");
            if (c % 3 === 0) td.classList.add("sudoku-subgrid-border-left");
            if (r === 8) td.classList.add("sudoku-subgrid-border-bottom");
            if (c === 8) td.classList.add("sudoku-subgrid-border-right");

            if (puzzle[r][c] !== 0) {
                td.textContent = puzzle[r][c];
                td.classList.add("sudoku-fixed");
            } else {
                const input = document.createElement("input");
                input.setAttribute("maxlength", "1");
                input.oninput = function () {
                    handleInput(this, r, c, solved);
                };
                td.appendChild(input);
            }

            tr.appendChild(td);
        }
        table.appendChild(tr);
    }
}

function handleInput(input, row, col, solved) {
    const val = input.value.replace(/[^1-9]/g, "");
    input.value = val;

    const td = input.parentElement;
    td.classList.remove("sudoku-error");

    if (val === "") return;

    const num = parseInt(val, 10);
    if (num !== solved[row][col]) {
        td.classList.add("sudoku-error");
    }

    if (checkSolved(solved)) {
        endGame(true);
    }
}

function checkSolved(solved) {
    const table = document.getElementById("game");
    for (let r = 0; r < 9; r++) {
        const row = table.rows[r];
        for (let c = 0; c < 9; c++) {
            const cell = row.cells[c];
            const fixed = cell.classList.contains("sudoku-fixed");
            if (fixed) {
                if (parseInt(cell.textContent, 10) !== solved[r][c]) return false;
            } else {
                const input = cell.querySelector("input");
                if (!input || input.value === "") return false;
                if (parseInt(input.value, 10) !== solved[r][c]) return false;
            }
        }
    }
    return true;
}

function endGame(win) {
    clearInterval(clockInterval);
    const topic = document.getElementById("WinLoseTopic");
    const status = document.getElementById("WinLoseStatus");
    const stats = document.querySelector(".Stats");

    if (win) {
        topic.textContent = "Sudoku ratkaistu!";
        status.textContent = "Täydellinen suoritus.";
    } else {
        topic.textContent = "Peli päättyi";
        status.textContent = "Yritä uudestaan.";
    }

    stats.textContent = "Aika: " + formatTime(secondsElapsed);
    modal.style.display = "block";
}

function resetSudoku() {
    loadSudoku("medium");
}

/* Clock */

function startClock() {
    clockInterval = setInterval(function () {
        secondsElapsed++;
        updateClock();
    }, 1000);
}

function updateClock() {
    const clock = document.getElementById("clock");
    clock.textContent = formatTime(secondsElapsed);
}

function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
}

/* “Flag counter” repurposed as given numbers counter */

function updateGivenCounter(puzzle) {
    let given = 0;
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (puzzle[r][c] !== 0) given++;
        }
    }
    const fc = document.getElementById("flag-counter");
    fc.textContent = given.toString().padStart(3, "0");
}

/* Helpers */

function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}
