// Advanced JavaScript for PNR Organic Vermi Compost Website

const STORAGE_KEYS = Object.freeze({
    CART: 'cart',
    THEME: 'theme'
});

function safeJsonParse(value, fallback) {
    if (typeof value !== 'string') return fallback;
    try {
        return JSON.parse(value);
    } catch (error) {
        return fallback;
    }
}

function sanitizeText(value, maxLength = 120) {
    return String(value ?? '').replace(/[<>"'`]/g, '').trim().slice(0, maxLength);
}

function sanitizePositiveNumber(value, fallback = 0) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric) || numeric < 0) return fallback;
    return numeric;
}

// Shopping Cart Management
class ShoppingCart {
    constructor() {
        this.items = this.loadCart();
        this.updateCartUI();
    }

    loadCart() {
        const parsed = safeJsonParse(localStorage.getItem(STORAGE_KEYS.CART), []);
        if (!Array.isArray(parsed)) return [];

        return parsed
            .map((item) => ({
                id: sanitizeText(item?.id, 40),
                name: sanitizeText(item?.name, 80),
                price: sanitizePositiveNumber(item?.price, 0),
                image: sanitizeText(item?.image, 300),
                quantity: Math.max(1, Math.min(99, Math.floor(sanitizePositiveNumber(item?.quantity, 1))))
            }))
            .filter((item) => item.id && item.name);
    }

    addItem(product) {
        const existingItem = this.items.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({ ...product, quantity: 1 });
        }
        this.saveCart();
        this.updateCartUI();
        this.showNotification('Product added to cart!');
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartUI();
    }

    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = Math.max(1, Math.min(99, Math.floor(sanitizePositiveNumber(quantity, 1))));
            this.saveCart();
            this.updateCartUI();
        }
    }

    getTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    saveCart() {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(this.items));
    }

    updateCartUI() {
        const cartCount = document.querySelector('.cart-count');
        const cartItems = document.querySelector('.cart-items');
        const cartTotal = document.querySelector('.cart-total-amount');
        
        const totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCount) cartCount.textContent = totalItems;
        
        if (cartItems) {
            cartItems.textContent = '';
            if (this.items.length === 0) {
                const empty = document.createElement('p');
                empty.style.cssText = 'text-align:center;padding:2rem;color:#6b7280;';
                empty.textContent = 'Your cart is empty';
                cartItems.appendChild(empty);
            } else {
                const fragment = document.createDocumentFragment();
                this.items.forEach((item) => {
                    const cartItem = document.createElement('div');
                    cartItem.className = 'cart-item';

                    const image = document.createElement('img');
                    image.className = 'cart-item-image';
                    image.alt = item.name;
                    image.loading = 'lazy';
                    image.src = item.image || 'logo.png';
                    image.referrerPolicy = 'no-referrer';

                    const details = document.createElement('div');
                    details.className = 'cart-item-details';

                    const name = document.createElement('div');
                    name.className = 'cart-item-name';
                    name.textContent = item.name;

                    const price = document.createElement('div');
                    price.className = 'cart-item-price';
                    price.textContent = `₹${item.price}`;

                    const quantityWrap = document.createElement('div');
                    quantityWrap.className = 'cart-item-quantity';

                    const minusBtn = document.createElement('button');
                    minusBtn.className = 'qty-btn';
                    minusBtn.type = 'button';
                    minusBtn.textContent = '-';
                    minusBtn.addEventListener('click', () => this.updateQuantity(item.id, item.quantity - 1));

                    const qtyText = document.createElement('span');
                    qtyText.textContent = String(item.quantity);

                    const plusBtn = document.createElement('button');
                    plusBtn.className = 'qty-btn';
                    plusBtn.type = 'button';
                    plusBtn.textContent = '+';
                    plusBtn.addEventListener('click', () => this.updateQuantity(item.id, item.quantity + 1));

                    const removeBtn = document.createElement('button');
                    removeBtn.className = 'qty-btn';
                    removeBtn.type = 'button';
                    removeBtn.textContent = '×';
                    removeBtn.style.cssText = 'margin-left:auto;background:#fee2e2;color:#dc2626;';
                    removeBtn.addEventListener('click', () => this.removeItem(item.id));

                    quantityWrap.append(minusBtn, qtyText, plusBtn, removeBtn);
                    details.append(name, price, quantityWrap);
                    cartItem.append(image, details);
                    fragment.appendChild(cartItem);
                });
                cartItems.appendChild(fragment);
            }
        }
        
        if (cartTotal) {
            cartTotal.textContent = `₹${this.getTotal().toFixed(2)}`;
        }
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: #22c55e;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
}

