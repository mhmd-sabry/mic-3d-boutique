import {
  I18N,
  formatPrice,
  formatCompactCount,
  formatRelativeTime,
  setActiveCurrency
} from '../data/i18n.js';

export class UIController {
  constructor(reels, scene, soundEngine, repository = null) {
    this.reels = reels;
    this.scene = scene;
    this.sound = soundEngine;
    this.repository = repository;
    this.storeSettings = null;

    this.lang = 'ar';
    this.theme = 'emerald';
    this.entered = false;
    this.zoomed = false;
    this.activeReelIndex = 0;
    this.activeWall = 'back';
    this.activeFilter = 'all';

    // Social & commerce state
    this.likedIds = new Set();
    this.savedIds = new Set();
    this.selectedVariants = new Map(reels.map((r) => [r.id, r.variants?.[0]?.id]));
    this.commentsByReel = new Map(reels.map((r) => [r.id, (r.comments || []).map((c) => ({ ...c }))]));
    this.bag = [];
    this.orderConfirmed = false;
    this.lastOrderId = null;

    this.openModal = null; // 'fresh' | 'index' | 'comments' | 'bag' | null
    this.toastTimer = null;
    this.pinElements = new Map();

    this._cacheElements();
    this._bindEvents();
    this.applyTheme('emerald');
    this.applyLanguage('ar');
    this.rebuildPins();
    this.renderZoomHUD(0);
    this.renderBag();
  }

  _cacheElements() {
    this.el = {
      gate: document.getElementById('entry-gate'),
      gateThemeBtn: document.getElementById('gate-theme-btn'),
      gateLangBtn: document.getElementById('gate-lang-btn'),
      enterStoreBtn: document.getElementById('enter-store-btn'),
      enterFreshBtn: document.getElementById('enter-fresh-btn'),

      topBar: document.getElementById('top-bar'),
      brandHomeBtn: document.getElementById('brand-home-btn'),
      themeToggleBtn: document.getElementById('theme-toggle-btn'),
      themeLabels: Array.from(document.querySelectorAll('.theme-toggle-label')),
      langToggleBtn: document.getElementById('lang-toggle-btn'),
      indexOpenBtn: document.getElementById('index-open-btn'),
      soundToggleBtn: document.getElementById('sound-toggle-btn'),
      bagOpenBtn: document.getElementById('bag-open-btn'),
      bagCountBadge: document.getElementById('bag-count-badge'),

      pinsLayer: document.getElementById('boutique-pins-layer'),
      tourDock: document.getElementById('tour-dock'),
      tourHint: document.getElementById('tour-hint'),
      wallBtns: Array.from(document.querySelectorAll('[data-wall-jump]')),
      freshFeedOpenBtn: document.getElementById('fresh-feed-open-btn'),

      zoomHud: document.getElementById('zoom-hud'),
      zoomBackBtn: document.getElementById('zoom-back-btn'),
      zoomWallBadge: document.getElementById('zoom-wall-badge'),
      zoomMediaCard: document.getElementById('zoom-media-card'),
      zoomMediaBox: document.getElementById('zoom-media-box'),
      zoomFreshTime: document.getElementById('zoom-fresh-time'),
      zoomCatPill: document.getElementById('zoom-cat-pill'),

      likeBtn: document.getElementById('like-btn'),
      likeCount: document.getElementById('like-count'),
      commentOpenBtn: document.getElementById('comment-open-btn'),
      commentCount: document.getElementById('comment-count'),
      shareBtn: document.getElementById('share-btn'),
      saveBtn: document.getElementById('save-btn'),
      saveLabel: document.getElementById('save-label'),

      productStock: document.getElementById('product-stock'),
      productName: document.getElementById('product-name'),
      productPrice: document.getElementById('product-price'),
      stageCaption: document.getElementById('stage-caption'),
      variantPills: document.getElementById('variant-pills'),
      addToBagBtn: document.getElementById('add-to-bag-btn'),
      quickWaItemBtn: document.getElementById('quick-wa-item-btn'),
      prevReelBtn: document.getElementById('prev-reel-btn'),
      nextReelBtn: document.getElementById('next-reel-btn'),

      freshFeedModal: document.getElementById('fresh-feed-modal'),
      freshCloseBtn: document.getElementById('fresh-close-btn'),
      freshFeedList: document.getElementById('fresh-feed-list'),

      indexModal: document.getElementById('index-modal'),
      indexCloseBtn: document.getElementById('index-close-btn'),
      indexFilters: document.getElementById('index-filters'),
      indexGrid: document.getElementById('index-grid'),

      commentsDrawer: document.getElementById('comments-drawer'),
      commentsCloseBtn: document.getElementById('comments-close-btn'),
      commentsReelLabel: document.getElementById('comments-reel-label'),
      commentsList: document.getElementById('comments-list'),
      commentForm: document.getElementById('comment-form'),
      commentInput: document.getElementById('comment-input'),

      bagDrawer: document.getElementById('bag-drawer'),
      bagCloseBtn: document.getElementById('bag-close-btn'),
      bagItems: document.getElementById('bag-items'),
      bagFooter: document.getElementById('bag-footer'),
      bagSubtotal: document.getElementById('bag-subtotal'),
      orderName: document.getElementById('order-name'),
      orderPhone: document.getElementById('order-phone'),
      orderAddress: document.getElementById('order-address'),
      checkoutBtn: document.getElementById('checkout-btn'),
      whatsappOrderBtn: document.getElementById('whatsapp-order-btn'),

      toast: document.getElementById('toast')
    };
  }

