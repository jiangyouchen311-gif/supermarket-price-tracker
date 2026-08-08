class PriceTrackerApp {
    constructor() {
        this.products = [];
        this.editingId = null;
        this.categories = ['蔬菜', '水果', '肉类', '乳制品', '面包', '饮料', '零食', '冷冻食品', '其他'];
        this.init();
    }

    init() {
        this.loadProducts();
        this.render();
        this.setupEventListeners();
        this.updateCategoryFilter();
    }

    setupEventListeners() {
        document.getElementById('searchInput').addEventListener('keyup', () => {
            this.filterProducts();
        });

        document.getElementById('productImage').addEventListener('change', (e) => {
            this.handleImagePreview(e);
        });

        // 点击模态框外部关闭
        document.getElementById('productModal').addEventListener('click', (e) => {
            if (e.target.id === 'productModal') {
                this.closeProductModal();
            }
        });
    }

    // 加载数据
    loadProducts() {
        const saved = localStorage.getItem('products');
        this.products = saved ? JSON.parse(saved) : [];
    }

    // 保存数据
    saveProducts() {
        localStorage.setItem('products', JSON.stringify(this.products));
    }

    // 打开添加商品模态框
    openAddModal() {
        this.editingId = null;
        document.getElementById('modalTitle').textContent = '➕ 添加新商品';
        this.clearForm();
        document.getElementById('productModal').classList.add('active');
    }

    // 打开编辑商品模态框
    openEditModal(id) {
        const product = this.products.find(p => p.id === id);
        if (product) {
            this.editingId = id;
            document.getElementById('modalTitle').textContent = '✏️ 编辑商品';
            
            document.getElementById('productName').value = product.name;
            document.getElementById('productCategory').value = product.category;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productStock').value = product.stock;
            document.getElementById('productDescription').value = product.description || '';
            
            if (product.image) {
                document.getElementById('imagePreview').innerHTML = `<img src="${product.image}" alt="商品图片">`;
            } else {
                document.getElementById('imagePreview').innerHTML = '无图片';
            }
            
            document.getElementById('productModal').classList.add('active');
        }
    }

    // 关闭模态框
    closeProductModal() {
        document.getElementById('productModal').classList.remove('active');
        this.clearForm();
        this.editingId = null;
    }

    // 清空表单
    clearForm() {
        document.getElementById('productName').value = '';
        document.getElementById('productCategory').value = '';
        document.getElementById('productPrice').value = '';
        document.getElementById('productStock').value = '';
        document.getElementById('productDescription').value = '';
        document.getElementById('productImage').value = '';
        document.getElementById('imagePreview').innerHTML = '';
    }

    // 处理图片预览
    handleImagePreview(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                document.getElementById('imagePreview').innerHTML = `<img src="${event.target.result}" alt="预览">`;
            };
            reader.readAsDataURL(file);
        }
    }

    // 保存商品
    saveProduct() {
        const name = document.getElementById('productName').value.trim();
        const category = document.getElementById('productCategory').value;
        const price = parseFloat(document.getElementById('productPrice').value);
        const stock = parseInt(document.getElementById('productStock').value) || 0;
        const description = document.getElementById('productDescription').value.trim();
        const imagePreview = document.getElementById('imagePreview').innerHTML;
        const image = imagePreview.includes('<img') ? 
            imagePreview.match(/src="([^"]+)"/)[1] : null;

        if (!name || !category || !price) {
            alert('请填写商品名称、分类和价格！');
            return;
        }

        if (this.editingId) {
            // 编辑现有商品
            const product = this.products.find(p => p.id === this.editingId);
            if (product) {
                product.name = name;
                product.category = category;
                product.price = price;
                product.stock = stock;
                product.description = description;
                if (image) {
                    product.image = image;
                }
            }
        } else {
            // 添加新商品
            const newProduct = {
                id: Date.now(),
                name,
                category,
                price,
                stock,
                description,
                image,
                createdAt: new Date().toLocaleString('zh-CN')
            };
            this.products.push(newProduct);
        }

        this.saveProducts();
        this.closeProductModal();
        this.render();
        this.updateCategoryFilter();
    }

    // 删除商品
    deleteProduct(id) {
        if (confirm('确定要删除这个商品吗？')) {
            this.products = this.products.filter(p => p.id !== id);
            this.saveProducts();
            this.render();
            this.updateCategoryFilter();
        }
    }

    // 增加库存
    increaseStock(id) {
        const product = this.products.find(p => p.id === id);
        if (product) {
            product.stock++;
            this.saveProducts();
            this.render();
        }
    }

    // 减少库存
    decreaseStock(id) {
        const product = this.products.find(p => p.id === id);
        if (product && product.stock > 0) {
            product.stock--;
            this.saveProducts();
            this.render();
        }
    }

    // 筛选商品
    filterProducts() {
        const searchText = document.getElementById('searchInput').value.toLowerCase();
        const selectedCategory = document.getElementById('categoryFilter').value;

        const filtered = this.products.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchText);
            const matchesCategory = !selectedCategory || product.category === selectedCategory;
            return matchesSearch && matchesCategory;
        });

        this.displayProducts(filtered);
    }

    // 更新分类过滤器
    updateCategoryFilter() {
        const select = document.getElementById('categoryFilter');
        const categories = [...new Set(this.products.map(p => p.category))];
        
        // 保留第一个选项
        const currentOptions = Array.from(select.options).slice(1);
        const existingCategories = currentOptions.map(o => o.value);
        
        // 移除不再存在的分类
        currentOptions.forEach(option => {
            if (!categories.includes(option.value)) {
                option.remove();
            }
        });
        
        // 添加新分类
        categories.forEach(cat => {
            if (!existingCategories.includes(cat) && cat !== '') {
                const option = document.createElement('option');
                option.value = cat;
                option.textContent = `📁 ${cat}`;
                select.appendChild(option);
            }
        });
    }

    // 显示统计信息
    displayStats() {
        const totalProducts = this.products.length;
        const totalValue = this.products.reduce((sum, p) => sum + (p.price * p.stock), 0);
        const totalStock = this.products.reduce((sum, p) => sum + p.stock, 0);

        const statsHtml = `
            <div class="stat-item">
                <span class="stat-label">📦 商品种类：</span>
                <span class="stat-value">${totalProducts}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">📊 总库存：</span>
                <span class="stat-value">${totalStock}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">💰 总价值：</span>
                <span class="stat-value">¥${totalValue.toFixed(2)}</span>
            </div>
        `;
        document.getElementById('stats').innerHTML = statsHtml;
    }

    // 显示商品
    displayProducts(productsToShow = this.products) {
        const grid = document.getElementById('productsGrid');
        const emptyState = document.getElementById('emptyState');

        if (productsToShow.length === 0) {
            grid.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        grid.innerHTML = productsToShow.map(product => `
            <div class="product-card">
                <div class="product-image">
                    ${product.image ? `<img src="${product.image}" alt="${product.name}">` : '📸'}
                </div>
                <div class="product-info">
                    <div class="product-name">${this.escapeHtml(product.name)}</div>
                    <div class="product-category">${product.category}</div>
                    <div class="product-price">¥${product.price.toFixed(2)}</div>
                    <div class="product-stock">📦 库存：${product.stock}</div>
                    ${product.description ? `<div style="font-size: 12px; color: #666; margin-bottom: 10px;">${this.escapeHtml(product.description)}</div>` : ''}
                    
                    <div class="stock-buttons">
                        <button class="btn-stock btn-stock-minus" onclick="app.decreaseStock(${product.id})">📉 -1</button>
                        <button class="btn-stock btn-stock-plus" onclick="app.increaseStock(${product.id})">📈 +1</button>
                    </div>
                    
                    <div class="product-actions">
                        <button class="btn-small btn-edit" onclick="app.openEditModal(${product.id})">✏️ 编辑</button>
                        <button class="btn-small btn-delete" onclick="app.deleteProduct(${product.id})">🗑️ 删除</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // 转义HTML字符
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 渲染页面
    render() {
        this.displayStats();
        this.displayProducts();
    }
}

// 初始化应用
const app = new PriceTrackerApp();
