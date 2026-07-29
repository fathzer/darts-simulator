import { BOARD_SPECS, evaluatePoint } from './dartboard-geometry.js';

export class ThrowSimulator {
    static calculateImpact(targetCoord, precisionXPercent, precisionYPercent) {
        const maxRadiusAtMinPrecision = BOARD_SPECS.DOUBLE_OUTER_RADIUS * Math.SQRT2;

        const factorX = (100 - precisionXPercent) / 100;
        const factorY = (100 - precisionYPercent) / 100;

        const stdDevX = (maxRadiusAtMinPrecision / 2.5) * factorX;
        const stdDevY = (maxRadiusAtMinPrecision / 2.5) * factorY;

        const offsetX = this.gaussianRandom() * stdDevX;
        const offsetY = this.gaussianRandom() * stdDevY;

        return {
            x: targetCoord.x + offsetX,
            y: targetCoord.y + offsetY
        };
    }

    /**
     * Calcule l'espérance de gain (EV) en simulant N lancers par méthode de Monte-Carlo
     */
    static calculateExpectedValue(targetCoord, precisionXPercent, precisionYPercent, samples = 2000) {
        let totalScore = 0;
        for (let i = 0; i < samples; i++) {
            const impact = this.calculateImpact(targetCoord, precisionXPercent, precisionYPercent);
            const res = evaluatePoint(impact.x, impact.y);
            totalScore += res.value;
        }
        return totalScore / samples;
    }

    static gaussianRandom() {
        let u = 0, v = 0;
        while (u === 0) u = Math.random();
        while (v === 0) v = Math.random();
        return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    }
}