  _bindEvents() {
    // Storefront entry gate
    this.el.enterStoreBtn?.addEventListener('click', () => this.enterExperience(false));
    this.el.enterFreshBtn?.addEventListener('click', () => {
      this.enterExperience(false);
      this.openOverlay('fresh');
    });
    this.el.gateLangBtn?.addEventListener('click', () => this.toggleLanguage());
    this.el.gateThemeBtn?.addEventListener('click', () => this.toggleTheme());

    // Top bar
    this.el.brandHomeBtn?.addEventListener('click', () => {
      this.closeOverlay();
      this.scene?.focusWall('back');
    });
    this.el.themeToggleBtn?.addEventListener('click', () => this.toggleTheme());
    this.el.langToggleBtn?.addEventListener('click', () => this.toggleLanguage());
    this.el.soundToggleBtn?.addEventListener('click', () => this.toggleSound());
    this.el.indexOpenBtn?.addEventListener('click', () => this.openOverlay('index'));
    this.el.bagOpenBtn?.addEventListener('click', () => this.openOverlay('bag'));

    // Tour wall dock
    this.el.wallBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const wall = btn.dataset.wallJump;
        this.sound.playRatchetTick(0.05);
        this.scene?.focusWall(wall);
      });
    });
    this.el.freshFeedOpenBtn?.addEventListener('click', () => this.openOverlay('fresh'));

    // Zoomed product HUD
    this.el.zoomBackBtn?.addEventListener('click', () => {
      this.sound.playPeel(false);
      this.scene?.exitZoom();
    });
    this.el.likeBtn?.addEventListener('click', () => this._toggleLike());
    this.el.saveBtn?.addEventListener('click', () => this._toggleSave());
    this.el.shareBtn?.addEventListener('click', () => this._shareActiveReel());
    this.el.commentOpenBtn?.addEventListener('click', () => this.openOverlay('comments'));
    this.el.addToBagBtn?.addEventListener('click', () => this._addActiveToBag());
    this.el.quickWaItemBtn?.addEventListener('click', () => this._askItemOnWhatsApp());

    this.el.prevReelBtn?.addEventListener('click', () => {
      this.sound.playReelSwitch();
      this.scene?.stepProduct(-1);
    });
    this.el.nextReelBtn?.addEventListener('click', () => {
      this.sound.playReelSwitch();
      this.scene?.stepProduct(1);
    });

    // Double-tap heart burst on zoomed media card
    let lastCardTap = 0;
    this.el.zoomMediaCard?.addEventListener('click', (e) => {
      const now = performance.now();
      if (now - lastCardTap < 320) {
        this.triggerDoubleTapLike(e.clientX, e.clientY);
      }
      lastCardTap = now;
    });

    // Modals & Drawers
    this.el.freshCloseBtn?.addEventListener('click', () => this.closeOverlay());
    this.el.indexCloseBtn?.addEventListener('click', () => this.closeOverlay());
    this.el.commentsCloseBtn?.addEventListener('click', () => this.closeOverlay());
    this.el.bagCloseBtn?.addEventListener('click', () => this.closeOverlay());
    document.querySelectorAll('[data-close-drawer]').forEach((node) => {
      node.addEventListener('click', () => this.closeOverlay());
    });

    // Comments submit
    this.el.commentForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = this.el.commentInput.value.trim();
      if (!text) return;
      this._postComment(text);
      this.el.commentInput.value = '';
    });

    // Quick order & WhatsApp checkout
    this.el.checkoutBtn?.addEventListener('click', () => this._submitOrder('store'));
    this.el.whatsappOrderBtn?.addEventListener('click', () => this._submitOrder('whatsapp'));

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (e.key === 'Escape') document.activeElement.blur();
        return;
      }
      if (!this.entered) {
        if (e.key === 'Enter') this.enterExperience(false);
        return;
      }
      if (e.key === 'Escape') {
        if (this.openModal) this.closeOverlay();
        else if (this.zoomed) this.scene?.exitZoom();
        return;
      }
      if (this.openModal) return;

      if (this.zoomed) {
        if (e.key === 'ArrowRight') this.scene?.stepProduct(this.lang === 'ar' ? -1 : 1);
        else if (e.key === 'ArrowLeft') this.scene?.stepProduct(this.lang === 'ar' ? 1 : -1);
      } else {
        if (e.key === 'ArrowRight') this.scene?.focusWall(this.lang === 'ar' ? 'right' : 'left');
        else if (e.key === 'ArrowLeft') this.scene?.focusWall(this.lang === 'ar' ? 'left' : 'right');
      }
    });
  }

  enterExperience(withSound = false) {
    if (this.entered) return;
    this.entered = true;
    this.el.gate?.classList.add('is-hidden');
    this.el.topBar?.classList.remove('is-hidden');
    this.el.pinsLayer?.classList.remove('is-hidden');
    this.el.tourDock?.classList.remove('is-hidden');

    this.sound.setEnabled(withSound);
    this._syncSoundButton();
    this.scene?.enterStore();
  }

  hideTourHint() {
    this.el.tourHint?.classList.add('is-faded');
  }

  toggleTheme() {
    this.applyTheme(this.theme === 'emerald' ? 'bronze' : 'emerald');
    this.sound.playRatchetTick(0.06);
  }

  applyTheme(themeName) {
    this.theme = themeName;
    document.documentElement.dataset.theme = themeName;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.content = themeName === 'emerald' ? '#04382A' : '#14110e';
    }
    this.scene?.setTheme(themeName);
    this._syncThemeLabels();
  }

  _syncThemeLabels() {
    const dict = I18N[this.lang];
    const nextLabel = this.theme === 'emerald' ? dict.themeToBronze : dict.themeToEmerald;
    this.el.themeLabels.forEach((node) => {
      node.textContent = nextLabel;
    });
  }

  toggleLanguage() {
    this.applyLanguage(this.lang === 'ar' ? 'en' : 'ar');
  }

  applyLanguage(lang) {
    this.lang = lang;
    const dict = I18N[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = dict.pageTitle;

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.dataset.i18n;
      if (dict[key]) node.textContent = dict[key];
    });

    if (this.el.commentInput) this.el.commentInput.placeholder = dict.commentPlaceholder;
    if (this.el.orderName) this.el.orderName.placeholder = dict.orderNamePh;
    if (this.el.orderPhone) this.el.orderPhone.placeholder = dict.orderPhonePh;
    if (this.el.orderAddress) this.el.orderAddress.placeholder = dict.orderAddressPh;

    this._syncThemeLabels();
    this._syncSoundButton();
    this.rebuildPins();
    this.renderZoomHUD(this.activeReelIndex);
    this.renderFreshFeed();
    this.renderIndex();
    this.renderComments();
    this.renderBag();
  }

  toggleSound() {
    this.sound.setEnabled(!this.sound.enabled);
    this._syncSoundButton();
  }

  _syncSoundButton() {
    const dict = I18N[this.lang];
    const label = this.el.soundToggleBtn?.querySelector('.nav-chip__label');
    this.el.soundToggleBtn?.classList.toggle('is-sound-on', this.sound.enabled);
    if (label) {
      label.textContent = this.sound.enabled ? dict.soundOn : dict.soundOff;
    }
  }

  isModalOpen() {
    const studioOverlay = document.getElementById('owner-studio-overlay');
    const studioOpen = Boolean(studioOverlay && !studioOverlay.classList.contains('is-hidden'));
    return this.openModal !== null || !this.entered || studioOpen;
  }

  applyStoreSettings(settings) {
    if (!settings) return;
    this.storeSettings = settings;
    setActiveCurrency(settings.currency || 'EGP');
    const arName = settings.storeNameAr || 'Mic';
    const enName = settings.storeNameEn || 'Mic';
    I18N.ar.brandShort = arName;
    I18N.ar.gateTitle = arName;
    I18N.ar.brandMark = arName;
    I18N.en.brandShort = enName;
    I18N.en.gateTitle = enName;
    I18N.en.brandMark = enName;
    this.applyLanguage(this.lang);
  }

  updateCatalog(newReels, focusIdx = 0) {
    this.reels = newReels;
    newReels.forEach((r) => {
      if (!this.selectedVariants.has(r.id) && r.variants?.length) {
        this.selectedVariants.set(r.id, r.variants[0].id);
      }
      if (!this.commentsByReel.has(r.id)) {
        this.commentsByReel.set(r.id, (r.comments || []).map((c) => ({ ...c })));
      }
    });

    const countChip = this.el.indexOpenBtn?.querySelector('.chip-count');
    if (countChip) {
      countChip.textContent = String(newReels.length).padStart(2, '0');
    }

    const safeIdx = Math.max(0, Math.min(focusIdx, newReels.length - 1));
    this.rebuildPins();
    this.renderZoomHUD(safeIdx);
    this.renderFreshFeed();
    this.renderIndex();
    this.renderBag();
  }

  rebuildPins() {
    if (!this.el.pinsLayer) return;
    this.el.pinsLayer.innerHTML = '';
    this.pinElements.clear();

    const lang = this.lang;
    this.reels.forEach((reel, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'boutique-pin';
      btn.dataset.pinIdx = String(idx);
      const label = reel.pinLabel?.[lang] || reel.title?.[lang] || '';
      const isFresh = reel.createdAt && Date.now() - reel.createdAt < 6 * 3600 * 1000;
      btn.innerHTML = `
        <span class="boutique-pin__dot ${isFresh ? 'is-fresh' : ''}" aria-hidden="true"></span>
        <span class="boutique-pin__label">${label}</span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.sound.playPeel(true);
        this.scene?.zoomToProduct(idx);
      });
      this.el.pinsLayer.appendChild(btn);
      this.pinElements.set(reel.id, btn);
    });
  }

  updateProjectedPins(projected) {
    if (!this.el.pinsLayer) return;
    const hideAll = !this.entered || this.zoomed || this.openModal !== null;
    this.el.pinsLayer.classList.toggle('is-hidden', hideAll);
    if (hideAll) return;

    projected.forEach((p) => {
      const el = this.pinElements.get(p.id);
      if (!el) return;
      if (!p.visible) {
        el.classList.add('is-offscreen');
      } else {
        el.classList.remove('is-offscreen');
        el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
    });
  }

  onWallChange(wallKey) {
    this.activeWall = wallKey;
    this.el.wallBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.wallJump === wallKey);
    });
  }

  onZoomChange(isZoomed, reelIdx) {
    this.zoomed = isZoomed;
    this.el.tourDock?.classList.toggle('is-hidden', isZoomed);
    this.el.zoomHud?.classList.toggle('is-hidden', !isZoomed);
    this.el.pinsLayer?.classList.toggle('is-hidden', isZoomed);
    if (isZoomed) {
      this.renderZoomHUD(reelIdx);
    }
  }

  _wallFullLabel(wallKey) {
    const dict = I18N[this.lang];
    if (wallKey === 'right') return dict.wallRightFull;
    if (wallKey === 'left') return dict.wallLeftFull;
    return dict.wallBackFull;
  }

  renderZoomHUD(reelIdx) {
    const reel = this.reels[reelIdx];
    if (!reel) return;
    this.activeReelIndex = reelIdx;

    const lang = this.lang;
    const dict = I18N[lang];

    if (this.el.zoomWallBadge) {
      this.el.zoomWallBadge.textContent = this._wallFullLabel(reel.wall || 'back');
    }
    if (this.el.zoomFreshTime) {
      const rel = formatRelativeTime(reel.createdAt, lang);
      this.el.zoomFreshTime.textContent = `${dict.freshBadge} · ${rel}`;
    }
    if (this.el.zoomCatPill) {
      this.el.zoomCatPill.textContent = reel.category?.[lang] || '';
    }

    if (this.el.zoomMediaBox) {
      if (reel.video) {
        this.el.zoomMediaBox.innerHTML = `<video src="${reel.video}" poster="${reel.image || ''}" autoplay loop muted playsinline></video>`;
      } else {
        this.el.zoomMediaBox.innerHTML = `<img src="${reel.image}" alt="${reel.productName?.[lang] || ''}" />`;
      }
    }

    const liked = this.likedIds.has(reel.id);
    const saved = this.savedIds.has(reel.id);
    const comments = this.commentsByReel.get(reel.id) || [];

    this.el.likeBtn?.classList.toggle('is-active', liked);
    this.el.likeBtn?.classList.toggle('is-liked', liked);
    this.el.likeBtn?.setAttribute('aria-pressed', String(liked));
    if (this.el.likeCount) {
      this.el.likeCount.textContent = formatCompactCount((reel.likes || 0) + (liked ? 1 : 0));
    }
    if (this.el.commentCount) {
      this.el.commentCount.textContent = String(comments.length);
    }
    this.el.saveBtn?.classList.toggle('is-active', saved);
    this.el.saveBtn?.setAttribute('aria-pressed', String(saved));
    if (this.el.saveLabel) {
      this.el.saveLabel.textContent = saved ? dict.savedShort : dict.saveShort;
    }

    const variants = reel.variants || [{ id: 'default', label: { ar: 'قياسي', en: 'Standard' }, priceDelta: 0 }];
    const selectedVarId = this.selectedVariants.get(reel.id) || variants[0].id;
    const selectedVar = variants.find((v) => v.id === selectedVarId) || variants[0];
    const unitUsd = (reel.priceUsd || 0) + (selectedVar.priceDelta || 0);

    if (this.el.productStock) this.el.productStock.textContent = reel.stock?.[lang] || '';
    if (this.el.productName) this.el.productName.textContent = reel.productName?.[lang] || reel.title?.[lang] || '';
    if (this.el.productPrice) this.el.productPrice.textContent = formatPrice(unitUsd, lang);
    if (this.el.stageCaption) this.el.stageCaption.textContent = reel.caption?.[lang] || '';

    if (this.el.variantPills) {
      this.el.variantPills.innerHTML = '';
      variants.forEach((variant) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = `variant-pill ${variant.id === selectedVar.id ? 'is-selected' : ''}`;
        pill.textContent = variant.label[lang];
        pill.addEventListener('click', () => {
          this.selectedVariants.set(reel.id, variant.id);
          this.sound.playRatchetTick(0.06);
          this.renderZoomHUD(reelIdx);
        });
        this.el.variantPills.appendChild(pill);
      });
    }
  }

  openOverlay(name) {
    this.openModal = name;
    this.el.freshFeedModal?.classList.toggle('is-hidden', name !== 'fresh');
    this.el.indexModal?.classList.toggle('is-hidden', name !== 'index');
    this.el.commentsDrawer?.classList.toggle('is-hidden', name !== 'comments');
    this.el.bagDrawer?.classList.toggle('is-hidden', name !== 'bag');

    if (name === 'fresh') this.renderFreshFeed();
    if (name === 'index') this.renderIndex();
    if (name === 'comments') this.renderComments();
    if (name === 'bag') {
      this.orderConfirmed = false;
      this.renderBag();
    }
  }

  closeOverlay() {
    this.openModal = null;
    this.el.freshFeedModal?.classList.add('is-hidden');
    this.el.indexModal?.classList.add('is-hidden');
    this.el.commentsDrawer?.classList.add('is-hidden');
    this.el.bagDrawer?.classList.add('is-hidden');
  }

  _toggleLike() {
    const reel = this.reels[this.activeReelIndex];
    if (!reel) return;
    if (this.likedIds.has(reel.id)) {
      this.likedIds.delete(reel.id);
    } else {
      this.likedIds.add(reel.id);
      this.sound.playLike();
    }
    this.renderZoomHUD(this.activeReelIndex);
  }

  triggerDoubleTapLike(clientX, clientY) {
    const reel = this.reels[this.activeReelIndex];
    if (!reel) return;
    if (!this.likedIds.has(reel.id)) {
      this.likedIds.add(reel.id);
      this.renderZoomHUD(this.activeReelIndex);
    }
    this.sound.playLike();
    const burst = document.createElement('div');
    burst.className = 'heart-burst';
    burst.style.left = `${clientX}px`;
    burst.style.top = `${clientY}px`;
    burst.innerHTML = `<svg width="68" height="68" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 820);
  }

  _toggleSave() {
    const reel = this.reels[this.activeReelIndex];
    if (!reel) return;
    const dict = I18N[this.lang];
    if (this.savedIds.has(reel.id)) {
      this.savedIds.delete(reel.id);
      this.showToast(dict.unsavedToast);
    } else {
      this.savedIds.add(reel.id);
      this.sound.playLike();
      this.showToast(dict.savedToast);
    }
    this.renderZoomHUD(this.activeReelIndex);
  }

  async _shareActiveReel() {
    const reel = this.reels[this.activeReelIndex];
    if (!reel) return;
    const url = `${window.location.origin}${window.location.pathname}#${reel.id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // fallback silently
    }
    this.showToast(I18N[this.lang].linkCopiedToast);
  }

  _askItemOnWhatsApp() {
    const reel = this.reels[this.activeReelIndex];
    if (!reel) return;
    const lang = this.lang;
    const variants = reel.variants || [];
    const selectedVarId = this.selectedVariants.get(reel.id) || variants[0]?.id;
    const variant = variants.find((v) => v.id === selectedVarId) || variants[0];
    const unitUsd = (reel.priceUsd || 0) + (variant?.priceDelta || 0);
    const storeName = this.storeSettings?.[lang === 'ar' ? 'storeNameAr' : 'storeNameEn'] || 'Mic';
    const msg =
      lang === 'ar'
        ? `مرحباً، أستفسر عن منتج من بوتيك ${storeName}:\n• ${reel.title.ar} (${variant?.label?.ar || ''})\n• السعر: ${formatPrice(unitUsd, lang)}`
        : `Hi, I'm asking about an item from ${storeName}:\n• ${reel.title.en} (${variant?.label?.en || ''})\n• Price: ${formatPrice(unitUsd, lang)}`;
    const digits = (this.storeSettings?.whatsappNumber || '').replace(/[^\d]/g, '');
    const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/';
    window.open(`${base}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    this.showToast(I18N[lang].whatsappReadyToast);
  }

  _addReelToBag(reel, variantId = null) {
    if (!reel) return;
    const variants = reel.variants || [{ id: 'default', label: { ar: 'قياسي', en: 'Standard' }, priceDelta: 0 }];
    const vid = variantId || this.selectedVariants.get(reel.id) || variants[0].id;
    const key = `${reel.id}::${vid}`;
    const existing = this.bag.find((i) => i.key === key);
    if (existing) existing.qty += 1;
    else this.bag.push({ key, reelId: reel.id, variantId: vid, qty: 1 });
    this.sound.playBagAdd();
    this._updateBagBadge();
    this.renderBag();
    this.showToast(I18N[this.lang].addedToast);
  }

  _addActiveToBag() {
    this._addReelToBag(this.reels[this.activeReelIndex]);
  }

  _updateBagBadge() {
    const totalQty = this.bag.reduce((sum, item) => sum + item.qty, 0);
    if (!this.el.bagCountBadge) return;
    this.el.bagCountBadge.textContent = String(totalQty);
    this.el.bagCountBadge.classList.remove('is-pop');
    void this.el.bagCountBadge.offsetWidth;
    this.el.bagCountBadge.classList.add('is-pop');
  }

  _postComment(text) {
    const reel = this.reels[this.activeReelIndex];
    if (!reel) return;
    const list = this.commentsByReel.get(reel.id) || [];
    list.unshift({
      author: I18N[this.lang].youLabel,
      time: { ar: I18N.ar.justNow, en: I18N.en.justNow },
      text: { ar: text, en: text }
    });
    this.commentsByReel.set(reel.id, list);
    this.sound.playLike();
    this.renderComments();
    this.renderZoomHUD(this.activeReelIndex);
    this.showToast(I18N[this.lang].commentPostedToast);
  }

  renderFreshFeed() {
    if (!this.el.freshFeedList) return;
    const lang = this.lang;
    const dict = I18N[lang];
    const sorted = [...this.reels]
      .map((reel, idx) => ({ reel, idx }))
      .sort((a, b) => (b.reel.createdAt || 0) - (a.reel.createdAt || 0));

    this.el.freshFeedList.innerHTML = '';
    sorted.forEach(({ reel, idx }) => {
      const card = document.createElement('article');
      card.className = 'fresh-card';
      const rel = formatRelativeTime(reel.createdAt, lang);
      const wallLabel = this._wallFullLabel(reel.wall || 'back');
      const mediaHtml = reel.video
        ? `<video src="${reel.video}" poster="${reel.image || ''}" autoplay loop muted playsinline></video>`
        : `<img src="${reel.image}" alt="${reel.title?.[lang] || ''}" loading="lazy" />`;

      card.innerHTML = `
        <div class="fresh-card__media">
          ${mediaHtml}
          <span class="fresh-pill fresh-card__badge">
            <i class="brand-dot" aria-hidden="true"></i>
            <span>${dict.freshBadge} · ${rel}</span>
          </span>
        </div>
        <div class="fresh-card__body">
          <div class="fresh-card__head">
            <span class="cat-glass-pill">${wallLabel}</span>
            <strong class="fresh-card__price">${formatPrice(reel.priceUsd, lang)}</strong>
          </div>
          <h3 class="fresh-card__title">${reel.title?.[lang] || ''}</h3>
          <p class="fresh-card__caption">${reel.caption?.[lang] || ''}</p>
          <div class="fresh-card__actions">
            <button type="button" class="pill-btn pill-btn--focal" data-fresh-bag="1">${dict.addToBag}</button>
            <button type="button" class="pill-btn pill-btn--glass" data-fresh-locate="1">${dict.locateIn3d}</button>
          </div>
        </div>
      `;

      card.querySelector('[data-fresh-bag]').addEventListener('click', () => {
        this._addReelToBag(reel);
      });
      card.querySelector('[data-fresh-locate]').addEventListener('click', () => {
        this.closeOverlay();
        this.sound.playPeel(true);
        this.scene?.zoomToProduct(idx);
      });
      this.el.freshFeedList.appendChild(card);
    });
  }

  renderIndex() {
    if (!this.el.indexFilters || !this.el.indexGrid) return;
    const lang = this.lang;
    const dict = I18N[lang];
    const walls = [
      { key: 'all', label: dict.filterAll },
      { key: 'right', label: dict.wallRightFull },
      { key: 'back', label: dict.wallBackFull },
      { key: 'left', label: dict.wallLeftFull }
    ];

    this.el.indexFilters.innerHTML = '';
    walls.forEach((w) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `filter-pill ${this.activeFilter === w.key ? 'is-active' : ''}`;
      btn.textContent = w.label;
      btn.addEventListener('click', () => {
        this.activeFilter = w.key;
        this.renderIndex();
      });
      this.el.indexFilters.appendChild(btn);
    });

    const filtered = this.reels
      .map((reel, idx) => ({ reel, idx }))
      .filter(({ reel }) => this.activeFilter === 'all' || (reel.wall || 'back') === this.activeFilter);

    this.el.indexGrid.innerHTML = '';
    filtered.forEach(({ reel, idx }) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'index-card';
      card.innerHTML = `
        <img class="index-card__img" src="${reel.image}" alt="${reel.title?.[lang] || ''}" loading="lazy" />
        <div class="index-card__body">
          <div class="index-card__top">
            <span class="index-badge">${formatRelativeTime(reel.createdAt, lang)}</span>
            <span class="index-card__price">${formatPrice(reel.priceUsd, lang)}</span>
          </div>
          <h4 class="index-card__title">${reel.title?.[lang] || ''}</h4>
          <span class="index-card__cta">${dict.watchReelCta}</span>
        </div>
      `;
      card.addEventListener('click', () => {
        this.closeOverlay();
        this.sound.playPeel(true);
        this.scene?.zoomToProduct(idx);
      });
      this.el.indexGrid.appendChild(card);
    });
  }

  renderComments() {
    if (!this.el.commentsList) return;
    const reel = this.reels[this.activeReelIndex];
    if (!reel) return;
    const lang = this.lang;
    const list = this.commentsByReel.get(reel.id) || [];
    if (this.el.commentsReelLabel) {
      this.el.commentsReelLabel.textContent = reel.title?.[lang] || 'Mic';
    }
    this.el.commentsList.innerHTML = '';
    list.forEach((c) => {
      const item = document.createElement('div');
      item.className = 'comment-item';
      item.innerHTML = `
        <div class="comment-item__head">
          <strong></strong>
          <span></span>
        </div>
        <p class="comment-item__text"></p>
      `;
      item.querySelector('strong').textContent = c.author;
      item.querySelector('span').textContent = c.time?.[lang] || '';
      item.querySelector('.comment-item__text').textContent = c.text?.[lang] || '';
      this.el.commentsList.appendChild(item);
    });
  }

  async _submitOrder(channel = 'store') {
    if (this.bag.length === 0) return;
    const dict = I18N[this.lang];
    const lang = this.lang;

    const name = this.el.orderName?.value.trim() || '';
    const phone = this.el.orderPhone?.value.trim() || '';
    const address = this.el.orderAddress?.value.trim() || '';

    if (channel === 'store') {
      if (!name) {
        this.el.orderName?.focus();
        this.showToast(dict.orderMissingFields);
        return;
      }
      if (!phone) {
        this.el.orderPhone?.focus();
        this.showToast(dict.orderMissingFields);
        return;
      }
      if (!address) {
        this.el.orderAddress?.focus();
        this.showToast(dict.orderMissingFields);
        return;
      }
    }

    let totalUsd = 0;
    const items = this.bag.map((entry) => {
      const reel = this.reels.find((r) => r.id === entry.reelId);
      const variant = reel?.variants?.find((v) => v.id === entry.variantId) || reel?.variants?.[0];
      const unitUsd = (reel?.priceUsd || 0) + (variant?.priceDelta || 0);
      const lineUsd = unitUsd * entry.qty;
      totalUsd += lineUsd;
      return {
        reelId: entry.reelId,
        title: reel?.title || { ar: '', en: '' },
        variant: variant?.label || { ar: '', en: '' },
        qty: entry.qty,
        unitUsd,
        lineUsd
      };
    });

    if (channel === 'whatsapp') {
      const storeName = this.storeSettings?.[lang === 'ar' ? 'storeNameAr' : 'storeNameEn'] || 'Mic';
      const lines = [
        lang === 'ar' ? `مرحباً، أرغب في طلب من بوتيك ${storeName}:` : `Hello, I'd like to order from ${storeName}:`,
        '',
        ...items.map((i) => `• ${i.title[lang]} (${i.variant[lang]}) × ${i.qty} — ${formatPrice(i.lineUsd, lang)}`),
        '',
        `${dict.subtotalLabel}: ${formatPrice(totalUsd, lang)}`
      ];
      if (name || phone || address) {
        lines.push('');
        if (name) lines.push(`${dict.orderNameLabel}: ${name}`);
        if (phone) lines.push(`${dict.orderPhoneLabel}: ${phone}`);
        if (address) lines.push(`${dict.orderAddressLabel}: ${address}`);
      }
      if (name && phone && address && this.repository?.createOrder) {
        const saved = await this.repository.createOrder({
          customerName: name,
          customerPhone: phone,
          customerAddress: address,
          items,
          totalUsd,
          currency: this.storeSettings?.currency || 'EGP',
          channel: 'whatsapp'
        });
        this.lastOrderId = saved.id;
        window.dispatchEvent(new CustomEvent('dsabry:orders-updated'));
      }
      const digits = (this.storeSettings?.whatsappNumber || '').replace(/[^\d]/g, '');
      const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/';
      window.open(`${base}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
      this.sound.playBagAdd();
      this.showToast(dict.whatsappReadyToast);
      return;
    }

    let orderId = `MC-${String(Date.now()).slice(-6)}`;
    if (this.repository?.createOrder) {
      const saved = await this.repository.createOrder({
        id: orderId,
        customerName: name,
        customerPhone: phone,
        customerAddress: address,
        items,
        totalUsd,
        currency: this.storeSettings?.currency || 'EGP',
        channel: 'store'
      });
      orderId = saved.id;
      window.dispatchEvent(new CustomEvent('dsabry:orders-updated'));
    }

    this.lastOrderId = orderId;
    this.sound.playBagAdd();
    this.bag = [];
    if (this.el.orderName) this.el.orderName.value = '';
    if (this.el.orderPhone) this.el.orderPhone.value = '';
    if (this.el.orderAddress) this.el.orderAddress.value = '';
    this.orderConfirmed = true;
    this.renderBag();
    this._updateBagBadge();
  }

  renderBag() {
    if (!this.el.bagItems || !this.el.bagFooter) return;
    const lang = this.lang;
    const dict = I18N[lang];

    if (this.orderConfirmed) {
      const codeHtml = this.lastOrderId
        ? `<span class="order-confirm-code">${dict.orderSuccessCode}: <strong>${this.lastOrderId}</strong></span>`
        : '';
      this.el.bagItems.innerHTML = `
        <div class="bag-empty">
          <h4>${dict.orderSuccessTitle}</h4>
          ${codeHtml}
          <p>${dict.orderSuccessBody}</p>
          <button type="button" class="pill-btn pill-btn--subtle" id="continue-after-order">${dict.continueShopping}</button>
        </div>
      `;
      this.el.bagFooter.classList.add('is-hidden');
      document.getElementById('continue-after-order')?.addEventListener('click', () => {
        this.orderConfirmed = false;
        this.closeOverlay();
      });
      return;
    }

    if (this.bag.length === 0) {
      this.el.bagItems.innerHTML = `
        <div class="bag-empty">
          <h4>${dict.bagEmptyTitle}</h4>
          <p>${dict.bagEmptyBody}</p>
        </div>
      `;
      this.el.bagFooter.classList.add('is-hidden');
      return;
    }

    this.el.bagFooter.classList.remove('is-hidden');
    this.el.bagItems.innerHTML = '';
    let totalUsd = 0;

    this.bag.forEach((entry) => {
      const reel = this.reels.find((r) => r.id === entry.reelId);
      if (!reel) return;
      const variant = reel.variants?.find((v) => v.id === entry.variantId) || reel.variants?.[0];
      const unitUsd = (reel.priceUsd || 0) + (variant?.priceDelta || 0);
      totalUsd += unitUsd * entry.qty;

      const row = document.createElement('div');
      row.className = 'bag-item';
      row.innerHTML = `
        <img class="bag-item__thumb" src="${reel.image}" alt="${reel.productName?.[lang] || ''}" />
        <div class="bag-item__info">
          <div>
            <div class="bag-item__title">${reel.title?.[lang] || ''}</div>
            <div class="bag-item__variant">${variant?.label?.[lang] || ''}</div>
          </div>
          <div class="bag-item__bottom">
            <span class="text-focal">${formatPrice(unitUsd * entry.qty, lang)}</span>
            <div class="qty-control">
              <button type="button" data-qty-delta="-1" aria-label="Decrease">−</button>
              <span>${entry.qty}</span>
              <button type="button" data-qty-delta="1" aria-label="Increase">+</button>
            </div>
          </div>
        </div>
      `;

      row.querySelector('[data-qty-delta="-1"]').addEventListener('click', () => {
        entry.qty -= 1;
        if (entry.qty <= 0) this.bag = this.bag.filter((i) => i.key !== entry.key);
        this._updateBagBadge();
        this.renderBag();
      });
      row.querySelector('[data-qty-delta="1"]').addEventListener('click', () => {
        entry.qty += 1;
        this._updateBagBadge();
        this.renderBag();
      });
      this.el.bagItems.appendChild(row);
    });

    if (this.el.bagSubtotal) this.el.bagSubtotal.textContent = formatPrice(totalUsd, lang);
  }

  showToast(message) {
    if (!this.el.toast) return;
    this.el.toast.textContent = message;
    this.el.toast.classList.add('is-shown');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.el.toast.classList.remove('is-shown');
    }, 2600);
  }
}
