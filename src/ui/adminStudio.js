import {
  formatPrice,
  getActiveCurrency,
  getCurrencyLabel,
  fromUsdToDisplay,
  toUsdFromDisplay
} from '../data/i18n.js';
import wallRightImg from '../assets/wall-right.jpg?inline';
import wallBackImg from '../assets/wall-back.jpg?inline';
import wallLeftImg from '../assets/wall-left.jpg?inline';

const CATEGORIES = [
  { key: 'jewelry', ar: 'سلاسل وإكسسوارات', en: 'Jewelry' },
  { key: 'mugs', ar: 'مجات وزمزميات', en: 'Mugs' },
  { key: 'eyewear', ar: 'نظارات شمس', en: 'Sunglasses' },
  { key: 'wallets', ar: 'محافظ وكلتش', en: 'Wallets' },
  { key: 'watches', ar: 'ساعات', en: 'Watches' },
  { key: 'hair', ar: 'توك وميداليات', en: 'Hair & Charms' },
  { key: 'caps', ar: 'كابات وشتوي', en: 'Caps & Winter' },
  { key: 'general', ar: 'عام / عروض', en: 'General / Deals' }
];

const WALLS = [
  { key: 'right', ar: 'اليمين: سلاسل ومجات', en: 'Right: Jewelry & Mugs', img: wallRightImg },
  { key: 'back', ar: 'الوش: نظارات ومحافظ', en: 'Back: Shades & Wallets', img: wallBackImg },
  { key: 'left', ar: 'الشمال: توك وكابات', en: 'Left: Bows & Caps', img: wallLeftImg }
];

