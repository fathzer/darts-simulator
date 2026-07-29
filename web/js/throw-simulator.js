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
    static calculateExpectedValue(targetCoord, precisionXPercent, precisionYPercent, samples = 10000) {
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

    /**
     * Générateur de séquence Halton pour Quasi-Monte Carlo
     * Plus simple et plus fiable que Sobol pour 2 dimensions
     * Utilise les bases 2 et 3 pour les 2 dimensions
     */
    static haltonGenerator(base) {
        let index = 0;
        return function() {
            let result = 0;
            let f = 1 / base;
            let i = index;
            index++;
            while (i > 0) {
                result += f * (i % base);
                i = Math.floor(i / base);
                f /= base;
            }
            return result;
        };
    }

    /**
     * Transforme un nombre uniforme [0,1] en distribution gaussienne via Box-Muller inverse
     */
    static uniformToGaussian(u) {
        return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * Math.random());
    }

    /**
     * Calcule l'espérance de gain (EV) par Quasi-Monte Carlo avec séquence Halton
     */
    static calculateExpectedValueQMC(targetCoord, precisionXPercent, precisionYPercent, samples = 2000) {
        const maxRadiusAtMinPrecision = BOARD_SPECS.DOUBLE_OUTER_RADIUS * Math.SQRT2;
        const factorX = (100 - precisionXPercent) / 100;
        const factorY = (100 - precisionYPercent) / 100;
        const stdDevX = (maxRadiusAtMinPrecision / 2.5) * factorX;
        const stdDevY = (maxRadiusAtMinPrecision / 2.5) * factorY;

        const halton2 = this.haltonGenerator(2);
        const halton3 = this.haltonGenerator(3);
        let totalScore = 0;
        const epsilon = 1e-10;

        for (let i = 0; i < samples; i++) {
            let u1 = halton2();
            let u2 = halton3();
            
            // Éviter les valeurs 0 et 1 qui causent des problèmes avec Box-Muller
            u1 = Math.max(epsilon, Math.min(1 - epsilon, u1));
            u2 = Math.max(epsilon, Math.min(1 - epsilon, u2));
            
            // Box-Muller pour obtenir des gaussiennes à partir des uniformes Halton
            const offsetX = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2) * stdDevX;
            const offsetY = Math.sqrt(-2.0 * Math.log(u1)) * Math.sin(2.0 * Math.PI * u2) * stdDevY;

            const impact = {
                x: targetCoord.x + offsetX,
                y: targetCoord.y + offsetY
            };

            const res = evaluatePoint(impact.x, impact.y);
            totalScore += res.value;
        }

        return totalScore / samples;
    }
}