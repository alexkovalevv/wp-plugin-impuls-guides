/**
 * Компонент бокового меню-аккордеона
 *
 * Управляет раскрытием секций, подсветкой активного подпункта,
 * обрабатывает клики по секциям и подпунктам для навигации.
 *
 * @package Impuls_Guides
 */
import { BaseComponent } from './base/BaseComponent.js';

export class GuideSidebar extends BaseComponent {
    /**
     * @param {HTMLElement} container
     * @param {import('./GuideApp.js').GuideApp} guideApp
     */
    constructor(container, guideApp) {
        super(container);
        this.guideApp = guideApp;
    }

    setup() {
        this.addEventListener(this.container, 'click', e => {
            const titleBtn = e.target.closest('.guide__section-title');
            if (titleBtn) {
                this.handleSectionClick(titleBtn);
                return;
            }

            const subitem = e.target.closest('.guide__subitem');
            if (subitem) {
                this.handleSubitemClick(subitem);
            }
        });
    }

    /**
     * Обработка клика по заголовку секции — аккордеон
     *
     * @param {HTMLElement} titleBtn
     */
    handleSectionClick(titleBtn) {
        const sectionEl = titleBtn.closest('.guide__section');
        if (!sectionEl) return;

        const sectionIdx = parseInt(sectionEl.dataset.sectionIdx, 10);
        const isOpen = sectionEl.classList.contains('guide__section--open');

        this.closeAllSections();

        if (!isOpen) {
            sectionEl.classList.add('guide__section--open');
            const stepIdx = this.guideApp.getFirstStepOfSection(sectionIdx);
            if (stepIdx >= 0) {
                this.guideApp.goToStep(stepIdx);
            }
        }
    }

    /**
     * Обработка клика по подпункту
     *
     * @param {HTMLElement} subitemEl
     */
    handleSubitemClick(subitemEl) {
        const sectionIdx = parseInt(subitemEl.dataset.sectionIdx, 10);
        const subitemIdx = parseInt(subitemEl.dataset.subitemIdx, 10);

        const stepIdx = this.guideApp.getFirstStepOfSubitem(sectionIdx, subitemIdx);
        if (stepIdx >= 0) {
            this.guideApp.goToStep(stepIdx);
        }
    }

    /**
     * Устанавливает активную секцию и подпункт
     *
     * @param {number} sectionIdx
     * @param {number} subitemIdx
     */
    setActiveStep(sectionIdx, subitemIdx) {
        const sections = this.findElements('.guide__section');

        sections.forEach((sectionEl, idx) => {
            if (idx === sectionIdx) {
                sectionEl.classList.add('guide__section--open');
            } else {
                sectionEl.classList.remove('guide__section--open');
            }
        });

        const subitems = this.findElements('.guide__subitem');
        subitems.forEach(el => {
            const si = parseInt(el.dataset.sectionIdx, 10);
            const subi = parseInt(el.dataset.subitemIdx, 10);

            if (si === sectionIdx && subi === subitemIdx) {
                el.classList.add('guide__subitem--active');
            } else {
                el.classList.remove('guide__subitem--active');
            }
        });
    }

    /**
     * Закрывает все секции
     */
    closeAllSections() {
        this.findElements('.guide__section').forEach(el => {
            el.classList.remove('guide__section--open');
        });
    }
}
