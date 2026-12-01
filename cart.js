document.addEventListener("DOMContentLoaded", function () {
    const SHIPPING_FEE = 100; // عرض الشحن الموحد لأي محافظة
    const STORE_PHONE = "201091190905"; // رقم المتجر بدون علامة +
    let cart = JSON.parse(localStorage.getItem('myCart')) || [];

    const cartContainer = document.getElementById('cart-container');
    const subtotalEls = document.querySelectorAll('.cart-subtotal, .total');
    const shippingSpan = document.getElementById('shipping-cost');
    const finalTotalSpan = document.getElementById('final-total');
    const completeBtn = document.getElementById('complete-btn');
    const addressBox = document.getElementById('address-box');
    const confirmOrderBtn = document.getElementById('confirm-order');

    function updateSummaryUI(productsTotal) {
        const cleanTotal = Number(productsTotal) || 0;
        const shippingCost = cleanTotal > 0 ? SHIPPING_FEE : 0;
        const finalTotal = cleanTotal + shippingCost;

        subtotalEls.forEach((el) => {
            el.textContent = cleanTotal;
        });

        if (shippingSpan) {
            shippingSpan.textContent = `${shippingCost} EGP`;
        }

        if (finalTotalSpan) {
            finalTotalSpan.textContent = `${finalTotal} EGP`;
        }
    }

    function renderCart() {
        let total = 0;

        if (!cartContainer) return;

        if (cart.length === 0) {
            cartContainer.innerHTML = "<p>السلة فارغة حالياً 🛍️</p>";
            updateSummaryUI(0);
            return;
        }

        cartContainer.innerHTML = "";

        cart.forEach((item, index) => {
            const price = Number(item.price) || 0;
            const quantity = Number(item.quantity) || 1;
            const itemTotal = price * quantity;
            total += itemTotal;

            cartContainer.innerHTML += `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; border-bottom:1px solid #ddd; margin-bottom: 8px; background: #fff; border-radius: 6px;">
                    <div>
                        <strong style="font-size: 16px;">${item.name}</strong><br>
                        <small style="color: #363535;">${price} EGP</small>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <button type="button" onclick="decreaseQty(${index})" style="background:#ddd; border:none; width:28px; height:28px; border-radius:4px; cursor:pointer; font-weight:bold;">-</button>
                        <span style="font-weight:bold; min-width:20px; text-align:center;">${quantity}</span>
                        <button type="button" onclick="increaseQty(${index})" style="background:#ddd; border:none; width:28px; height:28px; border-radius:4px; cursor:pointer; font-weight:bold;">+</button>
                    </div>
                    <div>
                        <strong>${itemTotal} EGP</strong>
                    </div>
                    <button type="button" onclick="removeItem(${index})" style="background:#ff4d4d; color:white; border:none; padding:6px 10px; border-radius:5px; cursor:pointer;">حذف</button>
                </div>
            `;
        });

        updateSummaryUI(total);
    }

    function saveCart() {
        localStorage.setItem('myCart', JSON.stringify(cart));
    }

    // زيادة الكمية (+)
    window.increaseQty = function (index) {
        if (!cart[index]) return;
        cart[index].quantity = (Number(cart[index].quantity) || 1) + 1;
        saveCart();
        renderCart();
    };

    // إنقاص الكمية (-)
    window.decreaseQty = function (index) {
        if (!cart[index]) return;
        const currentQty = Number(cart[index].quantity) || 1;
        if (currentQty > 1) {
            cart[index].quantity = currentQty - 1;
        } else {
            cart.splice(index, 1);
        }
        saveCart();
        renderCart();
    };

    // حذف منتج تماماً
    window.removeItem = function (index) {
        if (!cart[index]) return;
        cart.splice(index, 1);
        saveCart();
        renderCart();
    };

    // توليد رقم طلب فريد بالتاريخ ورقم عشوائي
    function generateOrderId() {
        const now = new Date();
        const datePart = now.toISOString().slice(0, 10).replace(/-/g, "");
        const randomPart = Math.floor(100 + Math.random() * 900);
        return `ORD-${datePart}-${randomPart}`;
    }

    // حفظ الطلب محلياً لسهولة التتبع أو الإلغاء لاحقاً
    function saveOrderLocally(orderData) {
        const orders = JSON.parse(localStorage.getItem('myOrders')) || [];
        orders.unshift(orderData);
        localStorage.setItem('myOrders', JSON.stringify(orders));
    }

    renderCart();

    // إظهار صندوق العنوان
    if (completeBtn && addressBox) {
        completeBtn.addEventListener('click', function () {
            addressBox.style.display = 'block';
        });
    }

    // تأكيد الطلب وإرساله للواتساب
    if (confirmOrderBtn) {
        confirmOrderBtn.addEventListener('click', function () {
            const addressInput = document.getElementById('address');
            const phoneInput = document.getElementById('phone');
            const address = addressInput ? addressInput.value.trim() : "";
            const phone = phoneInput ? phoneInput.value.trim() : "";

            if (address === "" || phone === "") {
                alert("من فضلك اكتب العنوان ورقم التليفون!");
                return;
            }

            if (cart.length === 0) {
                alert("السلة فارغة!");
                return;
            }

            let productsListText = "";
            let productsTotal = 0;

            cart.forEach((item, index) => {
                const qty = Number(item.quantity) || 1;
                const price = Number(item.price) || 0;
                const subTotal = price * qty;
                productsTotal += subTotal;
                productsListText += `${index + 1}. ${item.name} | الكمية: ${qty} | الإجمالي: ${subTotal} EGP\n`;
            });

            const orderId = generateOrderId();
            const shippingCost = SHIPPING_FEE;
            const finalTotal = productsTotal + shippingCost;

            const newOrder = {
                orderId,
                items: cart,
                productsTotal,
                shippingCost,
                finalTotal,
                address,
                phone,
                status: "قيد المراجعة",
                createdAt: new Date().toISOString()
            };

            saveOrderLocally(newOrder);

            const message =
                `طلب جديد من المتجر 🛍️\n` +
                `*رقم الطلب:* ${orderId}\n\n` +
                `*المنتجات:*\n${productsListText}\n` +
                `*إجمالي المنتجات:* ${productsTotal} EGP\n` +
                `*تكلفة الشحن:* ${shippingCost} EGP (عرض الشحن الموحد لجميع المحافظات)\n` +
                `*الإجمالي النهائي:* ${finalTotal} EGP\n\n` +
                `*العنوان:* ${address}\n` +
                `*رقم التواصل:* ${phone}`;

            const whatsappUrl = `https://wa.me/${STORE_PHONE}?text=${encodeURIComponent(message)}`;

            window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
            localStorage.removeItem('myCart');
            cart = [];
            renderCart();

            if (addressBox) {
                addressBox.style.display = 'none';
            }
        });
    }
});

