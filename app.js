// API Configuration
const API_BASE_URL = 'https://api.escuelajs.co/api/v1';

// Mock data for offline mode
const MOCK_PRODUCTS = [
    {
        id: 1,
        title: "Classic Fjallraven Backpack",
        price: 109.95,
        description: "Your perfect pack for everyday adventures. Sleek and streamlined with a hidden zippered pocket...",
        category: { id: 1, name: "Electronics" },
        images: ["https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg"]
    },
    {
        id: 2,
        title: "Mens Cotton Jacket",
        price: 55.99,
        description: "Great outerwear jackets for Spring/Autumn/Winter, suitable for many occasions...",
        category: { id: 1, name: "Electronics" },
        images: ["https://fakestoreapi.com/img/71YXzeOuslL._AC_UY625_.jpg"]
    },
    {
        id: 3,
        title: "Mens Casual T-Shirts",
        price: 22.3,
        description: "Slim-fitting style, contrast raglan long sleeve and adjustable thumb holes...",
        category: { id: 1, name: "Electronics" },
        images: ["https://fakestoreapi.com/img/71z3kpMAYsL._AC_UY625_.jpg"]
    },
    {
        id: 4,
        title: "White Gold Plated Princess",
        price: 9.99,
        description: "Classic Created Wedding Engagement Solitaire Diamond Promise...",
        category: { id: 2, name: "Jewelery" },
        images: ["https://fakestoreapi.com/img/71YAIFU48IL._AC_UL640_QL65_ML3_.jpg"]
    },
    {
        id: 5,
        title: "Samsung 49-Inch CHG90",
        price: 999.99,
        description: "49 INCH SUPER ULTRAWIDE 32:9 CURVED GAMING MONITOR with 144Hz refresh rate...",
        category: { id: 3, name: "Furniture" },
        images: ["https://fakestoreapi.com/img/81Zt42ioCgL._AC_SX679_.jpg"]
    },
    {
        id: 6,
        title: "BIYLACLESEN Women's Winter Coat",
        price: 51.3,
        description: "Winter coating of different colors. Go outside in the cold winter, blocked by mica...",
        category: { id: 1, name: "Electronics" },
        images: ["https://fakestoreapi.com/img/51Y5NQrHPvL._AC_UY625_.jpg"]
    },
    {
        id: 7,
        title: "White PVC Male Coupler",
        price: 64.0,
        description: "easy to use PVC male and female couplers to join PVC pipes together...",
        category: { id: 4, name: "Shoes" },
        images: ["https://fakestoreapi.com/img/6AmEHKnZnvL._AC_SX355_.jpg"]
    },
    {
        id: 8,
        title: "TC Reusable Silicone Food Storage Containers",
        price: 13.44,
        description: "2. The useful size is suitable for spousing left-over foods...",
        category: { id: 1, name: "Electronics" },
        images: ["https://fakestoreapi.com/img/61IBBVJvkCL._AC_SY879_.jpg"]
    }
];

// Application State
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let itemsPerPage = 10;
let sortConfig = {
    field: null,
    direction: 'asc'
};
let currentDetailProduct = null;

// DOM Elements
const searchInput = document.getElementById('searchInput');
const itemsPerPageSelect = document.getElementById('itemsPerPageSelect');
const tableBody = document.getElementById('tableBody');
const paginationNav = document.getElementById('paginationNav');
const exportCsvBtn = document.getElementById('exportCsvBtn');
const createProductBtn = document.getElementById('createProductBtn');
const loadingSpinner = document.getElementById('loadingSpinner');
const tableWrapper = document.getElementById('tableWrapper');
const noDataMessage = document.getElementById('noDataMessage');
const detailModal = new bootstrap.Modal(document.getElementById('detailModal'));
const editModal = new bootstrap.Modal(document.getElementById('editProductModal'));
const createModal = new bootstrap.Modal(document.getElementById('createProductModal'));
const editProductBtn = document.getElementById('editProductBtn');
const saveEditBtn = document.getElementById('saveEditBtn');
const createProductSubmitBtn = document.getElementById('createProductSubmitBtn');

// Debounce function
function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    setupEventListeners();
});

// Event Listeners Setup
function setupEventListeners() {
    // Search with debouncing
    searchInput.addEventListener('input', debounce(handleSearch, 300));
    
    // Items per page
    itemsPerPageSelect.addEventListener('change', (e) => {
        itemsPerPage = parseInt(e.target.value);
        currentPage = 1;
        render();
    });

    // Sorting
    document.querySelectorAll('.sort-btn').forEach(btn => {
        btn.addEventListener('click', handleSort);
    });

    // Export CSV
    exportCsvBtn.addEventListener('click', exportToCSV);

    // Edit product
    editProductBtn.addEventListener('click', switchToEditModal);
    saveEditBtn.addEventListener('click', saveProductEdit);

    // Create product
    createProductSubmitBtn.addEventListener('click', createProduct);
}

