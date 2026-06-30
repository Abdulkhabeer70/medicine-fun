/* ============================
   MedCare Pharmacy - JavaScript
   ============================ */

// =============================
// CART STATE (localStorage)
// =============================
var cart = JSON.parse(localStorage.getItem('medcareCart')) || [];

function saveCart() {
    localStorage.setItem('medcareCart', JSON.stringify(cart));
    updateCartBadge();
}

function updateCartBadge() {
    var badges = document.querySelectorAll('.cart-badge');
    var totalItems = cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
    badges.forEach(function (badge) {
        badge.textContent = totalItems;
        badge.style.display = totalItems > 0 ? 'flex' : 'none';
    });
}

// =============================
// TOAST NOTIFICATION
// =============================
function showToast(message, type) {
    type = type || 'success';
    var existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'toast-notification toast-' + type;
    toast.innerHTML = '<span class="toast-icon">' + (type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ') + '</span><span class="toast-text">' + message + '</span>';
    document.body.appendChild(toast);

    // Trigger reflow for animation
    toast.offsetHeight;
    toast.classList.add('toast-show');

    setTimeout(function () {
        toast.classList.remove('toast-show');
        toast.classList.add('toast-hide');
        setTimeout(function () { toast.remove(); }, 400);
    }, 2500);
}


// =============================
// ADD TO CART
// =============================
function addToCart(name, price, category, imgSrc) {
    var existingIndex = -1;
    for (var i = 0; i < cart.length; i++) {
        if (cart[i].name === name) {
            existingIndex = i;
            break;
        }
    }
    if (existingIndex >= 0) {
        cart[existingIndex].qty++;
    } else {
        cart.push({ name: name, price: price, category: category, img: imgSrc, qty: 1 });
    }
    saveCart();
    showToast(name + ' added to cart!');
    renderCartDrawer();
}

function removeFromCart(index) {
    var removed = cart[index];
    cart.splice(index, 1);
    saveCart();
    showToast(removed.name + ' removed from cart', 'info');
    renderCartDrawer();
}

function updateCartQty(index, delta) {
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        removeFromCart(index);
        return;
    }
    saveCart();
    renderCartDrawer();
}

function parsePrice(priceStr) {
    return parseInt(priceStr.replace(/[^0-9]/g, ''), 10) || 0;
}