// Initialize cart
const cart = new ShoppingCart();

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    
    // Loading Animation
    const loader = document.querySelector('.loader');
    if (loader) {
        setTimeout(() => {
            loader.classList.add('hidden');
        }, 1500);
    }
    
    // Dark Mode Toggle
    const darkModeToggle = document.querySelector('.dark-mode-toggle');
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        if (darkModeToggle) darkModeToggle.textContent = '☀️';
    }
    
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            darkModeToggle.textContent = isDark ? '☀️' : '🌙';
            localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
        });
    }
    
    // Scroll Progress Bar
    const scrollProgress = document.querySelector('.scroll-progress');
    window.addEventListener('scroll', () => {
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (window.scrollY / windowHeight) * 100;
        if (scrollProgress) scrollProgress.style.width = scrolled + '%';
    });
    
    // Sticky Navigation
    const nav = document.querySelector('nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });
    
    // Animated Counters
    const counters = document.querySelectorAll('.counter');
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px'
    };
    
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-target'));
                const duration = 2000;
                const increment = target / (duration / 16);
                let current = 0;
                
                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        counter.textContent = Math.floor(current);
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.textContent = target;
                    }
                };
                
                updateCounter();
                counterObserver.unobserve(counter);
            }
        });
    }, observerOptions);
    
    counters.forEach(counter => counterObserver.observe(counter));
    
    // Scroll Reveal Animation
    const revealElements = document.querySelectorAll('.scroll-reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    revealElements.forEach(el => revealObserver.observe(el));
    
    // Cart Sidebar Toggle
    const cartIcon = document.querySelector('.cart-icon');
    const cartSidebar = document.querySelector('.cart-sidebar');
    const cartClose = document.querySelector('.cart-close');
    
    if (cartIcon) {
        cartIcon.addEventListener('click', () => {
            cartSidebar.classList.add('open');
        });
    }
    
    if (cartClose) {
        cartClose.addEventListener('click', () => {
            cartSidebar.classList.remove('open');
        });
    }
    
    // Checkout Modal
    const checkoutBtn = document.querySelector('.checkout-btn');
    const checkoutModal = document.querySelector('.checkout-modal');
    const checkoutClose = document.querySelector('.checkout-close');
    
    if (checkoutBtn && checkoutModal) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.items.length === 0) {
                alert('Your cart is empty!');
                return;
            }
            checkoutModal.classList.add('open');
            if (cartSidebar) {
                cartSidebar.classList.remove('open');
            }
        });
    }
    
    if (checkoutClose) {
        checkoutClose.addEventListener('click', () => {
            checkoutModal.classList.remove('open');
        });
    }
    
    // Payment Method Selection
    const paymentMethods = document.querySelectorAll('.payment-method');
    paymentMethods.forEach(method => {
        method.addEventListener('click', () => {
            paymentMethods.forEach(m => m.classList.remove('selected'));
            method.classList.add('selected');
        });
    });
    
    // FAQ Accordion
    const faqQuestions = document.querySelectorAll('.faq-question');
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const faqItem = question.parentElement;
            const isActive = faqItem.classList.contains('active');
            
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
            });
            
            if (!isActive) {
                faqItem.classList.add('active');
            }
        });
    });
    
    // Floating Leaves Animation
    createFloatingLeaves();
    
    // Checkout Form Submission
    const checkoutForm = document.querySelector('.checkout-form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const selectedPayment = document.querySelector('.payment-method.selected');
            
            if (!selectedPayment) {
                alert('Please select a payment method');
                return;
            }
            
            const paymentType = selectedPayment.dataset.payment;
            
            if (paymentType === 'razorpay') {
                initiateRazorpayPayment();
            } else if (paymentType === 'cod') {
                processCODOrder();
            } else if (paymentType === 'whatsapp') {
                processWhatsAppOrder();
            }
        });
    }
    
    // Smooth Scroll for Navigation Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Create Floating Leaves