// Load Products from API
async function loadProducts() {
    try {
        loadingSpinner.style.display = 'block';
        
        console.log('Fetching from:', `${API_BASE_URL}/products`);
        
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        console.log('Response status:', response.status, response.statusText);
        
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('Data received:', data);
        
        if (!Array.isArray(data)) {
            throw new Error('API did not return an array of products');
        }
        
        allProducts = data;
        filteredProducts = [...allProducts];
        currentPage = 1;
        
        render();
    } catch (error) {
        console.error('Error loading products from API:', error.message);
        console.warn('Switching to mock data...');
        
        // Use mock data as fallback
        allProducts = MOCK_PRODUCTS;
        filteredProducts = [...allProducts];
        currentPage = 1;
        
        render();
        
        showAlert('Đang dùng dữ liệu mẫu (không có kết nối API)', 'warning');
    } finally {
        loadingSpinner.style.display = 'none';
    }
}

// Handle Search
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(product => 
            product.title.toLowerCase().includes(searchTerm)
        );
    }
    
    currentPage = 1;
    render();
}

// Handle Sorting
function handleSort(e) {
    const btn = e.currentTarget;
    const field = btn.dataset.sort;
    
    // Update UI
    document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
    
    if (sortConfig.field === field) {
        sortConfig.direction = sortConfig.direction === 'asc' ? 'desc' : 'asc';
    } else {
        sortConfig.field = field;
        sortConfig.direction = 'asc';
    }
    
    btn.classList.add('active');
    
    // Sort data
    filteredProducts.sort((a, b) => {
        let aVal = a[sortConfig.field];
        let bVal = b[sortConfig.field];
        
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }
        
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });
    
    currentPage = 1;
    render();
}

// Render Table
function render() {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedProducts = filteredProducts.slice(start, end);
    
    // Update pagination info
    document.getElementById('totalProducts').textContent = filteredProducts.length;
    document.getElementById('paginationStart').textContent = filteredProducts.length === 0 ? 0 : start + 1;
    document.getElementById('paginationEnd').textContent = Math.min(end, filteredProducts.length);
    
    // Render table rows
    if (paginatedProducts.length === 0) {
        tableBody.innerHTML = '';
        noDataMessage.style.display = 'block';
        tableWrapper.querySelector('table').style.display = 'none';
        paginationNav.innerHTML = '';
        return;
    }
    
    // Use DocumentFragment for better performance
    const fragment = document.createDocumentFragment();
    paginatedProducts.forEach(product => {
        const row = createTableRow(product);
        fragment.appendChild(row);
    });
    
    tableBody.innerHTML = '';
    tableBody.appendChild(fragment);
    
    noDataMessage.style.display = 'none';
    tableWrapper.querySelector('table').style.display = 'table';
    
    // Render pagination
    renderPagination();
}

