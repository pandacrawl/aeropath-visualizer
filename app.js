import airports from './vertices.json' with {type: 'json'};
import destinations from './edges.json' with {type: 'json'};
import {Airport, Open, Closed} from './node.js';
import { map, nodesLayer, drawNodes, drawRoute, setView, routeLayer, drawN, drawN2, allRoutesLayer, expandedLayer, generatedLayer} from './draw.js';

function getHaversineDistance(coords1, coords2) {
    const R = 6371; // Radius of the Earth in kilometers
    const lat1 = parseFloat(coords1[1]) * Math.PI / 180;
    const lat2 = parseFloat(coords2[1]) * Math.PI / 180;
    const deltaLat = (parseFloat(coords2[1]) - parseFloat(coords1[1])) * Math.PI / 180;
    const deltaLon = (parseFloat(coords2[0]) - parseFloat(coords1[0])) * Math.PI / 180;
    const a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
}

function getHeuristic(startCode, endCode) {
    if (startCode === endCode) return 0;
    const edges = destinations[startCode] || {};
    if (!(endCode in edges)) {
        return getHaversineDistance(airports[startCode], airports[endCode]);
    }
    return parseFloat(edges[endCode]);
}

function retracePath(finalAirport) {
    const path = [];
    let current = finalAirport;
    while (current !== null && current !== undefined) {
        path.push(current.code);
        current = current.parent;
    }
    for (let i = 0; i < path.length - 1; i++) {
        const A = path[i];
        const B = path[i + 1];
        drawRoute(A, B, '#2563eb', 0.8 ,routeLayer);
    }
    path.reverse();
    return path.join(' -> ');
}

export function search(startCode, endCode, alpha, beta) {
    if (!airports[startCode] || !airports[endCode]) {
        return null;
    }

    const openList = new Open();
    const closedList = new Closed();

    const startH = getHeuristic(startCode, endCode);
    const startF = beta * startH;
    const startAirport = new Airport(startCode, airports[startCode], 0, startH, null, startF);
    openList.add(startAirport);

    let expanded = 0;
    let generated = 1;

    while (!openList.isEmpty()) {
        const currentAirport = openList.pop();
        if (currentAirport.code === endCode) {
            return {
                path: retracePath(currentAirport),
                node: currentAirport,
                expanded,
                generated
            };
        }

        if (closedList.has(currentAirport.code)) {
            continue;
        }

        closedList.add(currentAirport.code);
        expanded += 1;
        drawN(currentAirport.code, '#0026ff', 6000, expandedLayer, 'left');

        const neighbors = destinations[currentAirport.code] || {};
        for (const [neighborCode, distance] of Object.entries(neighbors)) {
            if (closedList.has(neighborCode)) {
                continue;
            }

            const h = getHeuristic(neighborCode, endCode);

            const neighborAirport = currentAirport.travelTo(
                neighborCode,
                airports[neighborCode],
                parseFloat(distance),
                h,
                alpha,
                beta
            );
            openList.add(neighborAirport);
            drawN2(neighborAirport.code, currentAirport.code, '#bf00ff', 4000, generatedLayer, 'right');
            generated += 1;
            drawRoute(currentAirport.code, neighborAirport.code, '#a2aeca', 0.2, allRoutesLayer);
        }
    }
    return null;
}

const btnToggle = document.querySelector('#toggleSidebar');

btnToggle?.addEventListener('click', () => {
    const hidden = document.body.classList.toggle('sidebar-hidden');
    btnToggle.textContent = hidden ? 'Show Panel' : 'Hide Panel';
    map.invalidateSize();
});
btnToggle?.addEventListener('dblclick', (e) => { e.stopPropagation(); });

const btnToggle2 = document.querySelector('#toggleSidebar2');
btnToggle2?.addEventListener('click', () => {
    const hidden = document.body.classList.toggle('sidebar-hidden');
    btnToggle.textContent = hidden ? 'Show Panel' : 'Hide Panel';
    map.invalidateSize();
});

const form = document.querySelector('#routeForm');
const formulaDisplay = document.querySelector('#formulaDisplay');
const formulas = {
    dijkstra: { alpha: 1, beta: 0 },
    astar: { alpha: 1, beta: 1 },
    astar_weighted: { alpha: 1, beta: 2 },
    greedy: { alpha: 0, beta: 1 },
};

function updateFormulaDisplay() {
    if (!formulaDisplay) return;
    const checked = form?.querySelector('input[name="search"]:checked');
    if (!checked) {
        formulaDisplay.textContent = 'f(x): no algorithm';
        return;
    }
    const { alpha, beta } = formulas[checked.value] ?? { alpha: 1, beta: 1 };
    formulaDisplay.textContent = `f(x) = α(${alpha}) g(x) + β(${beta}) h(x)`;
}

form?.addEventListener('change', (e) => {
    if (e.target instanceof HTMLInputElement && e.target.name === 'search') {
        updateFormulaDisplay();
    }
});
updateFormulaDisplay();

const originInput = document.getElementById('point-A');
const destinationInput = document.getElementById('point-B');
const display = document.getElementById("Display");

function appendToDisplay(text) {
  const display = document.getElementById("Display");
  if (!display) return;

  display.value += (display.value ? "\n" : "") + text;
  display.scrollTop = display.scrollHeight;
}
function runSelectedSearch() {
    document.getElementById("Display").value = "";
    routeLayer.clearLayers();
    allRoutesLayer.clearLayers();
    expandedLayer.clearLayers();
    generatedLayer.clearLayers();
    const origin = originInput?.value.trim().toUpperCase() ?? '';
    const destination = destinationInput?.value.trim().toUpperCase() ?? '';
    const checked = form?.querySelector('input[name="search"]:checked');

    if (!origin || !destination || !checked) return;

    const { alpha, beta } = formulas[checked.value] ?? { alpha: 1, beta: 1 };
    const r = search(origin, destination, alpha, beta);
    appendToDisplay(r ? `${r.path} | g=${r.node.g.toFixed(2)} | exp=${r.expanded} | gen=${r.generated}` : 'null');
    console.log(
        `${origin}->${destination} (a=${alpha},b=${beta}):`,
        r ? `${r.path} | g=${r.node.g.toFixed(2)} | exp=${r.expanded} | gen=${r.generated}` : 'null'
    );
}

form?.addEventListener('submit', (event) => {
    event.preventDefault();
    runSelectedSearch();
});

const btnRunAll = document.querySelector('#RunAll button');
if (btnRunAll) {
    btnRunAll.type = 'button';
    btnRunAll.textContent = 'Run';
    btnRunAll.addEventListener('click', runSelectedSearch);
    btnRunAll.addEventListener('dblclick', (e) => { e.stopPropagation(); });
}