import { BOARD_SPECS, SECTOR_NUMBERS } from './dartboard-geometry.js';

export class DartboardRenderer {
    constructor(containerId, onBoardClickCallback) {
        this.container = document.getElementById(containerId);
        this.svgNS = "http://www.w3.org/2000/svg";
        this.onBoardClick = onBoardClickCallback;
        this.targetCrosshair = null;

        this.initSVG();
        this.renderBoard();
        this.bindClickEvent();
    }

    initSVG() {
        this.svg = document.createElementNS(this.svgNS, 'svg');
        const radius = BOARD_SPECS.CATCH_RING_RADIUS;
        const shadowOffset = 30;
        this.svg.setAttribute('viewBox', `-${radius} -${radius} ${radius * 2} ${radius * 2 + shadowOffset}`);
        this.svg.setAttribute('width', '100%');
        this.svg.setAttribute('height', '100%');
        
        this.boardGroup = document.createElementNS(this.svgNS, 'g');
        this.aimGroup = document.createElementNS(this.svgNS, 'g');
        this.dartsGroup = document.createElementNS(this.svgNS, 'g');

        this.svg.appendChild(this.boardGroup);
        this.svg.appendChild(this.aimGroup);
        this.svg.appendChild(this.dartsGroup);
        this.container.appendChild(this.svg);
    }

    bindClickEvent() {
        this.svg.addEventListener('click', (e) => {
            const rect = this.svg.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;

            // Conversion des coordonnées écran -> espace SVG (-225 à +225)
            const radius = BOARD_SPECS.CATCH_RING_RADIUS;
            const svgX = (clickX / rect.width) * (radius * 2) - radius;
            const svgY = (clickY / rect.height) * (radius * 2) - radius;

            if (this.onBoardClick) {
                this.onBoardClick(svgX, svgY);
            }
        });
    }

    renderBoard() {
        this.drawShadowCircle(BOARD_SPECS.CATCH_RING_RADIUS);
        this.drawCircle(BOARD_SPECS.CATCH_RING_RADIUS, '#111111');
        this.drawCircle(BOARD_SPECS.DOUBLE_OUTER_RADIUS, '#191919');

        SECTOR_NUMBERS.forEach((num, index) => {
            const angleStart = (index * 18 - 9) * (Math.PI / 180);
            const angleEnd = (index * 18 + 9) * (Math.PI / 180);
            const isEven = index % 2 === 0;

            const colorSingle = isEven ? '#f0d9b5' : '#000000';
            const colorRing = isEven ? '#e11d48' : '#16a34a';

            this.drawSector(0, BOARD_SPECS.DOUBLE_OUTER_RADIUS, angleStart, angleEnd, colorSingle);
            this.drawSector(BOARD_SPECS.DOUBLE_INNER_RADIUS, BOARD_SPECS.DOUBLE_OUTER_RADIUS, angleStart, angleEnd, colorRing);
            this.drawSector(BOARD_SPECS.TRIPLE_INNER_RADIUS, BOARD_SPECS.TRIPLE_OUTER_RADIUS, angleStart, angleEnd, colorRing);

            this.drawNumber(num, index * 18);
        });

        this.drawCircle(BOARD_SPECS.BULL_OUTER_RADIUS, '#16a34a');
        this.drawCircle(BOARD_SPECS.BULL_INNER_RADIUS, '#e11d48');
        this.drawSpider();
    }

    drawCircle(radius, fill) {
        const circle = document.createElementNS(this.svgNS, 'circle');
        circle.setAttribute('r', radius);
        circle.setAttribute('fill', fill);
        this.boardGroup.appendChild(circle);
    }

    drawShadowCircle(radius) {
        const circle = document.createElementNS(this.svgNS, 'circle');
        circle.setAttribute('r', radius);
        circle.setAttribute('fill', 'rgba(0, 0, 0, 0.5)');
        circle.setAttribute('filter', 'url(#shadowFilter)');
        this.boardGroup.appendChild(circle);

        const defs = document.createElementNS(this.svgNS, 'defs');
        const filter = document.createElementNS(this.svgNS, 'filter');
        filter.setAttribute('id', 'shadowFilter');
        filter.setAttribute('x', '-50%');
        filter.setAttribute('y', '-50%');
        filter.setAttribute('width', '200%');
        filter.setAttribute('height', '200%');

        const feGaussianBlur = document.createElementNS(this.svgNS, 'feGaussianBlur');
        feGaussianBlur.setAttribute('in', 'SourceAlpha');
        feGaussianBlur.setAttribute('stdDeviation', '12');

        const feOffset = document.createElementNS(this.svgNS, 'feOffset');
        feOffset.setAttribute('dx', '0');
        feOffset.setAttribute('dy', '12');

        const feMerge = document.createElementNS(this.svgNS, 'feMerge');
        const feMergeNode1 = document.createElementNS(this.svgNS, 'feMergeNode');
        const feMergeNode2 = document.createElementNS(this.svgNS, 'feMergeNode');
        feMergeNode2.setAttribute('in', 'SourceGraphic');

        feMerge.appendChild(feMergeNode1);
        feMerge.appendChild(feMergeNode2);
        filter.appendChild(feGaussianBlur);
        filter.appendChild(feOffset);
        filter.appendChild(feMerge);
        defs.appendChild(filter);
        this.svg.insertBefore(defs, this.boardGroup);
    }

