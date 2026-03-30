/**
 * JS-конструктор секций гайда для админки WordPress
 *
 * Реализует repeater-интерфейс: добавление/удаление/сортировка секций и подпунктов,
 * интеграция с wp.media для выбора изображений, сериализация в hidden JSON-input.
 *
 * @package Impuls_Guides
 */
export class AdminGuideBuilder {
    /**
     * @param {HTMLElement} container  — #guide-sections-builder
     * @param {HTMLInputElement} hiddenInput — #guide-sections-data
     */
    constructor(container, hiddenInput) {
        this.container = container;
        this.hiddenInput = hiddenInput;
        this.sections = [];

        try {
            this.sections = JSON.parse(hiddenInput.value || '[]');
        } catch {
            this.sections = [];
        }

        if (!Array.isArray(this.sections)) {
            this.sections = [];
        }
    }

    init() {
        this.render();
        this.bindEvents();
        this.initSortable();
    }

    /**
     * Полный рендер DOM из this.sections
     */
    render() {
        this.container.innerHTML = '';

        const wrapper = document.createElement('div');
        wrapper.className = 'guide-builder';

        const list = document.createElement('div');
        list.className = 'guide-builder__sections-list';

        this.sections.forEach((section, sIdx) => {
            list.appendChild(this.renderSection(section, sIdx));
        });

        wrapper.appendChild(list);

        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'guide-builder__btn-add-section';
        addBtn.innerHTML = '+ Добавить секцию';
        addBtn.dataset.action = 'add-section';
        wrapper.appendChild(addBtn);

        this.container.appendChild(wrapper);
    }

    /**
     * @param {Object} section
     * @param {number} sIdx
     * @returns {HTMLElement}
     */
    renderSection(section, sIdx) {
        const el = document.createElement('div');
        el.className = 'guide-builder__section';
        el.dataset.sectionIdx = sIdx;

        const header = document.createElement('div');
        header.className = 'guide-builder__section-header';

        const handle = document.createElement('span');
        handle.className = 'guide-builder__handle';
        handle.textContent = '≡';
        header.appendChild(handle);

        const iconWrap = document.createElement('div');
        iconWrap.className = 'guide-builder__section-icon-wrap';

        const iconPreview = document.createElement('div');
        iconPreview.className = 'guide-builder__section-icon-preview';
        iconPreview.dataset.iconId = section.icon_id || '';

        if (section.icon_id) {
            const iconImg = document.createElement('img');
            iconImg.alt = '';
            iconPreview.appendChild(iconImg);

            if (typeof wp !== 'undefined' && wp.media && wp.media.attachment) {
                const att = wp.media.attachment(section.icon_id);
                att.fetch().then(() => {
                    const url = att.get('sizes')?.thumbnail?.url || att.get('url');
                    if (url) iconImg.src = url;
                });
            }
        }

        iconWrap.appendChild(iconPreview);

        const iconBtn = document.createElement('button');
        iconBtn.type = 'button';
        iconBtn.className = 'guide-builder__section-icon-btn';
        iconBtn.textContent = section.icon_id ? '✎' : '+';
        iconBtn.dataset.action = 'select-icon';
        iconBtn.title = 'Выбрать иконку';
        iconWrap.appendChild(iconBtn);

        if (section.icon_id) {
            const iconRemoveBtn = document.createElement('button');
            iconRemoveBtn.type = 'button';
            iconRemoveBtn.className = 'guide-builder__section-icon-remove';
            iconRemoveBtn.textContent = '×';
            iconRemoveBtn.dataset.action = 'remove-icon';
            iconRemoveBtn.title = 'Удалить иконку';
            iconWrap.appendChild(iconRemoveBtn);
        }

        header.appendChild(iconWrap);

        const titleInput = document.createElement('input');
        titleInput.type = 'text';
        titleInput.className = 'guide-builder__section-title-input';
        titleInput.value = section.title || '';
        titleInput.placeholder = 'Название секции';
        titleInput.dataset.action = 'section-title';
        header.appendChild(titleInput);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'guide-builder__btn-remove';
        removeBtn.textContent = '✕';
        removeBtn.dataset.action = 'remove-section';
        removeBtn.title = 'Удалить секцию';
        header.appendChild(removeBtn);

        el.appendChild(header);

        const subitemsWrap = document.createElement('div');
        subitemsWrap.className = 'guide-builder__subitems';

        (section.subitems || []).forEach((subitem, siIdx) => {
            subitemsWrap.appendChild(this.renderSubitem(subitem, siIdx));
        });

        const addSubBtn = document.createElement('button');
        addSubBtn.type = 'button';
        addSubBtn.className = 'guide-builder__btn-add';
        addSubBtn.innerHTML = '+ Подпункт';
        addSubBtn.dataset.action = 'add-subitem';
        subitemsWrap.appendChild(addSubBtn);

        el.appendChild(subitemsWrap);

        return el;
    }

