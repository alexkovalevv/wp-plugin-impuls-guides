/**
 * Базовый класс для всех компонентов
 * Содержит общие методы и утилиты для управления DOM и событиями
 *
 * @package Impuls_Guides
 */
export class BaseComponent {
    /**
     * @param {HTMLElement|Document} container
     */
    constructor(container = document) {
        this.container = container;
        this.isInitialized = false;
        this.eventListeners = new Map();
    }

    /**
     * @param {Object} options
     * @returns {BaseComponent}
     */
    init(options = {}) {
        if (this.isInitialized) {
            console.warn(`[${this.constructor.name}] Компонент уже инициализирован`);
            return this;
        }

        this.isInitialized = true;
        this.setup(options);

        return this;
    }

    /**
     * Настройка компонента (переопределяется в наследниках)
     * @param {Object} options
     */
    setup(options) {}

    /**
     * @param {Element|Document|Window} element
     * @param {string} event
     * @param {Function} handler
     * @param {Object} options
     */
    addEventListener(element, event, handler, options = {}) {
        if (!element) return;

        const key = `${this.constructor.name}_${event}_${Math.random().toString(36).substr(2, 9)}`;
        if (!this.eventListeners.has(key)) {
            this.eventListeners.set(key, []);
        }

        this.eventListeners.get(key).push({ element, event, handler, options });
        element.addEventListener(event, handler, options);
    }

    /**
     * @param {string} selector
     * @returns {Element|null}
     */
    findElement(selector) {
        return this.container.querySelector(selector);
    }

    /**
     * @param {string} selector
     * @returns {NodeList}
     */
    findElements(selector) {
        return this.container.querySelectorAll(selector);
    }

    /**
     * @param {string} tag
     * @param {Object} attributes
     * @param {string|HTMLElement|Array} content
     * @returns {HTMLElement}
     */
    createElement(tag, attributes = {}, content = null) {
        const element = document.createElement(tag);

        Object.entries(attributes).forEach(([key, value]) => {
            if (key === 'className') {
                element.className = value;
            } else if (key === 'dataset') {
                Object.entries(value).forEach(([dataKey, dataValue]) => {
                    element.dataset[dataKey] = dataValue;
                });
            } else if (key.startsWith('on') && typeof value === 'function') {
                const eventName = key.slice(2).toLowerCase();
                element.addEventListener(eventName, value);
            } else {
                element.setAttribute(key, value);
            }
        });

        if (content) {
            if (typeof content === 'string') {
                element.innerHTML = content;
            } else if (content instanceof HTMLElement) {
                element.appendChild(content);
            } else if (Array.isArray(content)) {
                content.forEach(child => {
                    if (child instanceof HTMLElement) {
                        element.appendChild(child);
                    }
                });
            }
        }

        return element;
    }

    log(message, ...args) {
        console.log(`[${this.constructor.name}] ${message}`, ...args);
    }

    logError(message, error) {
        console.error(`[${this.constructor.name}] ${message}`, error);
    }

    removeAllEventListeners() {
        this.eventListeners.forEach(listeners => {
            listeners.forEach(({ element, event, handler, options }) => {
                element.removeEventListener(event, handler, options);
            });
        });
        this.eventListeners.clear();
    }

    destroy() {
        this.removeAllEventListeners();
        this.isInitialized = false;
    }
}