// =============================
// CART DRAWER
// =============================
function openCartDrawer() {
    var drawer = document.getElementById('cartDrawer');
    var overlay = document.getElementById('cartOverlay');
    if (drawer && overlay) {
        renderCartDrawer();
        overlay.classList.add('active');
        drawer.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeCartDrawer() {
    var drawer = document.getElementById('cartDrawer');
    var overlay = document.getElementById('cartOverlay');
    if (drawer && overlay) {
        drawer.classList.remove('active');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function renderCartDrawer() {
    var cartItems = document.getElementById('cartItems');
    var cartTotal = document.getElementById('cartTotal');
    var cartEmpty = document.getElementById('cartEmpty');
    var cartFooter = document.getElementById('cartFooter');
    var cartCount = document.getElementById('cartDrawerCount');

    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = '';
        if (cartEmpty) cartEmpty.style.display = 'flex';
        if (cartFooter) cartFooter.style.display = 'none';
        if (cartCount) cartCount.textContent = '0 items';
        return;
    }

    if (cartEmpty) cartEmpty.style.display = 'none';
    if (cartFooter) cartFooter.style.display = 'block';

    var total = 0;
    var html = '';
    cart.forEach(function (item, idx) {
        var subtotal = item.price * item.qty;
        total += subtotal;
        html += '<div class="cart-item">';
        html += '  <div class="cart-item-img"><img src="' + item.img + '" alt="' + item.name + '"></div>';
        html += '  <div class="cart-item-details">';
        html += '    <h4 class="cart-item-name">' + item.name + '</h4>';
        html += '    <span class="cart-item-category">' + item.category + '</span>';
        html += '    <div class="cart-item-pricing">';
        html += '      <span class="cart-item-price">Rs. ' + item.price + '</span>';
        html += '      <div class="cart-qty-controls">';
        html += '        <button class="cart-qty-btn" onclick="updateCartQty(' + idx + ', -1)" aria-label="Decrease quantity">−</button>';
        html += '        <span class="cart-qty-value">' + item.qty + '</span>';
        html += '        <button class="cart-qty-btn" onclick="updateCartQty(' + idx + ', 1)" aria-label="Increase quantity">+</button>';
        html += '      </div>';
        html += '    </div>';
        html += '  </div>';
        html += '  <button class="cart-item-remove" onclick="removeFromCart(' + idx + ')" aria-label="Remove item">✕</button>';
        html += '</div>';
    });

    cartItems.innerHTML = html;
    if (cartTotal) cartTotal.textContent = 'Rs. ' + total.toLocaleString();
    if (cartCount) cartCount.textContent = cart.length + (cart.length === 1 ? ' item' : ' items');
}


// =============================
// VIEW DETAILS MODAL
// =============================

// Extended medicine data for the modal
var medicineDetails = {
    'Paracetamol 500mg': {
        dosage: '1-2 tablets every 4-6 hours as needed. Maximum 8 tablets in 24 hours.',
        sideEffects: 'Nausea, stomach pain, loss of appetite. Rarely: skin rash, liver damage with overdose.',
        precautions: 'Do not exceed recommended dose. Avoid alcohol. Consult a doctor if pregnant or breastfeeding.',
        manufacturer: 'GSK Pharmaceuticals',
        type: 'Tablet'
    },
    'Panadol Extra': {
        dosage: '1-2 tablets every 4-6 hours. Maximum 8 tablets in 24 hours.',
        sideEffects: 'Insomnia, nervousness (caffeine), nausea, allergic reactions.',
        precautions: 'Contains caffeine — avoid excessive tea/coffee. Not for children under 12.',
        manufacturer: 'GSK Pharmaceuticals',
        type: 'Tablet'
    },
    'Brufen 400mg': {
        dosage: '1 tablet 3 times daily after meals.',
        sideEffects: 'Stomach upset, nausea, dizziness, headache. Rarely: GI bleeding.',
        precautions: 'Take with food. Avoid if you have a history of stomach ulcers or kidney issues.',
        manufacturer: 'Abbott Laboratories',
        type: 'Tablet'
    },
    'Ibuprofen 200mg': {
        dosage: '1-2 tablets every 4-6 hours. Maximum 6 tablets in 24 hours.',
        sideEffects: 'Stomach pain, heartburn, dizziness. Rarely: allergic reactions.',
        precautions: 'Take with food or milk. Not recommended for patients with asthma.',
        manufacturer: 'Sami Pharmaceuticals',
        type: 'Tablet'
    },
    'Diclofenac 50mg': {
        dosage: '1 tablet 2-3 times daily with meals.',
        sideEffects: 'Abdominal pain, nausea, headache. Rarely: liver/kidney issues.',
        precautions: 'Avoid in patients with cardiovascular disease. Do not use long-term without doctor advice.',
        manufacturer: 'Novartis Pakistan',
        type: 'Tablet'
    },
    'Aspirin 75mg': {
        dosage: '1 tablet daily, preferably with food.',
        sideEffects: 'Stomach irritation, bleeding, bruising.',
        precautions: 'Not for children under 16. Avoid if allergic to NSAIDs. Consult doctor before surgery.',
        manufacturer: 'Bayer Pharmaceuticals',
        type: 'Tablet'
    },
    'Amoxicillin 500mg': {
        dosage: '1 capsule 3 times daily for 5-7 days, or as prescribed.',
        sideEffects: 'Diarrhea, nausea, skin rash. Rarely: severe allergic reactions.',
        precautions: 'Complete the full course. Inform doctor of penicillin allergy. Take at even intervals.',
        manufacturer: 'GlaxoSmithKline',
        type: 'Capsule'
    },
    'Azithromycin 250mg': {
        dosage: '2 capsules on day 1, then 1 capsule daily for 4 days.',
        sideEffects: 'Diarrhea, nausea, abdominal pain. Rarely: liver problems.',
        precautions: 'Take on empty stomach or 2 hours after meals. Complete full course of treatment.',
        manufacturer: 'Pfizer Inc.',
        type: 'Capsule'
    },
    'Cetirizine 10mg': {
        dosage: '1 tablet daily, preferably in the evening.',
        sideEffects: 'Drowsiness, dry mouth, fatigue. Usually mild.',
        precautions: 'May cause drowsiness in some — avoid driving if affected. Avoid alcohol.',
        manufacturer: 'Sanofi Pakistan',
        type: 'Tablet'
    },
    'Cough Syrup': {
        dosage: 'Adults: 10ml every 6-8 hours. Children (6-12): 5ml every 6-8 hours.',
        sideEffects: 'Drowsiness, dizziness, nausea. Mild stomach upset.',
        precautions: 'Do not use with other cough/cold medications. Avoid driving. Not for children under 6.',
        manufacturer: 'Abbott Laboratories',
        type: 'Syrup'
    },
    'Nasal Spray': {
        dosage: '1-2 sprays per nostril, 2-3 times daily.',
        sideEffects: 'Temporary burning/stinging sensation, sneezing. Rarely: nosebleeds.',
        precautions: 'Do not use for more than 3-5 days continuously. Keep nozzle clean.',
        manufacturer: 'Medica Pharma',
        type: 'Spray'
    },
    'Vitamin C 1000mg': {
        dosage: '1 tablet daily with water or meals.',
        sideEffects: 'Stomach upset, diarrhea with very high doses.',
        precautions: 'Safe for daily use. Consult doctor if you have kidney stones history.',
        manufacturer: 'Nutrifactor',
        type: 'Tablet'
    },
    'Vitamin D3': {
        dosage: '1 capsule daily or as recommended by doctor.',
        sideEffects: 'Excessive doses may cause nausea, weakness, kidney problems.',
        precautions: 'Do not exceed recommended dose. Get levels checked periodically.',
        manufacturer: 'Nutrifactor',
        type: 'Capsule'
    },
    'Multivitamins': {
        dosage: '1 tablet daily after breakfast.',
        sideEffects: 'Mild nausea, stomach upset. Usually well-tolerated.',
        precautions: 'Do not take with other vitamin supplements without consulting a doctor.',
        manufacturer: 'Centrum / Nutrifactor',
        type: 'Tablet'
    },
    'Calcium Tablets': {
        dosage: '1 tablet twice daily, preferably after meals.',
        sideEffects: 'Constipation, bloating, gas.',
        precautions: 'Take with Vitamin D for better absorption. Space out from other medications.',
        manufacturer: 'Nutrifactor',
        type: 'Tablet'
    },
    'Metformin 500mg': {
        dosage: '1 tablet 2-3 times daily with meals, as prescribed.',
        sideEffects: 'Nausea, diarrhea, stomach pain, metallic taste.',
        precautions: 'Take with food. Regular blood sugar monitoring required. Avoid alcohol.',
        manufacturer: 'Merck Pharmaceuticals',
        type: 'Tablet'
    },
    'Insulin Pen': {
        dosage: 'As prescribed by your endocrinologist. Usually before meals.',
        sideEffects: 'Low blood sugar (hypoglycemia), injection site reactions, weight gain.',
        precautions: 'Store in refrigerator. Monitor blood sugar regularly. Rotate injection sites.',
        manufacturer: 'Novo Nordisk',
        type: 'Injectable Pen'
    },
    'Glucose Powder': {
        dosage: '2-3 tablespoons mixed in water, as needed for energy.',
        sideEffects: 'Generally well-tolerated. May raise blood sugar levels.',
        precautions: 'Diabetic patients should use with caution and monitoring.',
        manufacturer: 'Glucon-D / Local Brands',
        type: 'Powder'
    },
    'Omeprazole 20mg': {
        dosage: '1 capsule daily, 30 minutes before breakfast.',
        sideEffects: 'Headache, stomach pain, diarrhea. Rarely: vitamin B12 deficiency with long-term use.',
        precautions: 'Do not use long-term without doctor supervision. Take before meals.',
        manufacturer: 'AstraZeneca',
        type: 'Capsule'
    },
    'Esomeprazole 40mg': {
        dosage: '1 capsule daily before breakfast for 4-8 weeks.',
        sideEffects: 'Headache, nausea, flatulence. Rarely: bone fractures with prolonged use.',
        precautions: 'Short-term use recommended. Consult doctor for long-term therapy.',
        manufacturer: 'AstraZeneca',
        type: 'Capsule'
    },
    'Antacid Tablets': {
        dosage: '1-2 tablets chewed after meals and at bedtime.',
        sideEffects: 'Constipation or diarrhea depending on formulation. Gas.',
        precautions: 'Do not take within 2 hours of other medications. Not for daily prolonged use.',
        manufacturer: 'Reckitt Benckiser',
        type: 'Chewable Tablet'
    },
    'ORS Sachets': {
        dosage: 'Dissolve 1 sachet in 1 liter of clean water. Sip frequently.',
        sideEffects: 'None when used as directed. Over-concentration may cause nausea.',
        precautions: 'Use only clean drinking water. Discard unused solution after 24 hours.',
        manufacturer: 'WHO Standard Formula',
        type: 'Sachet'
    },
    'Hydrocortisone Cream': {
        dosage: 'Apply a thin layer to affected area 1-2 times daily.',
        sideEffects: 'Skin thinning, burning sensation with prolonged use.',
        precautions: 'Do not use on face for more than 5 days. Avoid contact with eyes.',
        manufacturer: 'Pfizer Inc.',
        type: 'Cream'
    },
    'Antiseptic Solution': {
        dosage: 'Apply directly or dilute for wound cleaning. Use as needed.',
        sideEffects: 'Temporary stinging or skin irritation.',
        precautions: 'For external use only. Avoid contact with eyes and mucous membranes.',
        manufacturer: 'Dettol / Local Brands',
        type: 'Liquid Solution'
    },
    'Bandages Pack': {
        dosage: 'Apply over clean wound. Change daily or when wet/dirty.',
        sideEffects: 'Skin irritation from adhesive in rare cases.',
        precautions: 'Clean wound before applying. Seek medical attention for deep or infected wounds.',
        manufacturer: 'Johnson & Johnson',
        type: 'Adhesive Bandages'
    },
    'Hand Sanitizer': {
        dosage: 'Apply generous amount and rub hands together for 20 seconds.',
        sideEffects: 'Dryness with frequent use. Avoid broken skin.',
        precautions: 'For external use only. Keep away from fire/flame. Not a substitute for handwashing.',
        manufacturer: 'Lifebuoy / Local Brands',
        type: 'Gel'
    },
    'Digital Thermometer': {
        dosage: 'Place under tongue or armpit. Wait for beep signal.',
        sideEffects: 'None.',
        precautions: 'Clean with alcohol wipe before and after use. Replace battery when display fades.',
        manufacturer: 'Omron / Generic',
        type: 'Medical Device'
    },
    'Eye Drops': {
        dosage: '1-2 drops in each eye, 3-4 times daily or as needed.',
        sideEffects: 'Temporary blurred vision, mild stinging.',
        precautions: 'Do not touch dropper tip. Discard 28 days after opening. Remove contact lenses first.',
        manufacturer: 'Alcon Laboratories',
        type: 'Eye Drops'
    },
    'Baby Gripe Water': {
        dosage: 'Infants (1-6 months): 2.5ml. Babies (6-12 months): 5ml. Give before or after feeds.',
        sideEffects: 'Rare. Some babies may have slight stomach upset.',
        precautions: 'Shake well before use. Do not exceed recommended dose. Not for newborns under 1 month.',
        manufacturer: 'Woodward\'s',
        type: 'Syrup'
    },
    'Baby Diaper Cream': {
        dosage: 'Apply a thick layer at each diaper change, especially at bedtime.',
        sideEffects: 'Rarely causes skin irritation. Discontinue if rash worsens.',
        precautions: 'For external use only. Keep away from baby\'s eyes and mouth.',
        manufacturer: 'Sudocrem / Desitin',
        type: 'Cream'
    }
};

function openDetailModal(card) {
    var modal = document.getElementById('detailModal');
    if (!modal) return;

    var name = card.getAttribute('data-name');
    var category = card.getAttribute('data-category');
    var desc = card.querySelector('.card-desc').textContent;
    var price = card.querySelector('.card-price').textContent;
    var imgSrc = card.querySelector('.card-image img').getAttribute('src');
    var availability = card.querySelector('.card-availability');
    var availText = availability ? availability.textContent : 'In Stock';
    var availClass = availability && availability.classList.contains('limited') ? 'limited' : 'in-stock';

    var details = medicineDetails[name] || {
        dosage: 'Follow dosage instructions on the packaging or as prescribed by your doctor.',
        sideEffects: 'Consult the product leaflet for side effects information.',
        precautions: 'Read all warnings on the product label. Consult a healthcare provider if unsure.',
        manufacturer: 'Verified Manufacturer',
        type: 'Medicine'
    };

    document.getElementById('modalImg').src = imgSrc;
    document.getElementById('modalImg').alt = name;
    document.getElementById('modalName').textContent = name;
    document.getElementById('modalCategory').textContent = category;
    document.getElementById('modalDesc').textContent = desc;
    document.getElementById('modalPrice').textContent = price;
    document.getElementById('modalAvailability').textContent = availText;
    document.getElementById('modalAvailability').className = 'modal-availability ' + availClass;
    document.getElementById('modalDosage').textContent = details.dosage;
    document.getElementById('modalSideEffects').textContent = details.sideEffects;
    document.getElementById('modalPrecautions').textContent = details.precautions;
    document.getElementById('modalManufacturer').textContent = details.manufacturer;
    document.getElementById('modalType').textContent = details.type;

    // Set up Add to Cart in modal
    var modalCartBtn = document.getElementById('modalAddToCart');
    if (modalCartBtn) {
        modalCartBtn.onclick = function () {
            addToCart(name, parsePrice(price), category, imgSrc);
        };
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeDetailModal() {
    var modal = document.getElementById('detailModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}


// =============================
// HAMBURGER MENU TOGGLE
// =============================
document.addEventListener('DOMContentLoaded', function () {
    var hamburger = document.getElementById('hamburger');
    var navLinks = document.getElementById('navLinks');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function () {
            navLinks.classList.toggle('active');
            hamburger.classList.toggle('active');
        });

        var links = navLinks.querySelectorAll('a');
        links.forEach(function (link) {
            link.addEventListener('click', function () {
                navLinks.classList.remove('active');
                hamburger.classList.remove('active');
            });
        });

        document.addEventListener('click', function (e) {
            if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
                navLinks.classList.remove('active');
                hamburger.classList.remove('active');
            }
        });
    }
});


// =============================
// MEDICINE SEARCH FUNCTIONALITY
// =============================
function initMedicineSearch() {
    var searchInput = document.getElementById('medicineSearch');
    var medicineCards = document.querySelectorAll('.medicine-card');
    var noResults = document.getElementById('noResults');
    var resultCount = document.getElementById('resultCount');

    if (!searchInput || !medicineCards.length) return;

    searchInput.addEventListener('input', function () {
        var query = this.value.toLowerCase().trim();
        var visibleCount = 0;

        medicineCards.forEach(function (card) {
            var name = card.getAttribute('data-name').toLowerCase();
            var category = card.getAttribute('data-category').toLowerCase();

            if (name.includes(query) || category.includes(query)) {
                card.style.display = '';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        if (resultCount) {
            resultCount.textContent = visibleCount;
        }

        if (noResults) {
            if (visibleCount === 0 && query !== '') {
                noResults.style.display = 'block';
            } else {
                noResults.style.display = 'none';
            }
        }
    });
}


// =============================
// CATEGORY FILTER FUNCTIONALITY
// =============================
function initCategoryFilter() {
    var filterButtons = document.querySelectorAll('.filter-btn');
    var medicineCards = document.querySelectorAll('.medicine-card');
    var resultCount = document.getElementById('resultCount');
    var noResults = document.getElementById('noResults');

    if (!filterButtons.length || !medicineCards.length) return;

    filterButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            filterButtons.forEach(function (b) {
                b.classList.remove('active');
            });
            this.classList.add('active');

            var filter = this.getAttribute('data-filter');
            var visibleCount = 0;

            medicineCards.forEach(function (card) {
                if (filter === 'all' || card.getAttribute('data-category') === filter) {
                    card.style.display = '';
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                }
            });

            if (resultCount) {
                resultCount.textContent = visibleCount;
            }

            if (noResults) {
                noResults.style.display = visibleCount === 0 ? 'block' : 'none';
            }

            var searchInput = document.getElementById('medicineSearch');
            if (searchInput) {
                searchInput.value = '';
            }
        });
    });
}


// =============================
// CONTACT FORM VALIDATION
// =============================
function initContactForm() {
    var form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var isValid = true;

        var errorGroups = form.querySelectorAll('.form-group.error');
        errorGroups.forEach(function (group) {
            group.classList.remove('error');
        });

        var name = document.getElementById('contactName');
        if (!name.value.trim()) {
            showError(name, 'Please enter your name.');
            isValid = false;
        } else if (name.value.trim().length < 2) {
            showError(name, 'Name must be at least 2 characters long.');
            isValid = false;
        }

        var email = document.getElementById('contactEmail');
        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.value.trim()) {
            showError(email, 'Please enter your email address.');
            isValid = false;
        } else if (!emailRegex.test(email.value.trim())) {
            showError(email, 'Please enter a valid email address.');
            isValid = false;
        }

        var phone = document.getElementById('contactPhone');
        var phoneDigits = phone.value.replace(/\D/g, '');
        if (!phone.value.trim()) {
            showError(phone, 'Please enter your phone number.');
            isValid = false;
        } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
            showError(phone, 'Phone number must be between 10 and 15 digits.');
            isValid = false;
        }

        var subject = document.getElementById('contactSubject');
        if (!subject.value.trim()) {
            showError(subject, 'Please enter a subject.');
            isValid = false;
        }

        var message = document.getElementById('contactMessage');
        if (!message.value.trim()) {
            showError(message, 'Please enter your message.');
            isValid = false;
        } else if (message.value.trim().length < 10) {
            showError(message, 'Message must be at least 10 characters long.');
            isValid = false;
        }

        if (isValid) {
            form.style.display = 'none';
            var successMsg = document.getElementById('formSuccess');
            if (successMsg) {
                successMsg.style.display = 'block';
            }
        }
    });
}

