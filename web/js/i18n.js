export const i18n = {
    fr: {
        title: "Simulateur de lancer de fléchettes",
        targetConfig: "Configuration de la visée",
        targetMode: "Mode de visée :",
        modePreset: "Secteur prédéfini",
        modeManual: "Clic sur la cible",
        targetZone: "Zone visée :",
        targetType: "Type de zone :",
        clickInstruction: "Cliquez sur la cible pour placer le point de visée",
        precisionTitle: "Précision du tir",
        precisionX: "Précision H (X) :",
        precisionY: "Précision V (Y) :",
        expectedValue: "Espérance de gain :",
        btnThrow: "Lancer",
        btnClear: "Effacer les fléchettes",
        playTitle: "Jouer",
        dartCount: "Nombre de fléchettes :",
        resultsTitle: "Résultats",
        lastResult: "Dernier lancer :",
        totalScore: "Score total :",
        throwCount: "Nombre de lancers :",
        averageScore: "Moyenne / lancer :",
        historyTitle: "Historique des tirs",
        bullCenter: "Centre (Bull)",
        sector: "Secteur",
        typeSingle: "Simple (Single)",
        typeDouble: "Double",
        typeTriple: "Triple",
        scores: {
            bullseye: "BULLSEYE (50)",
            bull: "BULL (25)",
            miss: "MANQUÉ (0)"
        }
    },
    en: {
        title: "Dart Throw Simulator",
        targetConfig: "Targeting Configuration",
        targetMode: "Targeting Mode:",
        modePreset: "Preset Sector",
        modeManual: "Click on Board",
        targetZone: "Target Area:",
        targetType: "Area Type:",
        clickInstruction: "Click anywhere on the board to set target",
        precisionTitle: "Throw Precision",
        precisionX: "Horizontal Precision (X):",
        precisionY: "Vertical Precision (Y):",
        expectedValue: "Expected Value (EV):",
        btnThrow: "Throw",
        btnClear: "Clear Darts",
        playTitle: "Play",
        dartCount: "Number of Darts:",
        resultsTitle: "Results",
        lastResult: "Last Throw:",
        totalScore: "Total Score:",
        throwCount: "Darts Thrown:",
        averageScore: "Average per Throw:",
        historyTitle: "Throw History",
        bullCenter: "Bullseye / Bull",
        sector: "Sector",
        typeSingle: "Single",
        typeDouble: "Double",
        typeTriple: "Triple",
        scores: {
            bullseye: "BULLSEYE (50)",
            bull: "BULL (25)",
            miss: "MISS (0)"
        }
    }
};

let currentLang = 'fr';

export function getLang() { return currentLang; }
export function setLang(lang) { if (i18n[lang]) currentLang = lang; }

export function t(key) {
    const keys = key.split('.');
    let value = i18n[currentLang];
    for (const k of keys) {
        if (value && value[k]) value = value[k];
        else return key;
    }
    return value;
}