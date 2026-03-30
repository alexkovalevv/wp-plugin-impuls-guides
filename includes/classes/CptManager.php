<?php
/**
 * Регистрация CPT и мета-полей для гайдов
 *
 * @package Impuls_Guides\Includes\Classes
 */

declare(strict_types=1);

namespace Impuls_Guides\Includes\Classes;

if (!defined('ABSPATH')) {
    exit;
}

class CptManager {

    public function __construct() {
        add_action('init', [$this, 'register_post_type'], 0);
        add_action('init', [$this, 'register_meta_fields'], 0);
        add_filter('manage_impuls_guide_posts_columns', [$this, 'add_admin_columns']);
        add_action('manage_impuls_guide_posts_custom_column', [$this, 'populate_admin_columns'], 10, 2);
    }

    /**
     * Регистрация кастомного типа записи
     */
    public function register_post_type(): void {
        $labels = [
            'name'               => __('Гайды', 'impuls-guides'),
            'singular_name'      => __('Гайд', 'impuls-guides'),
            'menu_name'          => __('Гайды', 'impuls-guides'),
            'add_new'            => __('Добавить гайд', 'impuls-guides'),
            'add_new_item'       => __('Добавить новый гайд', 'impuls-guides'),
            'edit_item'          => __('Редактировать гайд', 'impuls-guides'),
            'new_item'           => __('Новый гайд', 'impuls-guides'),
            'view_item'          => __('Просмотреть гайд', 'impuls-guides'),
            'search_items'       => __('Поиск гайдов', 'impuls-guides'),
            'not_found'          => __('Гайды не найдены', 'impuls-guides'),
            'not_found_in_trash' => __('В корзине гайды не найдены', 'impuls-guides'),
            'all_items'          => __('Все гайды', 'impuls-guides'),
        ];

        $args = [
            'labels'             => $labels,
            'public'             => true,
            'publicly_queryable' => true,
            'show_ui'            => true,
            'show_in_menu'       => true,
            'show_in_rest'       => false,
            'query_var'          => true,
            'rewrite'            => ['slug' => 'guide'],
            'capability_type'    => 'post',
            'has_archive'        => false,
            'hierarchical'       => false,
            'menu_position'      => 25,
            'menu_icon'          => 'dashicons-media-interactive',
            'supports'           => ['title'],
        ];

        register_post_type('impuls_guide', $args);
    }

    /**
     * Регистрация мета-полей через register_post_meta
     */
    public function register_meta_fields(): void {
        $string_fields = [
            '_guide_sidebar_top_title',
            '_guide_sidebar_bottom_title',
            '_guide_sidebar_bottom_desc',
            '_guide_demo_button_text',
            '_guide_demo_popup_trigger',
        ];

        foreach ($string_fields as $key) {
            register_post_meta('impuls_guide', $key, [
                'type'         => 'string',
                'single'       => true,
                'show_in_rest' => false,
                'default'      => '',
            ]);
        }

        register_post_meta('impuls_guide', '_guide_logo_id', [
            'type'         => 'integer',
            'single'       => true,
            'show_in_rest' => false,
            'default'      => 0,
        ]);

        register_post_meta('impuls_guide', '_guide_sections', [
            'type'         => 'string',
            'single'       => true,
            'show_in_rest' => false,
            'default'      => '[]',
        ]);
    }

    /**
     * Добавление колонок в список записей
     *
     * @param array $columns
     * @return array
     */
    public function add_admin_columns(array $columns): array {
        $new = [];
        foreach ($columns as $key => $label) {
            $new[$key] = $label;
            if ($key === 'title') {
                $new['guide_sections_count'] = __('Секций', 'impuls-guides');
            }
        }
        return $new;
    }

    /**
     * Заполнение кастомных колонок
     *
     * @param string $column
     * @param int    $post_id
     */
    public function populate_admin_columns(string $column, int $post_id): void {
        if ($column === 'guide_sections_count') {
            $raw      = get_post_meta($post_id, '_guide_sections', true);
            $sections = json_decode($raw ?: '[]', true);
            echo is_array($sections) ? count($sections) : 0;
        }
    }
}
