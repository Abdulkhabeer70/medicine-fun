/* ============================
   MedCare Pharmacy - Checkout Page JS
   ============================ */

document.addEventListener('DOMContentLoaded', function () {
    var checkoutCart = JSON.parse(localStorage.getItem('medcareCart')) || [];
    var DELIVERY_FEE = 100;
    var FREE_DELIVERY_THRESHOLD = 500;

    var orderData = {}; // Store order data for receipt

    // Elements
    var step1 = document.getElementById('checkoutStep1');
    var step2 = document.getElementById('checkoutStep2');
    var step3 = document.getElementById('checkoutStep3');
    var step1Ind = document.getElementById('step1Indicator');
    var step2Ind = document.getElementById('step2Indicator');
    var step3Ind = document.getElementById('step3Indicator');

    if (!step1) return; // Not on checkout page

    // =============================
    // RENDER ORDER ITEMS (Step 1)
    // =============================
    function renderCheckoutItems() {
        var container = document.getElementById('checkoutItems');
        var emptyMsg = document.getElementById('checkoutEmpty');
        var goBtn = document.getElementById('goToStep2');

        if (checkoutCart.length === 0) {
            container.innerHTML = '';
            if (emptyMsg) emptyMsg.style.display = 'flex';
            if (goBtn) goBtn.style.display = 'none';
            updateTotals();
            return;
        }

        if (emptyMsg) emptyMsg.style.display = 'none';
        if (goBtn) goBtn.style.display = 'block';

        var html = '';
        checkoutCart.forEach(function (item, idx) {
            var subtotal = item.price * item.qty;
            html += '<div class="checkout-item">';
            html += '  <div class="checkout-item-img"><img src="' + item.img + '" alt="' + item.name + '"></div>';
            html += '  <div class="checkout-item-info">';
            html += '    <h4>' + item.name + '</h4>';
            html += '    <span class="checkout-item-cat">' + item.category + '</span>';
            html += '    <div class="checkout-item-meta">';
            html += '      <span class="checkout-item-price">Rs. ' + item.price + ' × ' + item.qty + '</span>';
            html += '      <span class="checkout-item-subtotal">Rs. ' + subtotal.toLocaleString() + '</span>';
            html += '    </div>';
            html += '  </div>';
            html += '  <div class="checkout-item-actions">';
            html += '    <div class="cart-qty-controls">';
            html += '      <button class="cart-qty-btn checkout-qty-btn" data-action="decrease" data-index="' + idx + '">−</button>';
            html += '      <span class="cart-qty-value">' + item.qty + '</span>';
            html += '      <button class="cart-qty-btn checkout-qty-btn" data-action="increase" data-index="' + idx + '">+</button>';
            html += '    </div>';
            html += '    <button class="checkout-remove-btn" data-index="' + idx + '">✕ Remove</button>';
            html += '  </div>';
            html += '</div>';
        });

        container.innerHTML = html;

        // Wire up quantity buttons
        var qtyBtns = container.querySelectorAll('.checkout-qty-btn');
        qtyBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var idx = parseInt(this.getAttribute('data-index'));
                var action = this.getAttribute('data-action');
                if (action === 'increase') {
                    checkoutCart[idx].qty++;
                } else {
                    checkoutCart[idx].qty--;
                    if (checkoutCart[idx].qty <= 0) {
                        checkoutCart.splice(idx, 1);
                    }
                }
                saveCheckoutCart();
                renderCheckoutItems();
            });
        });

        // Wire up remove buttons
        var removeBtns = container.querySelectorAll('.checkout-remove-btn');
        removeBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var idx = parseInt(this.getAttribute('data-index'));
                checkoutCart.splice(idx, 1);
                saveCheckoutCart();
                renderCheckoutItems();
                showToast('Item removed', 'info');
            });
        });

        updateTotals();
    }

    function saveCheckoutCart() {
        localStorage.setItem('medcareCart', JSON.stringify(checkoutCart));
        // Update badge
        if (typeof updateCartBadge === 'function') updateCartBadge();
    }

    function updateTotals() {
        var subtotal = checkoutCart.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
        var delivery = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : DELIVERY_FEE;
        var grandTotal = subtotal + delivery;
        var itemCount = checkoutCart.reduce(function (sum, item) { return sum + item.qty; }, 0);

        var subEl = document.getElementById('checkoutSubtotal');
        var delEl = document.getElementById('checkoutDelivery');
        var grandEl = document.getElementById('checkoutGrandTotal');
        var grand2El = document.getElementById('checkoutGrandTotal2');
        var countEl = document.getElementById('checkoutItemCount2');

        if (subEl) subEl.textContent = 'Rs. ' + subtotal.toLocaleString();
        if (delEl) {
            delEl.textContent = delivery === 0 ? 'FREE' : 'Rs. ' + delivery;
            delEl.style.color = delivery === 0 ? '#059669' : '';
        }
        if (grandEl) grandEl.textContent = 'Rs. ' + grandTotal.toLocaleString();
        if (grand2El) grand2El.textContent = 'Rs. ' + grandTotal.toLocaleString();
        if (countEl) countEl.textContent = itemCount + (itemCount === 1 ? ' item' : ' items');

        // Store for order data
        orderData.subtotal = subtotal;
        orderData.delivery = delivery;
        orderData.grandTotal = grandTotal;
        orderData.itemCount = itemCount;
    }

    // =============================
    // STEP NAVIGATION
    // =============================
    function goToStep(stepNum) {
        // Hide all
        [step1, step2, step3].forEach(function (s) { s.classList.remove('active'); });
        [step1Ind, step2Ind, step3Ind].forEach(function (s) {
            s.classList.remove('active');
            s.classList.remove('completed');
        });

        // Show target
        if (stepNum === 1) {
            step1.classList.add('active');
            step1Ind.classList.add('active');
        } else if (stepNum === 2) {
            step2.classList.add('active');
            step1Ind.classList.add('completed');
            step2Ind.classList.add('active');
            updateTotals();
        } else if (stepNum === 3) {
            step3.classList.add('active');
            step1Ind.classList.add('completed');
            step2Ind.classList.add('completed');
            step3Ind.classList.add('active');
        }

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Go to Step 2
    var goToStep2Btn = document.getElementById('goToStep2');
    if (goToStep2Btn) {
        goToStep2Btn.addEventListener('click', function () {
            if (checkoutCart.length === 0) {
                showToast('Your cart is empty!', 'error');
                return;
            }
            goToStep(2);
        });
    }

    // Back to Step 1
    var backBtn = document.getElementById('backToStep1');
    if (backBtn) {
        backBtn.addEventListener('click', function () {
            goToStep(1);
        });
    }

    // =============================
    // PAYMENT METHOD TOGGLE
    // =============================
    var paymentOptions = document.querySelectorAll('.payment-option');
    paymentOptions.forEach(function (opt) {
        opt.addEventListener('click', function () {
            paymentOptions.forEach(function (o) { o.classList.remove('active'); });
            this.classList.add('active');
        });
    });

    // =============================
    // PLACE ORDER (Step 2 → 3)
    // =============================
    var placeOrderBtn = document.getElementById('placeOrderBtn');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', function () {
            if (!validateCheckoutForm()) return;

            // Gather order data
            var now = new Date();
            orderData.orderId = 'MC-' + now.getFullYear() + '' +
                String(now.getMonth() + 1).padStart(2, '0') +
                String(now.getDate()).padStart(2, '0') + '-' +
                String(Math.floor(Math.random() * 9000) + 1000);
            orderData.date = now.toLocaleDateString('en-PK', {
                year: 'numeric', month: 'long', day: 'numeric'
            });
            orderData.time = now.toLocaleTimeString('en-PK', {
                hour: '2-digit', minute: '2-digit'
            });
            orderData.name = document.getElementById('checkoutName').value.trim();
            orderData.phone = document.getElementById('checkoutPhone').value.trim();
            orderData.email = document.getElementById('checkoutEmail').value.trim() || 'Not provided';
            orderData.address = document.getElementById('checkoutAddress').value.trim();
            orderData.notes = document.getElementById('checkoutNotes').value.trim() || 'None';
            orderData.items = JSON.parse(JSON.stringify(checkoutCart));

            var selectedPayment = document.querySelector('input[name="paymentMethod"]:checked');
            var paymentLabels = { cod: 'Cash on Delivery', bank: 'Bank Transfer', jazzcash: 'JazzCash / Easypaisa' };
            orderData.payment = paymentLabels[selectedPayment.value] || 'Cash on Delivery';

            updateTotals();

            // Populate confirmation
            document.getElementById('confirmOrderId').textContent = orderData.orderId;
            document.getElementById('confirmDate').textContent = orderData.date + ' at ' + orderData.time;
            document.getElementById('confirmTotal').textContent = 'Rs. ' + orderData.grandTotal.toLocaleString();
            document.getElementById('confirmPayment').textContent = orderData.payment;
            document.getElementById('confirmName').textContent = '👤 ' + orderData.name;
            document.getElementById('confirmPhone').textContent = '📞 ' + orderData.phone;
            document.getElementById('confirmAddress').textContent = '📍 ' + orderData.address;

            // Render confirmation items
            var confirmHtml = '';
            orderData.items.forEach(function (item) {
                confirmHtml += '<div class="confirm-item">';
                confirmHtml += '  <span class="confirm-item-name">' + item.name + ' × ' + item.qty + '</span>';
                confirmHtml += '  <span class="confirm-item-total">Rs. ' + (item.price * item.qty).toLocaleString() + '</span>';
                confirmHtml += '</div>';
            });
            confirmHtml += '<div class="confirm-item confirm-delivery">';
            confirmHtml += '  <span>Delivery Fee</span>';
            confirmHtml += '  <span>' + (orderData.delivery === 0 ? 'FREE' : 'Rs. ' + orderData.delivery) + '</span>';
            confirmHtml += '</div>';
            confirmHtml += '<div class="confirm-item confirm-grand-total">';
            confirmHtml += '  <span><strong>Grand Total</strong></span>';
            confirmHtml += '  <span><strong>Rs. ' + orderData.grandTotal.toLocaleString() + '</strong></span>';
            confirmHtml += '</div>';
            document.getElementById('confirmItems').innerHTML = confirmHtml;

            // Clear cart
            checkoutCart = [];
            localStorage.removeItem('medcareCart');
            if (typeof updateCartBadge === 'function') updateCartBadge();

            goToStep(3);
            showToast('Order placed successfully! 🎉', 'success');
        });
    }

    // =============================
    // FORM VALIDATION
    // =============================
    function validateCheckoutForm() {
        var valid = true;

        // Clear previous errors
        var groups = document.querySelectorAll('#checkoutForm .form-group');
        groups.forEach(function (g) { g.classList.remove('error'); });

        var name = document.getElementById('checkoutName');
        if (!name.value.trim() || name.value.trim().length < 2) {
            setFieldError(name, 'Please enter your full name (at least 2 characters).');
            valid = false;
        }

        var phone = document.getElementById('checkoutPhone');
        var phoneDigits = phone.value.replace(/\D/g, '');
        if (!phone.value.trim() || phoneDigits.length < 10 || phoneDigits.length > 15) {
            setFieldError(phone, 'Please enter a valid phone number (10-15 digits).');
            valid = false;
        }

        var email = document.getElementById('checkoutEmail');
        if (email.value.trim()) {
            var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.value.trim())) {
                setFieldError(email, 'Please enter a valid email address.');
                valid = false;
            }
        }

        var address = document.getElementById('checkoutAddress');
        if (!address.value.trim() || address.value.trim().length < 10) {
            setFieldError(address, 'Please enter your complete delivery address (at least 10 characters).');
            valid = false;
        }

        if (!valid) {
            showToast('Please fill in all required fields.', 'error');
        }

        return valid;
    }

    function setFieldError(input, message) {
        var group = input.closest('.form-group');
        group.classList.add('error');
        var msg = group.querySelector('.error-message');
        if (msg) msg.textContent = message;
    }

    // Clear errors on input
    var inputs = document.querySelectorAll('#checkoutForm input, #checkoutForm textarea');
    inputs.forEach(function (inp) {
        inp.addEventListener('input', function () {
            var g = this.closest('.form-group');
            if (g) g.classList.remove('error');
        });
    });

    // =============================
    // DOWNLOAD PDF RECEIPT
    // =============================
    var downloadBtn = document.getElementById('downloadReceiptBtn');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', function () {
            generateReceiptPDF();
        });
    }

    function generateReceiptPDF() {
        // Build the receipt HTML
        var itemsRows = '';
        orderData.items.forEach(function (item, i) {
            itemsRows += '<tr>' +
                '<td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px;">' + (i + 1) + '</td>' +
                '<td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px;">' + item.name + '</td>' +
                '<td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; text-align: center;">' + item.category + '</td>' +
                '<td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; text-align: center;">' + item.qty + '</td>' +
                '<td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; text-align: right;">Rs. ' + item.price + '</td>' +
                '<td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; text-align: right; font-weight: 600;">Rs. ' + (item.price * item.qty).toLocaleString() + '</td>' +
                '</tr>';
        });

        var receiptHTML = '<!DOCTYPE html>' +
            '<html><head><title>MedCare Receipt - ' + orderData.orderId + '</title>' +
            '<style>' +
            '  @page { size: A4; margin: 20mm; }' +
            '  * { margin: 0; padding: 0; box-sizing: border-box; }' +
            '  body { font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif; color: #1f2937; background: #fff; padding: 0; line-height: 1.6; }' +
            '  .receipt { max-width: 800px; margin: 0 auto; padding: 40px; }' +
            '  .receipt-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; border-bottom: 3px solid #10B981; padding-bottom: 20px; }' +
            '  .brand { font-size: 28px; font-weight: 700; color: #1f2937; }' +
            '  .brand span { color: #10B981; }' +
            '  .brand-sub { font-size: 12px; color: #6b7280; margin-top: 4px; }' +
            '  .receipt-title { text-align: right; }' +
            '  .receipt-title h2 { font-size: 22px; color: #10B981; margin-bottom: 4px; }' +
            '  .receipt-title p { font-size: 13px; color: #6b7280; }' +
            '  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 28px; }' +
            '  .info-box { background-color: #f9fafb; padding: 16px; border-radius: 8px; border: 1px solid #e5e7eb; }' +
            '  .info-box h4 { font-size: 13px; font-weight: 600; text-transform: uppercase; color: #6b7280; margin-bottom: 8px; letter-spacing: 0.5px; }' +
            '  .info-box p { font-size: 14px; color: #1f2937; margin-bottom: 3px; }' +
            '  table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }' +
            '  thead th { padding: 10px 12px; background-color: #10B981; color: white; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; }' +
            '  thead th:nth-child(4), thead th:nth-child(5), thead th:nth-child(6) { text-align: center; }' +
            '  thead th:last-child { text-align: right; }' +
            '  .totals-section { display: flex; justify-content: flex-end; margin-bottom: 30px; }' +
            '  .totals-box { width: 280px; }' +
            '  .total-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }' +
            '  .total-row.grand { border-top: 2px solid #10B981; margin-top: 8px; padding-top: 12px; font-size: 18px; font-weight: 700; color: #10B981; }' +
            '  .footer-note { text-align: center; padding: 20px 0; border-top: 1px solid #e5e7eb; margin-top: 20px; }' +
            '  .footer-note p { font-size: 13px; color: #6b7280; margin-bottom: 4px; }' +
            '  .footer-note .thanks { font-size: 16px; font-weight: 600; color: #10B981; margin-bottom: 8px; }' +
            '  @media print {' +
            '    body { padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }' +
            '    .receipt { padding: 0; }' +
            '    .no-print { display: none !important; }' +
            '  }' +
            '</style></head><body>' +
            '<div class="receipt">' +
            '  <div class="receipt-header">' +
            '    <div>' +
            '      <div class="brand">Med<span>Care</span> +</div>' +
            '      <div class="brand-sub">Your Trusted Neighborhood Pharmacy</div>' +
            '      <div class="brand-sub">123 Health Street, Medical Plaza, Lahore</div>' +
            '      <div class="brand-sub">Phone: +92 300 1234567 | info@medcarepharmacy.com</div>' +
            '    </div>' +
            '    <div class="receipt-title">' +
            '      <h2>RECEIPT</h2>' +
            '      <p><strong>Order ID:</strong> ' + orderData.orderId + '</p>' +
            '      <p><strong>Date:</strong> ' + orderData.date + '</p>' +
            '      <p><strong>Time:</strong> ' + orderData.time + '</p>' +
            '    </div>' +
            '  </div>' +
            '' +
            '  <div class="info-grid">' +
            '    <div class="info-box">' +
            '      <h4>Customer Details</h4>' +
            '      <p><strong>' + orderData.name + '</strong></p>' +
            '      <p>📞 ' + orderData.phone + '</p>' +
            '      <p>✉️ ' + orderData.email + '</p>' +
            '    </div>' +
            '    <div class="info-box">' +
            '      <h4>Delivery Details</h4>' +
            '      <p>📍 ' + orderData.address + '</p>' +
            '      <p>💳 ' + orderData.payment + '</p>' +
            '      <p>📝 ' + orderData.notes + '</p>' +
            '    </div>' +
            '  </div>' +
            '' +
            '  <table>' +
            '    <thead><tr>' +
            '      <th>#</th><th>Medicine</th><th style="text-align:center;">Category</th><th style="text-align:center;">Qty</th><th style="text-align:center;">Unit Price</th><th style="text-align:right;">Total</th>' +
            '    </tr></thead>' +
            '    <tbody>' + itemsRows + '</tbody>' +
            '  </table>' +
            '' +
            '  <div class="totals-section">' +
            '    <div class="totals-box">' +
            '      <div class="total-row"><span>Subtotal</span><span>Rs. ' + orderData.subtotal.toLocaleString() + '</span></div>' +
            '      <div class="total-row"><span>Delivery Fee</span><span>' + (orderData.delivery === 0 ? 'FREE' : 'Rs. ' + orderData.delivery) + '</span></div>' +
            '      <div class="total-row grand"><span>Grand Total</span><span>Rs. ' + orderData.grandTotal.toLocaleString() + '</span></div>' +
            '    </div>' +
            '  </div>' +
            '' +
            '  <div class="footer-note">' +
            '    <p class="thanks">Thank you for shopping with MedCare Pharmacy!</p>' +
            '    <p>This is a computer-generated receipt and does not require a signature.</p>' +
            '    <p>For queries, contact us at +92 300 1234567 or info@medcarepharmacy.com</p>' +
            '    <p>Mon - Sat: 9:00 AM - 10:00 PM</p>' +
            '  </div>' +
            '' +
            '  <div style="text-align: center; margin-top: 20px;" class="no-print">' +
            '    <button onclick="window.print()" style="padding: 12px 32px; background-color: #10B981; color: white; border: none; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; font-family: inherit;">🖨️ Print / Save as PDF</button>' +
            '  </div>' +
            '</div></body></html>';

        // Open in new window
        var receiptWindow = window.open('', '_blank', 'width=900,height=700');
        receiptWindow.document.write(receiptHTML);
        receiptWindow.document.close();

        // Auto-trigger print after load
        receiptWindow.onload = function () {
            setTimeout(function () {
                receiptWindow.print();
            }, 500);
        };
    }

    // =============================
    // INIT
    // =============================
    renderCheckoutItems();
});
