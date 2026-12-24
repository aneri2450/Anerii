// Anerii Luxury Storefront Application Controller

// ============================================================
// 🎁 PROMOTIONAL OFFER & POPUP BANNER CONFIGURATION
// JAB BHI KOI NAYA OFFER AAYE (Festive sale, Diwali, Weekend):
// Bas yahan changes karein. Agar offer band karna ho toh enabled: false kar dein.
// ============================================================
window.AneriiOfferConfig = {
  enabled: false,                        // true = offer popup active, false = disabled
  autoShowDelayMs: 2500,                 // Kitne milliseconds baad popup khule (2.5s)
  showOncePerSession: true,              // Ek browser session me ek hi baar auto-open ho
  badgeText: "✦ LIMITED TIME FESTIVE DROP ✦",
  title: "Flat 20% OFF Entire Pure Cotton Collection",
  subtitle: "Experience Jaipur's finest 60×60 breathable pure cotton luxury. Handcrafted comfort with contemporary silhouettes.",
  couponCode: "ANERII20",
  discountText: "20% OFF",
  discountPercent: 20,
  minOrderText: "Valid on orders above ₹1,499 • Auto-applied at checkout",
  expiryHours: 48,                       // Countdown timer (48 hours)
  bannerImg: "https://cdn.shopify.com/s/files/1/1013/9628/3701/files/aneri008-1.jpg?v=1787815008",
  ctaText: "Apply Coupon & Shop Collection ↗",
  ctaLink: "#collections"
};