const ADMIN_COPY = {
  ar: {
    lockBadge: 'بوابة المالك الخاصة · غير مرئية للزوار',
    lockTitle: 'Mic Studio',
    lockSubtitle: 'أدخل رمز المرور لإضافة منتجات أو عروض جديدة مباشرة على جدران محلك ثلاثية الأبعاد.',
    passcodePlaceholder: 'أدخل رمز المالك السري...',
    unlockBtn: 'فتح لوحة التحكم',
    wrongPass: 'رمز المرور غير صحيح، حاول مرة أخرى.',
    backStore: 'العودة للمحل',

    studioTitle: 'Mic Studio · استوديو المالك',
    studioSub: 'ارفع صورة أو فيديو واختار مكانه على جدار المحل — يظهر لكل الزوار فوراً',
    tabCompose: 'نشر جديد +',
    tabManage: 'المنتجات',
    tabOrders: 'الطلبات',
    tabSettings: 'الإعدادات',
    lockExitBtn: 'قفل وخروج',

    dropTitle: 'اضغط أو اسحب صورة أو فيديو ريلز (9:16)',
    dropSub: 'يدعم الصور (JPG, PNG, WebP) وفيديوهات الريلز (MP4, WebM)',
    changeMedia: 'تغيير الصورة أو الفيديو',
    fieldWall: 'اختار جدار المحل واضغط على مكان المنتج على الرف',
    fieldWallHint: 'المس أي نقطة على صورة الجدار لتحديد مكان الزوم ثلاثي الأبعاد',
    fieldTitle: 'اسم المنتج أو العرض',
    fieldTitlePh: 'مثال: سلسلة أدوار ستانلس — جديد',
    fieldPrice: 'السعر',
    fieldCategory: 'القسم',
    fieldCaption: 'وصف قصير (مثل بوست فيسبوك)',
    fieldCaptionPh: 'اكتب وصفاً سريعاً وجذاباً للمنتج أو العرض...',
    fieldVariants: 'الخيارات / الألوان (افصل بفاصلة)',
    fieldVariantsPh: 'دهبي، فضي',
    fieldStock: 'حالة التوفر',
    fieldStockPh: 'وصل حديثاً · متوفر الآن',
    publishBtn: 'نشر على المحل الآن ✦',
    saveEditBtn: 'حفظ التعديلات ✦',
    cancelEditBtn: 'إلغاء التعديل',
    previewLabel: 'معاينة حية قبل النشر',
    mediaRequired: 'اختر صورة أو فيديو ريلز أولًا قبل النشر.',
    titleRequired: 'اكتب اسم المنتج أو العرض أولًا.',
    publishedToast: 'تم النشر بنجاح! ظهر المنتج في مكانه على الجدار 3D ✦',
    updatedToast: 'تم تحديث المنتج بنجاح ✦',
    deletedToast: 'تم حذف المنتج من المحل',

    viewIn3d: 'زوم على الجدار',
    editBtn: 'تعديل',
    deleteBtn: 'حذف',
    videoBadge: 'فيديو ريلز',
    imageBadge: 'صورة منتج',

    ordersEmptyTitle: 'لا توجد طلبات واردة بعد',
    ordersEmptySub: 'أي طلب يرسله الزائر من نموذج الطلب السريع سيظهر هنا فوراً.',
    statusNew: 'جديد',
    statusContacted: 'تم التواصل',
    statusDelivered: 'تم التوصيل',
    whatsappReplyBtn: 'رد واتساب',
    channelStore: 'طلب مباشر',
    channelWhatsapp: 'واتساب',
    orderUpdatedToast: 'تم تحديث حالة الطلب',
    orderDeletedToast: 'تم حذف الطلب',

    settingsStoreAr: 'اسم المتجر (عربي)',
    settingsStoreEn: 'اسم المتجر (إنجليزي)',
    settingsHandle: 'حساب المتجر الرسمي',
    settingsNewPin: 'تغيير رمز المالك السري (اختياري)',
    settingsNewPinPh: 'اتركه فارغًا للإبقاء على الرمز الحالي',
    settingsCurrency: 'العملة الأساسية للمتجر',
    settingsWhatsapp: 'رقم الواتساب لاستقبال الطلبات',
    settingsWhatsappPh: '2010xxxxxxxx (بدون +)',
    currencyEgp: 'الجنيه المصري (ج.م / EGP)',
    currencySar: 'الريال السعودي (ر.س / SAR)',
    currencyUsd: 'الدولار الأمريكي ($ / USD)',
    saveSettingsBtn: 'حفظ الإعدادات',
    settingsSavedToast: 'تم حفظ إعدادات المتجر والأمان',
    exportJsonBtn: 'تصدير نسخة احتياطية (JSON)',
    resetDemoBtn: 'استعادة المنتجات الافتراضية',
    accessTip: 'رابطك السري الخاص: أضف #studio في نهاية رابط الموقع أو اضغط Ctrl+Shift+M.'
  },
  en: {
    lockBadge: 'Private Owner Gate · Hidden from Shoppers',
    lockTitle: 'Mic Studio',
    lockSubtitle: 'Enter your private passcode to post products, photos & reels straight onto the 3D boutique walls.',
    passcodePlaceholder: 'Enter private owner passcode...',
    unlockBtn: 'Unlock Studio',
    wrongPass: 'Incorrect passcode. Please try again.',
    backStore: 'Back to Boutique',

    studioTitle: 'Mic Studio · Owner',
    studioSub: 'Post a photo or reel and tap where it sits on your 3D store wall',
    tabCompose: 'New Post +',
    tabManage: 'Products',
    tabOrders: 'Orders',
    tabSettings: 'Settings',
    lockExitBtn: 'Lock & Exit',

    dropTitle: 'Tap or drop a Photo or 9:16 Reel Video',
    dropSub: 'Supports images (JPG, PNG, WebP) and vertical reels (MP4, WebM)',
    changeMedia: 'Replace media',
    fieldWall: 'Choose Store Wall & Tap Exact Shelf Position',
    fieldWallHint: 'Tap anywhere on the wall image to place the 3D zoom pin',
    fieldTitle: 'Product or Offer Title',
    fieldTitlePh: 'e.g. Layered Gold Necklace — New Drop',
    fieldPrice: 'Price',
    fieldCategory: 'Category',
    fieldCaption: 'Short Caption (Facebook / IG style)',
    fieldCaptionPh: 'Write a quick, compelling caption for shoppers...',
    fieldVariants: 'Options / Colors (comma-separated)',
    fieldVariantsPh: 'Gold, Silver',
    fieldStock: 'Availability Badge',
    fieldStockPh: 'Just Arrived · In Stock',
    publishBtn: 'Publish to Boutique ✦',
    saveEditBtn: 'Save Changes ✦',
    cancelEditBtn: 'Cancel Edit',
    previewLabel: 'Live Preview',
    mediaRequired: 'Please select a photo or reel video before publishing.',
    titleRequired: 'Please enter a product title.',
    publishedToast: 'Published live! Your new item is pinned on the 3D wall ✦',
    updatedToast: 'Product updated live ✦',
    deletedToast: 'Removed from boutique',

    viewIn3d: 'Zoom on Wall',
    editBtn: 'Edit',
    deleteBtn: 'Delete',
    videoBadge: 'VIDEO REEL',
    imageBadge: 'PHOTO',

    ordersEmptyTitle: 'No incoming orders yet',
    ordersEmptySub: 'Orders placed from the Quick Order sheet will appear here immediately.',
    statusNew: 'New',
    statusContacted: 'Contacted',
    statusDelivered: 'Delivered',
    whatsappReplyBtn: 'WhatsApp Reply',
    channelStore: 'Direct Order',
    channelWhatsapp: 'WhatsApp',
    orderUpdatedToast: 'Order status updated',
    orderDeletedToast: 'Order deleted',

    settingsStoreAr: 'Store Name (Arabic)',
    settingsStoreEn: 'Store Name (English)',
    settingsHandle: 'Official Store Handle',
    settingsNewPin: 'Change Private Passcode (optional)',
    settingsNewPinPh: 'Leave blank to keep current passcode',
    settingsCurrency: 'Default Store Currency',
    settingsWhatsapp: 'WhatsApp Order Number',
    settingsWhatsappPh: '2010xxxxxxxx (digits only)',
    currencyEgp: 'Egyptian Pound (EGP / ج.م)',
    currencySar: 'Saudi Riyal (SAR / ر.س)',
    currencyUsd: 'US Dollar (USD / $)',
    saveSettingsBtn: 'Save Settings',
    settingsSavedToast: 'Store & security settings saved',
    exportJsonBtn: 'Export Catalog Backup (JSON)',
    resetDemoBtn: 'Restore Default Demo Catalog',
    accessTip: 'Your private route: append #studio to the URL or press Ctrl+Shift+M.'
  }
};

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:20';
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Extracts a crisp first-frame poster DataURL & duration from an uploaded video file.
 */
function inspectVideoFile(file) {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(file);
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = url;

    const finish = (durationSec = 20, poster = null) => {
      resolve({ durationSec, duration: formatDuration(durationSec), poster, previewUrl: url });
    };

    video.onloadeddata = () => {
      const dur = Math.max(5, Math.round(video.duration || 20));
      try {
        video.currentTime = Math.min(0.25, dur / 4);
      } catch {
        finish(dur, null);
      }
    };

    video.onseeked = () => {
      try {
        const canvas = document.createElement('canvas');
        const targetW = 480;
        const ratio = (video.videoHeight || 854) / (video.videoWidth || 480);
        canvas.width = targetW;
        canvas.height = Math.round(targetW * ratio);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const poster = canvas.toDataURL('image/jpeg', 0.82);
        finish(Math.max(5, Math.round(video.duration || 20)), poster);
      } catch {
        finish(Math.max(5, Math.round(video.duration || 20)), null);
      }
    };

    video.onerror = () => finish(20, null);
  });
}

