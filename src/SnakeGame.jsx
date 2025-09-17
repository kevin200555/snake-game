function SnakeGame() {

    return (
        <div id="gameContainer">
            <canvas id="gameBoard" width="500" height="500"></canvas>
            <div id="scoreText">0</div>
            <p id="playerText">HUMAN PLAYER</p>
            <button id="resetBtn">Reset</button>
            <button id="autoBtn">Auto</button>
        </div>
    );
}

export default SnakeGame;