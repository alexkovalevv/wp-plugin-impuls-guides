<?php
/**
 * Полноэкранный шаблон страницы гайда
 *
 * Рендерится без хедера/футера темы.
 * Данные передаются в JS через wp_localize_script (AssetsManager).
 *
 * @package Impuls_Guides
 */

if (!defined('ABSPATH')) {
    exit;
}
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?php wp_title('|', true, 'right'); ?><?php bloginfo('name'); ?></title>
    <?php wp_head(); ?>
</head>
<body class="impuls-guide-page">

<div class="impuls-guide">
    <aside class="guide__sidebar">
        <div class="guide__sidebar-top">
            <a href="" class="guide__logo-link" target="_blank" rel="noopener">
                <img class="guide__logo" src="" alt="">
            </a>
            <h2 class="guide__top-title"></h2>
        </div>

        <nav class="guide__nav-menu">
            <!-- JS динамически генерирует секции и подпункты -->
        </nav>

        <div class="guide__sidebar-bottom">
            <h3 class="guide__bottom-title"></h3>
            <p class="guide__bottom-desc"></p>
            <button class="guide__demo-btn" type="button"></button>
        </div>
    </aside>

    <main class="guide__viewer">
        <div class="guide__image-wrap">
            <img class="guide__image" src="" alt="">
        </div>
        <div class="guide__nav">
            <button class="guide__btn guide__btn--prev" type="button"><?php esc_html_e('Назад', 'impuls-guides'); ?></button>
            <button class="guide__btn guide__btn--next" type="button"><?php esc_html_e('Вперед', 'impuls-guides'); ?></button>
        </div>
    </main>
</div>

<?php wp_footer(); ?>
</body>
</html>
