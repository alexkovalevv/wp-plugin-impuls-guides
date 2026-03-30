/**
 * Компонент просмотра изображений гайда
 *
 * Отвечает за отображение и плавную смену скриншотов
 * с CSS-transition по opacity.
 *
 * @package Impuls_Guides
 */
import { BaseComponent } from './base/BaseComponent.js';

export class GuideImageViewer extends BaseComponent {
    static RATIO_THRESHOLD = 0.15;

    /**
     * @param {HTMLElement} container
     * @param {import('./GuideApp.js').GuideApp} guideApp
     */
    constructor(container, guideApp) {
        super(container);
        this.guideApp = guideApp;
        this.imgEl = null;
        this.isTransitioning = false;
        this._resizeObserver = null;
    }

    setup() {
        this.imgEl = this.findElement('.guide__image');
        this._initResizeObserver();
    }

    destroy() {
        if (this._resizeObserver) {
            this._resizeObserver.disconnect();
            this._resizeObserver = null;
        }
    }

    _initResizeObserver() {
        if (!this.container) return;
        this._resizeObserver = new ResizeObserver(() => this.adjustImageFit());
        this._resizeObserver.observe(this.container);
    }

    adjustImageFit() {
        if (!this.imgEl || !this.imgEl.naturalWidth || !this.container.clientHeight) return;

        const containerRatio = this.container.clientWidth / this.container.clientHeight;
        const imageRatio = this.imgEl.naturalWidth / this.imgEl.naturalHeight;
        const ratioDiff = Math.abs(containerRatio - imageRatio) / Math.max(containerRatio, imageRatio);

        this.imgEl.style.objectFit = ratioDiff <= GuideImageViewer.RATIO_THRESHOLD ? 'cover' : 'contain';
    }

    /**
     * Показывает изображение с плавной сменой
     *
     * @param {string} url
     * @param {string} alt
     */
    showImage(url, alt) {
        if (!this.imgEl || !url) return;

        if (this.isTransitioning) {
            this.imgEl.src = url;
            this.imgEl.alt = alt || '';
            this.imgEl.classList.remove('guide__image--loading');
            this.isTransitioning = false;
            this.adjustImageFit();
            return;
        }

        if (!this.imgEl.src || this.imgEl.src === window.location.href) {
            this.imgEl.src = url;
            this.imgEl.alt = alt || '';
            this.imgEl.onload = () => {
                this.adjustImageFit();
                this.imgEl.onload = null;
            };
            return;
        }

        this.isTransitioning = true;
        this.imgEl.classList.add('guide__image--loading');

        const onTransitionEnd = () => {
            this.imgEl.removeEventListener('transitionend', onTransitionEnd);
            this.imgEl.src = url;
            this.imgEl.alt = alt || '';

            this.imgEl.onload = () => {
                this.imgEl.classList.remove('guide__image--loading');
                this.isTransitioning = false;
                this.adjustImageFit();
                this.imgEl.onload = null;
            };

            this.imgEl.onerror = () => {
                this.imgEl.classList.remove('guide__image--loading');
                this.isTransitioning = false;
                this.imgEl.onerror = null;
            };
        };

        this.imgEl.addEventListener('transitionend', onTransitionEnd, {
            once: true,
        });

        setTimeout(() => {
            if (this.isTransitioning) {
                onTransitionEnd();
            }
        }, 400);
    }
}
