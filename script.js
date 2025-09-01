class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.gameOverElement = document.getElementById('gameOver');
        this.finalScoreElement = document.getElementById('finalScore');
        this.restartBtn = document.getElementById('restartBtn');
        
        // Configurações do jogo
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        // Estado do jogo
        this.snake = [
            {x: 10, y: 10}
        ];
        this.food = {};
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.gameRunning = false;
        
        // Configurar canvas responsivo
        this.setupResponsiveCanvas();
        
        // Inicializar jogo
        this.init();
    }
    
    setupResponsiveCanvas() {
        const resizeCanvas = () => {
            const container = this.canvas.parentElement;
            const containerWidth = container.clientWidth;
            const maxSize = Math.min(containerWidth - 40, 400);
            
            this.canvas.width = maxSize;
            this.canvas.height = maxSize;
            this.tileCount = this.canvas.width / this.gridSize;
            
            // Redimensionar cobra se necessário
            if (this.snake.length > 0) {
                this.snake = this.snake.map(segment => ({
                    x: Math.min(segment.x, this.tileCount - 1),
                    y: Math.min(segment.y, this.tileCount - 1)
                }));
            }
            
            // Reposicionar comida se necessário
            if (this.food.x !== undefined) {
                this.food.x = Math.min(this.food.x, this.tileCount - 1);
                this.food.y = Math.min(this.food.y, this.tileCount - 1);
            }
        };
        
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }
    
    init() {
        this.highScoreElement.textContent = this.highScore;
        this.generateFood();
        this.setupEventListeners();
        this.gameLoop();
    }
    
    setupEventListeners() {
        // Controles de teclado
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning) return;
            
            switch(e.key) {
                case 'ArrowUp':
                    if (this.dy !== 1) {
                        this.dx = 0;
                        this.dy = -1;
                    }
                    break;
                case 'ArrowDown':
                    if (this.dy !== -1) {
                        this.dx = 0;
                        this.dy = 1;
                    }
                    break;
                case 'ArrowLeft':
                    if (this.dx !== 1) {
                        this.dx = -1;
                        this.dy = 0;
                    }
                    break;
                case 'ArrowRight':
                    if (this.dx !== -1) {
                        this.dx = 1;
                        this.dy = 0;
                    }
                    break;
            }
        });
        
        // Controles mobile
        document.getElementById('upBtn').addEventListener('click', () => {
            if (this.dy !== 1) {
                this.dx = 0;
                this.dy = -1;
            }
        });
        
        document.getElementById('downBtn').addEventListener('click', () => {
            if (this.dy !== -1) {
                this.dx = 0;
                this.dy = 1;
            }
        });
        
        document.getElementById('leftBtn').addEventListener('click', () => {
            if (this.dx !== 1) {
                this.dx = -1;
                this.dy = 0;
            }
        });
        
        document.getElementById('rightBtn').addEventListener('click', () => {
            if (this.dx !== -1) {
                this.dx = 1;
                this.dy = 0;
            }
        });
        
        // Botão restart
        this.restartBtn.addEventListener('click', () => {
            this.restart();
        });
        
        // Iniciar jogo com qualquer tecla
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning && (e.key === ' ' || e.key.startsWith('Arrow'))) {
                this.startGame();
            }
        });
    }
    
    startGame() {
        this.gameRunning = true;
        this.gameOverElement.style.display = 'none';
    }
    
    generateFood() {
        this.food = {
            x: Math.floor(Math.random() * this.tileCount),
            y: Math.floor(Math.random() * this.tileCount)
        };
        
        // Verificar se a comida não está na cobra
        for (let segment of this.snake) {
            if (segment.x === this.food.x && segment.y === this.food.y) {
                this.generateFood();
                return;
            }
        }
    }
    
    update() {
        if (!this.gameRunning) return;
        
        // Mover cabeça da cobra
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
        
        // Verificar colisões com paredes
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }
        
        // Verificar colisão com o próprio corpo
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                this.gameOver();
                return;
            }
        }
        
        this.snake.unshift(head);
        
        // Verificar se comeu a comida
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.scoreElement.textContent = this.score;
            this.generateFood();
        } else {
            this.snake.pop();
        }
    }
    
    draw() {
        // Limpar canvas
        this.ctx.fillStyle = '#2c3e50';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Desenhar grade
        this.ctx.strokeStyle = '#34495e';
        this.ctx.lineWidth = 1;
        for (let i = 0; i <= this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
        
        // Desenhar cobra
        this.snake.forEach((segment, index) => {
            if (index === 0) {
                // Cabeça da cobra
                this.ctx.fillStyle = '#27ae60';
                this.ctx.fillRect(
                    segment.x * this.gridSize + 1,
                    segment.y * this.gridSize + 1,
                    this.gridSize - 2,
                    this.gridSize - 2
                );
                
                // Olhos da cobra
                this.ctx.fillStyle = '#fff';
                const eyeSize = 3;
                const eyeOffset = 5;
                
                if (this.dx === 1) { // Direita
                    this.ctx.fillRect(segment.x * this.gridSize + this.gridSize - eyeOffset, segment.y * this.gridSize + 4, eyeSize, eyeSize);
                    this.ctx.fillRect(segment.x * this.gridSize + this.gridSize - eyeOffset, segment.y * this.gridSize + this.gridSize - 7, eyeSize, eyeSize);
                } else if (this.dx === -1) { // Esquerda
                    this.ctx.fillRect(segment.x * this.gridSize + 2, segment.y * this.gridSize + 4, eyeSize, eyeSize);
                    this.ctx.fillRect(segment.x * this.gridSize + 2, segment.y * this.gridSize + this.gridSize - 7, eyeSize, eyeSize);
                } else if (this.dy === -1) { // Cima
                    this.ctx.fillRect(segment.x * this.gridSize + 4, segment.y * this.gridSize + 2, eyeSize, eyeSize);
                    this.ctx.fillRect(segment.x * this.gridSize + this.gridSize - 7, segment.y * this.gridSize + 2, eyeSize, eyeSize);
                } else if (this.dy === 1) { // Baixo
                    this.ctx.fillRect(segment.x * this.gridSize + 4, segment.y * this.gridSize + this.gridSize - eyeOffset, eyeSize, eyeSize);
                    this.ctx.fillRect(segment.x * this.gridSize + this.gridSize - 7, segment.y * this.gridSize + this.gridSize - eyeOffset, eyeSize, eyeSize);
                }
            } else {
                // Corpo da cobra
                this.ctx.fillStyle = '#2ecc71';
                this.ctx.fillRect(
                    segment.x * this.gridSize + 2,
                    segment.y * this.gridSize + 2,
                    this.gridSize - 4,
                    this.gridSize - 4
                );
            }
        });
        
        // Desenhar comida
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize / 2,
            this.food.y * this.gridSize + this.gridSize / 2,
            this.gridSize / 2 - 2,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
        
        // Brilho na comida
        this.ctx.fillStyle = '#fff';
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize / 2 - 3,
            this.food.y * this.gridSize + this.gridSize / 2 - 3,
            3,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
    }
    
    gameOver() {
        this.gameRunning = false;
        
        // Atualizar recorde
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.highScoreElement.textContent = this.highScore;
            localStorage.setItem('snakeHighScore', this.highScore);
        }
        
        this.finalScoreElement.textContent = this.score;
        this.gameOverElement.style.display = 'block';
        this.gameOverElement.classList.add('show');
    }
    
    restart() {
        this.snake = [{x: 10, y: 10}];
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.scoreElement.textContent = this.score;
        this.gameOverElement.style.display = 'none';
        this.gameOverElement.classList.remove('show');
        this.generateFood();
        this.gameRunning = false;
    }
    
    gameLoop() {
        this.update();
        this.draw();
        setTimeout(() => this.gameLoop(), 150);
    }
}

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});
