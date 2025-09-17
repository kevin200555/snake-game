import React, { useState, useRef, useEffect } from "react";
function SnakeGame() {
    // Constant variables, used for drawing and game speed and size
    const boardBackground = "white";
    const snakeColor = "green";
    const foodColor = "red";
    const unitSize = 25;
    const tickSpeed = 75;

    // Variables for the canvas
    const gameBoardRef = useRef(null);
    const gameWidthRef = useRef(null);
    const gameHeightRef = useRef(null);
    const ctxRef = useRef(null);

    // Variabes used to update html elements
    const [score, setScore] = useState(0);
    const resetBtnRef = useRef(null);

    // Varibe used for keyPresses
    const directionChangedRef = useRef(false);

    //Variables for gameState
    const runningRef = useRef(false);
    const xVelocityRef = useRef(unitSize);
    const yVelocityRef = useRef(0);
    const snakeRef = useRef([
        { x: unitSize * 4, y: 0 },
        { x: unitSize * 3, y: 0 },
        { x: unitSize * 2, y: 0 },
        { x: unitSize * 1, y: 0 },
        { x: 0, y: 0 },
    ]);
    const foodXRef = useRef(0);
    const foodYRef = useRef(0);



    //Starts the game as soon as the app loads
    useEffect(() => {
        if (!gameBoardRef.current) return;
        const canvas = gameBoardRef.current;
        ctxRef.current = canvas.getContext("2d");
        gameWidthRef.current = canvas.width;
        gameHeightRef.current = canvas.height;

        if (!ctxRef.current) return;

        window.addEventListener("keydown", changeDirection);
        gameStart();
        return () => {
            window.removeEventListener("keydown", changeDirection);
        };

    }, []);

    function gameStart() {
        if (runningRef.current) return;
        runningRef.current = true;
        setScore(0);
        createFood();
        drawFood();
        drawSnake();
        nextTick();
    }

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function nextTick() {

        while (runningRef.current) {
            console.log(snakeRef.current[0].x);
            directionChangedRef.current = false;

            clearBoard();
            moveSnake();
            drawFood();
            drawSnake();
            checkGameOver();
            // nextTick();
            await sleep(tickSpeed);

        }
        displayGameOver();
    }

    //changes direction of movement for the snake
    function changeDirection(event) {
        if (directionChangedRef.current) return;


        const keyPressed = event.keyCode;

        const UP = 38;
        const DOWN = 40;
        const LEFT = 37;
        const RIGHT = 39;

        const goingUP = yVelocityRef.current == -unitSize;
        const goingDOWN = yVelocityRef.current == unitSize;
        const goingRIGHT = xVelocityRef.current == unitSize;
        const goingLEFT = xVelocityRef.current == -unitSize;

        switch (true) {
            //makes sure that the snake can't go left if the snake is already moving right for all directions
            case keyPressed == LEFT && !goingRIGHT:
                xVelocityRef.current = -unitSize;
                yVelocityRef.current = 0;
                break;
            case keyPressed == UP && !goingDOWN:
                xVelocityRef.current = 0;
                yVelocityRef.current = -unitSize;
                break;
            case keyPressed == RIGHT && !goingLEFT:
                xVelocityRef.current = unitSize;
                yVelocityRef.current = 0;
                break;
            case keyPressed == DOWN && !goingUP:
                xVelocityRef.current = 0;
                yVelocityRef.current = unitSize;
                break;
        }
        directionChangedRef.current = true;

    }
    // FOOD REALTED FUNCTIONS -----------------
    function createFood() {
        function randomFood(min, max) {
            const randNum = Math.floor(Math.random() * (max / unitSize)) * unitSize;
            return randNum;
        }
        //checks to make sure food doesn't spawn on top of snake
        let validSpawn = false;
        while (!validSpawn) {
            foodXRef.current = randomFood(0, gameWidthRef.current - unitSize);
            foodYRef.current = randomFood(0, gameHeightRef.current - unitSize);
            validSpawn = true;

            for (let segment of snakeRef.current) {
                if (
                    segment.x === foodXRef.current &&
                    segment.y === foodYRef.current
                ) {
                    validSpawn = false;
                    break;
                }
            }

        }
    }

    //draws food
    function drawFood() {
        ctxRef.current.fillStyle = foodColor;
        ctxRef.current.fillRect(foodXRef.current, foodYRef.current, unitSize, unitSize);
    }

    // SNAKE RELATED FUNCTIONS -------------
    function moveSnake() {
        const head = { x: snakeRef.current[0].x + xVelocityRef.current, y: snakeRef.current[0].y + yVelocityRef.current };

        snakeRef.current.unshift(head);
        //check if food eaten
        if (snakeRef.current[0].x == foodXRef.current && snakeRef.current[0].y == foodYRef.current) {
            setScore(prevScore => prevScore + 1);
            console.log("food eation");
            createFood();
        } else {
            snakeRef.current.pop();
        }
    }

    function drawSnake() {
        ctxRef.current.fillStyle = snakeColor;
        snakeRef.current.forEach((snakePart) => {
            ctxRef.current.fillRect(snakePart.x, snakePart.y, unitSize, unitSize);
        });
    }
    //BOARD RELATED FUNCTIONS ---------------------

    function clearBoard() {
        ctxRef.current.fillStyle = boardBackground;
        ctxRef.current.fillRect(0, 0, gameWidthRef.current, gameHeightRef.current);
    }

    // GAMESTATE RELATED FUNCTIONS ----------------
    function displayGameOver() {
        //displays text on canvas
        ctxRef.current.font = "50px MV Boli";
        ctxRef.current.fillStyle = "black";
        ctxRef.current.textAlign = "center";
        ctxRef.current.fillText("GAME OVER!", gameWidthRef.current / 2, gameHeightRef.current / 2);
        runningRef.current = false;
    }
    function checkGameOver() {
        // checks for wall collisions
        switch (true) {
            case snakeRef.current[0].x < 0:
                runningRef.current = false;
                break;
            case snakeRef.current[0].x >= gameWidthRef.current:
                runningRef.current = false;
                break;
            case snakeRef.current[0].y < 0:
                runningRef.current = false;
                break;
            case snakeRef.current[0].y >= gameHeightRef.current:
                runningRef.current = false;
                break;
        }
        //checks for body collisions by checking head of snake against all its body parts
        for (let i = 1; i < snakeRef.current.length; i++) {
            if (snakeRef.current[i].x == snakeRef.current[0].x && snakeRef.current[i].y == snakeRef.current[0].y) {
                runningRef.current = false;
                return;
            }
        }
    }
    //Resets the game with the original default values
    function handleReset() {
        runningRef.current = false; // Stop previous loop
        setTimeout(() => {
            xVelocityRef.current = unitSize;
            yVelocityRef.current = 0;
            snakeRef.current = [
                { x: unitSize * 4, y: 0 },
                { x: unitSize * 3, y: 0 },
                { x: unitSize * 2, y: 0 },
                { x: unitSize * 1, y: 0 },
                { x: 0, y: 0 },
            ];
            gameStart();
        }, tickSpeed);

    }
    return (
        <div id="gameContainer">
            <canvas id="gameBoard" width="500" height="500" ref={gameBoardRef}></canvas>
            <div id="scoreText">{score}</div>
            <p id="playerText">HUMAN PLAYER</p>
            <button id="resetBtn" onClick={handleReset}>Reset</button>
        </div>
    );
}

export default SnakeGame;