export class AdminStudio {
  constructor({ repository, ui, scene, sound }) {
    this.repo = repository;
    this.ui = ui;
    this.scene = scene;
    this.sound = sound;

    this.isOpen = false;
    this.unlocked = false;
    this.activeTab = 'compose';
    this.editingReelId = null;

    // Pending uploaded media in composer
    this.pendingFile = null;
    this.pendingPreviewUrl = null;
    this.pendingKind = null; // 'image' | 'video'
    this.pendingPoster = null;
    this.pendingDuration = '0:20';
    this.pendingDurationSec = 20;
    this.selectedCategory = 'jewelry';
    this.selectedWall = 'back';
    this.pinU = 0.5;
    this.pinV = 0.58;

    this.settings = null;
    this.orders = [];
    this._mountRoot();
    this._bindGlobalAccess();
  }

  _mountRoot() {
    this.root = document.createElement('div');
    this.root.id = 'owner-studio-overlay';
    this.root.className = 'studio-overlay is-hidden';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-modal', 'true');
    document.body.appendChild(this.root);
  }

  _bindGlobalAccess() {
    // Private route detection: #studio or ?studio=1
    const checkRoute = () => {
      const hash = window.location.hash.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      if (hash === '#studio' || hash === '#admin' || params.get('studio') === '1') {
        this.open();
      }
    };

    window.addEventListener('hashchange', checkRoute);
    window.addEventListener('dsabry:orders-updated', async () => {
      this.orders = await this.repo.loadOrders();
      if (this.isOpen && this.unlocked) this.render();
    });

    // Private secret keyboard shortcut: Ctrl+Shift+M or Alt+Shift+M
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey || e.altKey) && e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        if (this.isOpen) this.close();
        else this.open();
      }
    });

    // Check initial route cleanly on startup
    setTimeout(checkRoute, 80);
  }

  async open() {
    const [settings, orders] = await Promise.all([
      this.repo.loadSettings(),
      this.repo.loadOrders()
    ]);
    this.settings = settings;
    this.orders = orders;
    this.isOpen = true;
    this.root.classList.remove('is-hidden');
    this.render();
  }

  close() {
    this.isOpen = false;
    this.root.classList.add('is-hidden');
    if (window.location.hash === '#studio' || window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  lockAndClose() {
    this.unlocked = false;
    this.close();
  }

  get copy() {
    return ADMIN_COPY[this.ui.lang] || ADMIN_COPY.ar;
  }

  render() {
    if (!this.isOpen) return;
    if (!this.unlocked) {
      this._renderLockScreen();
    } else {
      this._renderDashboard();
    }
  }

  _renderLockScreen() {
    const t = this.copy;
    this.root.innerHTML = `
      <div class="studio-lock-wrap">
        <div class="studio-lock-card">
          <span class="studio-lock-badge">🔒 ${t.lockBadge}</span>
          <h2 class="studio-lock-title">${t.lockTitle}</h2>
          <p class="studio-lock-sub">${t.lockSubtitle}</p>
          <form id="studio-unlock-form" class="studio-lock-form">
            <input
              id="studio-passcode-input"
              class="studio-input"
              type="password"
              inputmode="numeric"
              autocomplete="current-password"
              placeholder="${t.passcodePlaceholder}"
              required
            />
            <p id="studio-lock-error" class="studio-error is-hidden">${t.wrongPass}</p>
            <button type="submit" class="pill-btn pill-btn--focal studio-full-btn">${t.unlockBtn}</button>
          </form>
          <button type="button" id="studio-back-store" class="pill-btn pill-btn--subtle">${t.backStore}</button>
        </div>
      </div>
    `;

    const input = this.root.querySelector('#studio-passcode-input');
    const errEl = this.root.querySelector('#studio-lock-error');
    const form = this.root.querySelector('#studio-unlock-form');
    const backBtn = this.root.querySelector('#studio-back-store');

    setTimeout(() => input?.focus(), 60);

    backBtn.addEventListener('click', () => this.close());
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = input.value.trim();
      const expected = this.settings?.ownerPasscode || '2026';
      if (entered === expected) {
        this.unlocked = true;
        this.sound.playLike();
        this.render();
      } else {
        errEl.classList.remove('is-hidden');
        input.select();
      }
    });
  }

  _renderDashboard() {
    const t = this.copy;
    const lang = this.ui.lang;
    const reelsCount = this.ui.reels.length;
    const ordersCount = this.orders?.length || 0;
    const hasNewOrders = (this.orders || []).some((o) => o.status === 'new');

    this.root.innerHTML = `
      <div class="studio-shell">
        <header class="studio-header">
          <div>
            <p class="eyebrow">✦ ${t.studioTitle}</p>
            <h2 class="studio-heading">${t.studioSub}</h2>
          </div>
          <div class="studio-header__actions">
            <button type="button" id="studio-lang-btn" class="pill-btn pill-btn--subtle">${lang === 'ar' ? 'EN' : 'عربي'}</button>
            <button type="button" id="studio-close-btn" class="pill-btn pill-btn--subtle">${t.backStore}</button>
            <button type="button" id="studio-lock-btn" class="pill-btn pill-btn--ghost">${t.lockExitBtn}</button>
          </div>
        </header>

        <nav class="studio-tabs" role="tablist">
          <button type="button" class="studio-tab ${this.activeTab === 'compose' ? 'is-active' : ''}" data-studio-tab="compose">
            ${t.tabCompose}
          </button>
          <button type="button" class="studio-tab ${this.activeTab === 'manage' ? 'is-active' : ''}" data-studio-tab="manage">
            ${t.tabManage} <span class="studio-tab-count">${reelsCount}</span>
          </button>
          <button type="button" class="studio-tab ${this.activeTab === 'orders' ? 'is-active' : ''}" data-studio-tab="orders">
            ${t.tabOrders} <span class="studio-tab-count">${ordersCount}</span>
            ${hasNewOrders ? '<span class="studio-tab-dot" aria-label="New orders"></span>' : ''}
          </button>
          <button type="button" class="studio-tab ${this.activeTab === 'settings' ? 'is-active' : ''}" data-studio-tab="settings">
            ${t.tabSettings}
          </button>
        </nav>

        <div id="studio-body" class="studio-body"></div>
      </div>
    `;

    this.root.querySelector('#studio-lang-btn').addEventListener('click', () => {
      this.ui.toggleLanguage();
      this.render();
    });
    this.root.querySelector('#studio-close-btn').addEventListener('click', () => this.close());
    this.root.querySelector('#studio-lock-btn').addEventListener('click', () => this.lockAndClose());

    this.root.querySelectorAll('[data-studio-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.studioTab;
        if (this.activeTab !== 'compose') this._clearComposer();
        this.render();
      });
    });

    const body = this.root.querySelector('#studio-body');
    if (this.activeTab === 'compose') this._renderComposer(body);
    if (this.activeTab === 'manage') this._renderManage(body);
    if (this.activeTab === 'orders') this._renderOrders(body);
    if (this.activeTab === 'settings') this._renderSettings(body);
  }

  _clearComposer() {
    this.editingReelId = null;
    this.pendingFile = null;
    this.pendingPreviewUrl = null;
    this.pendingKind = null;
    this.pendingPoster = null;
    this.pendingDuration = '0:20';
    this.pendingDurationSec = 20;
    this.selectedCategory = 'jewelry';
    this.selectedWall = 'back';
    this.pinU = 0.5;
    this.pinV = 0.58;
  }

  _renderComposer(container) {
    const t = this.copy;
    const lang = this.ui.lang;
    const editingReel = this.editingReelId
      ? this.ui.reels.find((r) => r.id === this.editingReelId)
      : null;

    if (editingReel && !this.pendingPreviewUrl) {
      this.selectedCategory = editingReel.categoryKey || 'jewelry';
      this.selectedWall = editingReel.wall || 'back';
      this.pinU = typeof editingReel.wallU === 'number' ? editingReel.wallU : 0.5;
      this.pinV = typeof editingReel.wallV === 'number' ? editingReel.wallV : 0.58;
    }

    const activeCurrency = this.settings?.currency || getActiveCurrency();
    const curLabel = getCurrencyLabel(lang, activeCurrency);
    const defaultPrice = editingReel
      ? fromUsdToDisplay(editingReel.priceUsd, activeCurrency)
      : fromUsdToDisplay(6, activeCurrency);

    const defaultVariants = editingReel
      ? editingReel.variants.map((v) => v.label[lang]).join('، ')
      : lang === 'ar'
        ? 'الإصدار القياسي، الإصدار الخاص'
        : 'Standard, Collector Edition';

    const previewMediaUrl = this.pendingPreviewUrl || editingReel?.video || editingReel?.image || '';
    const previewIsVideo = this.pendingKind === 'video' || Boolean(!this.pendingKind && editingReel?.video);

    container.innerHTML = `
      <div class="composer-layout">
        <form id="composer-form" class="composer-form">
          <!-- Social-style Drag & Drop Media Picker -->
          <label id="media-dropzone" class="media-dropzone ${previewMediaUrl ? 'has-media' : ''}">
            <input id="media-file-input" type="file" accept="image/*,video/mp4,video/webm,video/quicktime" hidden />
            <div class="media-dropzone__icon" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                <rect x="3" y="3" width="18" height="18" rx="4"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
            </div>
            <strong>${previewMediaUrl ? t.changeMedia : t.dropTitle}</strong>
            <span>${t.dropSub}</span>
          </label>

          <div class="studio-grid-2">
            <label class="studio-field">
              <span>${t.fieldTitle}</span>
              <input id="post-title" class="studio-input" type="text" maxlength="60" placeholder="${t.fieldTitlePh}" value="${editingReel ? editingReel.title[lang] : ''}" required />
            </label>

            <label class="studio-field">
              <span>${t.fieldPrice} (${curLabel})</span>
              <input id="post-price" class="studio-input" type="number" min="1" step="1" value="${defaultPrice}" required />
            </label>
          </div>

          <div class="studio-field">
            <span>${t.fieldCategory}</span>
            <div id="composer-cats" class="filter-strip">
              ${CATEGORIES.map(
                (cat) => `
                  <button type="button" class="filter-pill ${this.selectedCategory === cat.key ? 'is-active' : ''}" data-cat-pick="${cat.key}">
                    ${cat[lang]}
                  </button>
                `
              ).join('')}
            </div>
          </div>

          <div class="studio-field">
            <span>${t.fieldWall}</span>
            <div class="filter-strip" id="composer-walls">
              ${WALLS.map(
                (w) => `
                  <button type="button" class="filter-pill ${this.selectedWall === w.key ? 'is-active' : ''}" data-wall-pick="${w.key}">
                    ${w[lang]}
                  </button>
                `
              ).join('')}
            </div>
            <div id="wall-pin-picker" class="wall-pin-picker" role="application" aria-label="${t.fieldWallHint}">
              <img id="wall-pin-img" src="${(WALLS.find((w) => w.key === this.selectedWall) || WALLS[1]).img}" alt="" draggable="false" />
              <div id="wall-pin-marker" class="wall-pin-marker" style="left:${(this.pinU * 100).toFixed(1)}%; top:${((1 - this.pinV) * 100).toFixed(1)}%;">
                <span>✦</span>
              </div>
              <span class="wall-pin-hint">${t.fieldWallHint}</span>
            </div>
          </div>

          <label class="studio-field">
            <span>${t.fieldCaption}</span>
            <textarea id="post-caption" class="studio-textarea" rows="3" maxlength="220" placeholder="${t.fieldCaptionPh}">${editingReel ? editingReel.caption[lang] : ''}</textarea>
          </label>

          <div class="studio-grid-2">
            <label class="studio-field">
              <span>${t.fieldVariants}</span>
              <input id="post-variants" class="studio-input" type="text" placeholder="${t.fieldVariantsPh}" value="${defaultVariants}" />
            </label>

            <label class="studio-field">
              <span>${t.fieldStock}</span>
              <input id="post-stock" class="studio-input" type="text" placeholder="${t.fieldStockPh}" value="${editingReel ? editingReel.stock[lang] : t.fieldStockPh}" />
            </label>
          </div>

          <p id="composer-error" class="studio-error is-hidden"></p>

          <div class="composer-actions">
            <button type="submit" id="composer-submit-btn" class="pill-btn pill-btn--focal">
              ${editingReel ? t.saveEditBtn : t.publishBtn}
            </button>
            ${
              editingReel
                ? `<button type="button" id="composer-cancel-btn" class="pill-btn pill-btn--subtle">${t.cancelEditBtn}</button>`
                : ''
            }
          </div>
        </form>

        <!-- Live 9:16 Phone Reel Preview -->
        <aside class="composer-preview-col">
          <span class="eyebrow">${t.previewLabel}</span>
          <div class="reel-phone-frame">
            <div id="live-preview-media" class="reel-phone-media">
              ${
                previewMediaUrl
                  ? previewIsVideo
                    ? `<video src="${previewMediaUrl}" autoplay loop muted playsinline></video>`
                    : `<img src="${previewMediaUrl}" alt="Preview" />`
                  : `<div class="reel-phone-empty" dir="ltr">9 : 16</div>`
              }
            </div>
            <div class="reel-phone-overlay">
              <div class="reel-phone-top">
                <span class="index-badge" id="preview-cat-badge">${CATEGORIES.find((c) => c.key === this.selectedCategory)?.[lang] || ''}</span>
                <span class="index-badge" id="preview-dur-badge">${previewIsVideo ? `▶ ${this.pendingDuration}` : '✦ REEL'}</span>
              </div>
              <div class="reel-phone-bottom">
                <span class="reel-phone-handle">${this.settings?.creatorHandle || '@mic.store'} ✦</span>
                <h4 id="preview-title-text">${editingReel ? editingReel.title[lang] : t.fieldTitlePh}</h4>
                <p id="preview-caption-text">${editingReel ? editingReel.caption[lang] : t.fieldCaptionPh}</p>
                <div class="reel-phone-shop">
                  <strong id="preview-price-text">${formatPrice(toUsdFromDisplay(defaultPrice, activeCurrency), lang, activeCurrency)}</strong>
                  <span class="reel-phone-cta">${lang === 'ar' ? 'أضف للحقيبة' : 'Add to Bag'}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    `;

    const fileInput = container.querySelector('#media-file-input');
    const dropzone = container.querySelector('#media-dropzone');
    const titleInput = container.querySelector('#post-title');
    const priceInput = container.querySelector('#post-price');
    const captionInput = container.querySelector('#post-caption');
    const variantsInput = container.querySelector('#post-variants');
    const stockInput = container.querySelector('#post-stock');
    const errorEl = container.querySelector('#composer-error');

    const updateLivePreviewText = () => {
      const pTitle = container.querySelector('#preview-title-text');
      const pCap = container.querySelector('#preview-caption-text');
      const pPrice = container.querySelector('#preview-price-text');
      const pCat = container.querySelector('#preview-cat-badge');

      pTitle.textContent = titleInput.value.trim() || t.fieldTitlePh;
      pCap.textContent = captionInput.value.trim() || t.fieldCaptionPh;
      const numVal = Math.max(1, Number(priceInput.value) || 0);
      const usdVal = toUsdFromDisplay(numVal, activeCurrency);
      pPrice.textContent = formatPrice(usdVal, lang, activeCurrency);
      pCat.textContent = CATEGORIES.find((c) => c.key === this.selectedCategory)?.[lang] || '';
    };

    titleInput.addEventListener('input', updateLivePreviewText);
    priceInput.addEventListener('input', updateLivePreviewText);
    captionInput.addEventListener('input', updateLivePreviewText);

    container.querySelectorAll('[data-cat-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedCategory = btn.dataset.catPick;
        container.querySelectorAll('[data-cat-pick]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        updateLivePreviewText();
      });
    });

    const wallImg = container.querySelector('#wall-pin-img');
    const wallMarker = container.querySelector('#wall-pin-marker');
    const wallPicker = container.querySelector('#wall-pin-picker');

    container.querySelectorAll('[data-wall-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedWall = btn.dataset.wallPick;
        container.querySelectorAll('[data-wall-pick]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const wallObj = WALLS.find((w) => w.key === this.selectedWall) || WALLS[1];
        if (wallImg) wallImg.src = wallObj.img;
        this.sound.playRatchetTick(0.05);
      });
    });

    wallPicker?.addEventListener('click', (e) => {
      const rect = wallPicker.getBoundingClientRect();
      const nx = Math.max(0.06, Math.min(0.94, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0.08, Math.min(0.92, (e.clientY - rect.top) / rect.height));
      this.pinU = Number(nx.toFixed(3));
      this.pinV = Number((1 - ny).toFixed(3));
      if (wallMarker) {
        wallMarker.style.left = `${(this.pinU * 100).toFixed(1)}%`;
        wallMarker.style.top = `${((1 - this.pinV) * 100).toFixed(1)}%`;
      }
      this.sound.playRatchetTick(0.05);
    });

    const handlePickedFile = async (file) => {
      if (!file) return;
      this.pendingFile = file;
      const isVideo = file.type.startsWith('video/');
      this.pendingKind = isVideo ? 'video' : 'image';

      if (isVideo) {
        const meta = await inspectVideoFile(file);
        this.pendingPreviewUrl = meta.previewUrl;
        this.pendingPoster = meta.poster;
        this.pendingDuration = meta.duration;
        this.pendingDurationSec = meta.durationSec;
      } else {
        this.pendingPreviewUrl = URL.createObjectURL(file);
        this.pendingPoster = null;
        this.pendingDuration = '0:20';
        this.pendingDurationSec = 20;
      }

      const mediaBox = container.querySelector('#live-preview-media');
      mediaBox.innerHTML = isVideo
        ? `<video src="${this.pendingPreviewUrl}" autoplay loop muted playsinline></video>`
        : `<img src="${this.pendingPreviewUrl}" alt="Preview" />`;
      container.querySelector('#preview-dur-badge').textContent = isVideo
        ? `▶ ${this.pendingDuration}`
        : '✦ REEL';
      dropzone.classList.add('has-media');
      dropzone.querySelector('strong').textContent = `${t.changeMedia} (${file.name})`;
      errorEl.classList.add('is-hidden');
    };

    fileInput.addEventListener('change', (e) => handlePickedFile(e.target.files?.[0]));

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
      handlePickedFile(e.dataTransfer?.files?.[0]);
    });

    container.querySelector('#composer-cancel-btn')?.addEventListener('click', () => {
      this._clearComposer();
      this.activeTab = 'manage';
      this.render();
    });

    container.querySelector('#composer-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const titleText = titleInput.value.trim();
      if (!titleText) {
        errorEl.textContent = t.titleRequired;
        errorEl.classList.remove('is-hidden');
        return;
      }
      if (!editingReel && !this.pendingFile) {
        errorEl.textContent = t.mediaRequired;
        errorEl.classList.remove('is-hidden');
        return;
      }

      const rawPrice = Math.max(1, Number(priceInput.value) || 100);
      const priceUsd = toUsdFromDisplay(rawPrice, activeCurrency);
      const catObj = CATEGORIES.find((c) => c.key === this.selectedCategory) || CATEGORIES[0];
      const captionText = captionInput.value.trim() || titleText;
      const stockText = stockInput.value.trim() || t.fieldStockPh;

      const rawVariants = variantsInput.value
        .split(/[,،]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const variants = (rawVariants.length > 0 ? rawVariants : [lang === 'ar' ? 'الإصدار القياسي' : 'Standard']).map(
        (label, idx) => ({
          id: `opt-${idx + 1}`,
          label: { ar: label, en: label },
          priceDelta: 0
        })
      );

      const handle = this.settings?.creatorHandle || '@mic.store';
      const initials = handle.replace('@', '').slice(0, 2).toUpperCase() || 'MC';
      const shortPin = titleText.split(/\s+/).slice(0, 2).join(' ');

      const newRecord = editingReel
        ? {
            ...editingReel,
            categoryKey: catObj.key,
            category: { ar: catObj.ar, en: catObj.en },
            wall: this.selectedWall,
            wallU: this.pinU,
            wallV: this.pinV,
            pinLabel: { ...(editingReel.pinLabel || {}), [lang]: shortPin },
            priceUsd,
            duration: this.pendingFile ? this.pendingDuration : editingReel.duration,
            durationSec: this.pendingFile ? this.pendingDurationSec : editingReel.durationSec,
            title: { ...editingReel.title, [lang]: titleText },
            productName: { ...editingReel.productName, [lang]: titleText },
            caption: { ...editingReel.caption, [lang]: captionText },
            stock: { ...editingReel.stock, [lang]: stockText },
            variants
          }
        : {
            id: `drop-${Date.now()}`,
            sortOrder: -Date.now(), // Pin newest post straight to the top!
            createdAt: Date.now(),
            categoryKey: catObj.key,
            wall: this.selectedWall,
            wallU: this.pinU,
            wallV: this.pinV,
            pinLabel: { ar: shortPin, en: shortPin },
            image: './media/products/sunglasses.jpg',
            video: null,
            duration: this.pendingDuration,
            durationSec: this.pendingDurationSec,
            accentHex: '#FA1A92',
            accentRgb: [0.98, 0.102, 0.573],
            priceUsd,
            likes: 1,
            reposts: 0,
            creator: {
              handle,
              initials,
              role: {
                ar: this.settings?.creatorRoleAr || 'بوتيك Mic الرسمي',
                en: this.settings?.creatorRoleEn || 'Official Mic Boutique'
              }
            },
            category: { ar: catObj.ar, en: catObj.en },
            title: { ar: titleText, en: titleText },
            productName: { ar: titleText, en: titleText },
            stock: { ar: stockText, en: stockText },
            caption: { ar: captionText, en: captionText },
            tags: {
              ar: [`#${catObj.ar.replace(/\s+/g, '_')}`, '#وصل_حديثاً', '#Mic'],
              en: [`#${catObj.en}`, '#NewDrop', '#Mic']
            },
            variants,
            comments: []
          };

      const updatedReels = await this.repo.savePost(newRecord, this.pendingFile, this.pendingPoster);
      const focusIdx = Math.max(0, updatedReels.findIndex((r) => r.id === newRecord.id));

      this.scene?.reloadReels(updatedReels, focusIdx);
      this.ui.updateCatalog(updatedReels, focusIdx);
      this.sound.playBagAdd();
      this.ui.showToast(editingReel ? t.updatedToast : t.publishedToast);

      this._clearComposer();
      this.close();
      this.ui.enterExperience(this.sound.enabled);
      this.scene?.jumpToReel(focusIdx);
    });
  }

  _renderManage(container) {
    const t = this.copy;
    const lang = this.ui.lang;
    const reels = this.ui.reels;

    container.innerHTML = `
      <div class="manage-grid">
        ${reels
          .map(
            (reel, idx) => `
          <article class="manage-card">
            <div class="manage-card__media">
              ${
                reel.video
                  ? `<video src="${reel.video}" muted playsinline loop autoplay></video>`
                  : `<img src="${reel.image}" alt="${reel.title[lang]}" />`
              }
              <span class="index-badge manage-card__type">${reel.video ? t.videoBadge : t.imageBadge}</span>
            </div>
            <div class="manage-card__body">
              <div class="manage-card__top">
                <strong>${reel.index} · ${reel.title[lang]}</strong>
                <span class="text-focal">${formatPrice(reel.priceUsd, lang)}</span>
              </div>
              <p class="manage-card__meta">${reel.category[lang]} · ${reel.creator.handle}</p>
              <div class="manage-card__actions">
                <button type="button" class="pill-btn pill-btn--subtle" data-view-3d="${idx}">${t.viewIn3d}</button>
                <button type="button" class="pill-btn pill-btn--subtle" data-edit-id="${reel.id}">${t.editBtn}</button>
                <button type="button" class="pill-btn pill-btn--danger" data-delete-id="${reel.id}">${t.deleteBtn}</button>
              </div>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    `;

    container.querySelectorAll('[data-view-3d]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.view3d);
        this.close();
        this.ui.enterExperience(this.sound.enabled);
        this.scene?.jumpToReel(idx);
      });
    });

    container.querySelectorAll('[data-edit-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._clearComposer();
        this.editingReelId = btn.dataset.editId;
        this.activeTab = 'compose';
        this.render();
      });
    });

    container.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.deleteId;
        if (this.ui.reels.length <= 1) return;
        const updatedReels = await this.repo.deletePost(id);
        this.scene?.reloadReels(updatedReels, 0);
        this.ui.updateCatalog(updatedReels, 0);
        this.ui.showToast(t.deletedToast);
        this.render();
      });
    });
  }

  _renderOrders(container) {
    const t = this.copy;
    const lang = this.ui.lang;
    const orders = this.orders || [];

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="bag-empty studio-orders-empty">
          <h4>${t.ordersEmptyTitle}</h4>
          <p>${t.ordersEmptySub}</p>
        </div>
      `;
      return;
    }

    const statusLabel = (st) => {
      if (st === 'contacted') return t.statusContacted;
      if (st === 'delivered') return t.statusDelivered;
      return t.statusNew;
    };

    const escapeHtml = (str) =>
      String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    container.innerHTML = `
      <div class="orders-list">
        ${orders
          .map((ord) => {
            const st = ord.status || 'new';
            const dt = ord.createdAt
              ? new Date(ord.createdAt).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', {
                  dateStyle: 'medium',
                  timeStyle: 'short'
                })
              : '';
            const cleanPhone = String(ord.customerPhone || '').replace(/[^\d]/g, '');
            const waPhone = cleanPhone.startsWith('01') && cleanPhone.length === 11 ? `2${cleanPhone}` : cleanPhone;
            const channelBadge = ord.channel === 'whatsapp' ? t.channelWhatsapp : t.channelStore;
            const itemsHtml = (ord.items || [])
              .map(
                (i) => `
                  <div class="order-items-mini__row">
                    <span>${escapeHtml(i.title?.[lang] || i.title?.ar || '')} (${escapeHtml(i.variant?.[lang] || '')}) × ${i.qty}</span>
                    <strong>${formatPrice(i.lineUsd || 0, lang, ord.currency || null)}</strong>
                  </div>
                `
              )
              .join('');

            return `
              <article class="order-card" data-order-id="${escapeHtml(ord.id)}">
                <div class="order-card__head">
                  <div>
                    <div class="order-card__id-row">
                      <strong>${escapeHtml(ord.id)}</strong>
                      <span class="order-status-pill is-${st}">${statusLabel(st)}</span>
                      <span class="index-badge">${channelBadge}</span>
                    </div>
                    <span class="manage-card__meta">${escapeHtml(dt)}</span>
                  </div>
                  <strong class="order-card__total">${formatPrice(ord.totalUsd || 0, lang, ord.currency || null)}</strong>
                </div>

                <div class="order-card__customer">
                  <span><strong>${escapeHtml(ord.customerName)}</strong></span>
                  <span dir="ltr">${escapeHtml(ord.customerPhone)}</span>
                  <span>${escapeHtml(ord.customerAddress)}</span>
                </div>

                <div class="order-items-mini">${itemsHtml}</div>

                <div class="order-actions">
                  <button type="button" class="pill-btn pill-btn--subtle ${st === 'new' ? 'is-selected' : ''}" data-set-status="new">${t.statusNew}</button>
                  <button type="button" class="pill-btn pill-btn--subtle ${st === 'contacted' ? 'is-selected' : ''}" data-set-status="contacted">${t.statusContacted}</button>
                  <button type="button" class="pill-btn pill-btn--subtle ${st === 'delivered' ? 'is-selected' : ''}" data-set-status="delivered">${t.statusDelivered}</button>
                  ${
                    waPhone
                      ? `<a class="pill-btn pill-btn--focal" href="https://wa.me/${waPhone}" target="_blank" rel="noopener noreferrer">${t.whatsappReplyBtn}</a>`
                      : ''
                  }
                  <button type="button" class="pill-btn pill-btn--danger" data-delete-order="1">${t.deleteBtn}</button>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;

    container.querySelectorAll('[data-order-id]').forEach((card) => {
      const orderId = card.dataset.orderId;
      card.querySelectorAll('[data-set-status]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          this.orders = await this.repo.updateOrderStatus(orderId, btn.dataset.setStatus);
          this.sound.playRatchetTick(0.06);
          this.ui.showToast(t.orderUpdatedToast);
          this.render();
        });
      });

      card.querySelector('[data-delete-order]')?.addEventListener('click', async () => {
        this.orders = await this.repo.deleteOrder(orderId);
        this.ui.showToast(t.orderDeletedToast);
        this.render();
      });
    });
  }

  _renderSettings(container) {
    const t = this.copy;
    const s = this.settings || {};
    const cur = s.currency || 'EGP';

    container.innerHTML = `
      <div class="settings-panel">
        <form id="studio-settings-form" class="composer-form">
          <div class="studio-grid-2">
            <label class="studio-field">
              <span>${t.settingsStoreAr}</span>
              <input id="set-store-ar" class="studio-input" type="text" value="${s.storeNameAr || 'Mic'}" required />
            </label>
            <label class="studio-field">
              <span>${t.settingsStoreEn}</span>
              <input id="set-store-en" class="studio-input" type="text" value="${s.storeNameEn || 'Mic'}" required />
            </label>
          </div>

          <div class="studio-grid-2">
            <label class="studio-field">
              <span>${t.settingsHandle}</span>
              <input id="set-handle" class="studio-input" type="text" value="${s.creatorHandle || '@mic.store'}" required />
            </label>
            <label class="studio-field">
              <span>${t.settingsNewPin}</span>
              <input id="set-pin" class="studio-input" type="password" inputmode="numeric" placeholder="${t.settingsNewPinPh}" />
            </label>
          </div>

          <div class="studio-grid-2">
            <label class="studio-field">
              <span>${t.settingsCurrency}</span>
              <select id="set-currency" class="studio-input">
                <option value="EGP" ${cur === 'EGP' ? 'selected' : ''}>${t.currencyEgp}</option>
                <option value="SAR" ${cur === 'SAR' ? 'selected' : ''}>${t.currencySar}</option>
                <option value="USD" ${cur === 'USD' ? 'selected' : ''}>${t.currencyUsd}</option>
              </select>
            </label>
            <label class="studio-field">
              <span>${t.settingsWhatsapp}</span>
              <input id="set-whatsapp" class="studio-input" type="tel" dir="ltr" value="${s.whatsappNumber || ''}" placeholder="${t.settingsWhatsappPh}" />
            </label>
          </div>

          <p class="studio-tip">🔐 ${t.accessTip}</p>

          <div class="composer-actions">
            <button type="submit" class="pill-btn pill-btn--focal">${t.saveSettingsBtn}</button>
            <button type="button" id="studio-export-btn" class="pill-btn pill-btn--subtle">${t.exportJsonBtn}</button>
            <button type="button" id="studio-reset-btn" class="pill-btn pill-btn--danger">${t.resetDemoBtn}</button>
          </div>
        </form>
      </div>
    `;

    container.querySelector('#studio-settings-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const next = {
        storeNameAr: container.querySelector('#set-store-ar').value.trim() || 'Mic',
        storeNameEn: container.querySelector('#set-store-en').value.trim() || 'Mic',
        creatorHandle: container.querySelector('#set-handle').value.trim() || '@mic.store',
        currency: container.querySelector('#set-currency').value || 'EGP',
        whatsappNumber: container.querySelector('#set-whatsapp').value.trim()
      };
      const newPin = container.querySelector('#set-pin').value.trim();
      if (newPin.length >= 4) {
        next.ownerPasscode = newPin;
      }
      this.settings = await this.repo.saveSettings(next);
      this.ui.applyStoreSettings(this.settings);
      this.sound.playLike();
      this.ui.showToast(t.settingsSavedToast);
      this.render();
    });

    container.querySelector('#studio-export-btn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(this.ui.reels, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mic-boutique-backup.json';
      a.click();
    });

    container.querySelector('#studio-reset-btn').addEventListener('click', async () => {
      const fresh = await this.repo.resetToDefaults();
      this.scene?.reloadReels(fresh, 0);
      this.ui.updateCatalog(fresh, 0);
      this.ui.showToast(t.updatedToast);
      this.render();
    });
  }
}
