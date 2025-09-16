class Game2048 {
    constructor() {
        this.board = [];
        this.score = 0;
        this.maxNumber = 0;
        this.bestScore = parseInt(localStorage.getItem('inco-2048-best')) || 0;
        this.gameWon = false;
        this.gameOver = false;
        
        this.initBoard();
        this.updateDisplay();
        this.addRandomTile();
        this.addRandomTile();
        this.render();
        this.setupEventListeners();
    }

    initBoard() {
        this.board = Array(4).fill().map(() => Array(4).fill(0));
    }

    updateDisplay() {
        document.getElementById('score').textContent = this.maxNumber;
        document.getElementById('best-score').textContent = this.bestScore;
    }

    addRandomTile() {
        const emptyCells = [];
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                if (this.board[row][col] === 0) {
                    emptyCells.push({ row, col });
                }
            }
        }

        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.board[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
            this.updateMaxNumber();
        }
    }

    updateMaxNumber() {
        let max = 0;
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                if (this.board[row][col] > max) {
                    max = this.board[row][col];
                }
            }
        }
        this.maxNumber = max;
    }

    render() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';

        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                const tile = document.createElement('div');
                tile.className = 'tile';
                
                if (this.board[row][col] !== 0) {
                    tile.textContent = this.board[row][col];
                    tile.classList.add(`tile-${this.board[row][col]}`);
                }
                
                gameBoard.appendChild(tile);
            }
        }
    }

    moveLeft() {
        let moved = false;
        for (let row = 0; row < 4; row++) {
            const originalRow = [...this.board[row]];
            this.board[row] = this.compress(this.board[row]);
            this.board[row] = this.merge(this.board[row]);
            this.board[row] = this.compress(this.board[row]);
            
            // Pad with zeros to 4 elements
            while (this.board[row].length < 4) {
                this.board[row].push(0);
            }
            
            if (JSON.stringify(originalRow) !== JSON.stringify(this.board[row])) {
                moved = true;
            }
        }
        return moved;
    }

    moveRight() {
        let moved = false;
        for (let row = 0; row < 4; row++) {
            const originalRow = [...this.board[row]];
            this.board[row] = this.compress(this.board[row].reverse());
            this.board[row] = this.merge(this.board[row]);
            this.board[row] = this.compress(this.board[row]);
            this.board[row].reverse();
            
            // Pad with zeros to 4 elements
            while (this.board[row].length < 4) {
                this.board[row].unshift(0);
            }
            
            if (JSON.stringify(originalRow) !== JSON.stringify(this.board[row])) {
                moved = true;
            }
        }
        return moved;
    }

    moveUp() {
        let moved = false;
        for (let col = 0; col < 4; col++) {
            const originalCol = [];
            for (let row = 0; row < 4; row++) {
                originalCol.push(this.board[row][col]);
            }
            
            let column = [];
            for (let row = 0; row < 4; row++) {
                column.push(this.board[row][col]);
            }
            
            column = this.compress(column);
            column = this.merge(column);
            column = this.compress(column);
            
            // Pad with zeros to 4 elements
            while (column.length < 4) {
                column.push(0);
            }
            
            for (let row = 0; row < 4; row++) {
                this.board[row][col] = column[row];
            }
            
            if (JSON.stringify(originalCol) !== JSON.stringify(column)) {
                moved = true;
            }
        }
        return moved;
    }

    moveDown() {
        let moved = false;
        for (let col = 0; col < 4; col++) {
            const originalCol = [];
            for (let row = 0; row < 4; row++) {
                originalCol.push(this.board[row][col]);
            }
            
            let column = [];
            for (let row = 0; row < 4; row++) {
                column.push(this.board[row][col]);
            }
            
            column = this.compress(column.reverse());
            column = this.merge(column);
            column = this.compress(column);
            column.reverse();
            
            // Pad with zeros to 4 elements
            while (column.length < 4) {
                column.unshift(0);
            }
            
            for (let row = 0; row < 4; row++) {
                this.board[row][col] = column[row];
            }
            
            if (JSON.stringify(originalCol) !== JSON.stringify(column)) {
                moved = true;
            }
        }
        return moved;
    }

    compress(row) {
        return row.filter(cell => cell !== 0);
    }

    merge(row) {
        for (let i = 0; i < row.length - 1; i++) {
            if (row[i] === row[i + 1]) {
                row[i] *= 2;
                row[i + 1] = 0;
            }
        }
        return row;
    }

    isGameWon() {
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                if (this.board[row][col] === 2048) {
                    return true;
                }
            }
        }
        return false;
    }

    isGameOver() {
        // Check if there are empty cells
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                if (this.board[row][col] === 0) {
                    return false;
                }
            }
        }

        // Check if a move is possible
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                const current = this.board[row][col];
                if (
                    (row < 3 && this.board[row + 1][col] === current) ||
                    (col < 3 && this.board[row][col + 1] === current)
                ) {
                    return false;
                }
            }
        }

        return true;
    }

    handleMove(moveFunction) {
        if (this.gameOver) return;

        const moved = moveFunction.call(this);
        
        if (moved) {
            this.updateMaxNumber();
            this.addRandomTile();
            this.render();
            this.updateDisplay();

            if (this.isGameWon() && !this.gameWon) {
                this.gameWon = true;
                this.showGameOver(true);
            } else if (this.isGameOver()) {
                this.gameOver = true;
                this.showGameOver(false);
            }
        }
    }

    showGameOver(won) {
        const gameOverDiv = document.getElementById('game-over');
        const title = document.getElementById('game-over-title');
        const message = document.getElementById('game-over-message');
        const finalScore = document.getElementById('final-score');

        if (won) {
            title.textContent = 'Congratulations!';
            message.innerHTML = `You won! Maximum number: <span id="final-score">${this.maxNumber}</span>!`;
        } else {
            title.textContent = 'Game Over!';
            message.innerHTML = `Maximum number: <span id="final-score">${this.maxNumber}</span>!`;
        }

        if (this.maxNumber > this.bestScore) {
            this.bestScore = this.maxNumber;
            localStorage.setItem('inco-2048-best', this.bestScore);
            this.updateDisplay();
        }

        gameOverDiv.classList.remove('hidden');
    }

    restart() {
        this.board = [];
        this.score = 0;
        this.maxNumber = 0;
        this.gameWon = false;
        this.gameOver = false;
        
        this.initBoard();
        this.updateDisplay();
        this.addRandomTile();
        this.addRandomTile();
        this.render();
        
        document.getElementById('game-over').classList.add('hidden');
    }

    setupEventListeners() {
        // Keyboard
        document.addEventListener('keydown', (e) => {
            let moved = false;
            switch (e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    moved = this.handleMove(this.moveLeft);
                    this.highlightKey('←');
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    moved = this.handleMove(this.moveRight);
                    this.highlightKey('→');
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    moved = this.handleMove(this.moveUp);
                    this.highlightKey('↑');
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    moved = this.handleMove(this.moveDown);
                    this.highlightKey('↓');
                    break;
            }
        });

        // Touch controls
        let startX, startY, endX, endY;

        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });

        document.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            endY = e.changedTouches[0].clientY;
            
            const deltaX = endX - startX;
            const deltaY = endY - startY;
            const minSwipeDistance = 50;

            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                // Horizontal swipe
                if (Math.abs(deltaX) > minSwipeDistance) {
                    if (deltaX > 0) {
                        this.handleMove(this.moveRight);
                    } else {
                        this.handleMove(this.moveLeft);
                    }
                }
            } else {
                // Vertical swipe
                if (Math.abs(deltaY) > minSwipeDistance) {
                    if (deltaY > 0) {
                        this.handleMove(this.moveDown);
                    } else {
                        this.handleMove(this.moveUp);
                    }
                }
            }
        });
    }

    highlightKey(keySymbol) {
        const keys = document.querySelectorAll('.key');
        keys.forEach(key => {
            if (key.textContent === keySymbol) {
                key.style.transform = 'scale(0.9)';
                key.style.backgroundColor = '#2d5fd1';
                setTimeout(() => {
                    key.style.transform = 'scale(1)';
                    key.style.backgroundColor = '#3773F5';
                }, 150);
            }
        });
    }
}

let game;

function restartGame() {
    if (game) {
        game.restart();
    } else {
        game = new Game2048();
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    game = new Game2048();
});