function createFloatingLeaves() {
    if (document.querySelector('.leaf-animation')) return;
    const leafContainer = document.createElement('div');
    leafContainer.className = 'leaf-animation';
    document.body.appendChild(leafContainer);
    
    for (let i = 0; i < 10; i++) {
        const leaf = document.createElement('div');
        leaf.className = 'leaf';
        leaf.style.left = Math.random() * 100 + '%';
        leaf.style.animationDelay = Math.random() * 15 + 's';
        leaf.style.animationDuration = (15 + Math.random() * 10) + 's';
        leafContainer.appendChild(leaf);
    }
}

// Razorpay Payment Integration
function initiateRazorpayPayment() {
    if (typeof Razorpay === 'undefined') {
        alert('Online payment is not configured yet. Please choose Cash on Delivery or WhatsApp order.');
        return;
    }

    const nameField = document.querySelector('input[name="name"]');
    const emailField = document.querySelector('input[name="email"]');
    const phoneField = document.querySelector('input[name="phone"]');

    const options = {
        key: 'YOUR_RAZORPAY_KEY', // Replace with actual key
        amount: cart.getTotal() * 100,
        currency: 'INR',
        name: 'PNR Organic Vermi Compost',
        description: 'Order Payment',
        image: 'logo.png',
        handler: function (response) {
            alert('Payment successful! Order ID: ' + response.razorpay_payment_id);
            cart.items = [];
            cart.saveCart();
            cart.updateCartUI();
            document.querySelector('.checkout-modal').classList.remove('open');
        },
        prefill: {
            name: sanitizeText(nameField?.value || '', 60),
            email: sanitizeText(emailField?.value || '', 120),
            contact: sanitizeText(phoneField?.value || '', 20)
        },
        theme: {
            color: '#22c55e'
        }
    };
    
    const rzp = new Razorpay(options);
    rzp.open();
}

// Cash on Delivery Order
function processCODOrder() {
    const nameField = document.querySelector('input[name="name"]');
    const phoneField = document.querySelector('input[name="phone"]');
    const emailField = document.querySelector('input[name="email"]');
    const addressField = document.querySelector('input[name="address"]');

    const formData = {
        name: sanitizeText(nameField?.value || '', 60),
        phone: sanitizeText(phoneField?.value || '', 20),
        email: sanitizeText(emailField?.value || '', 120),
        address: sanitizeText(addressField?.value || '', 220),
        items: cart.items,
        total: cart.getTotal(),
        paymentMethod: 'COD'
    };
    
    console.log('COD Order:', formData);
    alert('Order placed successfully! We will contact you shortly.');
    
    cart.items = [];
    cart.saveCart();
    cart.updateCartUI();
    const modal = document.querySelector('.checkout-modal');
    if (modal) {
        modal.classList.remove('open');
    }
}

// WhatsApp Order
function processWhatsAppOrder() {
    const name = sanitizeText(document.querySelector('input[name="name"]')?.value || '', 60);
    const phone = sanitizeText(document.querySelector('input[name="phone"]')?.value || '', 20);
    const address = sanitizeText(document.querySelector('input[name="address"]')?.value || '', 220);

    const lines = [
        `*New Order from ${name}*`,
        '',
        `*Phone:* ${phone}`,
        `*Address:* ${address}`,
        '',
        '*Items:*'
    ];

    cart.items.forEach((item) => {
        lines.push(`- ${item.name} x ${item.quantity} = ₹${item.price * item.quantity}`);
    });

    lines.push('', `*Total: ₹${cart.getTotal()}*`);
    const message = encodeURIComponent(lines.join('\n'));

    const whatsappNumber = '919876543210'; // Replace with actual number
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank', 'noopener,noreferrer');
    
    cart.items = [];
    cart.saveCart();
    cart.updateCartUI();
    const modal = document.querySelector('.checkout-modal');
    if (modal) {
        modal.classList.remove('open');
    }
}

// Add to Cart Function (called from HTML)
function addToCart(productId, productName, productPrice, productImage) {
    cart.addItem({
        id: sanitizeText(productId, 40),
        name: sanitizeText(productName, 80),
        price: sanitizePositiveNumber(productPrice, 0),
        image: sanitizeText(productImage, 300)
    });
}