    /**
     * @param {Object} subitem
     * @param {number} siIdx
     * @returns {HTMLElement}
     */
    renderSubitem(subitem, siIdx) {
        const el = document.createElement('div');
        el.className = 'guide-builder__subitem';
        el.dataset.subitemIdx = siIdx;

        const header = document.createElement('div');
        header.className = 'guide-builder__subitem-header';

        const handle = document.createElement('span');
        handle.className = 'guide-builder__handle';
        handle.textContent = '≡';
        header.appendChild(handle);

        const titleInput = document.createElement('input');
        titleInput.type = 'text';
        titleInput.className = 'guide-builder__subitem-title-input';
        titleInput.value = subitem.title || '';
        titleInput.placeholder = 'Название подпункта';
        titleInput.dataset.action = 'subitem-title';
        header.appendChild(titleInput);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'guide-builder__btn-remove';
        removeBtn.textContent = '✕';
        removeBtn.dataset.action = 'remove-subitem';
        removeBtn.title = 'Удалить подпункт';
        header.appendChild(removeBtn);

        el.appendChild(header);

        const imagesWrap = document.createElement('div');
        imagesWrap.className = 'guide-builder__images';

        (subitem.images || []).forEach(imgId => {
            imagesWrap.appendChild(this.renderImageThumb(imgId));
        });

        el.appendChild(imagesWrap);

        const addImgBtn = document.createElement('button');
        addImgBtn.type = 'button';
        addImgBtn.className = 'guide-builder__btn-add';
        addImgBtn.innerHTML = '+ Изображения';
        addImgBtn.dataset.action = 'add-images';
        el.appendChild(addImgBtn);

        return el;
    }

    /**
     * @param {number} attachmentId
     * @returns {HTMLElement}
     */
    renderImageThumb(attachmentId) {
        const item = document.createElement('div');
        item.className = 'guide-builder__image-item';
        item.dataset.id = attachmentId;

        const img = document.createElement('img');
        img.src = `${window.location.origin}/?attachment_id=${attachmentId}`;
        img.alt = '';

        if (typeof wp !== 'undefined' && wp.media && wp.media.attachment) {
            const att = wp.media.attachment(attachmentId);
            att.fetch().then(() => {
                const url =
                    att.get('sizes')?.thumbnail?.url || att.get('url');
                if (url) img.src = url;
            });
        }

        item.appendChild(img);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'guide-builder__image-remove';
        removeBtn.textContent = '×';
        removeBtn.dataset.action = 'remove-image';
        item.appendChild(removeBtn);

        return item;
    }