    drawSector(rInner, rOuter, aStart, aEnd, fill) {
        const path = document.createElementNS(this.svgNS, 'path');
        const x1Inner = rInner * Math.sin(aStart), y1Inner = -rInner * Math.cos(aStart);
        const x1Outer = rOuter * Math.sin(aStart), y1Outer = -rOuter * Math.cos(aStart);
        const x2Outer = rOuter * Math.sin(aEnd),   y2Outer = -rOuter * Math.cos(aEnd);
        const x2Inner = rInner * Math.sin(aEnd),   y2Inner = -rInner * Math.cos(aEnd);

        const d = `M ${x1Inner} ${y1Inner} ` +
                  `L ${x1Outer} ${y1Outer} ` +
                  `A ${rOuter} ${rOuter} 0 0 1 ${x2Outer} ${y2Outer} ` +
                  `L ${x2Inner} ${y2Inner} ` +
                  `A ${rInner} ${rInner} 0 0 0 ${x1Inner} ${y1Inner} Z`;

        path.setAttribute('d', d);
        path.setAttribute('fill', fill);
        this.boardGroup.appendChild(path);
    }

    drawNumber(num, angleDeg) {
        const angleRad = (angleDeg * Math.PI) / 180;
        const r = (BOARD_SPECS.DOUBLE_OUTER_RADIUS + BOARD_SPECS.CATCH_RING_RADIUS) / 2;
        const x = r * Math.sin(angleRad);
        const y = -r * Math.cos(angleRad);

        const text = document.createElementNS(this.svgNS, 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', y);
        text.setAttribute('fill', '#ffffff');
        text.setAttribute('font-size', '18');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('dominant-baseline', 'central');
        text.textContent = num;

        this.boardGroup.appendChild(text);
    }

    drawSpider() {
        [BOARD_SPECS.BULL_INNER_RADIUS, BOARD_SPECS.BULL_OUTER_RADIUS, 
         BOARD_SPECS.TRIPLE_INNER_RADIUS, BOARD_SPECS.TRIPLE_OUTER_RADIUS, 
         BOARD_SPECS.DOUBLE_INNER_RADIUS, BOARD_SPECS.DOUBLE_OUTER_RADIUS].forEach(r => {
            const circle = document.createElementNS(this.svgNS, 'circle');
            circle.setAttribute('r', r);
            circle.setAttribute('fill', 'none');
            circle.setAttribute('stroke', '#cccccc');
            circle.setAttribute('stroke-width', '1');
            this.boardGroup.appendChild(circle);
        });
    }

    /**
     * Affiche ou déplace le réticule de visée sur les coordonnées cibles.
     */
    setTargetCrosshair(x, y) {
        this.aimGroup.innerHTML = '';

        const size = 6;
        const g = document.createElementNS(this.svgNS, 'g');

        const lineH = document.createElementNS(this.svgNS, 'line');
        lineH.setAttribute('x1', x - size); lineH.setAttribute('y1', y);
        lineH.setAttribute('x2', x + size); lineH.setAttribute('y2', y);
        lineH.setAttribute('stroke', '#38bdf8'); lineH.setAttribute('stroke-width', '1.5');

        const lineV = document.createElementNS(this.svgNS, 'line');
        lineV.setAttribute('x1', x); lineV.setAttribute('y1', y - size);
        lineV.setAttribute('x2', x); lineV.setAttribute('y2', y + size);
        lineV.setAttribute('stroke', '#38bdf8'); lineV.setAttribute('stroke-width', '1.5');

        const circle = document.createElementNS(this.svgNS, 'circle');
        circle.setAttribute('cx', x); circle.setAttribute('cy', y);
        circle.setAttribute('r', '4');
        circle.setAttribute('fill', 'none');
        circle.setAttribute('stroke', '#38bdf8');
        circle.setAttribute('stroke-width', '1.5');

        g.appendChild(lineH);
        g.appendChild(lineV);
        g.appendChild(circle);
        this.aimGroup.appendChild(g);
    }

    addDartMarker(x, y) {
        const dart = document.createElementNS(this.svgNS, 'circle');
        dart.setAttribute('cx', x);
        dart.setAttribute('cy', y);
        dart.setAttribute('r', '3');
        dart.setAttribute('fill', '#facc15');
        dart.setAttribute('stroke', '#000000');
        dart.setAttribute('stroke-width', '1');
        this.dartsGroup.appendChild(dart);
    }

    clearDarts() {
        this.dartsGroup.innerHTML = '';
    }
}