// Safe Storage Helper (prevents crashes in restricted file:// or iframe environments)
const SafeStorage = {
  get(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  set(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }
};

// Global State
const AneriiState = {
  cart: SafeStorage.get('anerii_cart', []),
  wishlist: SafeStorage.get('anerii_wishlist', []),
  appliedCoupon: SafeStorage.get('anerii_coupon', null),
  currentFilter: 'all',
  freeShippingThreshold: 999,
  activeReelIndex: 0
};

// Core Functions
function saveCart() {
  SafeStorage.set('anerii_cart', AneriiState.cart);
}

function showToast(message) {
  const toast = document.getElementById('toastNotification');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

function openCartDrawer() {
  const overlay = document.getElementById('cartDrawerOverlay');
  if (overlay) overlay.classList.add('open');
}

function closeCartDrawer() {
  const overlay = document.getElementById('cartDrawerOverlay');
  if (overlay) overlay.classList.remove('open');
}

function openMobileNav() {
  const drawer = document.getElementById('mobileNavDrawer');
  if (drawer) drawer.classList.add('open');
}

function closeMobileNav() {
  const drawer = document.getElementById('mobileNavDrawer');
  if (drawer) drawer.classList.remove('open');
}

// ============================================================
// 🎁 PROMOTIONAL OFFER MODAL CONTROLLERS
// ============================================================
let offerCountdownInterval = null;

function initOfferPopup() {
  const cfg = window.AneriiOfferConfig;
  if (!cfg) return;

  const floatingBadge = document.getElementById('floatingBadgeText');
  if (floatingBadge) floatingBadge.textContent = cfg.discountText || 'OFFER';

  const floatingBtn = document.getElementById('floatingOfferBtn');
  if (floatingBtn) {
    floatingBtn.style.display = cfg.enabled ? 'inline-flex' : 'none';
  }

  const mobNavOffer = document.getElementById('mobNavOffer');
  if (mobNavOffer) {
    mobNavOffer.style.display = cfg.enabled ? 'flex' : 'none';
  }

  if (!cfg.enabled) return;

  const badgeEl = document.getElementById('offerBadgeText');
  if (badgeEl && cfg.badgeText) badgeEl.textContent = cfg.badgeText;

  const titleEl = document.getElementById('offerTitle');
  if (titleEl && cfg.title) titleEl.textContent = cfg.title;

  const subEl = document.getElementById('offerSubtitle');
  if (subEl && cfg.subtitle) subEl.textContent = cfg.subtitle;

  const codeEl = document.getElementById('offerCouponCode');
  if (codeEl && cfg.couponCode) codeEl.textContent = cfg.couponCode;

  const discountTextEl = document.getElementById('offerDiscountText');
  if (discountTextEl && cfg.discountText) discountTextEl.textContent = cfg.discountText;

  const minOrderEl = document.getElementById('offerMinOrder');
  if (minOrderEl && cfg.minOrderText) minOrderEl.textContent = cfg.minOrderText;

  const bannerImgEl = document.getElementById('offerBannerImg');
  if (bannerImgEl && cfg.bannerImg) bannerImgEl.src = cfg.bannerImg;

  const ctaTextEl = document.getElementById('offerCtaText');
  if (ctaTextEl && cfg.ctaText) ctaTextEl.textContent = cfg.ctaText;

  startOfferCountdown();

  // Auto trigger after specified delay if not previously dismissed
  const dismissed = SafeStorage.get('anerii_offer_dismissed', false);
  if (!dismissed || !cfg.showOncePerSession) {
    setTimeout(() => {
      openOfferModal();
    }, cfg.autoShowDelayMs || 2500);
  }
}

function startOfferCountdown() {
  if (offerCountdownInterval) clearInterval(offerCountdownInterval);

  let targetTime = SafeStorage.get('anerii_offer_target_time', null);
  if (!targetTime) {
    const hours = (window.AneriiOfferConfig && window.AneriiOfferConfig.expiryHours) || 48;
    targetTime = Date.now() + (hours * 60 * 60 * 1000);
    SafeStorage.set('anerii_offer_target_time', targetTime);
  }

  function tick() {
    const now = Date.now();
    let diff = Math.max(0, targetTime - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * (1000 * 60 * 60 * 24);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * (1000 * 60 * 60);
    const mins = Math.floor(diff / (1000 * 60));
    diff -= mins * (1000 * 60);
    const secs = Math.floor(diff / 1000);

    const dEl = document.getElementById('timerDays');
    const hEl = document.getElementById('timerHours');
    const mEl = document.getElementById('timerMins');
    const sEl = document.getElementById('timerSecs');

    if (dEl) dEl.textContent = String(days).padStart(2, '0');
    if (hEl) hEl.textContent = String(hours).padStart(2, '0');
    if (mEl) mEl.textContent = String(mins).padStart(2, '0');
    if (sEl) sEl.textContent = String(secs).padStart(2, '0');
  }

  tick();
  offerCountdownInterval = setInterval(tick, 1000);
}

function openOfferModal() {
  const modal = document.getElementById('offerModal');
  if (!modal) return;
  modal.classList.add('open');
  document.body.classList.add('modal-open');
}

function closeOfferModal(rememberDismissal = false) {
  const modal = document.getElementById('offerModal');
  if (!modal) return;
  modal.classList.remove('open');
  document.body.classList.remove('modal-open');

  if (rememberDismissal) {
    SafeStorage.set('anerii_offer_dismissed', true);
  }
}

function copyOfferCoupon() {
  const code = (window.AneriiOfferConfig && window.AneriiOfferConfig.couponCode) || 'ANERII20';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(() => {
      const btnText = document.getElementById('copyBtnText');
      if (btnText) {
        btnText.textContent = 'COPIED! 🎉';
        setTimeout(() => {
          btnText.textContent = 'COPY CODE';
        }, 2500);
      }
      AneriiState.appliedCoupon = code;
      SafeStorage.set('anerii_coupon', code);
      showToast(`Coupon "${code}" copied! Discount applied at checkout 🎁`);
    }).catch(() => {
      fallbackCopyCoupon(code);
    });
  } else {
    fallbackCopyCoupon(code);
  }
}

function fallbackCopyCoupon(code) {
  AneriiState.appliedCoupon = code;
  SafeStorage.set('anerii_coupon', code);
  showToast(`Coupon "${code}" applied to Bag! ✨`);
}

function applyAndShopOffer() {
  const code = (window.AneriiOfferConfig && window.AneriiOfferConfig.couponCode) || 'ANERII20';
  AneriiState.appliedCoupon = code;
  SafeStorage.set('anerii_coupon', code);
  closeOfferModal(true);
  showToast(`Offer Activated! "${code}" applied 🛍️`);

  const collections = document.getElementById('collections');
  if (collections) {
    collections.scrollIntoView({ behavior: 'smooth' });
  }
}

function handleMobNavClick(event, tabName) {
  document.querySelectorAll('.mob-nav-item').forEach(item => {
    item.classList.remove('active');
  });

  if (event && event.currentTarget) {
    event.currentTarget.classList.add('active');
  }

  if (tabName === 'home') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (tabName === 'shop') {
    const col = document.getElementById('collections');
    if (col) col.scrollIntoView({ behavior: 'smooth' });
  } else if (tabName === 'lookbook') {
    const lb = document.getElementById('lookbook');
    if (lb) lb.scrollIntoView({ behavior: 'smooth' });
  }
}

function updateCartUI() {
  const totalCount = AneriiState.cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = AneriiState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Update Badges
  document.querySelectorAll('.cart-count-badge').forEach(badge => {
    badge.textContent = totalCount;
  });

  const cartSubtotal = document.getElementById('cartSubtotal');
  if (cartSubtotal) {
    cartSubtotal.textContent = `Rs. ${subtotal.toLocaleString('en-IN')}.00`;
  }

  // Free Shipping Progress Calculation
  const meterText = document.getElementById('meterText');
  const meterBarFill = document.getElementById('meterBarFill');
  if (meterText && meterBarFill) {
    if (subtotal === 0) {
      meterText.innerHTML = `<span>Add <strong>Rs. ${AneriiState.freeShippingThreshold}</strong> for Free Shipping 🎉</span>`;
      meterBarFill.style.width = '0%';
    } else if (subtotal < AneriiState.freeShippingThreshold) {
      const remaining = AneriiState.freeShippingThreshold - subtotal;
      const percent = Math.min(100, Math.round((subtotal / AneriiState.freeShippingThreshold) * 100));
      meterText.innerHTML = `<span>Add <strong>Rs. ${remaining.toLocaleString('en-IN')}</strong> more for <strong>FREE SHIPPING!</strong></span><span>${percent}%</span>`;
      meterBarFill.style.width = `${percent}%`;
    } else {
      meterText.innerHTML = `<span style="color:var(--color-primary); font-weight:700;">🎉 Congratulations! You unlocked FREE Express Shipping!</span>`;
      meterBarFill.style.width = '100%';
    }
  }

  // Render Items
  const cartDrawerBody = document.getElementById('cartDrawerBody');
  if (!cartDrawerBody) return;

  if (AneriiState.cart.length === 0) {
    cartDrawerBody.innerHTML = `
      <div class="cart-empty-state">
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <path d="M16 10a4 4 0 0 1-8 0"></path>
        </svg>
        <h3 style="font-family:var(--font-heading); color:var(--color-primary); margin-top:8px;">Your Bag is Empty</h3>
        <p style="font-size:0.86rem;">Explore our handcrafted pure cotton collections.</p>
        <button class="btn-primary" onclick="closeCartDrawer()" style="margin-top:12px;">Start Shopping</button>
      </div>
    `;
  } else {
    cartDrawerBody.innerHTML = `
      ${AneriiState.cart.map((item, index) => `
        <div class="cart-item-card">
          <img class="cart-item-img" src="${item.image}" alt="${item.title}">
          <div class="cart-item-info">
            <div class="cart-item-title">${item.title}</div>
            <div class="cart-item-size">Size: ${item.size}</div>
            <div class="cart-item-price">Rs. ${(item.price * item.quantity).toLocaleString('en-IN')}.00</div>
            
            <div class="cart-qty-row">
              <div class="qty-stepper">
                <button class="qty-btn" onclick="updateCartQuantity(${index}, -1)">-</button>
                <span class="qty-num">${item.quantity}</span>
                <button class="qty-btn" onclick="updateCartQuantity(${index}, 1)">+</button>
              </div>
              <button class="cart-item-remove-btn" onclick="removeCartItem(${index})">Remove</button>
            </div>
          </div>
        </div>
      `).join('')}

      <div class="cart-upsell-section">
        <div class="cart-upsell-title">Pair With This ✨</div>
        <div class="cart-upsell-card">
          <img class="cart-upsell-img" src="${PRODUCTS_DATA[3].images[0]}" alt="${PRODUCTS_DATA[3].title}">
          <div class="cart-upsell-info">
            <div class="cart-upsell-name">${PRODUCTS_DATA[3].title}</div>
            <div class="cart-upsell-price">Rs. ${PRODUCTS_DATA[3].price}</div>
          </div>
          <button class="cart-upsell-add-btn" onclick="addToCart('${PRODUCTS_DATA[3].id}', 'M'); openCartDrawer();">+ Add</button>
        </div>
      </div>
    `;
  }
}

function updateWishlistUI() {
  document.querySelectorAll('.wishlist-count-badge').forEach(badge => {
    badge.textContent = AneriiState.wishlist.length;
  });
}

function addToCart(productId, size) {
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  if (!product) return;

  const existingIndex = AneriiState.cart.findIndex(item => item.id === productId && item.size === size);
  if (existingIndex > -1) {
    AneriiState.cart[existingIndex].quantity += 1;
  } else {
    AneriiState.cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.images[0],
      size: size,
      quantity: 1
    });
  }

  saveCart();
  updateCartUI();
  showToast(`Added "${product.title} (${size})" to Bag ✨`);
}

