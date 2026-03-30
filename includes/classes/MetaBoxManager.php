<?php
/**
 * Кастомные мета-боксы для редактирования гайда
 *
 * Реализует два мета-бокса: «Настройки сайдбара» (side) и «Конструктор гайда» (normal).
 * Не зависит от ACF — все поля через нативные WordPress API.
 *
 * @package Impuls_Guides\Includes\Classes
 */

declare(strict_types=1);

namespace Impuls_Guides\Includes\Classes;

if (!defined('ABSPATH')) {
    exit;
}

class MetaBoxManager {

    public function __construct() {
        add_action('add_meta_boxes', [$this, 'register_meta_boxes']);
        add_action('save_post_impuls_guide', [$this, 'save_guide_meta'], 10, 2);
    }

    /**
     * Регистрация мета-боксов
     */
    public function register_meta_boxes(): void {
        add_meta_box(
            'impuls-guide-sidebar',
            __('Настройки сайдбара', 'impuls-guides'),
            [$this, 'render_sidebar_meta_box'],
            'impuls_guide',
            'side',
            'high'
        );

        add_meta_box(
            'impuls-guide-constructor',
            __('Конструктор гайда', 'impuls-guides'),
            [$this, 'render_sections_meta_box'],
            'impuls_guide',
            'normal',
            'high'
        );
    }

    /**
     * Рендер мета-бокса настроек сайдбара
     *
     * @param \WP_Post $post
     */
    public function render_sidebar_meta_box(\WP_Post $post): void {
        wp_nonce_field('impuls_guide_save_meta', 'impuls_guide_nonce');

        $logo_id       = (int) get_post_meta($post->ID, '_guide_logo_id', true);
        $logo_link     = get_post_meta($post->ID, '_guide_logo_url', true) ?: '';
        $top_title     = get_post_meta($post->ID, '_guide_sidebar_top_title', true) ?: '';
        $bottom_title  = get_post_meta($post->ID, '_guide_sidebar_bottom_title', true) ?: '';
        $bottom_desc   = get_post_meta($post->ID, '_guide_sidebar_bottom_desc', true) ?: '';
        $btn_text      = get_post_meta($post->ID, '_guide_demo_button_text', true) ?: '';
        $modal_cf7_id  = get_post_meta($post->ID, '_guide_modal_cf7_id', true) ?: '';
        $modal_title   = get_post_meta($post->ID, '_guide_modal_title', true) ?: '';
        $modal_desc    = get_post_meta($post->ID, '_guide_modal_description', true) ?: '';

        $logo_url = $logo_id ? wp_get_attachment_image_url($logo_id, 'thumbnail') : '';
        ?>
        <div class="guide-meta-field">
            <label><?php esc_html_e('Логотип', 'impuls-guides'); ?></label>
            <div class="guide-logo-preview" id="guide-logo-preview">
                <?php if ($logo_url): ?>
                    <img src="<?php echo esc_url($logo_url); ?>" alt="Logo" style="max-width:100%;height:auto;">
                <?php endif; ?>
            </div>
            <input type="hidden" id="guide-logo-id" name="_guide_logo_id" value="<?php echo esc_attr((string) $logo_id); ?>">
            <p>
                <button type="button" class="button" id="guide-logo-upload"><?php esc_html_e('Выбрать изображение', 'impuls-guides'); ?></button>
                <button type="button" class="button" id="guide-logo-remove" style="<?php echo $logo_id ? '' : 'display:none;'; ?>"><?php esc_html_e('Удалить', 'impuls-guides'); ?></button>
            </p>
        </div>

        <div class="guide-meta-field">
            <label for="guide-logo-url"><?php esc_html_e('Ссылка логотипа', 'impuls-guides'); ?></label>
            <input type="url" id="guide-logo-url" name="_guide_logo_url"
                   value="<?php echo esc_url($logo_link); ?>" class="widefat"
                   placeholder="https://impulse-lms.com/">
        </div>

        <div class="guide-meta-field">
            <label for="guide-sidebar-top-title"><?php esc_html_e('Заголовок сверху', 'impuls-guides'); ?></label>
            <input type="text" id="guide-sidebar-top-title" name="_guide_sidebar_top_title"
                   value="<?php echo esc_attr($top_title); ?>" class="widefat">
        </div>

        <div class="guide-meta-field">
            <label for="guide-sidebar-bottom-title"><?php esc_html_e('Заголовок снизу', 'impuls-guides'); ?></label>
            <input type="text" id="guide-sidebar-bottom-title" name="_guide_sidebar_bottom_title"
                   value="<?php echo esc_attr($bottom_title); ?>" class="widefat">
        </div>

        <div class="guide-meta-field">
            <label for="guide-sidebar-bottom-desc"><?php esc_html_e('Описание снизу', 'impuls-guides'); ?></label>
            <textarea id="guide-sidebar-bottom-desc" name="_guide_sidebar_bottom_desc"
                      class="widefat" rows="3"><?php echo esc_textarea($bottom_desc); ?></textarea>
        </div>

        <div class="guide-meta-field">
            <label for="guide-demo-btn-text"><?php esc_html_e('Текст кнопки демо', 'impuls-guides'); ?></label>
            <input type="text" id="guide-demo-btn-text" name="_guide_demo_button_text"
                   value="<?php echo esc_attr($btn_text); ?>" class="widefat">
        </div>

        <hr style="margin: 16px 0;">
        <h4 style="margin: 0 0 12px;"><?php esc_html_e('Настройки модального окна', 'impuls-guides'); ?></h4>

        <div class="guide-meta-field">
            <label for="guide-modal-cf7"><?php esc_html_e('Контактная форма (CF7)', 'impuls-guides'); ?></label>
            <?php
            $cf7_forms = get_posts([
                'post_type'   => 'wpcf7_contact_form',
                'numberposts' => -1,
                'orderby'     => 'title',
                'order'       => 'ASC',
            ]);
            ?>
            <select id="guide-modal-cf7" name="_guide_modal_cf7_id" class="widefat">
                <option value=""><?php esc_html_e('— Выберите форму —', 'impuls-guides'); ?></option>
                <?php foreach ($cf7_forms as $cf7_form): ?>
                    <option value="<?php echo esc_attr($cf7_form->ID); ?>" <?php selected($modal_cf7_id, $cf7_form->ID); ?>>
                        <?php echo esc_html($cf7_form->post_title); ?>
                    </option>
                <?php endforeach; ?>
            </select>
            <p class="description"><?php esc_html_e('Форма будет показана внутри модального окна гайда', 'impuls-guides'); ?></p>
        </div>

        <div class="guide-meta-field">
            <label for="guide-modal-title"><?php esc_html_e('Заголовок модалки', 'impuls-guides'); ?></label>
            <input type="text" id="guide-modal-title" name="_guide_modal_title"
                   value="<?php echo esc_attr($modal_title); ?>" class="widefat"
                   placeholder="<?php esc_attr_e('Записаться на демо', 'impuls-guides'); ?>">
        </div>

        <div class="guide-meta-field">
            <label for="guide-modal-desc"><?php esc_html_e('Описание модалки', 'impuls-guides'); ?></label>
            <textarea id="guide-modal-desc" name="_guide_modal_description"
                      class="widefat" rows="2"
                      placeholder="<?php esc_attr_e('Заполните поля ниже и в течение 5 минут менеджер свяжется с вами.', 'impuls-guides'); ?>"><?php echo esc_textarea($modal_desc); ?></textarea>
        </div>

        <style>
            .guide-meta-field { margin-bottom: 12px; }
            .guide-meta-field label { display: block; font-weight: 600; margin-bottom: 4px; }
            .guide-logo-preview img { border-radius: 4px; margin-bottom: 8px; }
        </style>
        <?php
    }

