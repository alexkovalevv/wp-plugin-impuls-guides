/**
 * Компонент кнопок навигации «Назад» / «Вперед»
 *
 * Управляет состоянием disabled на крайних шагах,
 * делегирует переход к шагу через GuideApp.
 *
 * @package Impuls_Guides
 */
import { BaseComponent } from './base/BaseComponent.js';

export class GuideNavigation extends BaseComponent {
    /**
     * @param {HTMLElement} container
     * @param {import('./GuideApp.js').GuideApp} guideApp
     */
    constructor(container, guideApp) {
        super(container);
        this.guideApp = guideApp;
        this.prevBtn = null;
        this.nextBtn = null;
    }

    setup() {
        this.prevBtn = this.findElement('.guide__btn--prev');
        this.nextBtn = this.findElement('.guide__btn--next');

        if (this.prevBtn) {
            this.addEventListener(this.prevBtn, 'click', () => {
                this.guideApp.goToStep(this.guideApp.currentStep - 1);
            });
        }

        if (this.nextBtn) {
            this.addEventListener(this.nextBtn, 'click', () => {
                this.guideApp.goToStep(this.guideApp.currentStep + 1);
            });
        }
    }

    /**
     * Обновляет состояние кнопок
     *
     * @param {number} currentStep
     * @param {number} total
     */
    update(currentStep, total) {
        if (this.prevBtn) {
            this.prevBtn.disabled = currentStep <= 0;
        }
        if (this.nextBtn) {
            this.nextBtn.disabled = currentStep >= total - 1;
        }
    }
}