function showError(input, message) {
    var formGroup = input.closest('.form-group');
    formGroup.classList.add('error');
    var errorMsg = formGroup.querySelector('.error-message');
    if (errorMsg) {
        errorMsg.textContent = message;
    }
}

document.addEventListener('DOMContentLoaded', function () {
    var formInputs = document.querySelectorAll('.form-group input, .form-group textarea');
    formInputs.forEach(function (input) {
        input.addEventListener('input', function () {
            var group = this.closest('.form-group');
            if (group) {
                group.classList.remove('error');
            }
        });
    });
});


// =============================
// WIRE UP VIEW DETAILS & ADD TO CART BUTTONS
// =============================
function initMedicineButtons() {
    // View Details buttons (both <button> and <a> with class .card-btn-details)
    var detailBtns = document.querySelectorAll('.card-btn-details');
    detailBtns.forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            var card = this.closest('.medicine-card');
            if (card) openDetailModal(card);
        });
    });

    // Add to Cart buttons on cards
    var cartBtns = document.querySelectorAll('.card-btn-cart');
    cartBtns.forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            var card = this.closest('.medicine-card');
            if (!card) return;
            var name = card.getAttribute('data-name');
            var category = card.getAttribute('data-category');
            var price = parsePrice(card.querySelector('.card-price').textContent);
            var imgSrc = card.querySelector('.card-image img').getAttribute('src');
            addToCart(name, price, category, imgSrc);
        });
    });

    // Cart icon click
    var cartIcons = document.querySelectorAll('.nav-cart-btn');
    cartIcons.forEach(function (icon) {
        icon.addEventListener('click', function (e) {
            e.preventDefault();
            openCartDrawer();
        });
    });

    // Cart drawer close
    var closeBtn = document.getElementById('closeCartDrawer');
    if (closeBtn) closeBtn.addEventListener('click', closeCartDrawer);

    var overlay = document.getElementById('cartOverlay');
    if (overlay) overlay.addEventListener('click', closeCartDrawer);

    // Detail modal close
    var modalClose = document.getElementById('closeDetailModal');
    if (modalClose) modalClose.addEventListener('click', closeDetailModal);

    var modalOverlay = document.getElementById('detailModal');
    if (modalOverlay) {
        modalOverlay.addEventListener('click', function (e) {
            if (e.target === modalOverlay) closeDetailModal();
        });
    }

    // Checkout button
    var checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function () {
            if (cart.length === 0) {
                showToast('Your cart is empty!', 'error');
                return;
            }
            var total = cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
            showToast('Order placed! Total: Rs. ' + total.toLocaleString(), 'success');
            cart = [];
            saveCart();
            renderCartDrawer();
            closeCartDrawer();
        });
    }

    // Clear cart button
    var clearBtn = document.getElementById('clearCartBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', function () {
            cart = [];
            saveCart();
            renderCartDrawer();
            showToast('Cart cleared', 'info');
        });
    }
}