    /**
     * Рендер мета-бокса конструктора секций
     *
     * @param \WP_Post $post
     */
    public function render_sections_meta_box(\WP_Post $post): void {
        $json = get_post_meta($post->ID, '_guide_sections', true) ?: '[]';
        ?>
        <input type="hidden" id="guide-sections-data" name="_guide_sections" value="<?php echo esc_attr($json); ?>">
        <div id="guide-sections-builder"></div>
        <?php
    }

    /**
     * Сохранение мета-данных гайда
     *
     * @param int       $post_id
     * @param \WP_Post  $post
     */
    public function save_guide_meta(int $post_id, \WP_Post $post): void {
        if (!isset($_POST['impuls_guide_nonce'])) {
            return;
        }

        if (!wp_verify_nonce($_POST['impuls_guide_nonce'], 'impuls_guide_save_meta')) {
            return;
        }

        if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
            return;
        }

        if (wp_is_post_revision($post_id)) {
            return;
        }

        if (!current_user_can('edit_post', $post_id)) {
            return;
        }

        if ($post->post_type !== 'impuls_guide') {
            return;
        }

        $fields = [
            '_guide_sidebar_top_title'    => 'sanitize_text_field',
            '_guide_sidebar_bottom_title' => 'sanitize_text_field',
            '_guide_demo_button_text'     => 'sanitize_text_field',
            '_guide_sidebar_bottom_desc'  => 'sanitize_textarea_field',
            '_guide_logo_url'             => 'esc_url_raw',
            '_guide_modal_title'          => 'sanitize_text_field',
            '_guide_modal_description'    => 'wp_kses_post',
        ];

        foreach ($fields as $key => $sanitizer) {
            if (isset($_POST[$key])) {
                update_post_meta($post_id, $key, $sanitizer(wp_unslash($_POST[$key])));
            }
        }

        if (isset($_POST['_guide_logo_id'])) {
            update_post_meta($post_id, '_guide_logo_id', absint($_POST['_guide_logo_id']));
        }

        if (isset($_POST['_guide_modal_cf7_id'])) {
            update_post_meta($post_id, '_guide_modal_cf7_id', absint($_POST['_guide_modal_cf7_id']));
        }

        if (isset($_POST['_guide_sections'])) {
            $raw     = wp_unslash($_POST['_guide_sections']);
            $decoded = json_decode($raw, true);
            $clean   = is_array($decoded)
                ? wp_json_encode($this->sanitize_sections($decoded), JSON_UNESCAPED_UNICODE)
                : '[]';
            update_post_meta($post_id, '_guide_sections', $clean);
        }
    }

    /**
     * Рекурсивная санитизация массива секций
     *
     * @param array $sections
     * @return array
     */
    private function sanitize_sections(array $sections): array {
        $result = [];

        foreach ($sections as $section) {
            if (!is_array($section) || empty($section['title'])) {
                continue;
            }

            $clean_section = [
                'title'    => sanitize_text_field($section['title']),
                'icon_id'  => isset($section['icon_id']) ? absint($section['icon_id']) : 0,
                'subitems' => [],
            ];

            if (!empty($section['subitems']) && is_array($section['subitems'])) {
                foreach ($section['subitems'] as $subitem) {
                    if (!is_array($subitem) || empty($subitem['title'])) {
                        continue;
                    }

                    $images = [];
                    if (!empty($subitem['images']) && is_array($subitem['images'])) {
                        $images = array_values(array_map('absint', array_filter($subitem['images'])));
                    }

                    $clean_section['subitems'][] = [
                        'title'  => sanitize_text_field($subitem['title']),
                        'images' => $images,
                    ];
                }
            }

            $result[] = $clean_section;
        }

        return $result;
    }
}
