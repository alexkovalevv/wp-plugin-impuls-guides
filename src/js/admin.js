/**
 * Точка входа админ-скриптов плагина Impuls Guides
 *
 * Инициализирует конструктор секций и медиа-загрузчик для логотипа.
 *
 * @package Impuls_Guides
 */
import { AdminGuideBuilder } from './components/admin/AdminGuideBuilder.js';

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('guide-sections-builder');
    const input = document.getElementById('guide-sections-data');

    if (container && input) {
        new AdminGuideBuilder(container, input).init();
    }

    initLogoUploader();
});

/**
 * Инициализирует WP Media загрузчик для логотипа в сайдбаре
 */
function initLogoUploader() {
    const uploadBtn = document.getElementById('guide-logo-upload');
    const removeBtn = document.getElementById('guide-logo-remove');
    const preview = document.getElementById('guide-logo-preview');
    const hiddenInput = document.getElementById('guide-logo-id');

    if (!uploadBtn || !hiddenInput || typeof wp === 'undefined' || !wp.media) {
        return;
    }

    uploadBtn.addEventListener('click', () => {
        const frame = wp.media({
            title: 'Выбрать логотип',
            multiple: false,
            library: { type: 'image' },
            button: { text: 'Выбрать' },
        });

        frame.on('select', () => {
            const attachment = frame.state().get('selection').first().toJSON();
            hiddenInput.value = attachment.id;

            if (preview) {
                const thumbUrl =
                    attachment.sizes?.thumbnail?.url || attachment.url;
                preview.innerHTML = `<img src="${thumbUrl}" alt="Logo" style="max-width:100%;height:auto;">`;
            }

            if (removeBtn) {
                removeBtn.style.display = '';
            }
        });

        frame.open();
    });

    if (removeBtn) {
        removeBtn.addEventListener('click', () => {
            hiddenInput.value = '0';
            if (preview) preview.innerHTML = '';
            removeBtn.style.display = 'none';
        });
    }
}
