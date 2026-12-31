export class Airport {
    constructor(code, coords, g, h, parent = null, f = g + h) {
        this.code = code;
        this.lon = coords[0];
        this.lat = coords[1];
        this.g = g;
        this.h = h;
        this.f = f;
        this.parent = parent;
    }
    lt(other) {
        return this.f < other.f;
    }
    travelTo(next, nextCoords, distance, h, alpha = 1, beta = 1) {
        const nextG = this.g + distance;
        const nextF = alpha * nextG + beta * h;
        return new Airport(next, nextCoords, nextG, h, this, nextF);
    }
}

export class Open {
    constructor() {
        this.notVisited = [];
    }
    add(airport) {
        this.notVisited.push(airport);
    }
    pop() {
        this.notVisited.sort((a, b) => a.lt(b) ? 1: -1);
        return this.notVisited.pop();
    }
    isEmpty() {
        return this.notVisited.length === 0;
    }
}

export class Closed {
    constructor() {
        this.visited = new Set();
    }
    add(code) {
        this.visited.add(code);
    }
    has(code) {
        return this.visited.has(code);
    }
}