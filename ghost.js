class Ghost {
    constructor(
        x,
        y,
        width,
        height,
        speed,
        imageX,
        imageY,
        imageWidth,
        imageHeight,
        range
    ) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = speed;

        this.direction = DIRECTION_RIGHT;

        this.imageX = imageX;
        this.imageY = imageY;
        this.imageHeight = imageHeight;
        this.imageWidth = imageWidth;

        this.range = range;

        this.randomTargetIndex = Math.floor(Math.random() * 4);
        this.target = randomTargetsForGhosts[this.randomTargetIndex];

        setInterval(() => {
            this.changeRandomDirection();
        }, 10000);
    }

    isInRange() {
        const xDistance = Math.abs(pacman.getMapX() - this.getMapX());
        const yDistance = Math.abs(pacman.getMapY() - this.getMapY());
        return Math.sqrt(xDistance * xDistance + yDistance * yDistance) <= this.range;
    }

    changeRandomDirection() {
        this.randomTargetIndex = (this.randomTargetIndex + 1) % 4;
    }

    moveProcess() {
        // choose target
        this.target = this.isInRange()
            ? pacman
            : randomTargetsForGhosts[this.randomTargetIndex];

        this.changeDirectionIfPossible();
        this.moveForwards();

        if (this.checkCollisions()) {
            this.moveBackwards();
            return;
        }
    }

    moveBackwards() {
        switch (this.direction) {
            case DIRECTION_RIGHT:
                this.x -= this.speed;
                break;
            case DIRECTION_UP:
                this.y += this.speed;
                break;
            case DIRECTION_LEFT:
                this.x += this.speed;
                break;
            case DIRECTION_BOTTOM:
                this.y -= this.speed;
                break;
        }
    }

    moveForwards() {
        switch (this.direction) {
            case DIRECTION_RIGHT:
                this.x += this.speed;
                break;
            case DIRECTION_UP:
                this.y -= this.speed;
                break;
            case DIRECTION_LEFT:
                this.x -= this.speed;
                break;
            case DIRECTION_BOTTOM:
                this.y += this.speed;
                break;
        }
    }

    checkCollisions() {
        // check 4 corners of ghost
        return (
            map[Math.floor(this.y / oneBlockSize)][Math.floor(this.x / oneBlockSize)] === 1 ||
            map[Math.floor(this.y / oneBlockSize + 0.9999)][Math.floor(this.x / oneBlockSize)] === 1 ||
            map[Math.floor(this.y / oneBlockSize)][Math.floor(this.x / oneBlockSize + 0.9999)] === 1 ||
            map[Math.floor(this.y / oneBlockSize + 0.9999)][Math.floor(this.x / oneBlockSize + 0.9999)] === 1
        );
    }

    changeDirectionIfPossible() {
        const tempDirection = this.direction;

        this.direction = this.calculateNewDirection(
            map,
            Math.floor(this.target.x / oneBlockSize),
            Math.floor(this.target.y / oneBlockSize)
        );

        if (typeof this.direction === "undefined") {
            this.direction = tempDirection;
            return;
        }

        // keep aligned with grid
        if (
            this.getMapY() !== this.getMapYRightSide() &&
            (this.direction === DIRECTION_LEFT || this.direction === DIRECTION_RIGHT)
        ) {
            this.direction = DIRECTION_UP;
        }

        if (
            this.getMapX() !== this.getMapXRightSide() &&
            this.direction === DIRECTION_UP
        ) {
            this.direction = DIRECTION_LEFT;
        }

        // test movement
        this.moveForwards();
        if (this.checkCollisions()) {
            this.moveBackwards();
            this.direction = tempDirection;
        } else {
            this.moveBackwards();
        }
    }

    calculateNewDirection(map, destX, destY) {
        const mp = map.map((row) => row.slice());

        const queue = [
            { x: this.getMapX(), y: this.getMapY(), moves: [] }
        ];

        while (queue.length > 0) {
            const popped = queue.shift();

            if (popped.x === destX && popped.y === destY) {
                return popped.moves[0];
            }

            mp[popped.y][popped.x] = 1;
            const neighbors = this.addNeighbors(popped, mp);

            for (let i = 0; i < neighbors.length; i++) {
                queue.push(neighbors[i]);
            }
        }

        return DIRECTION_BOTTOM;
    }

    addNeighbors(popped, mp) {
        const queue = [];
        const numRows = mp.length;
        const numCols = mp[0].length;

        // LEFT
        if (popped.x - 1 >= 0 && popped.x - 1 < numCols && mp[popped.y][popped.x - 1] !== 1) {
            const tempMoves = popped.moves.slice();
            tempMoves.push(DIRECTION_LEFT);
            queue.push({ x: popped.x - 1, y: popped.y, moves: tempMoves });
        }

        // RIGHT
        if (popped.x + 1 >= 0 && popped.x + 1 < numCols && mp[popped.y][popped.x + 1] !== 1) {
            const tempMoves = popped.moves.slice();
            tempMoves.push(DIRECTION_RIGHT);
            queue.push({ x: popped.x + 1, y: popped.y, moves: tempMoves });
        }

        // UP
        if (popped.y - 1 >= 0 && popped.y - 1 < numRows && mp[popped.y - 1][popped.x] !== 1) {
            const tempMoves = popped.moves.slice();
            tempMoves.push(DIRECTION_UP);
            queue.push({ x: popped.x, y: popped.y - 1, moves: tempMoves });
        }

        // DOWN
        if (popped.y + 1 >= 0 && popped.y + 1 < numRows && mp[popped.y + 1][popped.x] !== 1) {
            const tempMoves = popped.moves.slice();
            tempMoves.push(DIRECTION_BOTTOM);
            queue.push({ x: popped.x, y: popped.y + 1, moves: tempMoves });
        }

        return queue;
    }

    getMapX() {
        return Math.floor(this.x / oneBlockSize);
    }

    getMapY() {
        return Math.floor(this.y / oneBlockSize);
    }

    getMapXRightSide() {
        return Math.floor((this.x * 0.99 + oneBlockSize) / oneBlockSize);
    }

    getMapYRightSide() {
        return Math.floor((this.y * 0.99 + oneBlockSize) / oneBlockSize);
    }

    draw() {
        canvasContext.save();
        canvasContext.drawImage(
            ghostFrames,
            this.imageX,
            this.imageY,
            this.imageWidth,
            this.imageHeight,
            this.x,
            this.y,
            this.width,
            this.height
        );
        canvasContext.restore();
    }
}