function removeCartItem(index) {
  AneriiState.cart.splice(index, 1);
  saveCart();
  updateCartUI();
  showToast('Item removed from bag');
}

function updateCartQuantity(index, delta) {
  if (!AneriiState.cart[index]) return;
  AneriiState.cart[index].quantity += delta;
  if (AneriiState.cart[index].quantity <= 0) {
    AneriiState.cart.splice(index, 1);
  }
  saveCart();
  updateCartUI();
}

function toggleWishlist(productId) {
  const index = AneriiState.wishlist.indexOf(productId);
  if (index > -1) {
    AneriiState.wishlist.splice(index, 1);
    showToast('Removed from Wishlist 🤍');
  } else {
    AneriiState.wishlist.push(productId);
    showToast('Saved to Wishlist ❤️');
  }
  SafeStorage.set('anerii_wishlist', AneriiState.wishlist);
  updateWishlistUI();
  renderProducts();
}

function openQuickView(productId) {
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  const quickViewCard = document.getElementById('quickViewCard');
  const quickViewModal = document.getElementById('quickViewModal');
  if (!product || !quickViewCard) return;

  quickViewCard.innerHTML = `
    <button class="modal-close-btn" onclick="document.getElementById('quickViewModal').classList.remove('open')">✕</button>

    <div class="quickview-gallery">
      <img id="qvMainImg" src="${product.images[0]}" alt="${product.title}" style="width:100%; height:370px; object-fit:cover; border-radius:var(--radius-md);">
      <div style="display:flex; gap:8px; margin-top:10px; overflow-x:auto;">
        ${product.images.map((img, i) => `
          <img src="${img}" style="width:58px; height:72px; object-fit:cover; border-radius:var(--radius-xs); cursor:pointer; border:1px solid ${i === 0 ? 'var(--color-accent-gold)' : 'var(--border-light)'};" 
               onclick="document.getElementById('qvMainImg').src='${img}'">
        `).join('')}
      </div>
    </div>

    <div class="quickview-details" style="display:flex; flex-direction:column; gap:12px;">
      <span style="font-size:0.75rem; font-weight:700; color:var(--color-accent-gold); text-transform:uppercase; letter-spacing:0.08em;">${product.collection} • ${product.fabric}</span>
      <h2 style="font-family:var(--font-heading); font-size:1.5rem; color:var(--color-primary); line-height:1.2;">${product.title}</h2>
      
      <div style="display:flex; align-items:baseline; gap:8px;">
        <span style="font-size:1.35rem; font-weight:700; color:var(--color-primary);">Rs. ${product.price.toLocaleString('en-IN')}.00</span>
        <span style="font-size:0.95rem; color:var(--color-text-muted); text-decoration:line-through;">Rs. ${product.originalPrice.toLocaleString('en-IN')}.00</span>
        <span class="price-discount-pill">${product.discount || '20% OFF'}</span>
      </div>

      <p style="font-size:0.86rem; color:var(--color-text-muted); line-height:1.45;">${product.description}</p>

      <div>
        <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:0.82rem; font-weight:600;">
          <span>Select Size:</span>
          <span style="color:var(--color-accent-gold); cursor:pointer;" onclick="alert('Size Chart (inches):\\nS: Bust 36 | Waist 32\\nM: Bust 38 | Waist 34\\nL: Bust 40 | Waist 36\\nXL: Bust 42 | Waist 38\\nXXL: Bust 44 | Waist 40')">📐 Size Chart</span>
        </div>
        <div id="qvSizeContainer" style="display:flex; gap:8px;">
          ${product.sizes.map((s, idx) => `
            <button class="size-pill-btn ${idx === 0 ? 'selected' : ''}" 
                    style="width:36px; height:36px; font-size:0.84rem; color:${idx === 0 ? 'var(--color-primary-dark)' : 'var(--color-primary)'}; background:${idx === 0 ? 'var(--color-accent-gold)' : 'var(--color-bg-secondary)'};"
                    onclick="
                      document.querySelectorAll('#qvSizeContainer .size-pill-btn').forEach(b => {
                        b.style.background='var(--color-bg-secondary)';
                        b.style.color='var(--color-primary)';
                      });
                      this.style.background='var(--color-accent-gold)';
                      this.style.color='var(--color-primary-dark)';
                      window.qvSelectedSize = '${s}';
                    ">
              ${s}
            </button>
          `).join('')}
        </div>
      </div>

      <div style="display:flex; gap:10px; margin-top:6px;">
        <button class="btn-primary" style="flex:1; padding:12px;" 
                onclick="addToCart('${product.id}', window.qvSelectedSize || '${product.sizes[0]}'); document.getElementById('quickViewModal').classList.remove('open');">
          ADD TO CART
        </button>
        <button class="btn-primary" style="background:#1c231a; color:#fff; flex:1; padding:12px;"
                onclick="addToCart('${product.id}', window.qvSelectedSize || '${product.sizes[0]}'); document.getElementById('quickViewModal').classList.remove('open'); openCartDrawer();">
          BUY IT NOW
        </button>
      </div>

      <div style="border-top:1px solid var(--border-light); padding-top:10px; font-size:0.78rem; color:var(--color-text-muted); display:flex; flex-direction:column; gap:4px;">
        <div>✓ 100% Breathable 60×60 Pure Cotton</div>
        <div>✓ Free Express Shipping on orders above Rs. 999</div>
        <div>✓ Hassle-free 7-day doorstep size exchange</div>
      </div>
    </div>
  `;

  window.qvSelectedSize = product.sizes[0];
  if (quickViewModal) quickViewModal.classList.add('open');
}

