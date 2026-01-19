const cells = document.querySelectorAll(".cell");
const turnIndicator = document.getElementById("turn-indicator");
const resetBtn = document.getElementById("reset");
const difficultySelect = document.getElementById("difficulty");

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let isGameActive = true;

const winningConditions = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
];

// Player click
cells.forEach(cell => {
    cell.addEventListener("click", () => handleCellClick(cell));
});

function handleCellClick(cell) {
    const index = cell.dataset.index;

    if (board[index] !== "" || !isGameActive) return;

    makeMove(index, "X");

    if (checkResult()) return;

    currentPlayer = "O";
    updateTurnIndicator();

    setTimeout(computerMove, 600);
}

function makeMove(index, player) {
    board[index] = player;
    cells[index].textContent = player;
}

function computerMove() {
    let move;
    const difficulty = difficultySelect.value;

    if (difficulty === "easy") {
        move = randomMove();
    } else if (difficulty === "medium") {
        move = mediumMove();
    } else {
        move = minimaxMove();
    }

    cells[move].classList.add("thinking");

    setTimeout(() => {
        cells[move].classList.remove("thinking");
        makeMove(move, "O");

        if (checkResult()) return;

        currentPlayer = "X";
        updateTurnIndicator();
    }, 600);
}

/* ---------------- AI LOGIC ---------------- */

function randomMove() {
    let empty = board
        .map((v, i) => v === "" ? i : null)
        .filter(v => v !== null);
    return empty[Math.floor(Math.random() * empty.length)];
}

function mediumMove() {
    // Try to win
    for (let i = 0; i < 9; i++) {
        if (board[i] === "") {
            board[i] = "O";
            if (isWinner("O")) { board[i] = ""; return i; }
            board[i] = "";
        }
    }

    // Block player
    for (let i = 0; i < 9; i++) {
        if (board[i] === "") {
            board[i] = "X";
            if (isWinner("X")) { board[i] = ""; return i; }
            board[i] = "";
        }
    }

    return randomMove();
}

function minimaxMove() {
    let bestScore = -Infinity;
    let move;

    for (let i = 0; i < 9; i++) {
        if (board[i] === "") {
            board[i] = "O";
            let score = minimax(board, 0, false);
            board[i] = "";
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

function minimax(boardState, depth, isMaximizing) {
    if (isWinner("O")) return 10 - depth;
    if (isWinner("X")) return depth - 10;
    if (!boardState.includes("")) return 0;

    if (isMaximizing) {
        let best = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === "") {
                boardState[i] = "O";
                best = Math.max(best, minimax(boardState, depth + 1, false));
                boardState[i] = "";
            }
        }
        return best;
    } else {
        let best = Infinity;
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === "") {
                boardState[i] = "X";
                best = Math.min(best, minimax(boardState, depth + 1, true));
                boardState[i] = "";
            }
        }
        return best;
    }
}

/* ---------------- GAME STATUS ---------------- */

function isWinner(player) {
    return winningConditions.some(c =>
        c.every(i => board[i] === player)
    );
}

function checkResult() {
    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            isGameActive = false;
            highlightWin(condition);
            turnIndicator.textContent = `Player ${board[a]} Wins!`;
            return true;
        }
    }

    if (!board.includes("")) {
        isGameActive = false;
        turnIndicator.textContent = "It's a Draw!";
        return true;
    }
    return false;
}

function highlightWin(condition) {
    condition.forEach(i => cells[i].classList.add("win"));
}

function updateTurnIndicator() {
    turnIndicator.textContent = `Player ${currentPlayer}'s Turn`;
    turnIndicator.className = currentPlayer === "X" ? "turn-x" : "turn-o";
}

/* ---------------- RESET ---------------- */

resetBtn.addEventListener("click", resetGame);

function resetGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X";
    isGameActive = true;
    turnIndicator.textContent = "Player X's Turn";
    turnIndicator.className = "turn-x";

    cells.forEach(cell => {
        cell.textContent = "";
        cell.className = "cell";
    });
}