// =============================
// INJECT MODAL & CART DRAWER HTML
// =============================
function injectGlobalHTML() {
    // Only inject once
    if (document.getElementById('detailModal')) return;

    var modalHTML = '' +
        '<!-- Detail Modal -->' +
        '<div class="detail-modal-overlay" id="detailModal">' +
        '  <div class="detail-modal">' +
        '    <button class="detail-modal-close" id="closeDetailModal" aria-label="Close modal">✕</button>' +
        '    <div class="detail-modal-content">' +
        '      <div class="detail-modal-image">' +
        '        <img id="modalImg" src="" alt="">' +
        '      </div>' +
        '      <div class="detail-modal-info">' +
        '        <span class="modal-category" id="modalCategory"></span>' +
        '        <h2 class="modal-name" id="modalName"></h2>' +
        '        <p class="modal-desc" id="modalDesc"></p>' +
        '        <div class="modal-meta-row">' +
        '          <div class="modal-meta-item"><span class="modal-meta-label">Price</span><span class="modal-meta-value modal-price" id="modalPrice"></span></div>' +
        '          <div class="modal-meta-item"><span class="modal-meta-label">Status</span><span id="modalAvailability" class="modal-availability in-stock"></span></div>' +
        '          <div class="modal-meta-item"><span class="modal-meta-label">Type</span><span class="modal-meta-value" id="modalType"></span></div>' +
        '          <div class="modal-meta-item"><span class="modal-meta-label">Manufacturer</span><span class="modal-meta-value" id="modalManufacturer"></span></div>' +
        '        </div>' +
        '        <div class="modal-detail-section">' +
        '          <h4>💊 Dosage</h4>' +
        '          <p id="modalDosage"></p>' +
        '        </div>' +
        '        <div class="modal-detail-section">' +
        '          <h4>⚠️ Side Effects</h4>' +
        '          <p id="modalSideEffects"></p>' +
        '        </div>' +
        '        <div class="modal-detail-section">' +
        '          <h4>📋 Precautions</h4>' +
        '          <p id="modalPrecautions"></p>' +
        '        </div>' +
        '        <button class="modal-add-to-cart-btn" id="modalAddToCart">🛒 Add to Cart</button>' +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '</div>' +
        '' +
        '<!-- Cart Overlay -->' +
        '<div class="cart-overlay" id="cartOverlay"></div>' +
        '' +
        '<!-- Cart Drawer -->' +
        '<div class="cart-drawer" id="cartDrawer">' +
        '  <div class="cart-drawer-header">' +
        '    <div>' +
        '      <h3>🛒 Your Cart</h3>' +
        '      <span class="cart-drawer-count" id="cartDrawerCount">0 items</span>' +
        '    </div>' +
        '    <button class="cart-drawer-close" id="closeCartDrawer" aria-label="Close cart">✕</button>' +
        '  </div>' +
        '  <div class="cart-drawer-body">' +
        '    <div class="cart-empty" id="cartEmpty">' +
        '      <div class="cart-empty-icon">🛒</div>' +
        '      <h4>Your cart is empty</h4>' +
        '      <p>Browse our medicines and add items to your cart.</p>' +
        '    </div>' +
        '    <div class="cart-items" id="cartItems"></div>' +
        '  </div>' +
        '  <div class="cart-drawer-footer" id="cartFooter" style="display:none;">' +
        '    <div class="cart-total-row">' +
        '      <span class="cart-total-label">Total</span>' +
        '      <span class="cart-total-value" id="cartTotal">Rs. 0</span>' +
        '    </div>' +
        '    <button class="cart-checkout-btn" id="checkoutBtn">Proceed to Checkout</button>' +
        '    <button class="cart-clear-btn" id="clearCartBtn">Clear Cart</button>' +
        '  </div>' +
        '</div>';

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}


// =============================
// INITIALIZE ALL SCRIPTS
// =============================
document.addEventListener('DOMContentLoaded', function () {
    injectGlobalHTML();
    initMedicineSearch();
    initCategoryFilter();
    initContactForm();
    initMedicineButtons();
    updateCartBadge();
});

// Escape key to close modals
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closeDetailModal();
        closeCartDrawer();
    }
});