// Create Table Row
function createTableRow(product) {
    const row = document.createElement('tr');
    const imageUrl = product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/50';
    const categoryName = product.category ? product.category.name : 'N/A';
    const description = (product.description || 'Không có mô tả').replace(/'/g, '&#39;');
    
    row.innerHTML = `
        <td>${product.id}</td>
        <td>
            <span class="text-truncate" style="max-width: 300px; display: inline-block; cursor: help; border-bottom: 1px dotted var(--primary-color);">
                ${product.title}
            </span>
            <div class="description-tooltip" data-description="${description}">
                <strong>Mô tả:</strong><br>${description}
            </div>
        </td>
        <td class="price-cell">$${parseFloat(product.price).toFixed(2)}</td>
        <td><span class="category-badge">${categoryName}</span></td>
        <td><img src="${imageUrl}" alt="${product.title}" class="table-image" onerror="this.src='https://via.placeholder.com/50'"></td>
        <td>
            <div class="action-buttons">
                <button class="btn btn-info btn-sm" onclick="viewProductDetail(${product.id})">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        </td>
    `;
    
    // Add hover event to show description
    const titleCell = row.querySelector('td:nth-child(2)');
    const tooltip = row.querySelector('.description-tooltip');
    
    titleCell.addEventListener('mouseenter', function(e) {
        tooltip.classList.add('show');
        
        // Position tooltip relative to row
        const rect = titleCell.getBoundingClientRect();
        tooltip.style.top = (rect.height + 5) + 'px';
        tooltip.style.left = '0px';
    });
    
    titleCell.addEventListener('mouseleave', function() {
        tooltip.classList.remove('show');
    });
    
    return row;
}

// View Product Detail
function viewProductDetail(productId) {
    currentDetailProduct = filteredProducts.find(p => p.id === productId) || 
                          allProducts.find(p => p.id === productId);
    
    if (!currentDetailProduct) return;
    
    const categoryName = currentDetailProduct.category ? currentDetailProduct.category.name : 'N/A';
    const categoryId = currentDetailProduct.category ? currentDetailProduct.category.id : 'N/A';
    const imageUrl = currentDetailProduct.images && currentDetailProduct.images.length > 0 
        ? currentDetailProduct.images[0] 
        : 'https://via.placeholder.com/300';
    
    const detailContent = document.getElementById('detailContent');
    detailContent.innerHTML = `
        <div class="detail-grid">
            <div class="detail-item">
                <label>ID</label>
                <div class="value">${currentDetailProduct.id}</div>
            </div>
            <div class="detail-item">
                <label>Giá</label>
                <div class="value" style="color: #28a745; font-size: 1.3rem;">$${parseFloat(currentDetailProduct.price).toFixed(2)}</div>
            </div>
            <div class="detail-item">
                <label>Danh mục</label>
                <div class="value">${categoryName}</div>
            </div>
        </div>
        
        <div class="detail-item">
            <label>Tiêu đề</label>
            <div class="value">${currentDetailProduct.title}</div>
        </div>
        
        <div class="detail-item">
            <label>Mô tả</label>
            <div class="value" style="font-size: 0.95rem; line-height: 1.6;">${currentDetailProduct.description || 'Không có mô tả'}</div>
        </div>
        
        ${currentDetailProduct.images && currentDetailProduct.images.length > 0 ? `
            <div>
                <label style="display: block; font-weight: 600; margin-bottom: 1rem;">Hình ảnh</label>
                <img src="${imageUrl}" alt="${currentDetailProduct.title}" class="modal-image" onerror="this.src='https://via.placeholder.com/300'">
            </div>
        ` : ''}
    `;
    
    detailModal.show();
}

// Switch to Edit Modal
function switchToEditModal() {
    if (!currentDetailProduct) return;
    
    document.getElementById('editProductId').value = currentDetailProduct.id;
    document.getElementById('editTitle').value = currentDetailProduct.title;
    document.getElementById('editPrice').value = currentDetailProduct.price;
    
    const categoryName = currentDetailProduct.category ? currentDetailProduct.category.name : '';
    document.getElementById('editCategory').value = categoryName;
    document.getElementById('editDescription').value = currentDetailProduct.description || '';
    
    const imagesStr = currentDetailProduct.images ? currentDetailProduct.images.join(', ') : '';
    document.getElementById('editImages').value = imagesStr;
    
    // Close detail modal and open edit modal
    detailModal.hide();
    editModal.show();
}

// Save Product Edit
async function saveProductEdit() {
    const productId = document.getElementById('editProductId').value;
    
    const updateData = {
        title: document.getElementById('editTitle').value,
        price: parseFloat(document.getElementById('editPrice').value),
        description: document.getElementById('editDescription').value,
        category: document.getElementById('editCategory').value,
        images: document.getElementById('editImages').value
            .split(',')
            .map(img => img.trim())
            .filter(img => img !== '')
    };
    
    // Validate
    if (!updateData.title || !updateData.price || !updateData.category) {
        showAlert('Vui lòng điền đầy đủ thông tin bắt buộc', 'warning');
        return;
    }
    
    try {
        saveEditBtn.disabled = true;
        saveEditBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang lưu...';
        
        const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(updateData)
        });
        
        console.log('Update response status:', response.status);
        
        if (!response.ok) throw new Error(`Failed to update product: ${response.statusText}`);
        
        // Update local data
        const updatedProduct = await response.json();
        const index = allProducts.findIndex(p => p.id === productId);
        if (index !== -1) {
            allProducts[index] = updatedProduct;
            filteredProducts = filteredProducts.map(p => p.id === productId ? updatedProduct : p);
        }
        
        showAlert('Cập nhật sản phẩm thành công!', 'success');
        editModal.hide();
        render();
        
    } catch (error) {
        console.error('Error updating product:', error);
        showAlert('Lỗi khi cập nhật sản phẩm', 'danger');
    } finally {
        saveEditBtn.disabled = false;
        saveEditBtn.innerHTML = '<i class="fas fa-save"></i> Lưu thay đổi';
    }
}