    /**
     * Делегирование событий
     */
    bindEvents() {
        this.container.addEventListener('click', e => {
            const action = e.target.dataset.action || e.target.closest('[data-action]')?.dataset.action;
            if (!action) return;

            const target = e.target.closest('[data-action]') || e.target;

            switch (action) {
                case 'add-section':
                    this.addSection();
                    break;

                case 'remove-section':
                    this.removeSection(target.closest('.guide-builder__section'));
                    break;

                case 'add-subitem':
                    this.addSubitem(target.closest('.guide-builder__section'));
                    break;

                case 'remove-subitem':
                    this.removeSubitem(target.closest('.guide-builder__subitem'));
                    break;

                case 'add-images':
                    this.openMediaPicker(target.closest('.guide-builder__subitem'));
                    break;

                case 'remove-image':
                    this.removeImage(target.closest('.guide-builder__image-item'));
                    break;

                case 'select-icon':
                    this.openIconPicker(target.closest('.guide-builder__section'));
                    break;

                case 'remove-icon':
                    this.removeIcon(target.closest('.guide-builder__section'));
                    break;
            }
        });

        this.container.addEventListener('input', e => {
            if (
                e.target.dataset.action === 'section-title' ||
                e.target.dataset.action === 'subitem-title'
            ) {
                this.serialize();
            }
        });
    }

    addSection() {
        this.sections.push({ title: '', icon_id: 0, subitems: [] });
        this.render();
        this.initSortable();
        this.serialize();
    }

    /**
     * @param {HTMLElement} sectionEl
     */
    removeSection(sectionEl) {
        if (!sectionEl) return;
        sectionEl.remove();
        this.serialize();
    }

    /**
     * @param {HTMLElement} sectionEl
     */
    addSubitem(sectionEl) {
        if (!sectionEl) return;
        const idx = parseInt(sectionEl.dataset.sectionIdx, 10);
        if (isNaN(idx)) return;

        this.serialize();
        this.sections[idx]?.subitems?.push({ title: '', images: [] });
        this.render();
        this.initSortable();
        this.serialize();
    }

    /**
     * @param {HTMLElement} subitemEl
     */
    removeSubitem(subitemEl) {
        if (!subitemEl) return;
        subitemEl.remove();
        this.serialize();
    }

    /**
     * @param {HTMLElement} imageItem
     */
    removeImage(imageItem) {
        if (!imageItem) return;
        imageItem.remove();
        this.serialize();
    }

    /**
     * Открывает wp.media для выбора иконки секции
     *
     * @param {HTMLElement} sectionEl
     */
    openIconPicker(sectionEl) {
        if (!sectionEl || typeof wp === 'undefined' || !wp.media) return;

        const frame = wp.media({
            title: 'Выбрать иконку',
            multiple: false,
            library: { type: 'image' },
            button: { text: 'Выбрать' },
        });

        frame.on('select', () => {
            const att = frame.state().get('selection').first().toJSON();
            const iconPreview = sectionEl.querySelector('.guide-builder__section-icon-preview');
            const iconBtn = sectionEl.querySelector('.guide-builder__section-icon-btn');
            const iconWrap = sectionEl.querySelector('.guide-builder__section-icon-wrap');

            iconPreview.dataset.iconId = att.id;
            iconPreview.innerHTML = '';

            const iconImg = document.createElement('img');
            iconImg.src = att.sizes?.thumbnail?.url || att.url;
            iconImg.alt = att.alt || '';
            iconPreview.appendChild(iconImg);

            iconBtn.textContent = '✎';

            let removeBtn = iconWrap.querySelector('.guide-builder__section-icon-remove');
            if (!removeBtn) {
                removeBtn = document.createElement('button');
                removeBtn.type = 'button';
                removeBtn.className = 'guide-builder__section-icon-remove';
                removeBtn.textContent = '×';
                removeBtn.dataset.action = 'remove-icon';
                removeBtn.title = 'Удалить иконку';
                iconWrap.appendChild(removeBtn);
            }

            this.serialize();
        });

        frame.open();
    }

