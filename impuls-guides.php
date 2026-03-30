<?php
/**
 * Plugin Name: Импульс - Интерактивные гайды
 * Plugin URI: https://akovalev.pro
 * Description: Плагин для создания интерактивных гайдов с боковым меню-аккордеоном и навигацией по скриншотам
 * Version: 1.0.10
 * Author: Alex Kovalev
 * Author URI: https://akovalev.pro
 * Text Domain: impuls-guides
 * Domain Path: /languages
 * Requires at least: 5.0
 * Requires PHP: 8.0
 *
 * @package Impuls_Guides
 */

if (!defined('ABSPATH')) {
    exit;
}

define('IMPULS_GUIDES_VERSION', '1.0.10');
define('IMPULS_GUIDES_PLUGIN_FILE', __FILE__);
define('IMPULS_GUIDES_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('IMPULS_GUIDES_PLUGIN_URL', plugin_dir_url(__FILE__));
define('IMPULS_GUIDES_PLUGIN_BASENAME', plugin_basename(__FILE__));

require_once IMPULS_GUIDES_PLUGIN_DIR . 'includes/Autoloader.php';
(new \Impuls_Guides\Includes\Autoloader('Impuls_Guides\\Includes', IMPULS_GUIDES_PLUGIN_DIR . 'includes'))->register();
(new \Impuls_Guides\Includes\Autoloader('Impuls_Guides\\Includes\\Classes', IMPULS_GUIDES_PLUGIN_DIR . 'includes/classes'))->register();

register_activation_hook(IMPULS_GUIDES_PLUGIN_FILE, function () {
    $cpt = new \Impuls_Guides\Includes\Classes\CptManager();
    $cpt->register_post_type();
    flush_rewrite_rules();
});

register_deactivation_hook(IMPULS_GUIDES_PLUGIN_FILE, function () {
    flush_rewrite_rules();
});

new \Impuls_Guides\Includes\ImpulsGuides();
