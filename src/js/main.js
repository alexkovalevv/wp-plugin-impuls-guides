/**
 * Точка входа фронтенда плагина Impuls Guides
 *
 * Инициализирует GuideApp, если на странице есть контейнер гайда
 * и данные из wp_localize_script.
 *
 * @package Impuls_Guides
 */
import { GuideApp, GuideModal } from './components/index.js';

document.addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('.impuls-guide');

    if (root && typeof impulsGuideData !== 'undefined') {
        new GuideApp(root).init({ data: impulsGuideData });
    }

    new GuideModal();
});