    /**
     * Удаляет иконку секции
     *
     * @param {HTMLElement} sectionEl
     */
    removeIcon(sectionEl) {
        if (!sectionEl) return;

        const iconPreview = sectionEl.querySelector('.guide-builder__section-icon-preview');
        const iconBtn = sectionEl.querySelector('.guide-builder__section-icon-btn');
        const removeBtn = sectionEl.querySelector('.guide-builder__section-icon-remove');

        iconPreview.dataset.iconId = '';
        iconPreview.innerHTML = '';
        iconBtn.textContent = '+';

        if (removeBtn) {
            removeBtn.remove();
        }

        this.serialize();
    }

    /**
     * Открывает wp.media для выбора изображений
     *
     * @param {HTMLElement} subitemEl
     */
    openMediaPicker(subitemEl) {
        if (!subitemEl || typeof wp === 'undefined' || !wp.media) return;

        const frame = wp.media({
            title: 'Выбрать изображения',
            multiple: true,
            library: { type: 'image' },
            button: { text: 'Добавить' },
        });

        frame.on('select', () => {
            const selection = frame.state().get('selection').toJSON();
            const imagesWrap = subitemEl.querySelector('.guide-builder__images');

            selection.forEach(att => {
                const item = document.createElement('div');
                item.className = 'guide-builder__image-item';
                item.dataset.id = att.id;

                const img = document.createElement('img');
                img.src = att.sizes?.thumbnail?.url || att.url;
                img.alt = att.alt || '';
                item.appendChild(img);

                const removeBtn = document.createElement('button');
                removeBtn.type = 'button';
                removeBtn.className = 'guide-builder__image-remove';
                removeBtn.textContent = '×';
                removeBtn.dataset.action = 'remove-image';
                item.appendChild(removeBtn);

                imagesWrap.appendChild(item);
            });

            this.serialize();
        });

        frame.open();
    }

    /**
     * Инициализация jQuery UI Sortable для секций и подпунктов
     */
    initSortable() {
        if (typeof jQuery === 'undefined' || !jQuery.fn.sortable) return;

        const $ = jQuery;
        const self = this;

        $(this.container)
            .find('.guide-builder__sections-list')
            .sortable({
                handle: '.guide-builder__section > .guide-builder__section-header > .guide-builder__handle',
                items: '> .guide-builder__section',
                placeholder: 'sortable-placeholder',
                update: () => self.serialize(),
            });

        $(this.container)
            .find('.guide-builder__subitems')
            .sortable({
                handle: '.guide-builder__subitem > .guide-builder__subitem-header > .guide-builder__handle',
                items: '> .guide-builder__subitem',
                placeholder: 'sortable-placeholder',
                update: () => self.serialize(),
            });

        $(this.container)
            .find('.guide-builder__images')
            .sortable({
                items: '> .guide-builder__image-item',
                placeholder: 'sortable-placeholder sortable-placeholder--image',
                update: () => self.serialize(),
            });
    }

    /**
     * Считывает DOM и сериализует состояние в hidden input
     */
    serialize() {
        const sections = [];
        const sectionEls = this.container.querySelectorAll('.guide-builder__section');

        sectionEls.forEach(sectionEl => {
            const titleInput = sectionEl.querySelector('.guide-builder__section-title-input');
            const iconPreview = sectionEl.querySelector('.guide-builder__section-icon-preview');
            const iconId = parseInt(iconPreview?.dataset.iconId, 10) || 0;
            const section = {
                title: titleInput?.value || '',
                icon_id: iconId,
                subitems: [],
            };

            const subitemEls = sectionEl.querySelectorAll('.guide-builder__subitem');
            subitemEls.forEach(subitemEl => {
                const subTitleInput = subitemEl.querySelector('.guide-builder__subitem-title-input');
                const imageItems = subitemEl.querySelectorAll('.guide-builder__image-item');

                const images = [];
                imageItems.forEach(imgItem => {
                    const id = parseInt(imgItem.dataset.id, 10);
                    if (!isNaN(id) && id > 0) images.push(id);
                });

                section.subitems.push({
                    title: subTitleInput?.value || '',
                    images,
                });
            });

            sections.push(section);
        });

        this.sections = sections;
        this.hiddenInput.value = JSON.stringify(sections);
    }
}