// Create Product
async function createProduct() {
    const createData = {
        title: document.getElementById('createTitle').value,
        price: parseFloat(document.getElementById('createPrice').value),
        description: document.getElementById('createDescription').value,
        category: document.getElementById('createCategory').value,
        images: document.getElementById('createImages').value
            .split(',')
            .map(img => img.trim())
            .filter(img => img !== '')
    };
    
    // Validate
    if (!createData.title || !createData.price || !createData.category || !createData.description) {
        showAlert('Vui lòng điền đầy đủ thông tin bắt buộc', 'warning');
        return;
    }
    
    try {
        createProductSubmitBtn.disabled = true;
        createProductSubmitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang tạo...';
        
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(createData)
        });
        
        console.log('Create response status:', response.status);
        
        if (!response.ok) throw new Error(`Failed to create product: ${response.statusText}`);
        
        const newProduct = await response.json();
        
        // Add to local data
        allProducts.unshift(newProduct);
        filteredProducts = [...allProducts];
        currentPage = 1;
        
        // Clear form
        document.getElementById('createForm').reset();
        
        showAlert('Tạo sản phẩm thành công!', 'success');
        createModal.hide();
        render();
        
    } catch (error) {
        console.error('Error creating product:', error);
        showAlert('Lỗi khi tạo sản phẩm', 'danger');
    } finally {
        createProductSubmitBtn.disabled = false;
        createProductSubmitBtn.innerHTML = '<i class="fas fa-plus"></i> Tạo sản phẩm';
    }
}

// Render Pagination
function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    
    // Use DocumentFragment for pagination too
    const fragment = document.createDocumentFragment();
    
    if (totalPages <= 1) {
        paginationNav.innerHTML = '';
        return;
    }
    
    // Previous button
    const prevBtn = document.createElement('li');
    prevBtn.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevBtn.innerHTML = `<a class="page-link" href="#" onclick="goToPage(${currentPage - 1}); return false;">Trước</a>`;
    fragment.appendChild(prevBtn);
    
    // Page numbers
    const maxButtons = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);
    startPage = Math.max(1, endPage - maxButtons + 1);
    
    if (startPage > 1) {
        const firstBtn = document.createElement('li');
        firstBtn.className = 'page-item';
        firstBtn.innerHTML = `<a class="page-link" href="#" onclick="goToPage(1); return false;">1</a>`;
        fragment.appendChild(firstBtn);
        
        if (startPage > 2) {
            const dots = document.createElement('li');
            dots.className = 'page-item disabled';
            dots.innerHTML = '<span class="page-link">...</span>';
            fragment.appendChild(dots);
        }
    }
    
    for (let page = startPage; page <= endPage; page++) {
        const pageBtn = document.createElement('li');
        pageBtn.className = `page-item ${page === currentPage ? 'active' : ''}`;
        pageBtn.innerHTML = `<a class="page-link" href="#" onclick="goToPage(${page}); return false;">${page}</a>`;
        fragment.appendChild(pageBtn);
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const dots = document.createElement('li');
            dots.className = 'page-item disabled';
            dots.innerHTML = '<span class="page-link">...</span>';
            fragment.appendChild(dots);
        }
        
        const lastBtn = document.createElement('li');
        lastBtn.className = 'page-item';
        lastBtn.innerHTML = `<a class="page-link" href="#" onclick="goToPage(${totalPages}); return false;">${totalPages}</a>`;
        fragment.appendChild(lastBtn);
    }
    
    // Next button
    const nextBtn = document.createElement('li');
    nextBtn.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextBtn.innerHTML = `<a class="page-link" href="#" onclick="goToPage(${currentPage + 1}); return false;">Tiếp</a>`;
    fragment.appendChild(nextBtn);
    
    paginationNav.innerHTML = '';
    paginationNav.appendChild(fragment);
}

// Go to Page
function goToPage(page) {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Export to CSV
function exportToCSV() {
    if (filteredProducts.length === 0) {
        showAlert('Không có dữ liệu để xuất', 'warning');
        return;
    }
    
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const dataToExport = filteredProducts.slice(start, end);
    
    const headers = ['ID', 'Tiêu đề', 'Giá', 'Danh mục', 'Mô tả', 'Hình ảnh'];
    const rows = dataToExport.map(product => [
        product.id,
        `"${product.title.replace(/"/g, '""')}"`,
        product.price,
        product.category ? `"${product.category.name}"` : 'N/A',
        `"${(product.description || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
        product.images ? product.images.join('; ') : ''
    ]);
    
    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
        csvContent += row.join(',') + '\n';
    });
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `products_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showAlert('Xuất dữ liệu thành công!', 'success');
}

// Show Alert
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    `;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 4000);
}
