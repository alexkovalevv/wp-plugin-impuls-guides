/**
 * Главный контроллер гайда
 *
 * Управляет состоянием навигации, строит плоский массив шагов
 * из вложенной структуры sections → subitems → images и координирует
 * работу GuideSidebar, GuideImageViewer и GuideNavigation.
 *
 * @package Impuls_Guides
 */
import { BaseComponent } from './base/BaseComponent.js';
import { GuideSidebar } from './GuideSidebar.js';
import { GuideImageViewer } from './GuideImageViewer.js';
import { GuideNavigation } from './GuideNavigation.js';

export class GuideApp extends BaseComponent {
    /**
     * @param {Object} options
     * @param {Object} options.data — impulsGuideData
     */
    setup({ data }) {
        this.data = data;
        this.flatSteps = this.buildFlatSteps(data.sections);
        this.currentStep = 0;

        this.sidebar = new GuideSidebar(
            this.findElement('.guide__sidebar'),
            this
        );
        this.viewer = new GuideImageViewer(
            this.findElement('.guide__viewer'),
            this
        );
        this.navigation = new GuideNavigation(
            this.findElement('.guide__nav'),
            this
        );

        this.populateSidebar(data);

        [this.sidebar, this.viewer, this.navigation].forEach(c => c.init());

        if (this.flatSteps.length > 0) {
            this.goToStep(0);
        }
    }

    /**
     * Наполняет сайдбар данными: лого, заголовки, секции и подпункты
     *
     * @param {Object} data
     */
    populateSidebar(data) {
        const sidebar = data.sidebar || {};
        const logoEl = this.findElement('.guide__logo');
        const logoLinkEl = this.findElement('.guide__logo-link');
        const topTitleEl = this.findElement('.guide__top-title');
        const bottomTitleEl = this.findElement('.guide__bottom-title');
        const bottomDescEl = this.findElement('.guide__bottom-desc');
        const demoBtnEl = this.findElement('.guide__demo-btn');
        const navMenu = this.findElement('.guide__nav-menu');

        if (logoEl) {
            if (sidebar.logoUrl) {
                logoEl.src = sidebar.logoUrl;
                logoEl.alt = sidebar.topTitle || 'Impulse';
            } else {
                logoEl.style.display = 'none';
            }
        }

        if (logoLinkEl && sidebar.logoLink) {
            logoLinkEl.href = sidebar.logoLink;
        }

        if (topTitleEl) topTitleEl.textContent = sidebar.topTitle || '';
        if (bottomTitleEl) bottomTitleEl.textContent = sidebar.bottomTitle || '';
        if (bottomDescEl) bottomDescEl.textContent = sidebar.bottomDescription || '';

        if (demoBtnEl) {
            demoBtnEl.textContent = sidebar.demoButtonText || '';
            if (sidebar.demoPopupTrigger) {
                const match = sidebar.demoPopupTrigger.match(/^([a-zA-Z-]+)=["']?([^"']+)["']?$/);
                if (match) {
                    demoBtnEl.setAttribute(match[1], match[2]);
                } else {
                    demoBtnEl.setAttribute('data-guide-modal', sidebar.demoPopupTrigger);
                }
            }
            if (!sidebar.demoButtonText) {
                demoBtnEl.style.display = 'none';
            }
        }

        if (navMenu && data.sections) {
            navMenu.innerHTML = '';
            data.sections.forEach((section, sIdx) => {
                const sectionEl = document.createElement('div');
                sectionEl.className = 'guide__section';
                sectionEl.dataset.sectionIdx = sIdx;

                const titleBtn = document.createElement('button');
                titleBtn.className = 'guide__section-title';
                titleBtn.type = 'button';

                if (section.icon_url) {
                    const iconImg = document.createElement('img');
                    iconImg.className = 'guide__section-icon';
                    iconImg.src = section.icon_url;
                    iconImg.alt = '';
                    titleBtn.appendChild(iconImg);
                }

                const titleText = document.createTextNode(section.title);
                titleBtn.appendChild(titleText);
                sectionEl.appendChild(titleBtn);

                const subitemsWrap = document.createElement('div');
                subitemsWrap.className = 'guide__subitems';

                (section.subitems || []).forEach((sub, siIdx) => {
                    const subEl = document.createElement('span');
                    subEl.className = 'guide__subitem';
                    subEl.dataset.sectionIdx = sIdx;
                    subEl.dataset.subitemIdx = siIdx;
                    subEl.textContent = sub.title;
                    subitemsWrap.appendChild(subEl);
                });

                sectionEl.appendChild(subitemsWrap);
                navMenu.appendChild(sectionEl);
            });
        }
    }

    /**
     * Строит плоский массив шагов из вложенной структуры
     *
     * @param {Array} sections
     * @returns {Array<{sectionIdx: number, subitemIdx: number, imageIdx: number, image: {url: string, alt: string}}>}
     */
    buildFlatSteps(sections) {
        const steps = [];
        if (!Array.isArray(sections)) return steps;

        sections.forEach((section, sIdx) => {
            if (!section.subitems) return;
            section.subitems.forEach((subitem, siIdx) => {
                if (!subitem.images) return;
                subitem.images.forEach((image, imgIdx) => {
                    steps.push({
                        sectionIdx: sIdx,
                        subitemIdx: siIdx,
                        imageIdx: imgIdx,
                        image,
                    });
                });
            });
        });

        return steps;
    }

    /**
     * Переход к шагу по индексу
     *
     * @param {number} index
     */
    goToStep(index) {
        if (index < 0 || index >= this.flatSteps.length) return;

        this.currentStep = index;
        const step = this.flatSteps[index];

        this.sidebar.setActiveStep(step.sectionIdx, step.subitemIdx);
        this.viewer.showImage(step.image.url, step.image.alt);
        this.navigation.update(index, this.flatSteps.length);
    }

    /**
     * Находит индекс первого шага для заданного подпункта
     *
     * @param {number} sectionIdx
     * @param {number} subitemIdx
     * @returns {number}
     */
    getFirstStepOfSubitem(sectionIdx, subitemIdx) {
        return this.flatSteps.findIndex(
            s => s.sectionIdx === sectionIdx && s.subitemIdx === subitemIdx
        );
    }

    /**
     * Находит индекс первого шага для заданной секции
     *
     * @param {number} sectionIdx
     * @returns {number}
     */
    getFirstStepOfSection(sectionIdx) {
        return this.flatSteps.findIndex(s => s.sectionIdx === sectionIdx);
    }
}
