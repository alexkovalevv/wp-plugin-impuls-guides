<?php
/**
 * Основной класс плагина Impuls Guides
 *
 * @package Impuls_Guides\Includes
 */

declare(strict_types=1);

namespace Impuls_Guides\Includes;

if (!defined('ABSPATH')) {
    exit;
}

/**
 * Основной singleton-класс плагина
 */
class ImpulsGuides {

    /**
     * @var ImpulsGuides|null
     */
    private static ?self $instance = null;

    /**
     * @var string
     */
    public string $version;

    /**
     * @var string
     */
    public string $plugin_path;

    /**
     * @var string
     */
    public string $plugin_url;

    /**
     * @var bool
     */
    private bool $assets_enqueued = false;

    /**
     * @return ImpulsGuides
     */
    public static function get_instance(): self {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function __construct() {
        $this->version     = IMPULS_GUIDES_VERSION;
        $this->plugin_path = IMPULS_GUIDES_PLUGIN_DIR;
        $this->plugin_url  = IMPULS_GUIDES_PLUGIN_URL;

        add_action('init', [$this, 'init']);
        add_filter('script_loader_tag', [$this, 'add_module_type_to_scripts'], 10, 3);
        add_filter('show_admin_bar', [$this, 'hide_admin_bar_on_guide']);
        $this->init_classes();
    }

    /**
     * Инициализация классов плагина
     */
    private function init_classes(): void {
        new Classes\CptManager();
        new Classes\MetaBoxManager();
        new Classes\AssetsManager();
    }

    /**
     * Инициализация плагина
     */
    public function init(): void {
        load_plugin_textdomain('impuls-guides', false, dirname(IMPULS_GUIDES_PLUGIN_BASENAME) . '/languages');
    }

    /**
     * Скрывает WP Admin Bar на страницах гайдов
     *
     * @param bool $show
     * @return bool
     */
    public function hide_admin_bar_on_guide(bool $show): bool {
        if (is_singular('impuls_guide')) {
            return false;
        }
        return $show;
    }

    /**
     * Добавляет type="module" к фронтенд-скрипту плагина
     *
     * @param string $tag    HTML-тег скрипта
     * @param string $handle Хендл скрипта
     * @param string $src    URL скрипта
     * @return string
     */
    public function add_module_type_to_scripts(string $tag, string $handle, string $src): string {
        if ($handle === 'impuls-guides-scripts') {
            $tag = str_replace(' src=', ' type="module" src=', $tag);
        }
        return $tag;
    }
}
