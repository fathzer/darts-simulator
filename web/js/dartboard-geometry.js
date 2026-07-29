import { t } from './i18n.js';

export const BOARD_SPECS = {
    BULL_INNER_RADIUS: 6.35,
    BULL_OUTER_RADIUS: 15.9,
    TRIPLE_INNER_RADIUS: 97.0,
    TRIPLE_OUTER_RADIUS: 107.0,
    DOUBLE_INNER_RADIUS: 162.0,
    DOUBLE_OUTER_RADIUS: 170.0,
    CATCH_RING_RADIUS: 225.0
};

export const SECTOR_NUMBERS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

export function evaluatePoint(x, y) {
    const dist = Math.hypot(x, y);

    if (dist <= BOARD_SPECS.BULL_INNER_RADIUS) {
        return { value: 50, label: t('scores.bullseye'), type: 'DOUBLE_BULL' };
    }
    if (dist <= BOARD_SPECS.BULL_OUTER_RADIUS) {
        return { value: 25, label: t('scores.bull'), type: 'SINGLE_BULL' };
    }
    if (dist > BOARD_SPECS.DOUBLE_OUTER_RADIUS) {
        return { value: 0, label: t('scores.miss'), type: 'MISS' };
    }

    let angleRad = Math.atan2(x, -y);
    if (angleRad < 0) angleRad += 2 * Math.PI;
    let angleDeg = (angleRad * 180) / Math.PI;

    const shiftedAngle = (angleDeg + 9) % 360;
    const sectorIndex = Math.floor(shiftedAngle / 18);
    const sectorValue = SECTOR_NUMBERS[sectorIndex];

    if (dist >= BOARD_SPECS.TRIPLE_INNER_RADIUS && dist <= BOARD_SPECS.TRIPLE_OUTER_RADIUS) {
        return { value: sectorValue * 3, label: `T${sectorValue}`, type: 'TRIPLE' };
    }
    if (dist >= BOARD_SPECS.DOUBLE_INNER_RADIUS && dist <= BOARD_SPECS.DOUBLE_OUTER_RADIUS) {
        return { value: sectorValue * 2, label: `D${sectorValue}`, type: 'DOUBLE' };
    }

    return { value: sectorValue, label: `${sectorValue}`, type: 'SINGLE' };
}

export function getTargetCenterCoordinates(number, type) {
    if (number === 'BULL') {
        return { x: 0, y: 0 };
    }

    const index = SECTOR_NUMBERS.indexOf(Number(number));
    if (index === -1) return { x: 0, y: 0 };

    const angleDeg = index * 18;
    const angleRad = (angleDeg * Math.PI) / 180;

    let r = (BOARD_SPECS.TRIPLE_OUTER_RADIUS + BOARD_SPECS.DOUBLE_INNER_RADIUS) / 2;
    if (type === 'DOUBLE') {
        r = (BOARD_SPECS.DOUBLE_INNER_RADIUS + BOARD_SPECS.DOUBLE_OUTER_RADIUS) / 2;
    } else if (type === 'TRIPLE') {
        r = (BOARD_SPECS.TRIPLE_INNER_RADIUS + BOARD_SPECS.TRIPLE_OUTER_RADIUS) / 2;
    }

    return {
        x: r * Math.sin(angleRad),
        y: -r * Math.cos(angleRad)
    };
}