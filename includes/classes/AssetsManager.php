<?php
/**
 * Управление ассетами и шаблонами плагина
 *
 * Подключает фронтенд/админ стили и скрипты,
 * подставляет кастомный шаблон для single-impuls_guide.
 *
 * @package Impuls_Guides\Includes\Classes
 */

declare(strict_types=1);

namespace Impuls_Guides\Includes\Classes;

if (!defined('ABSPATH')) {
    exit;
}

class AssetsManager {

    public function __construct() {
        add_filter('template_include', [$this, 'load_guide_template'], 99);
        add_action('wp_enqueue_scripts', [$this, 'enqueue_guide_assets']);
        add_action('admin_enqueue_scripts', [$this, 'enqueue_admin_assets']);
        add_action('wp_footer', [$this, 'render_guide_modal'], 5);
    }

    /**
     * Подставляет кастомный шаблон для single-страницы гайда
     *
     * @param string $template
     * @return string
     */
    public function load_guide_template(string $template): string {
        if (is_singular('impuls_guide')) {
            $plugin_tpl = IMPULS_GUIDES_PLUGIN_DIR . 'templates/single-impuls-guide.php';
            if (file_exists($plugin_tpl)) {
                return $plugin_tpl;
            }
        }
        return $template;
    }

    /**
     * Подключение фронтенд-ассетов на странице гайда
     */
    public function enqueue_guide_assets(): void {
        if (!is_singular('impuls_guide')) {
            return;
        }

        $css_path = IMPULS_GUIDES_PLUGIN_DIR . 'dist/css/styles.css';
        $js_path  = IMPULS_GUIDES_PLUGIN_DIR . 'dist/js/main.js';

        wp_enqueue_style(
            'impuls-guides-styles',
            IMPULS_GUIDES_PLUGIN_URL . 'dist/css/styles.css',
            [],
            file_exists($css_path) ? (string) filemtime($css_path) : IMPULS_GUIDES_VERSION
        );

        wp_enqueue_script(
            'impuls-guides-scripts',
            IMPULS_GUIDES_PLUGIN_URL . 'dist/js/main.js',
            [],
            file_exists($js_path) ? (string) filemtime($js_path) : IMPULS_GUIDES_VERSION,
            true
        );

        wp_localize_script('impuls-guides-scripts', 'impulsGuideData', $this->get_guide_data());

        $this->maybe_enqueue_cf7_assets();
    }

    /**
     * Подключает стили и скрипты Contact Form 7, если форма выбрана для гайда
     */
    private function maybe_enqueue_cf7_assets(): void {
        global $post;

        if (!$post) {
            return;
        }

        $cf7_id = (int) get_post_meta($post->ID, '_guide_modal_cf7_id', true);
        if (!$cf7_id) {
            return;
        }

        if (function_exists('wpcf7_enqueue_scripts')) {
            wpcf7_enqueue_scripts();
        }

        if (function_exists('wpcf7_enqueue_styles')) {
            wpcf7_enqueue_styles();
        }
    }

    /**
     * Подключение админ-ассетов на странице редактирования гайда
     *
     * @param string $hook
     */
    public function enqueue_admin_assets(string $hook): void {
        if (!in_array($hook, ['post.php', 'post-new.php'], true)) {
            return;
        }

        global $post;
        if (!$post || $post->post_type !== 'impuls_guide') {
            return;
        }

        wp_enqueue_media();

        $admin_css = IMPULS_GUIDES_PLUGIN_DIR . 'dist/css/admin-styles.css';
        $admin_js  = IMPULS_GUIDES_PLUGIN_DIR . 'dist/js/admin.js';

        wp_enqueue_style(
            'impuls-guides-admin',
            IMPULS_GUIDES_PLUGIN_URL . 'dist/css/admin-styles.css',
            [],
            file_exists($admin_css) ? (string) filemtime($admin_css) : IMPULS_GUIDES_VERSION
        );

        wp_enqueue_script(
            'impuls-guides-admin-scripts',
            IMPULS_GUIDES_PLUGIN_URL . 'dist/js/admin.js',
            ['jquery', 'jquery-ui-sortable'],
            file_exists($admin_js) ? (string) filemtime($admin_js) : IMPULS_GUIDES_VERSION,
            true
        );
    }

    /**
     * Рендерит модальное окно гайда в wp_footer
     */
    public function render_guide_modal(): void {
        if (!is_singular('impuls_guide')) {
            return;
        }

        $modal_path = IMPULS_GUIDES_PLUGIN_DIR . 'templates/guide-modal.php';
        if (file_exists($modal_path)) {
            include $modal_path;
        }
    }

    /**
     * Формирует массив данных гайда для передачи в JS
     *
     * @return array
     */
    private function get_guide_data(): array {
        global $post;

        if (!$post) {
            return ['sidebar' => [], 'sections' => []];
        }

        $logo_id = (int) get_post_meta($post->ID, '_guide_logo_id', true);
        $default_logo = IMPULS_GUIDES_PLUGIN_URL . 'dist/img/impuls-logo.png';
        $logo_link = get_post_meta($post->ID, '_guide_logo_url', true) ?: 'https://impulse-lms.com/';

        return [
            'sidebar' => [
                'logoUrl'           => $logo_id ? wp_get_attachment_image_url($logo_id, 'full') : $default_logo,
                'logoLink'          => $logo_link,
                'topTitle'          => get_post_meta($post->ID, '_guide_sidebar_top_title', true) ?: '',
                'bottomTitle'       => get_post_meta($post->ID, '_guide_sidebar_bottom_title', true) ?: '',
                'bottomDescription' => get_post_meta($post->ID, '_guide_sidebar_bottom_desc', true) ?: '',
                'demoButtonText'    => get_post_meta($post->ID, '_guide_demo_button_text', true) ?: '',
                'demoPopupTrigger'  => (int) get_post_meta($post->ID, '_guide_modal_cf7_id', true)
                    ? 'data-guide-modal="guide-demo-modal"' : '',
            ],
            'sections' => $this->prepare_sections($post->ID),
        ];
    }

    /**
     * Подготавливает секции: заменяет attachment ID на URL + alt
     *
     * @param int $post_id
     * @return array
     */
    private function prepare_sections(int $post_id): array {
        $raw      = get_post_meta($post_id, '_guide_sections', true);
        $sections = json_decode($raw ?: '[]', true);

        if (!is_array($sections)) {
            return [];
        }

        foreach ($sections as &$section) {
            if (!empty($section['icon_id'])) {
                $icon_id = (int) $section['icon_id'];
                $icon_url = wp_get_attachment_image_url($icon_id, 'thumbnail');
                $section['icon_url'] = $icon_url ?: '';
            } else {
                $section['icon_url'] = '';
            }

            if (!isset($section['subitems']) || !is_array($section['subitems'])) {
                $section['subitems'] = [];
                continue;
            }

            foreach ($section['subitems'] as &$subitem) {
                if (!isset($subitem['images']) || !is_array($subitem['images'])) {
                    $subitem['images'] = [];
                    continue;
                }

                $subitem['images'] = array_values(array_filter(array_map(function ($id) {
                    $id  = (int) $id;
                    $url = wp_get_attachment_image_url($id, 'full');
                    if (!$url) {
                        return null;
                    }
                    return [
                        'url' => $url,
                        'alt' => get_post_meta($id, '_wp_attachment_image_alt', true) ?: '',
                    ];
                }, $subitem['images'])));
            }
        }

        return $sections;
    }
}
