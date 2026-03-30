/**
 * Модальное окно гайда
 *
 * Полностью изолированная система модалок плагина impuls-guides.
 * Использует собственные data-атрибуты (data-guide-modal, data-guide-modal-close)
 * и класс guide-modal--active для избежания конфликтов с другими системами модалок.
 *
 * @package Impuls_Guides
 */

import intlTelInput from 'intl-tel-input';

export class GuideModal {
    constructor() {
        this.modal = document.getElementById('guide-demo-modal');
        if (!this.modal) return;

        this.iti = null;
        this.scrollPosition = 0;
        this.body = document.body;

        this.initPhoneInput();
        this.bindEvents();
    }

    /**
     * Инициализация intl-tel-input для поля телефона
     */
    initPhoneInput() {
        const telInput = this.modal.querySelector('input[type="tel"]');
        if (!telInput || telInput.closest('.iti')) return;

        this.iti = intlTelInput(telInput, {
            preferredCountries: ['ru', 'kz', 'by', 'ua'],
            separateDialCode: true,
            initialCountry: 'ru',
            formatOnDisplay: true,
            autoHideDialCode: false,
            autoPlaceholder: 'aggressive',
            nationalMode: true,
            formatAsYouType: true,
        });
    }

    /**
     * Привязка обработчиков событий
     */
    bindEvents() {
        document.addEventListener('click', (e) => {
            const openBtn = e.target.closest('[data-guide-modal]');
            if (openBtn) {
                e.preventDefault();
                const modalId = openBtn.getAttribute('data-guide-modal');
                if (modalId === 'guide-demo-modal') {
                    this.open();
                }
                return;
            }

            const closeBtn = e.target.closest('[data-guide-modal-close]');
            if (closeBtn) {
                e.preventDefault();
                this.close();
                return;
            }

            if (e.target === this.modal) {
                this.close();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen()) {
                this.close();
            }
        });
    }

    /**
     * Проверка, открыто ли модальное окно
     * @returns {boolean}
     */
    isOpen() {
        return this.modal.classList.contains('guide-modal--active');
    }

    /**
     * Открытие модального окна
     */
    open() {
        this.scrollPosition = window.pageYOffset || document.documentElement.scrollTop;

        this.body.style.overflow = 'hidden';
        this.body.style.position = 'fixed';
        this.body.style.top = `-${this.scrollPosition}px`;
        this.body.style.width = '100%';
        this.body.style.left = '0';
        this.body.style.right = '0';

        this.modal.classList.add('guide-modal--active');
    }

    /**
     * Закрытие модального окна
     */
    close() {
        this.modal.classList.remove('guide-modal--active');

        this.body.style.overflow = '';
        this.body.style.position = '';
        this.body.style.top = '';
        this.body.style.width = '';
        this.body.style.left = '';
        this.body.style.right = '';

        window.scrollTo({
            top: this.scrollPosition,
            left: 0,
            behavior: 'instant'
        });
    }
}
