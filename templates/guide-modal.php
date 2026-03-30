<?php
/**
 * Шаблон модального окна гайда с Contact Form 7
 *
 * @package Impuls_Guides
 */

if (!defined('ABSPATH')) {
    exit;
}

$cf7_id = (int) get_post_meta(get_the_ID(), '_guide_modal_cf7_id', true);
if (!$cf7_id) {
    return;
}

$modal_title = get_post_meta(get_the_ID(), '_guide_modal_title', true)
               ?: __('Записаться на демо', 'impuls-guides');
$modal_desc  = get_post_meta(get_the_ID(), '_guide_modal_description', true)
               ?: __('Заполните поля ниже и <b>в течение 5 минут</b> менеджер свяжется с вами.', 'impuls-guides');
?>
<div class="guide-modal" id="guide-demo-modal">
    <div class="guide-modal__inner">
        <div class="guide-modal__content">
            <button class="guide-modal__close" type="button" data-guide-modal-close>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>
            <div class="guide-modal__title"><?php echo esc_html($modal_title); ?></div>
            <div class="guide-modal__description">
                <p><?php echo wp_kses_post($modal_desc); ?></p>
            </div>
            <div class="guide-modal__form">
                <?php echo do_shortcode('[contact-form-7 id="' . $cf7_id . '"]'); ?>
            </div>
        </div>
    </div>
</div>
