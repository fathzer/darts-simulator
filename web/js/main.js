import { t } from './i18n.js';
import { SECTOR_NUMBERS, evaluatePoint, getTargetCenterCoordinates } from './dartboard-geometry.js';
import { DartboardRenderer } from './dartboard-renderer.js';
import { ThrowSimulator } from './throw-simulator.js';

class App {
    constructor() {
        this.renderer = new DartboardRenderer('dartboard-container', (x, y) => this.handleBoardClick(x, y));
        
        this.totalPoints = 0;
        this.throwsCount = 0;
        
        // Coordonnées courantes de la cible
        this.currentTargetCoord = { x: 0, y: 0 };

        this.initUI();
        this.updateStaticTranslations();
        this.bindEvents();
        
        // Visée initiale (ex: centre du Triple 20)
        this.updateTargetFromControls();
    }

    initUI() {
        this.selectMode = document.getElementById('target-mode');
        this.presetControls = document.getElementById('preset-controls');
        this.manualControls = document.getElementById('manual-controls');

        this.selectTarget = document.getElementById('target-select');
        this.selectType = document.getElementById('target-type');
        this.sliderX = document.getElementById('precision-x');
        this.sliderY = document.getElementById('precision-y');
        this.labelX = document.getElementById('val-x');
        this.labelY = document.getElementById('val-y');
        this.evValueEl = document.getElementById('ev-value');
        this.dartCountInput = document.getElementById('dart-count');
        
        this.btnThrow = document.getElementById('btn-throw');
        this.btnClear = document.getElementById('btn-clear');
        
        this.lastResultEl = document.getElementById('last-result');
        this.totalPointsEl = document.getElementById('total-points');
        this.throwCountEl = document.getElementById('throw-count');
        this.averagePointsEl = document.getElementById('average-points');
        this.historyList = document.getElementById('throw-history');

        this.populateTargetSelector();
    }

    populateTargetSelector() {
        this.selectTarget.innerHTML = '';
        const optionBull = document.createElement('option');
        optionBull.value = 'BULL';
        optionBull.textContent = t('bullCenter');
        this.selectTarget.appendChild(optionBull);

        SECTOR_NUMBERS.slice().sort((a, b) => b - a).forEach(num => {
            const opt = document.createElement('option');
            opt.value = num;
            opt.textContent = `${t('sector')} ${num}`;
            if (num === 20) opt.selected = true;
            this.selectTarget.appendChild(opt);
        });

        this.selectType.value = 'TRIPLE';
    }

    updateStaticTranslations() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            el.textContent = t(key);
        });
    }

    bindEvents() {
        // Mode de visée
        this.selectMode.addEventListener('change', () => {
            const isManual = this.selectMode.value === 'MANUAL';
            this.presetControls.classList.toggle('hidden', isManual);
            this.manualControls.classList.toggle('hidden', !isManual);
            
            if (!isManual) {
                this.updateTargetFromControls();
            }
        });

        // Sliders de précision
        const onPrecisionChange = () => {
            this.labelX.textContent = this.sliderX.value;
            this.labelY.textContent = this.sliderY.value;
            this.updateExpectedValue();
        };

        this.sliderX.addEventListener('input', onPrecisionChange);
        this.sliderY.addEventListener('input', onPrecisionChange);

        // Changements sur les sélecteurs
        const onSelectChange = () => {
            const isBull = this.selectTarget.value === 'BULL';
            this.selectType.disabled = isBull;
            this.updateTargetFromControls();
        };

        this.selectTarget.addEventListener('change', onSelectChange);
        this.selectType.addEventListener('change', onSelectChange);

        this.btnThrow.addEventListener('click', () => this.handleThrow());
        this.btnClear.addEventListener('click', () => this.resetGame());
    }

    handleBoardClick(x, y) {
        // Force le passage en mode manuel au clic
        this.selectMode.value = 'MANUAL';
        this.presetControls.classList.add('hidden');
        this.manualControls.classList.remove('hidden');

        this.currentTargetCoord = { x, y };
        this.renderer.setTargetCrosshair(x, y);
        this.updateExpectedValue();
    }

    updateTargetFromControls() {
        if (this.selectMode.value === 'PRESET') {
            const num = this.selectTarget.value;
            const type = this.selectType.value;
            this.currentTargetCoord = getTargetCenterCoordinates(num, type);
            this.renderer.setTargetCrosshair(this.currentTargetCoord.x, this.currentTargetCoord.y);
            this.updateExpectedValue();
        }
    }

    updateExpectedValue() {
        const precX = parseFloat(this.sliderX.value);
        const precY = parseFloat(this.sliderY.value);

        const evQmc = ThrowSimulator.calculateExpectedValueQMC(this.currentTargetCoord, precX, precY);
        
        this.evValueEl.textContent = `${evQmc.toFixed(1)} pts`;
    }

    handleThrow() {
        const precX = parseFloat(this.sliderX.value);
        const precY = parseFloat(this.sliderY.value);
        const dartCount = parseInt(this.dartCountInput.value) || 1;

        for (let i = 0; i < dartCount; i++) {
            const impact = ThrowSimulator.calculateImpact(this.currentTargetCoord, precX, precY);
            const result = evaluatePoint(impact.x, impact.y);

            this.renderer.addDartMarker(impact.x, impact.y);
            this.updateScoreboard(result);
        }
    }

    updateScoreboard(result) {
        this.throwsCount++;
        this.totalPoints += result.value;

        const average = (this.totalPoints / this.throwsCount).toFixed(2);

        this.lastResultEl.textContent = result.label;
        this.totalPointsEl.textContent = this.totalPoints;
        this.throwCountEl.textContent = this.throwsCount;
        this.averagePointsEl.textContent = average;

        const li = document.createElement('li');
        li.innerHTML = `<span>${result.label}</span><strong>+${result.value}</strong>`;
        this.historyList.insertBefore(li, this.historyList.firstChild);
    }

    resetGame() {
        this.renderer.clearDarts();
        this.totalPoints = 0;
        this.throwsCount = 0;

        this.totalPointsEl.textContent = '0';
        this.throwCountEl.textContent = '0';
        this.averagePointsEl.textContent = '0.00';
        this.lastResultEl.textContent = '-';
        this.historyList.innerHTML = '';
        
        this.updateExpectedValue();
    }
}

document.addEventListener('DOMContentLoaded', () => new App());