function filterCategory(cat, shouldScroll = false) {
  AneriiState.currentFilter = cat;
  
  // Sync Category Filter Buttons
  document.querySelectorAll('.filter-tab-btn').forEach(btn => {
    if (btn.dataset.filter === cat) {
      btn.classList.add('active');
      if (btn.scrollIntoView) {
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    } else {
      btn.classList.remove('active');
    }
  });

  // Sync Story Circle Pills
  document.querySelectorAll('.story-item').forEach(item => {
    if (item.dataset.story === cat) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Sync Desktop Navigation Links
  document.querySelectorAll('.desktop-nav .nav-link').forEach(link => {
    const text = link.textContent.trim().toLowerCase();
    const isActive = (cat === 'all' && text === 'all pieces') ||
                     (cat === 'co-ords' && text.includes('co-ord')) ||
                     (cat === 'kurta-sets' && text.includes('kurta')) ||
                     (cat === 'kurtis' && text.includes('kurti'));
    if (isActive) {
      link.classList.add('active');
    } else if (text !== 'lookbook' && text !== 'our story') {
      link.classList.remove('active');
    }
  });

  renderProducts();

  // Smooth scroll to collections section if triggered from story pills or nav
  if (shouldScroll) {
    const collSection = document.getElementById('collections');
    if (collSection) {
      const headerOffset = 70;
      const elementPosition = collSection.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: 'smooth'
      });
    }
  }
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  grid.innerHTML = '';

  const filtered = PRODUCTS_DATA.filter(product => {
    const cat = AneriiState.currentFilter;
    if (cat === 'all') return true;
    const combined = `${product.category} ${product.collection} ${product.handle} ${product.title}`.toLowerCase();
    if (cat === 'co-ords') return product.category === 'co-ords' || combined.includes('cord') || combined.includes('co-ord');
    if (cat === 'kurta-sets') return product.category === 'kurta-sets' || (combined.includes('kurta') && !combined.includes('short'));
    if (cat === 'kurtis') return product.category === 'kurtis' || combined.includes('kurti') || combined.includes('top') || combined.includes('short') || combined.includes('coral');
    if (cat === 'noor-e-neel') return product.collection === 'noor-e-neel' || combined.includes('noor');
    if (cat === 'rangrez') return product.collection === 'rangrez' || combined.includes('rangrez') || combined.includes('rani') || combined.includes('coral');
    if (cat === 'gulnaaz') return product.collection === 'gulnaaz' || combined.includes('gulnaaz');
    return true;
  });

  filtered.forEach(product => {
    const isWishlisted = AneriiState.wishlist.includes(product.id);
    const wrap = document.createElement('div');
    wrap.className = 'product-card-wrap';

    wrap.innerHTML = `
      <div class="product-card" onclick="openQuickView('${product.id}')">
        <span class="product-sale-pill">${product.discount || '20% OFF'}</span>
        
        <button class="product-wishlist-btn ${isWishlisted ? 'active' : ''}" 
                onclick="event.stopPropagation(); toggleWishlist('${product.id}')" 
                title="Wishlist">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="${isWishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>

        <div class="product-media-wrap">
          <img class="product-img-primary" src="${product.images[0]}" alt="${product.title}" loading="lazy">
          <img class="product-img-hover" src="${product.images[1] || product.images[0]}" alt="${product.title}" loading="lazy">
        </div>

        <div class="product-info">
          <h3 class="product-title">${product.title}</h3>
          
          <div class="product-pricing">
            <span class="price-current">Rs. ${product.price.toLocaleString('en-IN')}.00</span>
            <span class="price-original">Rs. ${product.originalPrice.toLocaleString('en-IN')}.00</span>
            <span class="price-discount-pill">${product.discount || '20% OFF'}</span>
          </div>

          <div class="product-card-btn-row">
            <button class="card-btn-add" onclick="event.stopPropagation(); openQuickView('${product.id}')">
              ADD TO CART
            </button>
            <button class="card-btn-buy" onclick="event.stopPropagation(); addToCart('${product.id}', '${product.sizes[0]}'); openCartDrawer();">
              BUY IT NOW
            </button>
          </div>
        </div>
      </div>
    `;

    grid.appendChild(wrap);
  });
}

function renderReels() {
  const track = document.getElementById('reelsTrack');
  if (!track) return;
  track.innerHTML = '';

  REELS_DATA.forEach((reel, index) => {
    const product = PRODUCTS_DATA.find(p => p.id === reel.productId) || PRODUCTS_DATA[0];
    const reelCard = document.createElement('div');
    reelCard.className = 'reel-card';
    reelCard.onclick = () => openReelPlayer(index);

    reelCard.innerHTML = `
      <video class="reel-video" src="${reel.video}" loop muted autoplay playsinline preload="auto"></video>
      <div class="reel-overlay">
        <div class="reel-top-bar">
          <span class="reel-sound-badge">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="sound-icon-svg">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <line x1="23" y1="9" x2="17" y2="15"></line>
              <line x1="17" y1="9" x2="23" y2="15"></line>
            </svg>
            <span class="sound-text">Sound Off</span>
          </span>
          <span class="reel-quality-pill">Pure 60×60</span>
        </div>

        <div class="reel-center-play">
          <div class="reel-play-circle">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          </div>
        </div>

        <div class="reel-bottom-info">
          <div class="reel-collection">${reel.collectionName}</div>
          <div class="reel-title">${reel.title}</div>
          <button class="reel-shop-btn" onclick="event.stopPropagation(); openQuickView('${product.id}')">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span>Shop This Look • Rs. ${product.price}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="arrow-svg">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </div>
      </div>
    `;

    track.appendChild(reelCard);
  });
}

function openReelPlayer(index) {
  AneriiState.activeReelIndex = index;
  const reel = REELS_DATA[index];
  const product = PRODUCTS_DATA.find(p => p.id === reel.productId) || PRODUCTS_DATA[0];
  const reelModalVideo = document.getElementById('reelModalVideo');
  const reelModalSideProduct = document.getElementById('reelModalSideProduct');
  const reelModal = document.getElementById('reelModal');

  if (reelModalVideo) {
    reelModalVideo.src = reel.video;
    reelModalVideo.play();
  }

  if (reelModalSideProduct) {
    reelModalSideProduct.innerHTML = `
      <div>
        <span style="font-size: 0.74rem; font-weight:700; color:var(--color-accent-gold); letter-spacing:0.08em; text-transform:uppercase;">As Seen in Reel</span>
        <h3 style="font-family:var(--font-heading); font-size:1.3rem; margin:6px 0; color:var(--color-primary);">${product.title}</h3>
        <img src="${product.images[0]}" alt="${product.title}" style="width:100%; height:190px; object-fit:cover; border-radius:var(--radius-sm); margin:10px 0;">
        <p style="font-size:0.82rem; color:var(--color-text-muted); line-height:1.4;">${product.description.slice(0, 100)}...</p>
      </div>
      <div>
        <div style="font-size:1.15rem; font-weight:700; color:var(--color-primary); margin-bottom:12px;">Rs. ${product.price.toLocaleString('en-IN')}.00</div>
        <button class="btn-primary" style="width:100%;" onclick="openQuickView('${product.id}'); document.getElementById('reelModal').classList.remove('open');">
          View & Select Size
        </button>
      </div>
    `;
  }

  if (reelModal) reelModal.classList.add('open');
}

// Info / Customer Care Policy Modal
function openInfoModal(tabName = 'shipping') {
  const modal = document.getElementById('infoModal');
  if (!modal) return;
  switchInfoTab(tabName);
  modal.classList.add('open');
}

function closeInfoModal() {
  const modal = document.getElementById('infoModal');
  if (modal) modal.classList.remove('open');
}

function switchInfoTab(tabName) {
  // Update Buttons
  document.querySelectorAll('.info-tab-btn').forEach(btn => {
    if (btn.dataset.info === tabName) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Hide all tabs
  document.querySelectorAll('.info-tab-content').forEach(tab => {
    tab.classList.remove('active');
  });

  // Show selected tab
  if (tabName === 'shipping') {
    document.getElementById('tabShipping')?.classList.add('active');
  } else if (tabName === 'exchange') {
    document.getElementById('tabExchange')?.classList.add('active');
  } else if (tabName === 'size-guide') {
    document.getElementById('tabSizeGuide')?.classList.add('active');
  } else if (tabName === 'contact') {
    document.getElementById('tabContact')?.classList.add('active');
  }
}

// Global Exports
window.Anerii = {
  openQuickView,
  addToCart,
  quickAddToCart: (id, size) => { addToCart(id, size); openCartDrawer(); },
  removeFromCart: removeCartItem,
  updateQuantity: updateCartQuantity,
  toggleWishlist,
  openCart: openCartDrawer,
  closeCart: closeCartDrawer,
  filterCategory,
  openMobileNav,
  closeMobileNav,
  openInfoModal,
  closeInfoModal,
  switchInfoTab
};

// Document Ready Initialization
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderReels();
  updateCartUI();
  updateWishlistUI();

  // Scroll effect for header
  const siteHeader = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      siteHeader?.classList.add('scrolled');
    } else {
      siteHeader?.classList.remove('scrolled');
    }
  });

  // Mobile menu drawer
  document.getElementById('mobileMenuBtn')?.addEventListener('click', openMobileNav);
  document.getElementById('closeMobileNavBtn')?.addEventListener('click', closeMobileNav);
  document.getElementById('mobileNavDrawer')?.addEventListener('click', (e) => {
    if (e.target === document.getElementById('mobileNavDrawer')) closeMobileNav();
  });

  // Hero sound toggle
  const heroVideo = document.getElementById('heroVideo');
  const heroSoundToggle = document.getElementById('heroSoundToggle');
  heroSoundToggle?.addEventListener('click', () => {
    if (heroVideo && heroVideo.muted) {
      heroVideo.muted = false;
      heroSoundToggle.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
        </svg>
      `;
      showToast('Sound Unmuted 🔊');
    } else if (heroVideo) {
      heroVideo.muted = true;
      heroSoundToggle.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
          <line x1="23" y1="9" x2="17" y2="15"></line>
          <line x1="17" y1="9" x2="23" y2="15"></line>
        </svg>
      `;
      showToast('Sound Muted 🔇');
    }
  });

  // Cart buttons
  document.querySelectorAll('.open-cart-btn').forEach(btn => {
    btn.addEventListener('click', openCartDrawer);
  });
  document.getElementById('closeCartBtn')?.addEventListener('click', closeCartDrawer);

  const cartDrawerOverlay = document.getElementById('cartDrawerOverlay');
  cartDrawerOverlay?.addEventListener('click', (e) => {
    if (e.target === cartDrawerOverlay) closeCartDrawer();
  });

  // Quick View Modal
  const quickViewModal = document.getElementById('quickViewModal');
  quickViewModal?.addEventListener('click', (e) => {
    if (e.target === quickViewModal) quickViewModal.classList.remove('open');
  });

  // Reel Modal
  const reelModal = document.getElementById('reelModal');
  const closeReelBtn = document.getElementById('closeReelBtn');
  const reelModalVideo = document.getElementById('reelModalVideo');

  closeReelBtn?.addEventListener('click', () => {
    reelModal?.classList.remove('open');
    if (reelModalVideo) reelModalVideo.pause();
  });

  reelModal?.addEventListener('click', (e) => {
    if (e.target === reelModal) {
      reelModal.classList.remove('open');
      if (reelModalVideo) reelModalVideo.pause();
    }
  });

  // Customer Care Info Modal
  const infoModal = document.getElementById('infoModal');
  infoModal?.addEventListener('click', (e) => {
    if (e.target === infoModal) closeInfoModal();
  });

  // Promotional Offer Modal
  const offerModal = document.getElementById('offerModal');
  document.getElementById('closeOfferBtn')?.addEventListener('click', () => closeOfferModal(true));
  offerModal?.addEventListener('click', (e) => {
    if (e.target === offerModal) closeOfferModal(true);
  });

  // Native App Experience: Escape key closes active modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeOfferModal();
      closeCartDrawer();
      closeMobileNav();
      closeInfoModal();
      document.getElementById('quickViewModal')?.classList.remove('open');
      document.getElementById('reelModal')?.classList.remove('open');
      document.getElementById('searchDrawer')?.classList.remove('open');
    }
  });

  // Initialize Promotional Offer System
  initOfferPopup();

  // Filter Buttons
  document.querySelectorAll('.filter-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      filterCategory(btn.dataset.filter);
    });
  });

  initStoriesSlider();
  initRunwayLookbook();

  // Story Circles
  document.querySelectorAll('.story-item').forEach(item => {
    item.addEventListener('click', (e) => {
      const storyFilter = item.dataset.story;
      if (storyFilter) {
        filterCategory(storyFilter, true);
      }
    });
  });

  // Search Drawer
  const searchDrawer = document.getElementById('searchDrawer');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');
  const closeSearchBtn = document.getElementById('closeSearchBtn');

  document.querySelectorAll('.open-search-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      searchDrawer?.classList.add('open');
      setTimeout(() => searchInput?.focus(), 100);
    });
  });

  closeSearchBtn?.addEventListener('click', () => {
    searchDrawer?.classList.remove('open');
  });

  searchInput?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    if (!searchResults) return;
    if (!q) {
      searchResults.innerHTML = '';
      return;
    }
    const matches = PRODUCTS_DATA.filter(p => p.title.toLowerCase().includes(q) || p.fabric.toLowerCase().includes(q) || p.category.includes(q));
    searchResults.innerHTML = `
      <div style="font-size:0.78rem; font-weight:700; text-transform:uppercase; color:var(--color-accent-gold); margin-bottom:8px;">
        ${matches.length} Results Found:
      </div>
      ${matches.map(p => `
        <div style="display:flex; align-items:center; gap:12px; padding:8px 0; border-bottom:1px solid var(--border-light); cursor:pointer;"
             onclick="openQuickView('${p.id}'); document.getElementById('searchDrawer').classList.remove('open');">
          <img src="${p.images[0]}" style="width:40px; height:50px; object-fit:cover; border-radius:var(--radius-xs);">
          <div>
            <div style="font-weight:600; font-size:0.88rem; color:var(--color-primary);">${p.title}</div>
            <div style="font-size:0.8rem; color:var(--color-accent-gold); font-weight:700;">Rs. ${p.price}.00</div>
          </div>
        </div>
      `).join('')}
    `;
  });

  // Desktop Mouse Wheel & Drag-To-Scroll for Reels Track
  const reelsTrack = document.getElementById('reelsTrack');
  if (reelsTrack) {
    reelsTrack.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        reelsTrack.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    let isDown = false;
    let startX;
    let scrollLeft;
    let isDragging = false;

    reelsTrack.addEventListener('mousedown', (e) => {
      isDown = true;
      isDragging = false;
      reelsTrack.style.cursor = 'grabbing';
      startX = e.pageX - reelsTrack.offsetLeft;
      scrollLeft = reelsTrack.scrollLeft;
    });

    reelsTrack.addEventListener('mouseleave', () => {
      isDown = false;
      reelsTrack.style.cursor = 'grab';
    });

    reelsTrack.addEventListener('mouseup', () => {
      isDown = false;
      reelsTrack.style.cursor = 'grab';
    });

    reelsTrack.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - reelsTrack.offsetLeft;
      const walk = (x - startX) * 1.5;
      if (Math.abs(walk) > 5) isDragging = true;
      reelsTrack.scrollLeft = scrollLeft - walk;
    });

    reelsTrack.querySelectorAll('.reel-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (isDragging) {
          e.stopPropagation();
          e.preventDefault();
        }
      }, true);
    });
  }

  // IntersectionObserver: Auto-Pause Video & Mute Audio When Scrolled Away
  if ('IntersectionObserver' in window) {
    // 1. Hero Video Observer
    const heroSection = document.querySelector('.hero-section');
    const heroVideo = document.getElementById('heroVideo');
    const heroSoundToggle = document.getElementById('heroSoundToggle');

    if (heroSection && heroVideo) {
      const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.2) {
            heroVideo.muted = true;
            if (heroSoundToggle) {
              heroSoundToggle.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                  <line x1="23" y1="9" x2="17" y2="15"></line>
                  <line x1="17" y1="9" x2="23" y2="15"></line>
                </svg>
              `;
            }
          }
        });
      }, { threshold: [0, 0.2, 0.6] });

      heroObserver.observe(heroSection);
    }

    // 2. Lookbook Reels Section Observer
    const lookbookSection = document.getElementById('lookbook');
    if (lookbookSection) {
      const lookbookObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) {
            lookbookSection.querySelectorAll('video').forEach(v => {
              v.pause();
              v.muted = true;
            });
          }
        });
      }, { threshold: 0.1 });

      lookbookObserver.observe(lookbookSection);
    }
  }
});


// ==========================================================================
// STORIES FULL-SCREEN SLIDER & CONTINUOUS FLOW CONTROLLER
// ==========================================================================
window.scrollStoriesTrack = function(direction) {
  const container = document.getElementById('storiesContainer') || document.querySelector('.stories-container');
  if (container) {
    const step = 380;
    container.scrollBy({ left: direction * step, behavior: 'smooth' });
  }
};

function initStoriesSlider() {
  const container = document.getElementById('storiesContainer') || document.querySelector('.stories-container');
  if (!container) return;

  const originalItems = Array.from(container.querySelectorAll('.story-item:not([data-clone])'));
  if (originalItems.length === 0) return;

  function populateClones() {
    if (window.innerWidth > 768) {
      container.querySelectorAll('.story-item[data-clone]').forEach(el => el.remove());
      
      const singleSetWidth = originalItems.reduce((acc, el) => acc + (el.offsetWidth || 90) + 28, 0);
      const neededSets = Math.max(2, Math.ceil((window.innerWidth * 2.5) / (singleSetWidth || 700)));
      
      for (let s = 1; s <= neededSets; s++) {
        originalItems.forEach(item => {
          const clone = item.cloneNode(true);
          clone.setAttribute('data-clone', 'true');
          container.appendChild(clone);
        });
      }
    }
  }

  populateClones();

  // Handle clicks dynamically on any story item (delegated on container)
  container.addEventListener('click', (e) => {
    const item = e.target.closest('.story-item');
    if (!item) return;
    const story = item.getAttribute('data-story') || (item.getAttribute('onclick') || '').match(/filterCategory\('([^']+)'/)?.[1];
    if (story && typeof window.filterCategory === 'function') {
      window.filterCategory(story, true);
    }
  });

  // Continuous auto-glide on desktop
  let isHovered = false;
  let isDragging = false;
  let startX = 0;
  let scrollLeftStart = 0;

  container.addEventListener('mouseenter', () => { isHovered = true; });
  container.addEventListener('mouseleave', () => { isHovered = false; });
  container.addEventListener('touchstart', () => { isHovered = true; }, { passive: true });
  container.addEventListener('touchend', () => { isHovered = false; }, { passive: true });

  // Mouse drag support on desktop
  container.addEventListener('mousedown', (e) => {
    isDragging = true;
    isHovered = true;
    startX = e.pageX - container.offsetLeft;
    scrollLeftStart = container.scrollLeft;
  });
  window.addEventListener('mouseup', () => {
    isDragging = false;
    isHovered = false;
  });
  container.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 1.5;
    container.scrollLeft = scrollLeftStart - walk;
  });

  // Animation frame loop for continuous auto-glide across full screen
  function glide() {
    if (!isHovered && !isDragging && window.innerWidth > 768) {
      container.scrollLeft += 0.8;
      if (container.scrollLeft >= (container.scrollWidth / 2)) {
        container.scrollLeft = 0;
      }
    }
    requestAnimationFrame(glide);
  }
  requestAnimationFrame(glide);

  window.addEventListener('resize', () => {
    populateClones();
  });
}


// ==========================================================================
// RUNWAY DEPTH LOOKBOOK (Interactive Drag / Swipe / Arrow Keys)
// ==========================================================================
function initRunwayLookbook() {
  const root = document.getElementById('rw-anerii');
  if (!root || root.dataset.ready) return;
  if (typeof PRODUCTS_DATA === 'undefined' || !PRODUCTS_DATA.length) return;

  const line = document.getElementById('rwLine');
  const rail = document.getElementById('rwRail');
  const stage = root.querySelector('.rw-stage');
  const roll = root.querySelector('.rw-roll');
  if (!line || !rail || !stage || !roll) return;

  const looksConfig = [
    { modelImg: PRODUCTS_DATA.find(p => p.id === 'anerii-007')?.images[0], productIds: ['anerii-007', 'anerii-009'] },
    { modelImg: PRODUCTS_DATA.find(p => p.id === 'anerii-005')?.images[0], productIds: ['anerii-005', 'anerii-006'] },
    { modelImg: PRODUCTS_DATA.find(p => p.id === 'anerii-003')?.images[0], productIds: ['anerii-003', 'anerii-001'] },
    { modelImg: PRODUCTS_DATA.find(p => p.id === 'anerii-008')?.images[0], productIds: ['anerii-008', 'anerii-007'] },
    { modelImg: PRODUCTS_DATA.find(p => p.id === 'anerii-004')?.images[0], productIds: ['anerii-004', 'anerii-005'] },
    { modelImg: PRODUCTS_DATA.find(p => p.id === 'anerii-002')?.images[0], productIds: ['anerii-002', 'anerii-003'] }
  ].filter(l => l.modelImg);

  if (!looksConfig.length) return;

  line.innerHTML = looksConfig.map((look, idx) => `
    <div class="rw-m" data-i="${idx}" data-r="0.66">
      <img src="${look.modelImg}" alt="Anerii Runway Look ${idx + 1}" loading="eager" draggable="false" />
    </div>
  `).join('');

  let cardIndex = 0;
  rail.innerHTML = looksConfig.map((look, lookIdx) => {
    return look.productIds.map(pid => {
      const prod = PRODUCTS_DATA.find(p => p.id === pid);
      if (!prod) return '';
      const altClass = (cardIndex++ % 2 === 1) ? ' alt' : '';
      return `
        <a class="rw-card${altClass}" href="#collections" data-look="${lookIdx}" data-product-id="${prod.id}">
          <span class="rw-shot"><img src="${prod.images[0]}" alt="${prod.title}" loading="lazy" /></span>
          <div class="rw-meta">
            <h3 class="rw-wide">${prod.title}</h3>
            <span class="rw-price-row">
              <span class="rw-price-now">Rs. ${prod.price.toLocaleString('en-IN')}.00</span>
              <span class="rw-price-was">Rs. ${prod.originalPrice.toLocaleString('en-IN')}.00</span>
              <span class="rw-price-off">${prod.discount || '20% OFF'}</span>
            </span>
            <button type="button" class="rw-add" data-product-id="${prod.id}" aria-label="Add ${prod.title} to cart"></button>
          </div>
        </a>
      `;
    }).join('');
  }).join('');

  root.dataset.ready = '1';

  const people = [...root.querySelectorAll('.rw-m')].map(e => ({ e, r: +e.dataset.r || 0.66, f: '', o: '' }));
  const cards = [...rail.querySelectorAll('.rw-card')];
  const N = people.length;
  const PER = +root.dataset.per || 2;
  const FIRST = +root.dataset.first || 1;
  if (!N) return;

  const KX = [1.2, .744, .496, .346, .235, .15, .085];
  const KF = [1.14, .89, .777, .704, .651, .616, .59];
  const KH = [1.18, .832, .574, .436, .334, .258, .19];
  const KB = [0, 0, 1.5, 4, 8, 12, 17];
  const KO = [1, 1, 1, 1, .86, .5, 0];

  const calm = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const wrap = (x, n) => ((x % n) + n) % n;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  for (let i = 0; i <= N; i++) {
    const b = document.createElement('b');
    b.textContent = FIRST + (i % N);
    roll.append(b);
  }

  let W = 0, H = 0, base = 0, cs = 0, side = false, dirty = true, p = 0, target = 0, last = 0;

  function size() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    base = H * 1.2;
    side = window.innerWidth <= 820;
    people.forEach(m => {
      m.e.style.width = (base * m.r) + 'px';
      m.e.style.height = base + 'px';
    });
    cs = side ? 172 : rail.clientHeight / 3;
    cards.forEach(c => {
      c.style.height = side ? '100%' : cs + 'px';
    });
    dirty = true;
  }

  function paint() {
    people.forEach((m, i) => {
      let d = wrap(i - p, N);
      if (d > N - 1) d -= N;
      const k = clamp(d + 1, 0, 6);
      const a = Math.floor(k);
      const b = Math.min(6, a + 1);
      const t = k - a;
      const mix = A => A[a] + (A[b] - A[a]) * t;
      const h = mix(KH) * H;
      const s = h / base;
      const w = h * m.r;
      const x = mix(KX) * W - w / 2;
      const y = mix(KF) * H - h;
      m.e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
      const f = mix(KB) / s;
      const fs = f < 0.2 ? 'none' : `blur(${f.toFixed(1)}px)`;
      const o = mix(KO).toFixed(3);
      if (fs !== m.f) { m.f = fs; m.e.style.filter = fs; }
      if (o !== m.o) { m.o = o; m.e.style.opacity = o; }
      m.e.style.zIndex = 100 - Math.round(d * 10);
    });

    const all = cs * cards.length;
    cards.forEach((c, i) => {
      let y = wrap(i * cs - p * PER * cs, all);
      if (y > all - cs) y -= all;
      c.style.transform = side
        ? `translate3d(${y.toFixed(1)}px,0,0)`
        : `translate3d(0,${y.toFixed(1)}px,0)`;
    });

    if (roll.firstChild) {
      roll.style.transform = `translate3d(0,${(-wrap(p, N) * roll.firstChild.offsetHeight).toFixed(1)}px,0)`;
    }
  }

  function loop(now) {
    const dt = Math.min(50, now - last) || 16;
    last = now;
    const was = p;
    p = calm ? target : p + (target - p) * (1 - Math.exp(-dt * 0.0072));
    if (Math.abs(target - p) < 0.0004) p = target;
    if (p !== was || dirty) {
      dirty = false;
      paint();
    }
    requestAnimationFrame(loop);
  }

  let down = false, sx = 0, st = 0, moved = 0, wt = 0;
  const PULL = () => Math.max(150, W * 0.2);

  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('a')) return;
    down = true;
    sx = e.clientX;
    st = target;
    moved = 0;
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - sx;
    moved = Math.max(moved, Math.abs(dx));
    target = st + dx / PULL();
  });

  const up = e => {
    if (!down) return;
    down = false;
    if (moved < 6) {
      const hit = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList && x.classList.contains('rw-m'));
      if (hit) {
        const d = Math.round(wrap(+hit.dataset.i - target, N));
        if (d > 0 && d < N) target = Math.round(target) + d;
      }
    } else {
      target = Math.round(target);
    }
  };

  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);

  stage.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY) && !e.shiftKey) return;
    e.preventDefault();
    target += clamp(e.deltaX || e.deltaY, -120, 120) / 420;
    clearTimeout(wt);
    wt = setTimeout(() => { target = Math.round(target); }, 150);
  }, { passive: false });

  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); target = Math.round(target) + 1; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); target = Math.round(target) - 1; }
  });

  root.querySelector('.rw-shop').addEventListener('click', e => {
    e.preventDefault();
    const look = wrap(Math.round(target), N);
    const c = cards.find(card => +card.dataset.look === look);
    if (c && c.dataset.productId && typeof openQuickView === 'function') {
      openQuickView(c.dataset.productId);
    }
  });

  rail.addEventListener('click', e => {
    const b = e.target.closest('.rw-add');
    if (b) {
      e.preventDefault();
      e.stopPropagation();
      const pid = b.dataset.productId;
      if (pid && typeof addToCart === 'function') {
        addToCart(pid, 'M');
        b.classList.add('ok');
        setTimeout(() => b.classList.remove('ok'), 1600);
      }
      return;
    }
    const card = e.target.closest('.rw-card');
    if (card && card.dataset.productId && typeof openQuickView === 'function') {
      e.preventDefault();
      openQuickView(card.dataset.productId);
    }
  });

  window.addEventListener('resize', size);
  size();
  paint();
  requestAnimationFrame(loop);
}
