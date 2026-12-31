import airports from './vertices.json' with {type: 'json'};
import fullname from './vertices_full.json' with {type: 'json'};
const { LeafletMap, TileLayer, LayerGroup, Circle, Polyline } = window.L ?? window;

export const map = new LeafletMap('map').setView([51.505, -0.09], 13);

export const tileLayer = new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
	maxZoom: 19,
	attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);
export function setView(code)
{
    let lon=parseFloat(airports[code][0]);
    let lat=parseFloat(airports[code][1]);
    map.setView([lat, lon], 13);
}

export const nodesLayer= new LayerGroup();
let isInvisible=true;

export const generatedLayer= new LayerGroup();
let genVisible=false;

export const expandedLayer= new LayerGroup();
let exVisible=false;

export const allRoutesLayer=new LayerGroup();
let routesVisible=false

export const routeLayer= new LayerGroup();
let showRoute=true;

export function drawNodes(nodeList=airports, fullN=fullname)
{
    nodesLayer.clearLayers();
    for(const [id,coord] of Object.entries(nodeList))
    {
        new L.Circle([parseFloat(coord[1]), parseFloat(coord[0])],
    {
        color: 'red',
        fillColor: '#f03',
        fillOpacity: 0.5,
        radius: 1000
    }).bindTooltip(String(id)+"\n"+fullN[id], {permanent: false, direction: 'top'}).addTo(nodesLayer) 
    }
}
export function drawN( id, color, radius, targetLayer, direction, nodeList=airports)
{
    new L.Circle([parseFloat(nodeList[id][1]), parseFloat(nodeList[id][0])],
    {
        color: 'blue',
        fillColor: color,
        fillOpacity: 0.5,
        radius: radius
    }).bindTooltip(id+"\n", {permanent: false, direction}).addTo(targetLayer) 
}
export function drawN2( id, origin, color, radius, targetLayer, direction, nodeList=airports)
{
    new L.Circle([parseFloat(nodeList[id][1]), parseFloat(nodeList[id][0])],
    {
        color: 'green',
        fillColor: color,
        fillOpacity: 0.5,
        radius: radius
    }).bindTooltip(id+" from "+origin +"\n", {permanent: false, direction}).addTo(targetLayer) 
}

export function drawRoute(idOrigin, idDest, colorP, opacity, targetLayer,nodeList = airports)
{
    const orig = nodeList[idOrigin];
    const dest = nodeList[idDest];
    if (!orig || !dest) return null;
    
    const start = [parseFloat(orig[1]), parseFloat(orig[0])];
    const end = [parseFloat(dest[1]), parseFloat(dest[0])];

    return new Polyline([start, end], {
        color: colorP,
        weight: 8,
        opacity: opacity
    }).addTo(targetLayer);
}

drawNodes()
nodesLayer.addTo(map)
routeLayer.addTo(map)

const btnShow= document.querySelector('#ShowAll button');
const btnShowRoute= document.querySelector('#ShowRoute button');
const btnShowAllRoutes= document.querySelector('#ShowAllRoutes button');
const btnShowExpanded= document.querySelector('#ShowExpanded button');
const btnShowGenerated= document.querySelector('#ShowGenerated button');

if (btnShow)
{
    btnShow.textContent='Hide All Aiports';
    btnShow.addEventListener('click', () => {
        if (isInvisible){
            map.removeLayer(nodesLayer);
            btnShow.textContent='Show All Airports';
        }else{
            nodesLayer.addTo(map);
            btnShow.textContent='Hide All Airports';
        }
        isInvisible=!isInvisible;
    });
    btnShow.addEventListener('dblclick', (e) => {e.stopPropagation()});
}

if (btnShowRoute)
{
    btnShowRoute.textContent='Hide Route';
    btnShowRoute.addEventListener('click', () => {
        if (showRoute){
            map.removeLayer(routeLayer);
            btnShowRoute.textContent='Show Route';
        }else{
            routeLayer.addTo(map);
            btnShowRoute.textContent='Hide Route';
        }
        showRoute=!showRoute;
    });
    btnShowRoute.addEventListener('dblclick', (e) => {e.stopPropagation()});
}

if (btnShowAllRoutes)
{
    btnShowAllRoutes.textContent='Show All Routes';
    btnShowAllRoutes.addEventListener('click', () => {
        if (!routesVisible){
            btnShowAllRoutes.textContent='Hide All Routes';
            allRoutesLayer.addTo(map);
        }else{
            map.removeLayer(allRoutesLayer);
            btnShowAllRoutes.textContent='Show All Routes';
        }
        routesVisible=!routesVisible;
    });
    btnShowAllRoutes.addEventListener('dblclick', (e) => {e.stopPropagation()});
}

if (btnShowExpanded)
{
    btnShowExpanded.textContent='Show Expanded Nodes';
    btnShowExpanded.addEventListener('click', () => {
        if (!exVisible){
            btnShowExpanded.textContent='Hide Expanded Nodes';
            expandedLayer.addTo(map);
        }else{
            map.removeLayer(expandedLayer);
            btnShowExpanded.textContent='Show Expanded Nodes';
        }
        exVisible=!exVisible;
    });
    btnShowExpanded.addEventListener('dblclick', (e) => {e.stopPropagation()});
}

if (btnShowGenerated)
{
    btnShowGenerated.textContent='Show Generated Nodes';
    btnShowGenerated.addEventListener('click', () => {
        if (!genVisible){
            btnShowGenerated.textContent='Hide Generated Nodes';
            generatedLayer.addTo(map);
        }else{
            map.removeLayer(generatedLayer);
            btnShowGenerated.textContent='Show Generated Nodes';
        }
        genVisible=!genVisible;
    });
    btnShowGenerated.addEventListener('dblclick', (e) => {e.stopPropagation()});
}

