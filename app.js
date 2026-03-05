document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. Water Ripple Effect on Mouse Click & Move
    // ==========================================
    const createRipple = (x, y) => {
        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;

        document.body.appendChild(ripple);

        // Remove after animation finishes
        setTimeout(() => {
            ripple.remove();
        }, 1000);
    };

    // Trigger ripple on move (debounced for performance, and only slight chance)
    window.addEventListener('mousemove', (e) => {
        if (Math.random() < 0.05) { // 5% chance per move event to spawn a ripple randomly
            createRipple(e.clientX, e.clientY);
        }
    });

    // Trigger strong ripple on click
    window.addEventListener('click', (e) => {
        // Prevent ripple if clicking modal background or buttons
        if (e.target.closest('#product-modal') && !e.target.closest('#modal-close') && e.target.id !== 'modal-backdrop') return;
        createRipple(e.clientX, e.clientY);
    });

    // ==========================================
    // 2. Falling Elements (Crystals and Bubbles)
    // ==========================================
    const bgEffects = document.getElementById('bg-effects');
    const fallingItemsTypes = ['bubble', 'diamond', 'prism'];

    const spawnFallingItem = () => {
        const item = document.createElement('div');
        const type = fallingItemsTypes[Math.floor(Math.random() * fallingItemsTypes.length)];
        item.className = `falling-item glass-${type}`;

        // Randomize starting X position, animation duration, and size
        item.style.left = `${Math.random() * 100}vw`;

        // Randomize speed: between 8 to 14 seconds for a slower float
        const duration = Math.random() * 6 + 8;
        item.style.animation = `fall ${duration}s linear forwards`;

        // Randomize size: between 15px to 40px
        const size = Math.random() * 25 + 15;
        item.style.width = `${size}px`;
        item.style.height = `${size}px`;

        if (type === 'prism') {
            item.style.height = `${size * 1.5}px`; // Prisms are slightly taller
        }

        // Slight random rotation at start
        item.style.transform = `rotate(${Math.random() * 360}deg)`;

        // Random opacity variable for the CSS keyframes
        const finalOpacity = Math.random() * 0.4 + 0.4;
        item.style.setProperty('--fall-opacity', finalOpacity);

        bgEffects.appendChild(item);

        // Remove element when animation ends safely
        item.addEventListener('animationend', () => {
            item.remove();
        });
    };

    // Spawn falling items periodically
    setInterval(spawnFallingItem, 600);
    // Initial spawn
    for (let i = 0; i < 5; i++) {
        setTimeout(spawnFallingItem, Math.random() * 2000);
    }

    // ==========================================
    // 3. Shopping Cart State & Logic
    // ==========================================
    let cart = [];

    // DOM Elements for Cart
    const cartFloatBtn = document.getElementById('cart-float-btn');
    const cartBadge = document.getElementById('cart-badge');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartCloseBtn = document.getElementById('cart-close-btn');
    const cartItemsList = document.getElementById('cart-items-list');
    const cartEmptyState = document.getElementById('cart-empty-state');
    const cartTotal = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('checkout-btn');
    const toastNotification = document.getElementById('toast-notification');
    const toastMessage = document.getElementById('toast-message');

    // Toggle Sidebar
    const toggleSidebar = (forceClose = false) => {
        if (forceClose || !cartSidebar.classList.contains('translate-x-full')) {
            cartSidebar.classList.add('translate-x-full');
            document.body.classList.remove('modal-open'); // Allow body scroll if no modal
        } else {
            cartSidebar.classList.remove('translate-x-full');
            document.body.classList.add('modal-open'); // Prevent body scroll
        }
    };

    cartFloatBtn.addEventListener('click', () => toggleSidebar(false));
    cartCloseBtn.addEventListener('click', () => toggleSidebar(true));

    // Show Toast
    const showToast = (message) => {
        toastMessage.textContent = message;
        toastNotification.classList.remove('-translate-y-24', 'opacity-0');
        setTimeout(() => {
            toastNotification.classList.add('-translate-y-24', 'opacity-0');
        }, 3000);
    };

    // Update Cart UI
    const updateCartUI = () => {
        // Update Badge
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.textContent = totalItems;
        if (totalItems > 0) {
            cartBadge.classList.remove('scale-0');
            cartBadge.classList.add('animate-bounce');
            setTimeout(() => cartBadge.classList.remove('animate-bounce'), 1000);
        } else {
            cartBadge.classList.add('scale-0');
        }

        // Update Empty State vs Item List
        if (cart.length === 0) {
            cartEmptyState.classList.remove('opacity-0', 'pointer-events-none', 'hidden');
            cartItemsList.innerHTML = '';
            checkoutBtn.disabled = true;
            cartTotal.textContent = '$0';
            return;
        }

        cartEmptyState.classList.add('opacity-0', 'pointer-events-none', 'hidden');
        checkoutBtn.disabled = false;

        // Render Items
        cartItemsList.innerHTML = '';
        let totalCost = 0;

        cart.forEach((item, index) => {
            const itemElement = document.createElement('div');
            itemElement.className = 'flex items-center gap-4 bg-white/40 p-3 rounded-2xl border border-white/50 shadow-sm';

            // Extract numeric price (remove '$' or 'NT$' and parse)
            const numericPriceString = item.price.replace(/[^0-9]/g, '');
            const numericPrice = numericPriceString ? parseInt(numericPriceString) : 0;
            const rowTotal = numericPrice * item.quantity;
            totalCost += rowTotal;

            itemElement.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-xl object-cover bg-white/60 border border-white/80 shadow-sm">
                <div class="flex-1">
                    <h4 class="font-bold text-slate-600 text-sm line-clamp-1 font-['Quicksand']">${item.name}</h4>
                    <p class="text-xs text-slate-400 mb-1 font-['Quicksand']">規格: ${item.spec}</p>
                    <p class="text-rose-400 font-extrabold text-sm font-['Quicksand']">${item.price}</p>
                </div>
                <div class="flex items-center gap-2 bg-white/70 rounded-full px-2 py-1 border border-white shadow-sm">
                    <button class="text-slate-400 hover:text-rose-400 w-6 h-6 flex items-center justify-center font-bold pb-1 transition-colors" onclick="updateQuantity(${index}, -1)">-</button>
                    <span class="text-sm font-bold text-slate-600 w-4 text-center font-['Quicksand']">${item.quantity}</span>
                    <button class="text-slate-400 hover:text-indigo-400 w-6 h-6 flex items-center justify-center font-bold pb-1 transition-colors" onclick="updateQuantity(${index}, 1)">+</button>
                </div>
            `;
            cartItemsList.appendChild(itemElement);
        });

        // Update Total Cost
        cartTotal.textContent = `NT$${totalCost}`;
    };

    // Global function to update quantity from inline HTML onclick
    window.updateQuantity = (index, change) => {
        if (cart[index].quantity + change <= 0) {
            cart.splice(index, 1);
        } else {
            cart[index].quantity += change;
        }
        updateCartUI();
    };

    // Checkout Action
    checkoutBtn.addEventListener('click', () => {
        cart = [];
        updateCartUI();
        toggleSidebar(true);
        showToast('🎉 結帳成功！魔法商品即將送到你身邊！');
    });


    // ==========================================
    // 4. Mock API Fetch and Render with Categories
    // ==========================================
    const categoriesContainer = document.getElementById('categories-container');

    // Expanded Mock Data with Categories
    // Data storage
    let mockData = {};

    // Modal Elements reference
    const modal = document.getElementById('product-modal');
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalContentCard = document.getElementById('modal-content-card');
    const modalMainImg = document.getElementById('modal-main-img');
    const modalThumbnails = document.getElementById('modal-thumbnails');
    const modalSpecsContainer = document.getElementById('modal-specs-container');
    const modalCategory = document.getElementById('modal-category');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalPrice = document.getElementById('modal-price');

    const addToCartBtn = document.getElementById('add-to-cart-btn');
    let currentSelectedProduct = null;
    let currentSelectedSpec = null;

    // Open Modal Logic
    const openModal = (product) => {
        currentSelectedProduct = product;
        currentSelectedSpec = product.specs && product.specs.length > 0 ? product.specs[0] : null; // Default to first spec object

        // Render Images
        modalMainImg.src = product.images[0] || (currentSelectedSpec && currentSelectedSpec.imageUrl) || '';
        modalMainImg.alt = product.name;

        modalThumbnails.innerHTML = '';
        if (product.images && product.images.length > 0) {
            product.images.forEach((imgUrl, index) => {
                const thumb = document.createElement('img');
                thumb.src = imgUrl;
                thumb.className = `w-14 h-14 rounded-xl object-cover cursor-pointer border-2 transition-all duration-300 drop-shadow-sm ${index === 0 ? 'border-rose-400 scale-105 opacity-100' : 'border-white/40 opacity-60 hover:opacity-100 hover:border-rose-300'}`;
                thumb.onclick = () => {
                    modalMainImg.style.opacity = '0.5';
                    setTimeout(() => {
                        modalMainImg.src = imgUrl;
                        modalMainImg.style.opacity = '1';
                    }, 150);

                    // Update active state class
                    Array.from(modalThumbnails.children).forEach(c => {
                        c.classList.remove('border-rose-400', 'scale-105', 'opacity-100');
                        c.classList.add('border-white/40', 'opacity-60');
                    });
                    thumb.classList.add('border-rose-400', 'scale-105', 'opacity-100');
                    thumb.classList.remove('border-white/40', 'opacity-60');
                };
                modalThumbnails.appendChild(thumb);
            });
        }

        // Render Specs
        modalSpecsContainer.innerHTML = '';
        if (product.specs && product.specs.length > 0) {
            product.specs.forEach(spec => {
                const btn = document.createElement('button');
                const isSelected = currentSelectedSpec && spec.name === currentSelectedSpec.name;
                btn.className = `px-4 py-1.5 rounded-full text-sm font-bold border transition-all duration-300 ${isSelected ? 'btn-iridescent border-rose-300 scale-105 drop-shadow-md text-rose-400' : 'bg-white/50 border-white/80 text-slate-500 hover:bg-white/90 hover:text-rose-400 drop-shadow-sm'}`;
                btn.textContent = spec.name;
                btn.onclick = () => {
                    currentSelectedSpec = spec;
                    // Update main image if this spec has one
                    if (spec.imageUrl) {
                        modalMainImg.style.opacity = '0.5';
                        setTimeout(() => {
                            modalMainImg.src = spec.imageUrl;
                            modalMainImg.style.opacity = '1';
                        }, 150);
                    }

                    Array.from(modalSpecsContainer.children).forEach(c => {
                        c.className = `px-4 py-1.5 rounded-full text-sm font-bold border transition-all duration-300 bg-white/50 border-white/80 text-slate-500 hover:bg-white/90 hover:text-rose-400 drop-shadow-sm`;
                    });
                    btn.className = `px-4 py-1.5 rounded-full text-sm font-bold border transition-all duration-300 btn-iridescent border-rose-300 scale-105 drop-shadow-md text-rose-400`;
                };
                modalSpecsContainer.appendChild(btn);
            });
        }

        modalCategory.textContent = product.category;
        modalTitle.textContent = product.name;
        modalDesc.textContent = product.description;
        modalPrice.textContent = product.price;

        document.body.classList.add('modal-open');
        modal.classList.remove('opacity-0', 'pointer-events-none');
        modalContentCard.classList.remove('scale-95');
        modalContentCard.classList.add('scale-100');
    };

    // Add To Cart Logic
    addToCartBtn.addEventListener('click', () => {
        if (!currentSelectedProduct) return;
        if (!currentSelectedSpec) {
            showToast('⚠️ 請先選擇商品規格！');
            return;
        }

        // Find existing item with SAME spec
        const existingItemIndex = cart.findIndex(item => item.id === currentSelectedProduct.id && item.spec === currentSelectedSpec.name);
        if (existingItemIndex >= 0) {
            cart[existingItemIndex].quantity += 1;
        } else {
            cart.push({
                ...currentSelectedProduct,
                quantity: 1,
                spec: currentSelectedSpec.name,
                image: currentSelectedSpec.imageUrl || currentSelectedProduct.images[0] || '' // Use spec image if available, else modal image
            });
        }

        updateCartUI();
        showToast(`🪄 已將 ${currentSelectedSpec.name} 放入購物車！`);
        closeModal();
    });

    // Close Modal Logic
    const closeModal = () => {
        document.body.classList.remove('modal-open');
        modal.classList.add('opacity-0', 'pointer-events-none');
        modalContentCard.classList.remove('scale-100');
        modalContentCard.classList.add('scale-95');

        // Clear modal content after animation slightly delayed
        setTimeout(() => {
            if (modal.classList.contains('opacity-0')) {
                modalImg.src = "";
            }
        }, 300);
    };

    modalBackdrop.addEventListener('click', closeModal);
    modalCloseBtn.addEventListener('click', closeModal);

    // Render Logic
    const renderCategories = (data) => {
        const loadingStr = document.getElementById('loading');
        if (loadingStr) loadingStr.style.display = 'none';

        categoriesContainer.classList.remove('hidden');

        Object.entries(data).forEach(([categoryName, products], catIndex) => {
            // Create Category Section
            const section = document.createElement('section');
            section.className = "w-full flex flex-col pt-8 animate-fade-in";
            section.style.animationDelay = `${catIndex * 200}ms`;

            // Category Title
            const title = document.createElement('h2');
            title.className = "text-3xl md:text-5xl font-bold text-slate-600 pl-8 md:pl-24 mb-8 drop-shadow-sm flex items-center gap-4 font-['Quicksand']";
            title.innerHTML = `<span class="text-rose-300 font-['Varela_Round'] drop-shadow-sm">*</span> ${categoryName}`;
            section.appendChild(title);

            // Horizontal Scroll Container for this category
            const scrollContainer = document.createElement('div');
            scrollContainer.className = "gallery-row flex items-center overflow-x-auto overflow-y-hidden snap-x snap-mandatory px-8 md:px-24 pb-12 gap-8 md:gap-12 hide-scrollbar relative";

            products.forEach((item, itemIndex) => {
                const priceSection = item.price ? `<span class="mt-auto px-8 py-2.5 btn-iridescent rounded-full text-rose-400 font-extrabold text-lg transition-transform duration-300 group-hover:scale-105 inline-block font-['Quicksand']">${item.price}</span>` : '';
                const card = document.createElement('article');
                card.className = `glass snap-center shrink-0 w-[80vw] sm:w-[55vw] md:w-[26rem] h-[60vh] md:h-[36rem] rounded-[3rem] p-6 flex flex-col items-center justify-between text-center shadow-iridescent border border-white/90 transition-all duration-500 hover:-translate-y-4 hover:shadow-iridescent-hover hover:bg-white/60 cursor-pointer group animate-fade-in`;
                card.style.animationDelay = `${(catIndex * 200) + (itemIndex * 150)}ms`;

                const imageUrl = item.images && item.images.length > 0 ? item.images[0] : '';

                card.innerHTML = `
                    <div class="w-full h-[60%] rounded-[2.5rem] overflow-hidden mb-6 relative drop-shadow-sm border border-white/70 bg-white/40 group-hover:border-white transition-colors duration-500 flex items-center justify-center">
                        ${imageUrl ? `<img src="${imageUrl}" alt="${item.name}" class="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-110">` : `<span class="text-4xl">✨</span>`}
                    </div>
                    <div class="flex-1 flex flex-col justify-start items-center w-full px-2">
                        <h3 class="text-2xl font-bold text-slate-600 tracking-wide mb-3 line-clamp-1 font-['Quicksand']">${item.name}</h3>
                        ${priceSection}
                    </div>
                `;

                // Bind click event to open Modal
                card.addEventListener('click', () => {
                    openModal(item);
                });

                scrollContainer.appendChild(card);
            });

            // Padding card at the end
            const paddingCard = document.createElement('div');
            paddingCard.className = "shrink-0 w-[5vw]";
            scrollContainer.appendChild(paddingCard);

            section.appendChild(scrollContainer);
            categoriesContainer.appendChild(section);

            // Attach horizontal scroll logic to this specific row
            scrollContainer.addEventListener('wheel', (e) => {
                // Determine if we should scroll horizontally based on scroll direction
                // Typical trackpads emit horizontal wheel events via deltaX
                if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
                    // It's a natural horizontal scroll, let the browser handle it
                    return;
                }

                // If it's a vertical mouse wheel but we want horizontal scrolling
                // We only intercept if the user is hovering over the container
                if (e.deltaY !== 0) {
                    // Check if scroll reached ends to allow vertical scroll propagation
                    const atLeft = scrollContainer.scrollLeft === 0;
                    const atRight = scrollContainer.scrollLeft + scrollContainer.clientWidth >= scrollContainer.scrollWidth - 1;

                    if ((e.deltaY < 0 && !atLeft) || (e.deltaY > 0 && !atRight)) {
                        e.preventDefault();
                        scrollContainer.scrollBy({
                            left: e.deltaY * 2,
                            behavior: 'smooth'
                        });
                    }
                }
            }, { passive: false });
        });

        // Enable fade-in animation rules if not already present
        if (!document.getElementById('fade-in-style')) {
            const style = document.createElement('style');
            style.id = 'fade-in-style';
            style.innerHTML = `
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(20px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .animate-fade-in {
                    animation: fade-in 0.8s ease-out forwards;
                    opacity: 0;
                }
            `;
            document.head.appendChild(style);
        }
    };

    // Fetch API Data
    const fetchProductData = async () => {
        try {
            const response = await fetch('https://product.cyberspacee.workers.dev/?q=chiikawa');
            if (!response.ok) throw new Error('API request failed');
            const result = await response.json();

            // Data Mapper
            const groupedData = result.data.reduce((acc, currentItem) => {
                const category = currentItem.major_category || "其他";
                if (!acc[category]) acc[category] = [];

                // Map API item to Frontend Product shape
                const mappedProduct = {
                    id: currentItem.product_id,
                    name: currentItem.product_name,
                    description: currentItem.product_category || currentItem.sub_category || "優質商品",
                    images: currentItem.images || [],
                    category: category,
                    price: currentItem.variations && currentItem.variations.length > 0 ? `NT$${currentItem.variations[0].price}` : "NT$0",
                    specs: (currentItem.variations || []).map(v => {
                        const specName = v.variation_name || "預設";
                        // 根據規格名稱，找出 variation_images 裡面對應的圖片
                        const targetImageObj = (v.variation_images || []).find(img => img.option_name === specName) || (v.variation_images || [])[0];
                        const imgUrl = targetImageObj ? targetImageObj.option_image_url : null;

                        return {
                            name: specName,
                            imageUrl: imgUrl
                        };
                    }).filter(v => v.name)
                };

                acc[category].push(mappedProduct);
                return acc;
            }, {});

            return groupedData;

        } catch (error) {
            console.error('Error fetching data:', error);
            showToast('⚠️ 施展魔法時遇到了一點干擾，請稍後再試！');
            return {};
        }
    };

    // Initialize fetching and rendering
    fetchProductData().then(data => {
        mockData = data;
        renderCategories(mockData);
    });
});
