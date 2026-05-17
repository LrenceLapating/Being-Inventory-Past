// Main application entry point
import api from '../utils/api.js';
import toast from '../components/toast.js';
import modal from '../components/modal.js';
import loading from '../components/loading.js';

// Application state
const app = {
    currentUser: null,
    currentPage: 'login'
};

// Unit options for forms
const unitOptions = ['kg', 'pcs', 'L', 'pack', 'bottle', 'can'];

// Three-level category structure
const CATEGORY_STRUCTURE = {
    'Pantry': {
        icon: '📦',
        name: 'Pantry Items',
        subcategories: {
            'Baking': 'Baking & Dry Goods',
            'Canned': 'Canned Goods',
            'Condiments': 'Condiments & Sauces',
            'Spices': 'Spices & Seasonings',
            'Dairy': 'Dairy Products',
            'Pasta': 'Pasta & Noodles',
            'Coffee': 'Coffee & Beverages',
            'Beans': 'Beans & Legumes',
            'Specialty': 'Specialty Ingredients',
            'Others': 'Others'
        }
    },
    'Frozen': {
        icon: '❄️',
        name: 'Frozen Food',
        subcategories: {
            'Beef': 'Beef Products',
            'Pork': 'Pork Products',
            'Chicken': 'Chicken Products',
            'Seafood': 'Seafood',
            'Cheese': 'Cheese & Dairy',
            'Breads': 'Breads & Baked Goods',
            'Fries': 'Fries & Sides',
            'Others': 'Others'
        }
    },
    'Drinks': {
        icon: '🥤',
        name: 'Drinks',
        subcategories: {
            'Softdrinks': 'Soft Drinks',
            'Juices': 'Juices',
            'Alcohol': 'Alcoholic Beverages',
            'Water': 'Water'
        }
    }
};

// Navigation state for three-level browsing
const navigationState = {
    currentView: 'main-categories', // 'main-categories', 'subcategories', 'products'
    selectedMainCategory: null,
    selectedSubcategory: null
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
});

// Check if user is authenticated
function checkAuth() {
    const token = api.getToken();
    if (token) {
        loadDashboard();
    } else {
        showLoginPage();
    }
}

// Show login page
function showLoginPage() {
    const appDiv = document.getElementById('app');
    appDiv.innerHTML = `
        <div class="login-container">
            <div class="login-card">
                <img src="assets/being logo.png" alt="Being Suites Logo" class="login-logo">
                <h1>Being Suites Inventory</h1>
                <form id="loginForm">
                    <div class="form-group">
                        <label class="form-label">Username</label>
                        <input type="text" id="username" class="form-input" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Password</label>
                        <input type="password" id="password" class="form-input" required>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Login</button>
                </form>
            </div>
        </div>
    `;

    document.getElementById('loginForm').addEventListener('submit', handleLogin);
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        const data = await api.post('/auth/login', { username, password });

        console.log('Login response:', data);

        // Check if token exists
        if (!data.token) {
            throw new Error('No token received from server');
        }

        // Save token to localStorage
        api.setToken(data.token);
        console.log('Token saved:', data.token);

        // Set current user
        app.currentUser = data.user;
        console.log('User set:', app.currentUser);

        toast.success('Login successful!');

        // Load dashboard immediately
        loadDashboard();
    } catch (error) {
        console.error('Login error:', error);
        toast.error(error.message || 'Login failed');
    }
}

// Handle logout
function handleLogout() {
    api.clearToken();
    app.currentUser = null;
    showLoginPage();
    toast.success('Logged out successfully');
}

// Set active navigation
function setActiveNav(navId) {
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.classList.remove('active');
    });
    const activeLink = document.getElementById(navId);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

// Load dashboard
async function loadDashboard() {
    try {
        if (!app.currentUser) {
            const userData = await api.get('/auth/me');
            app.currentUser = userData.user;
        }

        app.currentPage = 'dashboard';
        showDashboard();
    } catch (error) {
        console.error('Failed to load dashboard:', error);
        // Show login page if current token is invalid so user can re-authenticate
        showLoginPage();
        toast.error(error.message || 'Please login again');
    }
}

// Show dashboard
async function showDashboard() {
    app.currentPage = 'dashboard';
    setActiveNav('nav-dashboard');

    const appDiv = document.getElementById('app');
    appDiv.innerHTML = `
        <div class="app-container">
            <aside class="sidebar">
                <div class="sidebar-header">
                    <img src="assets/being logo.png" alt="Being Suites Logo" class="sidebar-logo">
                    <h2>Being Suites</h2>
                    <p style="font-size: 12px; color: #9CA3AF;">Inventory System</p>
                </div>
                
                <nav class="sidebar-nav">
                    <a href="#" onclick="showDashboard()" id="nav-dashboard" class="active">
                        <span>📊 Dashboard</span>
                    </a>
                    <a href="#" onclick="showItems()" id="nav-items">
                        <span>📦 Stock Room</span>
                    </a>
                    <a href="#" onclick="showCafeStock()" id="nav-cafe">
                        <span>☕ Cafe Stock</span>
                    </a>
                    <a href="#" onclick="showHistory()" id="nav-history">
                        <span>📋 Transaction History</span>
                    </a>
                </nav>
                
                <div class="sidebar-footer">
                    <div style="padding: 16px; border-top: 1px solid #E5E7EB;">
                        <p style="font-size: 14px; color: #6B7280; margin-bottom: 8px;">
                            ${app.currentUser?.full_name || app.currentUser?.username}
                        </p>
                        <button onclick="handleLogout()" class="btn btn-secondary" style="width: 100%; padding: 8px;">
                            Logout
                        </button>
                    </div>
                </div>
            </aside>
            
            <main class="main-content">
                <header class="page-header">
                    <h1 id="page-title">Dashboard</h1>
                </header>
                <div id="content" class="content-area">
                    <div style="text-align: center; padding: 40px;">
                        <div class="spinner"></div>
                        <p>Loading dashboard...</p>
                    </div>
                </div>
            </main>
        </div>
    `;

    loadDashboardStats();
}

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        // Show loading indicator
        const content = document.getElementById('content');
        if (content && content.innerHTML.includes('stats-grid')) {
            // Only show loading for time period changes, not initial load
            const statsGrid = content.querySelector('.stats-grid');
            if (statsGrid) {
                statsGrid.style.opacity = '0.5';
                statsGrid.style.pointerEvents = 'none';
            }
        }

        const daysFilter = document.getElementById('daysFilter');
        const days = daysFilter ? parseInt(daysFilter.value) : 30;
        const data = await api.get('/dashboard/stats', { days });

        console.log('Dashboard stats response:', data);
        const statsDiv = document.createElement('div');

        // Safely access lowStockItems
        window.lowStockItems = data.lowStock?.lowStockItems || [];
        window.lowStockPage = 1;
        window.lowStockPerPage = 10;

        statsDiv.innerHTML = `
            <div style="margin-bottom: 24px; display: flex; gap: 10px; align-items: center;">
                <label style="font-weight: 500;">Time Period:</label>
                <select id="daysFilter" class="form-select" style="width: 150px;" onchange="loadDashboardStats()">
                    <option value="15" ${days === 15 ? 'selected' : ''}>Last 15 Days</option>
                    <option value="30" ${days === 30 ? 'selected' : ''}>1 Month</option>
                </select>
            </div>
            
            <div class="stats-grid">
                <div class="stat-card" onclick="showItems()" style="cursor: pointer; transition: transform 0.2s;">
                    <div class="stat-icon" style="background-color: #DBEAFE;">📦</div>
                    <div class="stat-content">
                        <div class="stat-label">Total Items</div>
                        <div class="stat-value">${data.totalItems || 0}</div>
                    </div>
                </div>
                
                <div class="stat-card" onclick="scrollToLowStock()" style="cursor: pointer; transition: transform 0.2s;">
                    <div class="stat-icon" style="background-color: #FEF3C7;">⚠️</div>
                    <div class="stat-content">
                        <div class="stat-label">Low Stock Items</div>
                        <div class="stat-value">${data.lowStock?.count || 0}</div>
                    </div>
                </div>
            </div>
        `;

        content.innerHTML = '';
        content.appendChild(statsDiv);

        // Top 5 Most Used Items
        if (data.topItems && data.topItems.length > 0) {
            const topItemsDiv = document.createElement('div');
            topItemsDiv.className = 'card';
            topItemsDiv.style.marginTop = '24px';
            topItemsDiv.innerHTML = `
                <h3 style="margin-bottom: 16px;">Top 5 Most Used Items</h3>
                <div style="overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Item Name</th>
                                <th>Category</th>
                                <th>Total Used</th>
                                <th>Unit</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.topItems.map(item => `
                                <tr>
                                    <td style="font-weight: 500;">${item.item_name}</td>
                                    <td><span class="badge" style="background-color: #E0E7FF; color: #4338CA;">${item.category || 'N/A'}</span></td>
                                    <td style="color: #EF4444; font-weight: 500;">${Math.round(parseFloat(item.total_used))}</td>
                                    <td>${item.unit}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
            content.appendChild(topItemsDiv);
        }

        // Low Stock Alerts with Pagination
        if (data.lowStock?.lowStockItems && data.lowStock.lowStockItems.length > 0) {
            const lowStockDiv = document.createElement('div');
            lowStockDiv.id = 'lowStockSection';
            lowStockDiv.className = 'card';
            lowStockDiv.style.marginTop = '24px';
            lowStockDiv.style.transition = 'background-color 0.3s ease';

            const start = (window.lowStockPage - 1) * window.lowStockPerPage;
            const end = Math.min(start + window.lowStockPerPage, window.lowStockItems.length);
            const items = window.lowStockItems.slice(start, end);
            const totalPages = Math.ceil(window.lowStockItems.length / window.lowStockPerPage);

            lowStockDiv.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <h3>⚠️ Low Stock Alerts</h3>
                    <div style="display: flex; gap: 8px; align-items: center;">
                        <span style="color: #6B7280; font-size: 14px;">
                            Page ${window.lowStockPage} of ${totalPages} (${window.lowStockItems.length} items)
                        </span>
                        <button onclick="changeLowStockPage(-1)" class="btn btn-secondary" style="padding: 6px 12px;" ${window.lowStockPage === 1 ? 'disabled' : ''}>←</button>
                        <button onclick="changeLowStockPage(1)" class="btn btn-secondary" style="padding: 6px 12px;" ${window.lowStockPage === totalPages ? 'disabled' : ''}>→</button>
                    </div>
                </div>
                <div style="overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Item Name</th>
                                <th>Category</th>
                                <th>Current Stock</th>
                                <th>Reorder Level</th>
                                <th>Unit</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${items.map(item => `
                                <tr>
                                    <td style="font-weight: 500;">${item.item_name}</td>
                                    <td><span class="badge" style="background-color: #E0E7FF; color: #4338CA;">${item.category || 'N/A'}</span></td>
                                    <td style="color: #EF4444; font-weight: 600;">${Math.round(parseFloat(item.current_balance))}</td>
                                    <td>${item.reorder_level}</td>
                                    <td>${item.unit}</td>
                                    <td><span class="badge badge-danger">Low Stock</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
            content.appendChild(lowStockDiv);
        }

    } catch (error) {
        console.error('Failed to load dashboard stats:', error);
        document.getElementById('content').innerHTML = '<p style="color: #EF4444;">Failed to load dashboard</p>';
    }
}

// Change low stock alerts page
function changeLowStockPage(direction) {
    if (!window.lowStockItems || window.lowStockItems.length === 0) return;

    const totalPages = Math.ceil(window.lowStockItems.length / window.lowStockPerPage);
    const newPage = window.lowStockPage + direction;

    if (newPage < 1 || newPage > totalPages) return;

    window.lowStockPage = newPage;

    const start = (newPage - 1) * window.lowStockPerPage;
    const end = Math.min(start + window.lowStockPerPage, window.lowStockItems.length);
    const items = window.lowStockItems.slice(start, end);

    const tbody = document.querySelector('.card:last-child tbody');
    if (tbody) {
        tbody.innerHTML = items.map(item => `
            <tr>
                <td style="font-weight: 500;">${item.item_name}</td>
                <td><span class="badge" style="background-color: #E0E7FF; color: #4338CA;">${item.category || 'N/A'}</span></td>
                <td style="color: #EF4444; font-weight: 600;">${Math.round(parseFloat(item.current_balance))}</td>
                <td>${item.reorder_level}</td>
                <td>${item.unit}</td>
                <td><span class="badge badge-danger">Low Stock</span></td>
            </tr>
        `).join('');

        const pageInfo = document.querySelector('.card:last-child span');
        if (pageInfo) {
            pageInfo.textContent = `Page ${newPage} of ${totalPages} (${window.lowStockItems.length} items)`;
        }

        const prevBtn = document.querySelector('.card:last-child button:first-of-type');
        const nextBtn = document.querySelector('.card:last-child button:last-of-type');
        if (prevBtn) prevBtn.disabled = newPage === 1;
        if (nextBtn) nextBtn.disabled = newPage === totalPages;
    }
}

// Show items page
async function showItems() {
    app.currentPage = 'items';
    setActiveNav('nav-items');
    document.getElementById('page-title').textContent = 'Stock Room';

    // Reset navigation state
    navigationState.currentView = 'main-categories';
    navigationState.selectedMainCategory = null;
    navigationState.selectedSubcategory = null;

    const content = document.getElementById('content');
    content.innerHTML = `
        <div class="card">
            <!-- Sticky Header with Title and Action Buttons -->
            <div class="sticky-header">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h2 style="margin: 0;">Inventory Items</h2>
                    <div style="display: flex; gap: 10px;">
                        ${['Admin', 'Staff'].includes(app.currentUser.role) ? `
                            <button onclick="showAddItemForm()" class="btn btn-primary">➕ Add New Item</button>
                        ` : ''}
                        ${app.currentUser.role === 'Admin' ? `
                            <button onclick="showImportExcelModal()" class="btn" style="background-color: #10B981; color: white;">📂 Import Excel File</button>
                        ` : ''}
                        ${app.currentUser.role === 'Admin' ? `
                            <button onclick="confirmStartNewMonth()" id="startNewMonthBtn" class="btn" style="background-color: #F59E0B; color: white;">🗓️ Start New Month</button>
                        ` : ''}
                    </div>
                </div>
                
                <!-- Breadcrumb Navigation -->
                <div id="breadcrumb" style="margin-bottom: 20px; display: none;">
                    <div style="display: flex; align-items: center; gap: 8px; color: #6B7280; font-size: 14px;">
                        <a href="#" onclick="navigateToMainCategories(); return false;" style="color: #3B82F6; text-decoration: none;">🏠 Home</a>
                        <span id="breadcrumbPath"></span>
                    </div>
                </div>
            </div>
            
            <!-- Sticky Controls (Search and Filter) -->
            <div class="sticky-controls">
                <!-- Search Bar and Category Filter -->
                <div style="display: flex; gap: 12px; align-items: center;">
                    <input type="text" id="searchInput" class="form-input" placeholder="🔍 Search items across all categories..." style="flex: 1;" oninput="handleGlobalSearch()">
                    <select id="categoryFilter" style="min-width: 250px; padding: 12px 16px; font-size: 14px; border: 2px solid #E5E7EB; border-radius: 8px; background: white; color: #374151; cursor: pointer;" onchange="handleCategoryFilter()">
                        <option value="">All Categories</option>
                        ${Object.keys(CATEGORY_STRUCTURE).map(key => {
                            const cat = CATEGORY_STRUCTURE[key];
                            let options = `<option value="${key}">${cat.icon} ${cat.name}</option>`;
                            // Add subcategories
                            Object.keys(cat.subcategories).forEach(subKey => {
                                const subName = cat.subcategories[subKey];
                                options += `<option value="${key}-${subKey}">  ↳ ${subName}</option>`;
                            });
                            return options;
                        }).join('')}
                    </select>
                </div>
            </div>
            
            <!-- Scrollable Table Container -->
            <div class="data-table-container">
                <!-- Items Container -->
                <div id="navigationContainer">
                    <div style="text-align: center; padding: 40px;">
                        <div class="spinner"></div>
                        <p>Loading...</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Load items in background and render immediately if cached
    if (window.allItemsData && window.allItemsData.length) {
        // Cached data will be rendered below
    } else {
        loadAllItemsData().then(() => {
            renderAllItems();
        });
    }
    try {
        const cats = await api.get('/items/categories');
        window.allCategories = cats.categories || [];
    } catch (e) {
        window.allCategories = [];
    }
    
    if (window.allItemsData && window.allItemsData.length) {
        renderAllItems();
    }
}

// Load all items data for instant search
async function loadAllItemsData() {
    try {
        const response = await api.get('/items/with-data', {
            category: 'All',
            days: 30,
            page: 1,
            limit: 1000
        });

        if (response && response.items) {
            window.allItemsData = response.items;
        }
    } catch (error) {
        console.error('Failed to load items data:', error);
        window.allItemsData = [];
    }
}

// Render all items
function renderAllItems() {
    navigationState.currentView = 'all-items';
    navigationState.selectedMainCategory = null;
    navigationState.selectedSubcategory = null;
    
    document.getElementById('breadcrumb').style.display = 'none';
    
    const container = document.getElementById('navigationContainer');
    const items = window.allItemsData || [];
    const itemsPerPage = 25;
    window.itemsPage = window.itemsPage || 1;
    const startIndex = (window.itemsPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedItems = items.slice(startIndex, endIndex);
    
    if (items.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px;">
                <div style="font-size: 48px; margin-bottom: 20px;">📦</div>
                <h3 style="color: #6B7280; margin: 0;">No items found</h3>
                <p style="color: #9CA3AF; margin-top: 10px;">Add items to see them here</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div style="margin-bottom: 20px;">
            <h3 style="color: #374151; margin: 0 0 5px 0;">All Items</h3>
            <p style="color: #6B7280; margin: 0; font-size: 14px;">${items.length} items</p>
        </div>
        <div style="overflow-x: auto;">
            <table class="data-table">
                <thead class="sticky-table-header">
                    <tr>
                        <th>Item Name</th>
                        <th>Category</th>
                        <th>Unit</th>
                        <th>Prev</th>
                        <th>Total IN</th>
                        <th>Total OUT</th>
                        <th>Current Stock</th>
                        <th>Reorder Level</th>
                        <th>Actions</th>
                      
                    </tr>
                </thead>
                <tbody id="itemsTableBody">
                    ${paginatedItems.map(item => `
                        <tr data-item-id="${item.id}">
                            <td style="font-weight: 500;" class="editable-cell" data-field="item_name" data-item-id="${item.id}" data-original-value="${item.item_name}">${item.item_name}</td>
                            <td class="editable-cell" data-field="category" data-item-id="${item.id}" data-original-value="${item.category || ''}"><span class="badge" style="background-color: #E0E7FF; color: #4338CA; font-size: 11px;">${item.category || 'N/A'}</span></td>
                            <td class="editable-cell" data-field="unit" data-item-id="${item.id}" data-original-value="${item.unit}">${item.unit}</td>
                            <td class="editable-cell" data-field="prev_balance" data-item-id="${item.id}" data-original-value="${Math.round(item.prev_balance || 0)}">${Math.round(item.prev_balance || 0)}</td>
                            <td class="editable-cell" style="color: #10B981; font-weight: 500;" data-field="total_in" data-item-id="${item.id}" data-original-value="${Math.round(item.total_in || 0)}">${Math.round(item.total_in || 0)}</td>
                            <td class="editable-cell" style="color: #EF4444; font-weight: 500;" data-field="total_out" data-item-id="${item.id}" data-original-value="${Math.round(item.total_out || 0)}">${Math.round(item.total_out || 0)}</td>
                            <td style="font-weight: 600; font-size: 16px;" class="editable-cell" data-field="current_stock" data-item-id="${item.id}" data-original-value="${Math.round(item.current_stock || 0)}">${Math.round(item.current_stock || 0)}</td>
                            <td style="font-weight: 600; font-size: 16px;" class="editable-cell" data-field="reorder_level" data-item-id="${item.id}" data-original-value="${item.reorder_level}">${item.reorder_level}</td>
                            <td>
                                <button onclick='editItem(${JSON.stringify(item)})' class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px;">Edit</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        <div id="itemsPagination" style="display: flex; justify-content: space-between; align-items: center; margin-top: 16px; padding: 16px; background: white; border-radius: 8px; border: 1px solid #E5E7EB;">
            <div id="itemsPaginationInfo" style="color: #6B7280; font-size: 14px;"></div>
            <div id="itemsPaginationButtons" style="display: flex; gap: 8px;"></div>
        </div>
    `;
    
    // Add inline editing functionality
    addInlineEditing();
    updateItemsPagination(items.length, itemsPerPage);
}

function confirmStartNewMonth() {
    const modalContent = `
        <div>
            <p style="font-size: 16px; color: #374151; margin-bottom: 12px;">
                Start a new month for Stock Room?
            </p>
            <p style="font-size: 14px; color: #6B7280; margin-bottom: 16px;">
                This will snapshot current stock as <strong>Prev</strong> and reset <strong>Total IN/OUT</strong> to 0 for all items.
            </p>
            <div class="form-actions" style="display: flex; gap: 10px; justify-content: flex-end;">
                <button class="btn btn-secondary" onclick="modal.close()">Cancel</button>
                <button class="btn btn-primary" onclick="executeStartNewMonth()">Confirm</button>
            </div>
        </div>
    `;
    modal.showCustom('Confirm Start New Month', modalContent, { width: '480px' });
}

function executeStartNewMonth() {
    modal.close();
    startNewMonth();
}

function startNewMonth() {
    const btn = document.getElementById('startNewMonthBtn');
    if (btn) btn.disabled = true;
    toast.success('Starting new month...');
    api.post('/balances/start-new-month', {})
        .then(() => {
            toast.success('New month started');
            return loadAllItemsData();
        })
        .then(() => {
            renderAllItems();
        })
        .catch(error => {
            toast.error(error.message || 'Failed to start new month');
        })
        .finally(() => {
            if (btn) btn.disabled = false;
        });
}

function confirmCafeStartNewMonth() {
    const modalContent = `
        <div>
            <p style="font-size: 16px; color: #374151; margin-bottom: 12px;">
                Start a new month for Café Stock?
            </p>
            <p style="font-size: 14px; color: #6B7280; margin-bottom: 16px;">
                This will snapshot current stock as <strong>Prev</strong> and reset <strong>Total IN/OUT</strong> to 0 for all café items.
            </p>
            <div class="form-actions" style="display: flex; gap: 10px; justify-content: flex-end;">
                <button class="btn btn-secondary" onclick="modal.close()">Cancel</button>
                <button class="btn btn-primary" onclick="executeCafeStartNewMonth()">Confirm</button>
            </div>
        </div>
    `;
    modal.showCustom('Confirm Start New Month', modalContent, { width: '480px' });
}

function executeCafeStartNewMonth() {
    modal.close();
    const btn = document.getElementById('startCafeNewMonthBtn');
    if (btn) btn.disabled = true;
    toast.success('Starting new month for Café...');
    api.post('/cafe/start-new-month', {})
        .then(() => {
            toast.success('New month started for Café');
            return loadCafeStockTable();
        })
        .catch(error => {
            toast.error(error.message || 'Failed to start new month for Café');
        })
        .finally(() => {
            if (btn) btn.disabled = false;
        });
}

// Handle category filter
window.handleCategoryFilter = function() {
    const categoryFilter = document.getElementById('categoryFilter');
    const searchInput = document.getElementById('searchInput');
    
    if (!categoryFilter) return;
    
    const selectedValue = categoryFilter.value;
    searchInput.value = ''; // Clear search when filtering by category
    
    if (!selectedValue) {
        // Show all items
        renderAllItems();
        return;
    }
    
    // Check if it's a subcategory (format: "MainCategory-Subcategory")
    const parts = selectedValue.split('-');
    const mainCategory = parts[0];
    const subcategory = parts.length > 1 ? parts[1] : null;
    
    // Filter items
    const filteredItems = window.allItemsData ? window.allItemsData.filter(item => {
        const itemCat = item.category || '';
        if (subcategory) {
            // Filter by both main category and subcategory
            return itemCat.includes(mainCategory) && itemCat.includes(subcategory);
        } else {
            // Filter by main category only
            return itemCat.includes(mainCategory);
        }
    }) : [];
    
    const cat = CATEGORY_STRUCTURE[mainCategory];
    const displayName = subcategory ? cat.subcategories[subcategory] : cat.name;
    const displayIcon = cat.icon;
    
    const container = document.getElementById('navigationContainer');
    
    if (filteredItems.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px;">
                <div style="font-size: 48px; margin-bottom: 20px;">📦</div>
                <h3 style="color: #6B7280; margin: 0;">No items found in ${displayName}</h3>
                <p style="color: #9CA3AF; margin-top: 10px;">Add items to this category to see them here</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div style="margin-bottom: 20px;">
            <h3 style="color: #374151; margin: 0 0 5px 0;">${displayIcon} ${displayName}</h3>
            <p style="color: #6B7280; margin: 0; font-size: 14px;">${filteredItems.length} items</p>
        </div>
        <div style="overflow-x: auto;">
            <table class="data-table">
                <thead class="sticky-table-header">
                    <tr>
                        <th>Item Name</th>
                        <th>Category</th>
                        <th>Unit</th>
                        <th>Prev</th>
                        <th>Total IN</th>
                        <th>Total OUT</th>
                        <th>Current Stock</th>
                        <th>Reorder Level</th>
                    </tr>
                </thead>
                <tbody id="itemsTableBody">
                    ${filteredItems.map(item => `
                        <tr data-item-id="${item.id}">
                            <td style="font-weight: 500;">${item.item_name}</td>
                            <td><span class="badge" style="background-color: #E0E7FF; color: #4338CA; font-size: 11px;">${item.category || 'N/A'}</span></td>
                            <td>${item.unit}</td>
                            <td class="editable-cell" data-field="prev_balance" data-item-id="${item.id}" data-original-value="${Math.round(item.prev_balance || 0)}">${Math.round(item.prev_balance || 0)}</td>
                            <td class="editable-cell" style="color: #10B981; font-weight: 500;" data-field="total_in" data-item-id="${item.id}" data-original-value="${Math.round(item.total_in || 0)}">${Math.round(item.total_in || 0)}</td>
                            <td class="editable-cell" style="color: #EF4444; font-weight: 500;" data-field="total_out" data-item-id="${item.id}" data-original-value="${Math.round(item.total_out || 0)}">${Math.round(item.total_out || 0)}</td>
                            <td style="font-weight: 600; font-size: 16px;" class="editable-cell" data-field="current_stock" data-item-id="${item.id}">${Math.round(item.current_stock || 0)}</td>
                            <td style="font-weight: 600; font-size: 16px;" class="editable-cell" data-field="reorder_level" data-item-id="${item.id}">${item.reorder_level}</td>
                            <td>
                                <button onclick='editItem(${JSON.stringify(item)})' class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px;">Edit</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    // Add inline editing functionality
    addInlineEditing();
};

// Navigate to subcategories
window.navigateToSubcategories = function(mainCategory) {
    navigationState.currentView = 'subcategories';
    navigationState.selectedMainCategory = mainCategory;
    navigationState.selectedSubcategory = null;
    
    const cat = CATEGORY_STRUCTURE[mainCategory];
    
    // Update breadcrumb
    document.getElementById('breadcrumb').style.display = 'block';
    document.getElementById('breadcrumbPath').innerHTML = `
        <span>›</span>
        <span style="color: #374151; font-weight: 500;">${cat.icon} ${cat.name}</span>
    `;
    
    const container = document.getElementById('navigationContainer');
    container.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px;">
            <h3 style="color: #374151; margin-bottom: 10px;">${cat.icon} ${cat.name}</h3>
            <p style="color: #6B7280;">Select a subcategory to view items</p>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; max-width: 1000px; margin: 0 auto;">
            ${Object.keys(cat.subcategories).map(subKey => {
                const subName = cat.subcategories[subKey];
                // Count items in this subcategory
                const itemCount = window.allItemsData ? window.allItemsData.filter(item => {
                    const itemCat = item.category || '';
                    return itemCat.includes(mainCategory) && itemCat.includes(subKey);
                }).length : 0;
                
                return `
                    <div class="subcategory-card" onclick="navigateToProducts('${mainCategory}', '${subKey}')" style="cursor: pointer; padding: 20px; background: white; border: 2px solid #E5E7EB; border-radius: 8px; text-align: center; transition: all 0.2s;">
                        <h4 style="color: #374151; margin: 0 0 8px 0; font-size: 16px;">${subName}</h4>
                        <p style="color: #6B7280; margin: 0; font-size: 13px;">${itemCount} items</p>
                    </div>
                `;
            }).join('')}
        </div>
    `;
    
    // Add hover effects
    const cards = container.querySelectorAll('.subcategory-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.borderColor = '#3B82F6';
            card.style.backgroundColor = '#EFF6FF';
            card.style.transform = 'translateY(-2px)';
        });
        card.addEventListener('mouseleave', () => {
            card.style.borderColor = '#E5E7EB';
            card.style.backgroundColor = 'white';
            card.style.transform = 'translateY(0)';
        });
    });
};

// Navigate to products
window.navigateToProducts = function(mainCategory, subcategory) {
    navigationState.currentView = 'products';
    navigationState.selectedMainCategory = mainCategory;
    navigationState.selectedSubcategory = subcategory;
    
    const cat = CATEGORY_STRUCTURE[mainCategory];
    const subName = cat.subcategories[subcategory];
    
    // Update breadcrumb
    document.getElementById('breadcrumb').style.display = 'block';
    document.getElementById('breadcrumbPath').innerHTML = `
        <span>›</span>
        <a href="#" onclick="navigateToSubcategories('${mainCategory}'); return false;" style="color: #3B82F6; text-decoration: none;">${cat.icon} ${cat.name}</a>
        <span>›</span>
        <span style="color: #374151; font-weight: 500;">${subName}</span>
    `;
    
    // Filter items for this subcategory
    const filteredItems = window.allItemsData ? window.allItemsData.filter(item => {
        const itemCat = item.category || '';
        return itemCat.includes(mainCategory) && itemCat.includes(subcategory);
    }) : [];
    
    const container = document.getElementById('navigationContainer');
    
    if (filteredItems.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px;">
                <div style="font-size: 48px; margin-bottom: 20px;">📦</div>
                <h3 style="color: #6B7280; margin: 0;">No items found in this category</h3>
                <p style="color: #9CA3AF; margin-top: 10px;">Add items to this category to see them here</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div style="margin-bottom: 20px;">
            <h3 style="color: #374151; margin: 0 0 5px 0;">${subName}</h3>
            <p style="color: #6B7280; margin: 0; font-size: 14px;">${filteredItems.length} items</p>
        </div>
        <div style="overflow-x: auto;">
            <table class="data-table">
                <thead class="sticky-table-header">
                    <tr>
                        <th>Item Name</th>
                        <th>Unit</th>
                        <th>Prev</th>
                        <th>Total IN</th>
                        <th>Total OUT</th>
                        <th>Current Stock</th>
                        <th>Reorder Level</th>
                    </tr>
                </thead>
                <tbody id="itemsTableBody">
                    ${filteredItems.map(item => `
                        <tr data-item-id="${item.id}">
                            <td style="font-weight: 500;">${item.item_name}</td>
                            <td>${item.unit}</td>
                            <td>${Math.round(item.prev_balance || 0)}</td>
                            <td style="color: #10B981; font-weight: 500;">${Math.round(item.total_in || 0)}</td>
                            <td style="color: #EF4444; font-weight: 500;">${Math.round(item.total_out || 0)}</td>
                            <td style="font-weight: 600; font-size: 16px;" class="editable-cell" data-field="current_stock" data-item-id="${item.id}">${Math.round(item.current_stock || 0)}</td>
                            <td style="font-weight: 600; font-size: 16px;" class="editable-cell" data-field="reorder_level" data-item-id="${item.id}">${item.reorder_level}</td>
                            <td>
                                <button onclick='editItem(${JSON.stringify(item)})' class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px;">Edit</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    // Add inline editing functionality
    addInlineEditing();
};

// Navigate back to main categories
window.navigateToMainCategories = function() {
    renderMainCategories();
};

// Handle global search
window.handleGlobalSearch = function() {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    if (!searchInput) return;
    
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    if (!searchTerm) {
        // If search is empty, check category filter
        if (categoryFilter && categoryFilter.value) {
            handleCategoryFilter();
        } else {
            renderAllItems();
        }
        return;
    }
    
    // Clear category filter when searching
    if (categoryFilter) {
        categoryFilter.value = '';
    }
    
    // Search across all items
    const filteredItems = window.allItemsData ? window.allItemsData.filter(item =>
        item.item_name.toLowerCase().includes(searchTerm)
    ) : [];
    
    // Update breadcrumb
    document.getElementById('breadcrumb').style.display = 'block';
    document.getElementById('breadcrumbPath').innerHTML = `
        <span>›</span>
        <span style="color: #374151; font-weight: 500;">🔍 Search Results</span>
    `;
    
    const container = document.getElementById('navigationContainer');
    
    if (filteredItems.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px;">
                <div style="font-size: 48px; margin-bottom: 20px;">🔍</div>
                <h3 style="color: #6B7280; margin: 0;">No items found</h3>
                <p style="color: #9CA3AF; margin-top: 10px;">Try a different search term</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div style="margin-bottom: 20px;">
            <h3 style="color: #374151; margin: 0 0 5px 0;">Search Results</h3>
            <p style="color: #6B7280; margin: 0; font-size: 14px;">Found ${filteredItems.length} items matching "${searchTerm}"</p>
        </div>
        <div style="overflow-x: auto;">
            <table class="data-table">
                <thead class="sticky-table-header">
                    <tr>
                        <th>Item Name</th>
                        <th>Unit</th>
                        <th>Category</th>
                        <th>Prev</th>
                        <th>Total IN</th>
                        <th>Total OUT</th>
                        <th>Current Stock</th>
                        <th>Reorder Level</th>
                    </tr>
                </thead>
                <tbody id="itemsTableBody">
                    ${filteredItems.map(item => `
                        <tr data-item-id="${item.id}">
                            <td style="font-weight: 500;">${item.item_name}</td>
                            <td>${item.unit}</td>
                            <td><span class="badge" style="background-color: #E0E7FF; color: #4338CA;">${item.category || 'Other'}</span></td>
                            <td class="editable-cell" data-field="prev_balance" data-item-id="${item.id}" data-original-value="${Math.round(item.prev_balance || 0)}">${Math.round(item.prev_balance || 0)}</td>
                            <td class="editable-cell" style="color: #10B981; font-weight: 500;" data-field="total_in" data-item-id="${item.id}" data-original-value="${Math.round(item.total_in || 0)}">${Math.round(item.total_in || 0)}</td>
                            <td class="editable-cell" style="color: #EF4444; font-weight: 500;" data-field="total_out" data-item-id="${item.id}" data-original-value="${Math.round(item.total_out || 0)}">${Math.round(item.total_out || 0)}</td>
                            <td style="font-weight: 600; font-size: 16px;" class="editable-cell" data-field="current_stock" data-item-id="${item.id}">${Math.round(item.current_stock || 0)}</td>
                            <td style="font-weight: 600; font-size: 16px;" class="editable-cell" data-field="reorder_level" data-item-id="${item.id}">${item.reorder_level}</td>
                            <td>
                                <button onclick='editItem(${JSON.stringify(item)})' class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px;">Edit</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    // Add inline editing functionality
    addInlineEditing();
};

// Populate category filter
async function populateCategoryFilter() {
    try {
        const data = await api.get('/items/categories');
        const categoryFilter = document.getElementById('categoryFilter');

        if (categoryFilter && data.categories) {
            data.categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                categoryFilter.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Failed to load categories:', error);
    }
}

// Load items table
let allItemsData = [];
async function loadItemsTable() {
    try {
        const category = document.getElementById('categoryFilter')?.value || 'All';
        const days = document.getElementById('daysFilter')?.value || 30;

        // Load ALL items at once for instant client-side filtering
        const response = await api.get('/items/with-data', {
            category,
            days,
            page: 1,
            limit: 1000 // Load all items (adjust if you have more than 1000)
        });

        if (!response || !response.items) {
            throw new Error('Invalid response structure');
        }

        // Store ALL items for instant filtering
        window.allItemsData = response.items;

        // No pagination needed - show all items
        window.itemsPagination = {
            total: response.items.length,
            currentPage: 1,
            totalPages: 1,
            limit: response.items.length
        };

        renderItemsTable(response.items);
        renderItemsPagination();

    } catch (error) {
        console.error('Failed to load items:', error);
        const container = document.getElementById('itemsTableContainer');
        if (container) {
            container.innerHTML = `<p style="color: #EF4444; text-align: center; padding: 20px;">Failed to load items: ${error.message}</p>`;
        }
    }
}

// Render items table
function renderItemsTable(items) {
    const container = document.getElementById('itemsTableContainer');
    if (!container) return;

    if (items.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px; color: #6B7280;">No items found</p>';
        return;
    }

    const tableHTML = `
        <div style="overflow-x: auto;">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Item Name</th>
                        <th>Unit</th>
                        <th>Category</th>
                        <th>Prev</th>
                        <th>Total IN</th>
                        <th>Total OUT</th>
                        <th>Current Stock</th>
                        <th>Reorder Level</th>
                    </tr>
                </thead>
                <tbody>
                    ${items.map(item => `
                        <tr data-item-id="${item.id}">
                            <td style="font-weight: 500;" class="editable-cell" data-field="item_name" data-item-id="${item.id}" data-original-value="${item.item_name}">${item.item_name}</td>
                            <td class="editable-cell" data-field="unit" data-item-id="${item.id}" data-original-value="${item.unit}">${item.unit}</td>
                            <td class="editable-cell" data-field="category" data-item-id="${item.id}" data-original-value="${item.category || ''}"><span class="badge" style="background-color: #E0E7FF; color: #4338CA;">${item.category || 'Other'}</span></td>
                            <td data-field="prev_balance" data-item-id="${item.id}" data-original-value="${Math.round(item.prev_balance || 0)}">${Math.round(item.prev_balance || 0)}</td>
                            <td style="color: #10B981; font-weight: 500;" data-field="total_in" data-item-id="${item.id}" data-original-value="${Math.round(item.total_in || 0)}">${Math.round(item.total_in || 0)}</td>
                            <td style="color: #EF4444; font-weight: 500;" data-field="total_out" data-item-id="${item.id}" data-original-value="${Math.round(item.total_out || 0)}">${Math.round(item.total_out || 0)}</td>
                            <td style="font-weight: 600; font-size: 16px;" class="editable-cell" data-field="current_stock" data-item-id="${item.id}" data-original-value="${Math.round(item.current_stock || 0)}">${Math.round(item.current_stock || 0)}</td>
                            <td class="editable-cell" data-field="reorder_level" data-item-id="${item.id}" data-original-value="${item.reorder_level}">${item.reorder_level}</td>
                            <td>
                                <button onclick='editItem(${JSON.stringify(item)})' class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px;">Edit</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;

    container.innerHTML = tableHTML;
    
    // Add inline editing functionality
    addInlineEditing();
}

// Render items pagination
function renderItemsPagination() {
    const paginationInfo = document.getElementById('paginationInfo');
    const paginationButtons = document.getElementById('paginationButtons');

    if (!paginationInfo || !paginationButtons || !window.itemsPagination) return;

    const { currentPage, totalPages, total, limit } = window.itemsPagination;

    const startItem = (currentPage - 1) * limit + 1;
    const endItem = Math.min(currentPage * limit, total);

    paginationInfo.textContent = `Showing ${startItem}-${endItem} of ${total} items`;

    let buttonsHTML = '';

    if (currentPage > 1) {
        buttonsHTML += `<button onclick="changePage(${currentPage - 1})" class="btn btn-secondary" style="padding: 8px 12px;">← Previous</button>`;
    }

    buttonsHTML += `<span style="padding: 8px 16px; color: #6B7280;">Page ${currentPage} of ${totalPages}</span>`;

    if (currentPage < totalPages) {
        buttonsHTML += `<button onclick="changePage(${currentPage + 1})" class="btn btn-secondary" style="padding: 8px 12px;">Next →</button>`;
    }

    paginationButtons.innerHTML = buttonsHTML;
}

// Change page
function changePage(page) {
    if (!window.itemsPagination) return;

    const { totalPages } = window.itemsPagination;
    if (page < 1 || page > totalPages) return;

    window.currentItemsPage = page;
    loadItemsTable();
}

// Filter items - INSTANT client-side filtering (no API calls, no delay!)
function filterItems() {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');

    if (!searchInput || !categoryFilter || !window.allItemsData) return;

    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;

    // Start with all items
    let filteredItems = window.allItemsData;

    // Filter by category
    if (selectedCategory !== 'All') {
        filteredItems = filteredItems.filter(item => item.category === selectedCategory);
    }

    // Filter by item name only (instant, no API call!)
    if (searchTerm) {
        filteredItems = filteredItems.filter(item =>
            item.item_name.toLowerCase().includes(searchTerm)
        );
    }

    // Render immediately - NO DELAY!
    renderItemsTable(filteredItems);

    // Update pagination for filtered results
    window.itemsPagination = {
        total: filteredItems.length,
        currentPage: 1,
        totalPages: 1,
        limit: filteredItems.length
    };
    renderItemsPagination();
}

// Show add item form in modal
function showAddItemForm() {
    const formContent = `
        <form id="addItemForm">
            <div class="form-group">
                <label for="itemName">Item Name *</label>
                <input type="text" id="itemName" class="form-input" required>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="unit">Unit *</label>
                    <select id="unit" class="form-select" required onchange="handleUnitChange()">
                        <option value="">Select Unit</option>
                        <option value="kg">Kilogram (kg)</option>
                        <option value="pcs">Pieces (pcs)</option>
                        <option value="L">Liter (L)</option>
                        <option value="pack">Pack</option>
                        <option value="bottle">Bottle</option>
                        <option value="can">Can</option>
                        <option value="custom">Custom Unit</option>
                    </select>
                </div>
                
                <div class="form-group" id="customUnitGroup" style="display: none;">
                    <label for="customUnit">Custom Unit *</label>
                    <input type="text" id="customUnit" class="form-input" placeholder="Enter custom unit">
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="category">Category *</label>
                    <select id="category" class="form-select" required onchange="handleCategoryChange()">
                        <option value="">Select Category</option>
                        ${Object.keys(CATEGORY_STRUCTURE).map(key => {
                            const cat = CATEGORY_STRUCTURE[key];
                            return `<optgroup label="${cat.icon} ${cat.name}">
                                ${Object.keys(cat.subcategories).map(subKey => 
                                    `<option value="${key}-${subKey}">${cat.subcategories[subKey]}</option>`
                                ).join('')}
                            </optgroup>`;
                        }).join('')}
                        <option value="custom" style="border-top: 2px solid #E5E7EB; font-weight: 500;">➕ Custom Category</option>
                    </select>
                </div>
                
                <div class="form-group" id="customCategoryGroup" style="display: none;">
                    <label for="customCategory">Custom Category *</label>
                    <input type="text" id="customCategory" class="form-input" placeholder="Enter custom category">
                </div>
            </div>

            <div class="form-group">
                <label for="reorderLevel">Reorder Level *</label>
                <input type="number" id="reorderLevel" class="form-input" min="0" step="1" required>
                <small class="form-help">Minimum stock level before reorder alert</small>
            </div>
            
            <div class="form-actions" style="margin-top: 20px; display: flex; gap: 10px; justify-content: flex-end;">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">Add Item</button>
            </div>
        </form>
    `;

    modal.showCustom('Add New Item', formContent, { width: '600px' });

    // Add event listener immediately
    const addForm = document.getElementById('addItemForm');
    if (addForm) {
        addForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const itemName = document.getElementById('itemName').value;
            const unitSelect = document.getElementById('unit').value;
            const customUnit = document.getElementById('customUnit').value;
            const categorySelect = document.getElementById('category').value;
            const customCategory = document.getElementById('customCategory').value;
            const reorderLevel = document.getElementById('reorderLevel').value;

            const unit = unitSelect === 'custom' ? customUnit : unitSelect;
            let category = categorySelect;
            
            // Handle custom category
            if (categorySelect === 'custom') {
                category = customCategory;
            }

            if (!unit || !category) {
                toast.error('Please fill in all required fields');
                return;
            }

            try {
                await api.post('/items', {
                    item_name: itemName,
                    unit: unit,
                    category: category,
                    reorder_level: parseInt(reorderLevel)
                });

                toast.success('Item added successfully!');
                closeModal();
                loadItemsTable();
            } catch (error) {
                toast.error(error.message || 'Failed to add item');
            }
        });
    }
}

// Handle unit change
function handleUnitChange() {
    const unitSelect = document.getElementById('unit');
    const customUnitGroup = document.getElementById('customUnitGroup');

    if (unitSelect && customUnitGroup) {
        customUnitGroup.style.display = unitSelect.value === 'custom' ? 'block' : 'none';
    }
}

// Handle category change
function handleCategoryChange() {
    const categorySelect = document.getElementById('category') || document.getElementById('itemCategory');
    const customCategoryGroup = document.getElementById('customCategoryGroup') || document.getElementById('newCategoryInput');

    if (categorySelect && customCategoryGroup) {
        customCategoryGroup.style.display = categorySelect.value === 'custom' ? 'block' : 'none';
    }
}

// Edit item in modal
function editItem(item) {
    const content = `
        <div>
            <div style="margin-bottom: 16px;">
                <h4 style="margin: 0 0 6px 0; color: #374151;">${item.item_name}</h4>
                <p style="margin: 0; color: #6B7280; font-size: 13px;">${item.unit} · ${item.category || 'Other'}</p>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 24px;">
                <button type="button" onclick="closeModal()" class="btn btn-secondary">Close</button>
                ${['Admin'].includes(app.currentUser.role) ? `
                    <button type="button" onclick="deleteItem('${item.id}', '${item.item_name}')" class="btn btn-danger">🗑️ Delete Item</button>
                ` : ''}
            </div>
        </div>
    `;
    modal.showCustom(`Item Actions`, content, { width: '500px' });
}

// Delete item
async function deleteItem(itemId, itemName) {
    const confirmContent = `
        <div style="text-align: center;">
            <div style="font-size: 48px; margin-bottom: 16px;">⚠️</div>
            <p style="font-size: 16px; margin-bottom: 12px;">Are you sure you want to delete this item?</p>
            <p style="font-weight: 600; font-size: 18px; color: #EF4444; margin-bottom: 12px;">${itemName}</p>
            <p style="color: #6B7280; font-size: 14px; margin-bottom: 8px;">This will:</p>
            <ul style="text-align: left; color: #6B7280; font-size: 14px; margin: 0 auto; max-width: 300px;">
                <li>Remove item from inventory list</li>
                <li>Keep all transaction history</li>
                <li>This action cannot be undone</li>
            </ul>
        </div>
    `;

    modal.show(
        '🗑️ Delete Item',
        confirmContent,
        async () => {
            const list = Array.isArray(window.allItemsData) ? window.allItemsData : [];
            const idx = list.findIndex(i => String(i.id) === String(itemId));
            const prevItem = idx !== -1 ? { ...list[idx] } : null;

            // Optimistic UI: remove row(s) immediately
            document.querySelectorAll(`tr[data-item-id="${itemId}"]`).forEach(tr => tr.remove());
            if (idx !== -1) {
                window.allItemsData.splice(idx, 1);
            }
            closeModal();

            // Re-render current view quickly if Items page is active
            const itemsTableContainer = document.getElementById('itemsTableContainer');
            if (itemsTableContainer) {
                const searchInput = document.getElementById('searchInput');
                const categoryFilter = document.getElementById('categoryFilter');
                const searchTerm = (searchInput?.value || '').trim().toLowerCase();
                const selectedCategory = categoryFilter?.value || 'All';
                let filtered = window.allItemsData;
                if (selectedCategory !== 'All') filtered = filtered.filter(i => i.category === selectedCategory);
                if (searchTerm) filtered = filtered.filter(i => i.item_name.toLowerCase().includes(searchTerm));
                renderItemsTable(filtered);
            } else if (app.currentPage === 'items') {
                // Navigation views (All Items / Category / Search Results)
                renderAllItems();
            }

            // Background API delete; revert on failure
            api.delete(`/items/${itemId}`)
                .then(() => {
                    toast.success(`Item "${itemName}" deleted successfully!`);
                })
                .catch(error => {
                    toast.error(error.message || 'Failed to delete item');
                    // Revert cache and refresh view
                    if (prevItem) {
                        window.allItemsData.push(prevItem);
                        if (itemsTableContainer) {
                            const searchInput = document.getElementById('searchInput');
                            const categoryFilter = document.getElementById('categoryFilter');
                            const searchTerm = (searchInput?.value || '').trim().toLowerCase();
                            const selectedCategory = categoryFilter?.value || 'All';
                            let filtered = window.allItemsData;
                            if (selectedCategory !== 'All') filtered = filtered.filter(i => i.category === selectedCategory);
                            if (searchTerm) filtered = filtered.filter(i => i.item_name.toLowerCase().includes(searchTerm));
                            renderItemsTable(filtered);
                        } else if (app.currentPage === 'items') {
                            renderAllItems();
                        }
                    }
                });
        }
    );
}

// Show transaction form in modal
function showTransactionForm(type) {
    const titles = {
        'IN': 'Stock In',
        'OUT': 'Stock Out',
        'ADJUSTMENT': 'Stock Adjustment'
    };

    modal.showCustom(titles[type], '<div style="text-align: center; padding: 40px;">Loading form...</div>', { width: '700px' });

    loadTransactionForm(type);
}

// Load transaction form with items (for modal)
async function loadTransactionForm(type) {
    try {
        // Load ALL active items (no pagination limit)
        const items = await api.get('/items', {
            status: 'Active',
            limit: 1000  // Get all items
        });

        const titles = {
            'IN': 'Stock In',
            'OUT': 'Stock Out',
            'ADJUSTMENT': 'Stock Adjustment'
        };

        const formContent = `
            <!-- Added Items List -->
            <div id="addedItemsList" style="display: none; margin-bottom: 20px; padding: 16px; background: #F3F4F6; border-radius: 8px;">
                <h4 style="margin-bottom: 12px; font-size: 14px; font-weight: 600;">Items Added:</h4>
                <div id="addedItemsContent"></div>
            </div>
            
            <form id="txForm">
                <!-- Three-Level Category Selection -->
                <div class="form-group">
                    <label for="txMainCategory">Main Category *</label>
                    <select id="txMainCategory" class="form-select" required onchange="handleTxMainCategoryChange()">
                        <option value="">Select main category...</option>
                        ${Object.keys(CATEGORY_STRUCTURE).map(key => {
                            const cat = CATEGORY_STRUCTURE[key];
                            return `<option value="${key}">${cat.icon} ${cat.name}</option>`;
                        }).join('')}
                    </select>
                </div>
                
                <div class="form-group" id="txSubCategoryGroup" style="display: none;">
                    <label for="txSubCategory">Subcategory *</label>
                    <select id="txSubCategory" class="form-select" required onchange="handleTxSubCategoryChange()">
                        <option value="">Select subcategory...</option>
                    </select>
                </div>
                
                <div class="form-group" id="txItemGroup" style="display: none;">
                    <label for="txItem">Select Item *</label>
                    <select id="txItem" class="form-select" required>
                        <option value="">Select item...</option>
                    </select>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="txQuantity">Quantity *</label>
                        <input type="number" id="txQuantity" class="form-input" min="0.01" step="0.01" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="txDate">Date *</label>
                        <input type="date" id="txDate" class="form-input" required value="${new Date().toISOString().split('T')[0]}">
                    </div>
                </div>

                ${type === 'ADJUSTMENT' ? `
                    <div class="form-group">
                        <label for="adjustmentType">Adjustment Type *</label>
                        <select id="adjustmentType" class="form-select" required>
                            <option value="">Select adjustment type...</option>
                            <option value="Over">Over (Add Stock)</option>
                            <option value="Short">Short (Reduce Stock)</option>
                        </select>
                    </div>
                ` : ''}
                
                <div class="form-group">
                    <label for="txSource">${type === 'IN' ? 'Source' : type === 'OUT' ? 'Destination' : 'Reason'} *</label>
                    <input type="text" id="txSource" class="form-input" required 
                           value="${type === 'IN' ? 'Ms Che' : type === 'OUT' ? 'Cafe' : ''}"
                           placeholder="${type === 'IN' ? 'e.g., Supplier, Purchase' : type === 'OUT' ? 'e.g., Kitchen, Sale' : 'e.g., Damaged, Expired'}">
                </div>
                
                <div class="form-group">
                    <label for="txRemarks">Remarks</label>
                    <textarea id="txRemarks" class="form-input" rows="2" placeholder="Optional notes..."></textarea>
                </div>
                
                <div class="form-actions" style="margin-top: 20px; display: flex; gap: 10px; justify-content: space-between;">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                    <div style="display: flex; gap: 10px;">
                        <button type="button" class="btn" style="background-color: #10B981; color: white;" onclick="addSelectedItem(event)">➕ Add Selected Item</button>
                        <button type="submit" class="btn btn-primary">✅ Done</button>
                    </div>
                </div>
            </form>
        `;

        const modalBody = document.querySelector('.modal-body');
        if (modalBody) {
            modalBody.innerHTML = formContent;
        }

        window.transactionType = type;
        window.transactionItems = items.items;
        window.batchTransactions = []; // Store multiple items

        console.log('📦 Total items loaded:', items.items.length);

        // Add event listener immediately
        const txForm = document.getElementById('txForm');
        if (txForm) {
            txForm.addEventListener('submit', (e) => handleBatchTransactionSubmit(e, type));
        }

    } catch (error) {
        console.error('Failed to load transaction form:', error);
        const modalBody = document.querySelector('.modal-body');
        if (modalBody) {
            modalBody.innerHTML = '<p style="color: #EF4444; text-align: center; padding: 20px;">Failed to load form</p>';
        }
    }
}

// Handle main category change in transaction form
window.handleTxMainCategoryChange = function() {
    const mainCategorySelect = document.getElementById('txMainCategory');
    const subCategoryGroup = document.getElementById('txSubCategoryGroup');
    const subCategorySelect = document.getElementById('txSubCategory');
    const itemGroup = document.getElementById('txItemGroup');
    const itemSelect = document.getElementById('txItem');
    
    const mainCategory = mainCategorySelect.value;
    
    if (!mainCategory) {
        subCategoryGroup.style.display = 'none';
        itemGroup.style.display = 'none';
        return;
    }
    
    // Show subcategory dropdown
    subCategoryGroup.style.display = 'block';
    itemGroup.style.display = 'none';
    
    // Populate subcategories
    const cat = CATEGORY_STRUCTURE[mainCategory];
    subCategorySelect.innerHTML = '<option value="">Select subcategory...</option>';
    
    Object.keys(cat.subcategories).forEach(subKey => {
        const option = document.createElement('option');
        option.value = subKey;
        option.textContent = cat.subcategories[subKey];
        subCategorySelect.appendChild(option);
    });
    
    // Reset item selection
    itemSelect.innerHTML = '<option value="">Select item...</option>';
};

// Handle subcategory change in transaction form
window.handleTxSubCategoryChange = function() {
    const mainCategorySelect = document.getElementById('txMainCategory');
    const subCategorySelect = document.getElementById('txSubCategory');
    const itemGroup = document.getElementById('txItemGroup');
    const itemSelect = document.getElementById('txItem');
    
    const mainCategory = mainCategorySelect.value;
    const subcategory = subCategorySelect.value;
    
    if (!subcategory) {
        itemGroup.style.display = 'none';
        return;
    }
    
    // Show item dropdown
    itemGroup.style.display = 'block';
    
    // Filter items by category
    const filteredItems = window.transactionItems.filter(item => {
        const itemCat = item.category || '';
        return itemCat.includes(mainCategory) && itemCat.includes(subcategory);
    });
    
    // Populate items
    itemSelect.innerHTML = '<option value="">Select item...</option>';
    
    filteredItems.forEach(item => {
        const option = document.createElement('option');
        option.value = item.id;
        option.textContent = `${item.item_name} (${item.unit})`;
        itemSelect.appendChild(option);
    });
    
    if (filteredItems.length === 0) {
        itemSelect.innerHTML = '<option value="">No items in this category</option>';
    }
};

// Add selected item to batch (without closing modal)
function addSelectedItem(event) {
    event.preventDefault();

    const form = document.getElementById('txForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const itemSelect = document.getElementById('txItem');
    const itemId = itemSelect.value;
    const itemName = itemSelect.options[itemSelect.selectedIndex].text;
    const quantity = document.getElementById('txQuantity').value;
    const date = document.getElementById('txDate').value;
    const source = document.getElementById('txSource').value;
    const remarks = document.getElementById('txRemarks').value;
    const adjustmentType = document.getElementById('adjustmentType')?.value;

    // Add to batch
    window.batchTransactions.push({
        item_id: itemId,
        item_name: itemName,
        quantity: parseFloat(quantity),
        transaction_date: date,
        source_destination: source,
        remarks: remarks,
        adjustment_type: adjustmentType
    });

    // Show added items list
    updateAddedItemsList();

    // Reset form fields (keep category, date, and source)
    document.getElementById('txItem').value = '';
    document.getElementById('txQuantity').value = '';
    document.getElementById('txRemarks').value = '';
    if (document.getElementById('adjustmentType')) {
        document.getElementById('adjustmentType').value = '';
    }

    // Focus on item select
    document.getElementById('txItem').focus();

    toast.success(`Added: ${itemName}`);
}

// Update the added items list display
function updateAddedItemsList() {
    const listDiv = document.getElementById('addedItemsList');
    const contentDiv = document.getElementById('addedItemsContent');

    if (window.batchTransactions.length === 0) {
        listDiv.style.display = 'none';
        return;
    }

    listDiv.style.display = 'block';
    contentDiv.innerHTML = window.batchTransactions.map((item, index) => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px; background: white; border-radius: 4px; margin-bottom: 8px;">
            <div>
                <strong>${item.item_name}</strong> - ${item.quantity} units
                <span style="color: #6B7280; font-size: 12px; margin-left: 8px;">${item.source_destination}</span>
            </div>
            <button type="button" onclick="removeFromBatch(${index})" class="btn btn-secondary" style="padding: 4px 8px; font-size: 12px;">Remove</button>
        </div>
    `).join('');
}

// Remove item from batch
function removeFromBatch(index) {
    window.batchTransactions.splice(index, 1);
    updateAddedItemsList();
    toast.success('Item removed');
}

// Handle batch transaction submit (Done button)
async function handleBatchTransactionSubmit(e, type) {
    e.preventDefault();

    // If no items in batch, treat as single item submission
    if (window.batchTransactions.length === 0) {
        await handleSingleTransactionSubmit(e, type);
        return;
    }

    try {
        loading.show();

        // Submit all items in batch
        for (const item of window.batchTransactions) {
            const data = {
                item_id: item.item_id,
                quantity: item.quantity,
                transaction_date: item.transaction_date,
                transaction_type: type,
                source_destination: item.source_destination,
                remarks: item.remarks
            };

            if (type === 'ADJUSTMENT' && item.adjustment_type) {
                data.adjustment_type = item.adjustment_type;
            }

            await api.post('/transactions', data);

            // Optimistically update local cache
            const list = Array.isArray(window.allItemsData) ? window.allItemsData : [];
            const idx = list.findIndex(i => String(i.id) === String(item.item_id));
            if (idx !== -1) {
                const qty = Math.abs(parseFloat(item.quantity || 0)) || 0;
                const cached = { ...list[idx] };
                if (type === 'IN') {
                    cached.total_in = (parseFloat(cached.total_in || 0) + qty);
                    cached.current_stock = (parseFloat(cached.current_stock || 0) + qty);
                } else if (type === 'OUT') {
                    cached.total_out = (parseFloat(cached.total_out || 0) + qty);
                    cached.current_stock = Math.max(0, (parseFloat(cached.current_stock || 0) - qty));
                } else if (type === 'ADJUSTMENT') {
                    const adj = item.adjustment_type;
                    if (adj === 'Over') {
                        cached.total_in = (parseFloat(cached.total_in || 0) + qty);
                        cached.current_stock = (parseFloat(cached.current_stock || 0) + qty);
                    } else if (adj === 'Short') {
                        cached.total_out = (parseFloat(cached.total_out || 0) + qty);
                        cached.current_stock = Math.max(0, (parseFloat(cached.current_stock || 0) - qty));
                    }
                }
                window.allItemsData[idx] = cached;
            }
        }

        loading.hide();
        toast.success(`${window.batchTransactions.length} items processed successfully!`);

        // Clear batch
        window.batchTransactions = [];

        // Close modal and re-render immediately
        closeModal();
        if (app.currentPage === 'items') {
            renderAllItems();
        }

        // Background refresh to fully sync balances/current stock
        try {
            await loadAllItemsData();
            if (app.currentPage === 'items') {
                renderAllItems();
            }
        } catch (e) {}

    } catch (error) {
        loading.hide();
        console.error('Failed to process batch transactions:', error);
        toast.error('Failed to process some items');
    }
}

// Handle single transaction submit (original behavior)
async function handleSingleTransactionSubmit(e, type) {
    e.preventDefault();

    const itemId = document.getElementById('txItem').value;
    const quantity = document.getElementById('txQuantity').value;
    const date = document.getElementById('txDate').value;
    const source = document.getElementById('txSource').value;
    const remarks = document.getElementById('txRemarks').value;

    const data = {
        item_id: itemId,
        quantity: parseFloat(quantity),
        transaction_date: date,
        source_destination: source,
        remarks: remarks
    };

    if (type === 'ADJUSTMENT') {
        data.adjustment_type = document.getElementById('adjustmentType').value;
    }

    try {
        const endpoint = type === 'IN' ? '/transactions/in' : type === 'OUT' ? '/transactions/out' : '/transactions/adjust';
        const result = await api.post(endpoint, data);

        toast.success(`${type === 'IN' ? 'Stock in' : type === 'OUT' ? 'Stock out' : 'Adjustment'} recorded successfully!`);

        // Optimistically update local cache and UI
        const list = Array.isArray(window.allItemsData) ? window.allItemsData : [];
        const idx = list.findIndex(i => String(i.id) === String(data.item_id));
        if (idx !== -1) {
            const qty = Math.abs(parseFloat(data.quantity || 0)) || 0;
            const item = { ...list[idx] };
            if (type === 'IN') {
                item.total_in = (parseFloat(item.total_in || 0) + qty);
                item.current_stock = (parseFloat(item.current_stock || 0) + qty);
            } else if (type === 'OUT') {
                item.total_out = (parseFloat(item.total_out || 0) + qty);
                item.current_stock = Math.max(0, (parseFloat(item.current_stock || 0) - qty));
            } else if (type === 'ADJUSTMENT') {
                const adj = data.adjustment_type;
                if (adj === 'Over') {
                    item.total_in = (parseFloat(item.total_in || 0) + qty);
                    item.current_stock = (parseFloat(item.current_stock || 0) + qty);
                } else if (adj === 'Short') {
                    item.total_out = (parseFloat(item.total_out || 0) + qty);
                    item.current_stock = Math.max(0, (parseFloat(item.current_stock || 0) - qty));
                }
            }
            window.allItemsData[idx] = item;
        }

        // Close modal and re-render Stock Room immediately
        closeModal();
        if (app.currentPage === 'items') {
            renderAllItems();
        }

        // Background refresh to fully sync balances/current stock
        try {
            await loadAllItemsData();
            if (app.currentPage === 'items') {
                renderAllItems();
            }
        } catch (e) {}
    } catch (error) {
        toast.error(error.message || 'Failed to record transaction');
    }
}

// Show transaction history page
async function showHistory() {
    app.currentPage = 'history';
    setActiveNav('nav-history');
    document.getElementById('page-title').textContent = 'Transaction History';

    const content = document.getElementById('content');
    content.innerHTML = `
        <div class="card">
            <div style="margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <h2 style="margin: 0;">Transaction History</h2>
                    <div style="display: flex; gap: 10px;">
                        <button onclick="exportStockRoom()" class="btn btn-success">
                            📥 Export Stock Room
                        </button>
                        <button onclick="exportCafeStock()" class="btn btn-success">
                            ☕ Export Café Stock
                        </button>
                    </div>
                </div>
                <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <input type="text" id="historySearch" class="form-input" placeholder="🔍 Search transactions..." style="flex: 1; min-width: 250px;" oninput="filterTransactionHistory()">
                    <select id="filterSource" class="form-select" style="width: 180px;" onchange="loadTransactionHistory()">
                        <option value="">All Sources</option>
                        <option value="stock-room">Stock Room Only</option>
                        <option value="cafe">Café Only</option>
                    </select>
                    <input type="date" id="startDate" class="form-input" style="width: 150px;" onchange="loadTransactionHistory()" placeholder="Start Date">
                    <input type="date" id="endDate" class="form-input" style="width: 150px;" onchange="loadTransactionHistory()" placeholder="End Date">
                    <select id="filterType" class="form-select" style="width: 150px;" onchange="loadTransactionHistory()">
                        <option value="">All Types</option>
                        <option value="IN">Stock In</option>
                        <option value="OUT">Stock Out</option>
                        <option value="ADJUSTMENT">Adjustment</option>
                    </select>
                    <button onclick="clearHistoryFilters()" class="btn btn-secondary" style="padding: 10px 16px;">Clear Filters</button>
                </div>
            </div>
            <div id="transactionList">Loading...</div>
            
            <div id="transactionsPagination" style="display: flex; justify-content: space-between; align-items: center; margin-top: 16px; padding: 16px; background: white; border-radius: 8px; border: 1px solid #E5E7EB;">
                <div id="transactionsPaginationInfo" style="color: #6B7280; font-size: 14px;"></div>
                <div id="transactionsPaginationButtons" style="display: flex; gap: 8px;"></div>
            </div>
        </div>
    `;

    loadTransactionHistory();
}

// Load transaction history
async function loadTransactionHistory() {
    try {
        const startDate = document.getElementById('startDate')?.value || '';
        const endDate = document.getElementById('endDate')?.value || '';
        const filterType = document.getElementById('filterType')?.value || '';
        const filterSource = document.getElementById('filterSource')?.value || '';
        const currentPage = window.currentTransactionsPage || 1;
        const transactionsPerPage = 100;

        const params = {
            page: currentPage,
            limit: transactionsPerPage
        };

        if (startDate) params.start_date = startDate;
        if (endDate) params.end_date = endDate;
        if (filterType) params.transaction_type = filterType;

        let allTransactions = [];

        // Fetch stock room transactions
        if (!filterSource || filterSource === 'stock-room') {
            const stockResponse = await api.get('/transactions', params);
            allTransactions = allTransactions.concat(stockResponse.transactions || []);
        }

        // Fetch café transactions
        if (!filterSource || filterSource === 'cafe') {
            const cafeResponse = await api.get('/cafe/transactions', params);
            allTransactions = allTransactions.concat(cafeResponse.transactions || []);
        }

        // Sort by date descending
        allTransactions.sort((a, b) => new Date(b.transaction_date) - new Date(a.transaction_date));

        window.transactionsPagination = {
            total: allTransactions.length,
            currentPage: 1,
            totalPages: 1,
            limit: transactionsPerPage
        };

        window.allTransactions = allTransactions;

        renderTransactionHistory(allTransactions);
        renderTransactionsPagination();

    } catch (error) {
        console.error('Failed to load transactions:', error);
        document.getElementById('transactionList').innerHTML = '<p style="color: #EF4444;">Failed to load transactions</p>';
    }
}

// Render transaction history
function renderTransactionHistory(transactions) {
    const container = document.getElementById('transactionList');
    if (!container) return;

    // Apply source filter
    const filterSource = document.getElementById('filterSource')?.value || '';
    let filteredTransactions = transactions;

    if (filterSource === 'stock-room') {
        filteredTransactions = transactions.filter(tx => tx.item_id); // Has item_id = Stock Room
    } else if (filterSource === 'cafe') {
        filteredTransactions = transactions.filter(tx => tx.cafe_item_id); // Has cafe_item_id = Café
    }

    if (filteredTransactions.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px; color: #6B7280;">No transactions found</p>';
        return;
    }

    const isAdmin = app.currentUser?.role === 'Admin';

    const tableHTML = `
        <div style="overflow-x: auto;">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Source</th>
                        <th>Item</th>
                        <th>Type</th>
                        <th>Quantity</th>
                        <th>Unit</th>
                        <th>Source/Destination</th>
                        <th>Remarks</th>
                        ${isAdmin ? '<th>Actions</th>' : ''}
                    </tr>
                </thead>
                <tbody>
                    ${filteredTransactions.map(tx => {
        const source = tx.item_id ? '📦 Stock Room' : '☕ Café';
        return `
                        <tr>
                            <td>${new Date(tx.transaction_date).toLocaleDateString()}</td>
                            <td>${source}</td>
                            <td style="font-weight: 500;">${tx.item?.item_name || tx.cafe_stock?.item_name || tx.item_name || 'N/A'}</td>
                            <td>
                                <span class="badge ${tx.transaction_type === 'IN' || tx.transaction_type === 'in' ? 'badge-success' : tx.transaction_type === 'OUT' || tx.transaction_type === 'out' ? 'badge-danger' : 'badge-warning'}">
                                    ${(tx.transaction_type || '').toUpperCase()}
                                </span>
                            </td>
                            <td style="font-weight: 500;">${Math.round(parseFloat(tx.quantity))}</td>
                            <td>${tx.item?.unit || tx.cafe_stock?.unit || tx.item_unit || '-'}</td>
                            <td>${tx.source_destination || '-'}</td>
                            <td>${tx.remarks || '-'}</td>
                            ${isAdmin ? `
                                <td>
                                    <a href="#" onclick="deleteTransactionConfirm('${tx.id}', '${source}'); return false;" style="color: #EF4444; text-decoration: none; font-size: 13px;">
                                        🗑️ Delete
                                    </a>
                                </td>
                            ` : ''}
                        </tr>
                    `}).join('')}
                </tbody>
            </table>
        </div>
    `;

    container.innerHTML = tableHTML;
}

// Render transactions pagination
function renderTransactionsPagination() {
    const paginationInfo = document.getElementById('transactionsPaginationInfo');
    const paginationButtons = document.getElementById('transactionsPaginationButtons');

    if (!paginationInfo || !paginationButtons || !window.transactionsPagination) return;

    const { currentPage, totalPages, total, limit } = window.transactionsPagination;

    if (totalPages <= 1) {
        paginationInfo.textContent = `Showing all ${total} transactions`;
        paginationButtons.innerHTML = '';
        return;
    }

    const startItem = (currentPage - 1) * limit + 1;
    const endItem = Math.min(currentPage * limit, total);

    paginationInfo.textContent = `Showing ${startItem}-${endItem} of ${total} transactions`;

    let buttonsHTML = '';

    if (currentPage > 1) {
        buttonsHTML += `<button onclick="changeTransactionPage(${currentPage - 1})" class="btn btn-secondary" style="padding: 8px 12px;">← Previous</button>`;
    }

    buttonsHTML += `<span style="padding: 8px 16px; color: #6B7280;">Page ${currentPage} of ${totalPages}</span>`;

    if (currentPage < totalPages) {
        buttonsHTML += `<button onclick="changeTransactionPage(${currentPage + 1})" class="btn btn-secondary" style="padding: 8px 12px;">Next →</button>`;
    }

    paginationButtons.innerHTML = buttonsHTML;
}

// Change transaction page
function changeTransactionPage(page) {
    if (!window.transactionsPagination) return;

    const { totalPages } = window.transactionsPagination;
    if (page < 1 || page > totalPages) return;

    window.currentTransactionsPage = page;
    loadTransactionHistory();
}

// Filter transaction history
function filterTransactionHistory() {
    const searchInput = document.getElementById('historySearch');
    if (!searchInput || !window.allTransactions) return;

    const searchTerm = searchInput.value.toLowerCase().trim();

    if (!searchTerm) {
        renderTransactionHistory(window.allTransactions);
        return;
    }

    const filteredTransactions = window.allTransactions.filter(tx => {
        const name = (tx.item?.item_name || tx.cafe_stock?.item_name || tx.item_name || '').toLowerCase();
        const unit = (tx.item?.unit || tx.cafe_stock?.unit || tx.item_unit || '').toLowerCase();
        const category = (tx.item?.category || tx.cafe_stock?.category || '').toLowerCase();
        const type = (tx.transaction_type || '').toLowerCase();
        const src = (tx.source_destination || '').toLowerCase();
        const remarks = (tx.remarks || '').toLowerCase();
        const dateStr = tx.transaction_date ? new Date(tx.transaction_date).toLocaleDateString().toLowerCase() : '';

        return (
            name.includes(searchTerm) ||
            unit.includes(searchTerm) ||
            category.includes(searchTerm) ||
            type.includes(searchTerm) ||
            src.includes(searchTerm) ||
            remarks.includes(searchTerm) ||
            dateStr.includes(searchTerm)
        );
    });

    renderTransactionHistory(filteredTransactions);
}

// Clear history filters
function clearHistoryFilters() {
    document.getElementById('historySearch').value = '';
    document.getElementById('startDate').value = '';
    document.getElementById('endDate').value = '';
    document.getElementById('filterType').value = '';
    loadTransactionHistory();
}

// Show Cafe Stock page
async function showCafeStock() {
    console.log('showCafeStock called');
    app.currentPage = 'cafe';
    setActiveNav('nav-cafe');
    document.getElementById('page-title').textContent = 'Cafe Stock';

    const content = document.getElementById('content');
    content.innerHTML = `
        <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2>☕ Cafe Stock Inventory</h2>
                <div style="display: flex; gap: 10px;">
                    ${['Admin', 'Staff'].includes(app.currentUser.role) ? `
                        <button onclick="showAddCafeItemModal()" class="btn btn-primary">➕ Add Item</button>
                        <button onclick="showCafeStockOutForm()" class="btn" style="background-color: #EF4444; color: white; display: none;">📤 Stock Out</button>
                    ` : ''}
                    ${['Admin'].includes(app.currentUser.role) ? `
                        <button onclick="confirmCafeStartNewMonth()" id="startCafeNewMonthBtn" class="btn" style="background-color: #F59E0B; color: white;">🗓️ Start New Month</button>
                    ` : ''}
                </div>
            </div>
            
            <div style="display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap;">
                <select id="cafeCategoryFilter" class="form-select" style="width: 200px;" onchange="filterCafeStock()">
                    <option value="All">All Categories</option>
                </select>
                <select id="cafeDaysFilter" class="form-select" style="width: 150px;" onchange="loadCafeStockTable()">
                    <option value="15">Last 15 Days</option>
                    <option value="30" selected>Last 30 Days</option>
                </select>
                <input type="text" id="cafeSearchInput" class="form-input" placeholder="🔍 Search items..." style="flex: 1; min-width: 250px;" oninput="filterCafeStock()">
            </div>
            
            <div id="cafeStockTableContainer">
                <div style="text-align: center; padding: 40px;">
                    <div class="spinner"></div>
                    <p>Loading cafe stock...</p>
                </div>
            </div>
            
            <div id="cafePagination" style="display: flex; justify-content: space-between; align-items: center; margin-top: 16px; padding: 16px; background: white; border-radius: 8px; border: 1px solid #E5E7EB;">
                <div id="cafePaginationInfo" style="color: #6B7280; font-size: 14px;"></div>
                <div id="cafePaginationButtons" style="display: flex; gap: 8px;"></div>
            </div>
        </div>
    `;

    loadCafeCategories();
    loadCafeStockTable();
}

// Load cafe categories for filter
async function loadCafeCategories() {
    try {
        const data = await api.get('/cafe/categories');
        const categoryFilter = document.getElementById('cafeCategoryFilter');

        if (categoryFilter && data.categories) {
            data.categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                categoryFilter.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Failed to load cafe categories:', error);
    }
}

// Load cafe stock table
let cafeStockData = [];
let cafePage = 1;
const cafeItemsPerPage = 50;

async function loadCafeStockTable() {
    try {
        const category = document.getElementById('cafeCategoryFilter')?.value || 'All';
        const days = document.getElementById('cafeDaysFilter')?.value || 30;

        // Load ALL data for instant filtering
        const data = await api.get('/cafe/items/with-data', {
            category: 'All',  // Always load all
            days,
            limit: 1000  // Load all items
        });

        // Store all data for instant filtering
        window.allCafeStockData = data.items || [];

        // Apply category filter if needed
        if (category !== 'All') {
            cafeStockData = window.allCafeStockData.filter(item =>
                item.category && item.category.toUpperCase() === category.toUpperCase()
            );
        } else {
            cafeStockData = window.allCafeStockData;
        }

        cafePage = 1;
        renderCafeStockTable();

    } catch (error) {
        console.error('Failed to load cafe stock:', error);
        const container = document.getElementById('cafeStockTableContainer');
        if (container) {
            container.innerHTML = '<p style="color: #EF4444; text-align: center; padding: 20px;">Failed to load cafe stock</p>';
        }
    }
}

// Render cafe stock table
function renderCafeStockTable() {
    const container = document.getElementById('cafeStockTableContainer');
    if (!container) return;

    if (cafeStockData.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px; color: #6B7280;">No cafe stock items found. Stock OUT from main inventory to transfer items here.</p>';
        document.getElementById('cafePagination').style.display = 'none';
        return;
    }

    const startIndex = (cafePage - 1) * cafeItemsPerPage;
    const endIndex = startIndex + cafeItemsPerPage;
    const paginatedItems = cafeStockData.slice(startIndex, endIndex);

    const tableHTML = `
        <div style="overflow-x: auto;">
            <table class="data-table" data-type="cafe">
                <thead>
                    <tr>
                        <th>Item Name</th>
                        <th>Unit</th>
                        <th>Category</th>
                        <th>Prev</th>
                        <th>Total IN</th>
                        <th>Total OUT</th>
                        <th>Current Stock</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${paginatedItems.map(item => `
                        <tr data-item-id="${item.id}">
                            <td style="font-weight: 500;" class="editable-cell" data-field="item_name" data-item-id="${item.id}" data-original-value="${item.item_name}">${item.item_name}</td>
                            <td class="editable-cell" data-field="unit" data-item-id="${item.id}" data-original-value="${item.unit}">${item.unit}</td>
                            <td class="editable-cell" data-field="category" data-item-id="${item.id}" data-original-value="${item.category || ''}"><span class="badge" style="background-color: #E0E7FF; color: #4338CA;">${item.category || 'Other'}</span></td>
                            <td class="editable-cell" data-field="prev_balance" data-item-id="${item.id}" data-original-value="${Math.round(parseFloat(item.prev_balance || 0))}">${Math.round(parseFloat(item.prev_balance || 0))}</td>
                            <td style="color: #10B981; font-weight: 500;" class="editable-cell" data-field="total_in" data-item-id="${item.id}" data-original-value="${Math.round(parseFloat(item.total_in || 0))}">${Math.round(parseFloat(item.total_in || 0))}</td>
                            <td style="color: #EF4444; font-weight: 500;" class="editable-cell" data-field="total_out" data-item-id="${item.id}" data-original-value="${Math.round(parseFloat(item.total_out || 0))}">${Math.round(parseFloat(item.total_out || 0))}</td>
                            <td style="font-weight: 600; font-size: 16px;" class="editable-cell" data-field="current_stock" data-item-id="${item.id}" data-original-value="${Math.round(parseFloat(item.current_stock || 0))}">${Math.round(parseFloat(item.current_stock || 0))}</td>
                            <td>
                                <button onclick='editCafeItem(${JSON.stringify(item)})' class="btn btn-secondary" style="padding: 6px 12px; margin-right: 4px;">Edit</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;

    container.innerHTML = tableHTML;
    
    // Add inline editing functionality
    addInlineEditing();
    updateCafePagination();
}

// Update cafe pagination
function updateCafePagination() {
    const totalPages = Math.ceil(cafeStockData.length / cafeItemsPerPage);
    const paginationInfo = document.getElementById('cafePaginationInfo');
    const paginationButtons = document.getElementById('cafePaginationButtons');

    if (!paginationInfo || !paginationButtons) return;

    const startItem = (cafePage - 1) * cafeItemsPerPage + 1;
    const endItem = Math.min(cafePage * cafeItemsPerPage, cafeStockData.length);

    paginationInfo.textContent = `Showing ${startItem}-${endItem} of ${cafeStockData.length} items`;

    let buttonsHTML = '';

    if (cafePage > 1) {
        buttonsHTML += `<button onclick="changeCafePage(${cafePage - 1})" class="btn btn-secondary" style="padding: 8px 12px;">← Previous</button>`;
    }

    buttonsHTML += `<span style="padding: 8px 16px; color: #6B7280;">Page ${cafePage} of ${totalPages}</span>`;

    if (cafePage < totalPages) {
        buttonsHTML += `<button onclick="changeCafePage(${cafePage + 1})" class="btn btn-secondary" style="padding: 8px 12px;">Next →</button>`;
    }

    paginationButtons.innerHTML = buttonsHTML;
}

// Change cafe page
function changeCafePage(newPage) {
    cafePage = newPage;
    renderCafeStockTable();
    document.getElementById('cafeStockTableContainer').scrollIntoView({ behavior: 'smooth' });
}

// Filter cafe stock - INSTANT client-side filtering (no API calls, no delays!)
function filterCafeStock() {
    const searchTerm = document.getElementById('cafeSearchInput')?.value.toLowerCase() || '';
    const category = document.getElementById('cafeCategoryFilter')?.value || 'All';

    if (!window.allCafeStockData) {
        loadCafeStockTable();
        return;
    }

    // Start with all data
    let filteredData = window.allCafeStockData;

    // Filter by category
    if (category !== 'All') {
        filteredData = filteredData.filter(item =>
            item.category && item.category.toUpperCase() === category.toUpperCase()
        );
    }

    // Filter by search term (instant!)
    if (searchTerm) {
        filteredData = filteredData.filter(item =>
            item.item_name.toLowerCase().includes(searchTerm) ||
            (item.category && item.category.toLowerCase().includes(searchTerm))
        );
    }

    // Update display immediately
    cafeStockData = filteredData;
    cafePage = 1;
    renderCafeStockTable();
}

// Show cafe stock out form
async function showCafeStockOutForm() {
    try {
        const formContent = `
            <!-- Added Items List -->
            <div id="cafeAddedItemsList" style="display: none; margin-bottom: 20px; padding: 16px; background: #F3F4F6; border-radius: 8px;">
                <h4 style="margin-bottom: 12px; font-size: 14px; font-weight: 600;">Items Added:</h4>
                <div id="cafeAddedItemsContent"></div>
            </div>
            
            <form id="cafeStockOutForm">
                <div class="form-group">
                    <label for="cafeCategory">Select Category *</label>
                    <select id="cafeCategory" class="form-select" required onchange="filterCafeItemsByCategory()">
                        <option value="">Choose a category...</option>
                        <option value="Food">Food</option>
                        <option value="Beverages">Beverages</option>
                        <option value="Dairy & Eggs">Dairy & Eggs</option>
                        <option value="Spices & Seasonings">Spices & Seasonings</option>
                        <option value="Sauces & Condiments">Sauces & Condiments</option>
                        <option value="Canned Goods">Canned Goods</option>
                        <option value="Baking & Flour">Baking & Flour</option>
                        <option value="Pasta & Noodles">Pasta & Noodles</option>
                        <option value="Meat & Protein">Meat & Protein</option>
                        <option value="Fruits & Vegetables">Fruits & Vegetables</option>
                        <option value="Oils & Fats">Oils & Fats</option>
                        <option value="Knorr Products">Knorr Products</option>
                        <option value="Sugar & Sweeteners">Sugar & Sweeteners</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="cafeItemSelect">Select Item *</label>
                    <select id="cafeItemSelect" class="form-select" required disabled>
                        <option value="">Select category first</option>
                    </select>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="cafeQuantity">Quantity *</label>
                        <input type="number" id="cafeQuantity" class="form-input" min="0.01" step="0.01" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="cafeDate">Date *</label>
                        <input type="date" id="cafeDate" class="form-input" required value="${new Date().toISOString().split('T')[0]}">
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="cafeDestination">Destination/Usage *</label>
                    <input type="text" id="cafeDestination" class="form-input" required value="Customer" placeholder="e.g., Customer, Preparation, Waste">
                </div>
                
                <div class="form-group">
                    <label for="cafeRemarks">Remarks</label>
                    <textarea id="cafeRemarks" class="form-input" rows="2" placeholder="Optional notes..."></textarea>
                </div>
                
                <div class="form-actions" style="margin-top: 20px; display: flex; gap: 10px; justify-content: space-between;">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                    <div style="display: flex; gap: 10px;">
                        <button type="button" class="btn" style="background-color: #10B981; color: white;" onclick="addSelectedCafeItem(event)">➕ Add Selected Item</button>
                        <button type="submit" class="btn" style="background-color: #EF4444; color: white;">✅ Done</button>
                    </div>
                </div>
            </form>
        `;
        modal.showCustom('Cafe Stock Out', formContent, { width: '600px' });

        // Initialize batch list and bind submit immediately
        window.cafeBatchTransactions = [];
        const form = document.getElementById('cafeStockOutForm');
        if (form) {
            form.addEventListener('submit', (e) => handleCafeBatchSubmit(e));
        }

        // Fetch items after modal opens so it pops instantly
        const data = await api.get('/cafe/items/with-data', { category: 'All', days: 30 });
        const items = data.items || [];
        if (items.length === 0) {
            toast.error('No cafe stock items available. Transfer items from main inventory first.');
            return;
        }
        window.cafeStockItems = items;

    } catch (error) {
        console.error('Failed to load cafe items:', error);
        toast.error('Failed to load cafe items');
    }
}

// Filter cafe items by category
function filterCafeItemsByCategory() {
    const categorySelect = document.getElementById('cafeCategory');
    const itemSelect = document.getElementById('cafeItemSelect');
    const selectedCategory = categorySelect.value;

    if (!selectedCategory || !window.cafeStockItems) {
        itemSelect.disabled = true;
        itemSelect.innerHTML = '<option value="">Select category first</option>';
        return;
    }

    // Filter items by category (case-insensitive)
    const filteredItems = window.cafeStockItems.filter(item =>
        item.category && item.category.toUpperCase() === selectedCategory.toUpperCase()
    );

    // Update item dropdown
    itemSelect.disabled = false;
    if (filteredItems.length === 0) {
        itemSelect.innerHTML = '<option value="">No items in this category</option>';
    } else {
        itemSelect.innerHTML = `
            <option value="">Choose an item...</option>
            ${filteredItems.map(item => `
                <option value="${item.id}" data-unit="${item.unit}" data-stock="${item.current_stock}">
                    ${item.item_name} (${item.unit}) - Stock: ${Math.round(parseFloat(item.current_stock))}
                </option>
            `).join('')}
        `;
    }
}

// Add selected cafe item to batch
function addSelectedCafeItem(event) {
    event.preventDefault();

    const form = document.getElementById('cafeStockOutForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const itemSelect = document.getElementById('cafeItemSelect');
    const itemId = itemSelect.value;
    const itemName = itemSelect.options[itemSelect.selectedIndex].text;
    const quantity = document.getElementById('cafeQuantity').value;
    const date = document.getElementById('cafeDate').value;
    const destination = document.getElementById('cafeDestination').value;
    const remarks = document.getElementById('cafeRemarks').value;

    // Add to batch
    window.cafeBatchTransactions.push({
        cafe_item_id: itemId,
        item_name: itemName,
        quantity: parseFloat(quantity),
        transaction_date: date,
        destination: destination,
        remarks: remarks
    });

    // Show added items list
    updateCafeAddedItemsList();

    // Reset form fields (keep category, date, and destination)
    document.getElementById('cafeItemSelect').value = '';
    document.getElementById('cafeQuantity').value = '';
    document.getElementById('cafeRemarks').value = '';

    // Focus on item select
    document.getElementById('cafeItemSelect').focus();

    toast.success(`Added: ${itemName}`);
}

// Update cafe added items list
function updateCafeAddedItemsList() {
    const listDiv = document.getElementById('cafeAddedItemsList');
    const contentDiv = document.getElementById('cafeAddedItemsContent');

    if (window.cafeBatchTransactions.length === 0) {
        listDiv.style.display = 'none';
        return;
    }

    listDiv.style.display = 'block';
    contentDiv.innerHTML = window.cafeBatchTransactions.map((item, index) => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px; background: white; border-radius: 4px; margin-bottom: 8px;">
            <div>
                <strong>${item.item_name}</strong> - ${item.quantity} units
                <span style="color: #6B7280; font-size: 12px; margin-left: 8px;">${item.destination}</span>
            </div>
            <button type="button" onclick="removeFromCafeBatch(${index})" class="btn btn-secondary" style="padding: 4px 8px; font-size: 12px;">Remove</button>
        </div>
    `).join('');
}

// Remove item from cafe batch
function removeFromCafeBatch(index) {
    window.cafeBatchTransactions.splice(index, 1);
    updateCafeAddedItemsList();
    toast.success('Item removed');
}

// Handle cafe batch submit
async function handleCafeBatchSubmit(e) {
    e.preventDefault();

    // If no items in batch, treat as single item submission
    if (window.cafeBatchTransactions.length === 0) {
        await handleSingleCafeSubmit(e);
        return;
    }

    try {
        loading.show();

        // Submit all items in batch
        for (const item of window.cafeBatchTransactions) {
            await api.post('/cafe/stock-out', {
                cafe_item_id: item.cafe_item_id,
                quantity: item.quantity,
                destination: item.destination,
                remarks: item.remarks,
                user_id: app.currentUser.id
            });
        }

        loading.hide();
        toast.success(`${window.cafeBatchTransactions.length} items processed successfully!`);

        // Clear batch
        window.cafeBatchTransactions = [];

        // Close modal immediately
        closeModal();
        loadCafeStockTable();

    } catch (error) {
        loading.hide();
        console.error('Failed to process cafe batch:', error);
        toast.error('Failed to process some items');
    }
}

// Handle single cafe submit
async function handleSingleCafeSubmit(e) {
    e.preventDefault();

    const cafeItemId = document.getElementById('cafeItemSelect').value;
    const quantity = document.getElementById('cafeQuantity').value;
    const destination = document.getElementById('cafeDestination').value;
    const remarks = document.getElementById('cafeRemarks').value;

    try {
        await api.post('/cafe/stock-out', {
            cafe_item_id: cafeItemId,
            quantity: parseFloat(quantity),
            destination,
            remarks,
            user_id: app.currentUser.id
        });

        toast.success('Cafe stock out recorded successfully!');
        closeModal();
        loadCafeStockTable();
    } catch (error) {
        toast.error(error.message || 'Failed to record cafe stock out');
    }
}

// Show add cafe item form in modal
function showAddCafeItemModal() {
    const formContent = `
        <form id="addCafeItemForm">
            <div class="form-group">
                <label for="addCafeItemName">Item Name *</label>
                <input type="text" id="addCafeItemName" class="form-input" required>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="addCafeItemUnit">Unit *</label>
                    <select id="addCafeItemUnit" class="form-select" required onchange="handleAddCafeUnitChange()">
                        <option value="">Select Unit</option>
                        <option value="kg">kg</option>
                        <option value="g">g</option>
                        <option value="L">L</option>
                        <option value="ml">ml</option>
                        <option value="pcs">pcs</option>
                        <option value="pack">pack</option>
                        <option value="box">box</option>
                        <option value="custom">Custom Unit</option>
                    </select>
                </div>
                
                <div class="form-group" id="addCafeCustomUnitGroup" style="display: none;">
                    <label for="addCafeCustomUnit">Custom Unit *</label>
                    <input type="text" id="addCafeCustomUnit" class="form-input" placeholder="Enter custom unit">
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="addCafeItemCategory">Category *</label>
                    <select id="addCafeItemCategory" class="form-select" required onchange="handleAddCafeCategoryChange()">
                        <option value="">Select Category</option>
                        <option value="Coffee Beans">Coffee Beans</option>
                        <option value="Milk & Dairy">Milk & Dairy</option>
                        <option value="Syrups">Syrups</option>
                        <option value="Powders">Powders</option>
                        <option value="Tea">Tea</option>
                        <option value="Cups & Lids">Cups & Lids</option>
                        <option value="Straws">Straws</option>
                        <option value="Napkins">Napkins</option>
                        <option value="Cleaning">Cleaning</option>
                        <option value="Others">Others</option>
                        <option value="custom">Custom Category</option>
                    </select>
                </div>
                
                <div class="form-group" id="addCafeCustomCategoryGroup" style="display: none;">
                    <label for="addCafeCustomCategory">Custom Category *</label>
                    <input type="text" id="addCafeCustomCategory" class="form-input" placeholder="Enter custom category">
                </div>
            </div>

            <div class="form-group" style="display: none;">
                <label for="addCafeItemReorderLevel">Reorder Level</label>
                <input type="number" id="addCafeItemReorderLevel" class="form-input" min="0" value="10">
            </div>

            <div class="form-actions" style="margin-top: 20px; display: flex; gap: 10px; justify-content: flex-end;">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">Add Item</button>
            </div>
        </form>
    `;

    modal.showCustom('Add New Cafe Item', formContent, { width: '600px' });
    // Add event listener immediately
    const form = document.getElementById('addCafeItemForm');
    if (form) {
        form.addEventListener('submit', addCafeItem);
        document.getElementById('addCafeItemName')?.focus();
    }
}

// Handle cafe unit change
function handleAddCafeUnitChange() {
    const unitSelect = document.getElementById('addCafeItemUnit');
    const customUnitGroup = document.getElementById('addCafeCustomUnitGroup');
    if (unitSelect && customUnitGroup) {
        customUnitGroup.style.display = unitSelect.value === 'custom' ? 'block' : 'none';
    }
}

// Handle cafe category change
function handleAddCafeCategoryChange() {
    const categorySelect = document.getElementById('addCafeItemCategory');
    const customCategoryGroup = document.getElementById('addCafeCustomCategoryGroup');
    if (categorySelect && customCategoryGroup) {
        customCategoryGroup.style.display = categorySelect.value === 'custom' ? 'block' : 'none';
    }
}

// Add Cafe Item
async function addCafeItem(event) {
    event.preventDefault();
    
    const nameInput = document.getElementById('addCafeItemName');
    const unitSelect = document.getElementById('addCafeItemUnit');
    const customUnitInput = document.getElementById('addCafeCustomUnit');
    const categorySelect = document.getElementById('addCafeItemCategory');
    const customCategoryInput = document.getElementById('addCafeCustomCategory');
    const reorderInput = document.getElementById('addCafeItemReorderLevel');
    
    let unit = unitSelect.value;
    if (unit === 'custom') {
        unit = customUnitInput.value.trim();
        if (!unit) {
            toast.error('Please enter a custom unit');
            return;
        }
    }
    
    let category = categorySelect.value;
    if (category === 'custom') {
        category = customCategoryInput.value.trim();
        if (!category) {
            toast.error('Please enter a custom category');
            return;
        }
    }
    
    const newItem = {
        item_name: nameInput.value.trim(),
        unit: unit,
        category: category,
        reorder_level: parseInt(reorderInput.value) || 0
    };
    
    try {
        await api.post('/cafe/items', newItem);
        toast.success('Cafe Item added successfully!');
        closeModal();
        loadCafeStockTable();
    } catch (error) {
        console.error('Failed to add cafe item:', error);
        toast.error(error.message || 'Failed to add cafe item');
    }
}

// Edit cafe item
function editCafeItem(item) {
    const formContent = `
        <form id="editCafeItemForm">
            <div class="form-group">
                <label class="form-label">Item Name *</label>
                <input type="text" id="cafeItemName" class="form-input" value="${item.item_name}" required>
            </div>
            
            <div class="form-group">
                <label class="form-label">Unit *</label>
                <input type="text" id="cafeItemUnit" class="form-input" value="${item.unit}" required>
            </div>
            
            <div class="form-group">
                <label class="form-label">Category *</label>
                <select id="cafeItemCategory" class="form-select" required>
                    <option value="">Select Category</option>
                    <option value="FREE BREAKFAST MENU" ${item.category === 'FREE BREAKFAST MENU' ? 'selected' : ''}>FREE BREAKFAST MENU</option>
                    <option value="BREAKFAST" ${item.category === 'BREAKFAST' ? 'selected' : ''}>BREAKFAST</option>
                    <option value="CHICKEN" ${item.category === 'CHICKEN' ? 'selected' : ''}>CHICKEN</option>
                    <option value="PORK" ${item.category === 'PORK' ? 'selected' : ''}>PORK</option>
                    <option value="BEEF" ${item.category === 'BEEF' ? 'selected' : ''}>BEEF</option>
                    <option value="SEAFOODS" ${item.category === 'SEAFOODS' ? 'selected' : ''}>SEAFOODS</option>
                    <option value="VEGETABLES & NOODLES" ${item.category === 'VEGETABLES & NOODLES' ? 'selected' : ''}>VEGETABLES & NOODLES</option>
                    <option value="PIZZA" ${item.category === 'PIZZA' ? 'selected' : ''}>PIZZA</option>
                    <option value="PASTA" ${item.category === 'PASTA' ? 'selected' : ''}>PASTA</option>
                    <option value="SALAD" ${item.category === 'SALAD' ? 'selected' : ''}>SALAD</option>
                    <option value="SNACKS" ${item.category === 'SNACKS' ? 'selected' : ''}>SNACKS</option>
                    <option value="SMOOTHIE" ${item.category === 'SMOOTHIE' ? 'selected' : ''}>SMOOTHIE</option>
                    <option value="BEERS" ${item.category === 'BEERS' ? 'selected' : ''}>BEERS</option>
                    <option value="SOFTDRINKS" ${item.category === 'SOFTDRINKS' ? 'selected' : ''}>SOFTDRINKS</option>
                    <option value="JUICES" ${item.category === 'JUICES' ? 'selected' : ''}>JUICES</option>
                    <option value="PORTION CHICKEN" ${item.category === 'PORTION CHICKEN' ? 'selected' : ''}>PORTION CHICKEN</option>
                    <option value="PORTION PORK" ${item.category === 'PORTION PORK' ? 'selected' : ''}>PORTION PORK</option>
                    <option value="PORTION SHRIMP/SQUID" ${item.category === 'PORTION SHRIMP/SQUID' ? 'selected' : ''}>PORTION SHRIMP/SQUID</option>
                    <option value="PORTION FISH" ${item.category === 'PORTION FISH' ? 'selected' : ''}>PORTION FISH</option>
                    <option value="OTHERS" ${item.category === 'OTHERS' ? 'selected' : ''}>OTHERS</option>
                </select>
            </div>
            
            <div class="form-group">
                <label class="form-label">Current Stock *</label>
                <input type="number" id="cafeItemStock" class="form-input" value="${Math.round(parseFloat(item.current_stock || 0))}" min="0" step="1" required>
            </div>
            
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 24px;">
                <div style="display: flex; gap: 10px;">
                    <button type="button" onclick="closeModal()" class="btn btn-secondary">Cancel</button>
                    <button type="submit" class="btn btn-primary">💾 Update</button>
                </div>
                ${['Admin'].includes(app.currentUser.role) ? `
                    <button type="button" onclick="deleteCafeItem('${item.id}', '${item.item_name}')" class="btn btn-danger">🗑️ Delete</button>
                ` : ''}
            </div>
        </form>
    `;

    modal.showCustom(`Edit Cafe Item: ${item.item_name}`, formContent, { width: '600px' });

    const form = document.getElementById('editCafeItemForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const data = {
                item_name: document.getElementById('cafeItemName').value,
                unit: document.getElementById('cafeItemUnit').value,
                category: document.getElementById('cafeItemCategory').value,
                current_stock: parseInt(document.getElementById('cafeItemStock').value)
            };

            try {
                await api.put(`/cafe/items/${item.id}`, data);
                toast.success('Cafe item updated successfully!');
                closeModal();
                loadCafeStockTable();
            } catch (error) {
                toast.error(error.message || 'Failed to update cafe item');
            }
        });
    }
}

// Delete cafe item
async function deleteCafeItem(itemId, itemName) {
    if (!confirm(`Are you sure you want to delete "${itemName}"?\n\nThis will also delete all related transactions and balances.`)) {
        return;
    }

    try {
        await api.delete(`/cafe/items/${itemId}`);
        toast.success(`Cafe item "${itemName}" deleted successfully!`);
        closeModal();
        loadCafeStockTable();
    } catch (error) {
        toast.error(error.message || 'Failed to delete cafe item');
    }
}

// Make functions globally available
window.showDashboard = showDashboard;
window.loadDashboardStats = loadDashboardStats;
window.showItems = showItems;
window.showHistory = showHistory;
window.showAddItemForm = showAddItemForm;
window.editItem = editItem;
window.deleteItem = deleteItem;
window.handleLogout = handleLogout;
window.showLoginPage = showLoginPage;
window.showTransactionForm = showTransactionForm;
window.loadTransactionHistory = loadTransactionHistory;
window.renderTransactionHistory = renderTransactionHistory;
window.filterTransactionHistory = filterTransactionHistory;
window.clearHistoryFilters = clearHistoryFilters;
window.loadItemsTable = loadItemsTable;
window.populateCategoryFilter = populateCategoryFilter;
window.handleUnitChange = handleUnitChange;
window.handleCategoryChange = handleCategoryChange;
window.filterItems = filterItems;
window.renderItemsTable = renderItemsTable;
window.renderItemsPagination = renderItemsPagination;
window.changePage = changePage;
window.renderTransactionsPagination = renderTransactionsPagination;
window.changeTransactionPage = changeTransactionPage;
window.changeLowStockPage = changeLowStockPage;
window.loading = loading;
window.modal = modal;
window.toast = toast;
window.api = api;
window.startNewMonth = startNewMonth;
window.confirmStartNewMonth = confirmStartNewMonth;
window.executeStartNewMonth = executeStartNewMonth;

// Close modal function
function closeModal() {
    // Try using the modal instance first
    if (window.modalInstance) {
        window.modalInstance.close();
    }

    // Fallback: remove by class name
    const modalOverlay = document.querySelector('.modal-overlay');
    if (modalOverlay) {
        modalOverlay.remove();
    }
}

// Filter items by category in transaction form
function filterItemsByCategory() {
    const categorySelect = document.getElementById('txCategory');
    const itemSelect = document.getElementById('txItem');
    const selectedCategory = categorySelect.value;

    if (!selectedCategory || !window.transactionItems) {
        itemSelect.disabled = true;
        itemSelect.innerHTML = '<option value="">Select category first</option>';
        return;
    }

    // Filter items by category
    const filteredItems = window.transactionItems.filter(item => item.category === selectedCategory);

    // Update item dropdown
    itemSelect.disabled = false;
    itemSelect.innerHTML = `
        <option value="">Choose an item...</option>
        ${filteredItems.map(item => `
            <option value="${item.id}" data-unit="${item.unit}">${item.item_name} (${item.unit})</option>
        `).join('')}
    `;

    // Clear search
    const searchInput = document.getElementById('txItemSearch');
    if (searchInput) searchInput.value = '';
}

// Filter items by search in transaction form
function filterItemsBySearch() {
    const categorySelect = document.getElementById('txCategory');
    const itemSelect = document.getElementById('txItem');
    const searchInput = document.getElementById('txItemSearch');
    const selectedCategory = categorySelect.value;
    const searchTerm = searchInput.value.toLowerCase();

    if (!selectedCategory || !window.transactionItems) {
        return;
    }

    // Filter by category first, then by search
    let filteredItems = window.transactionItems.filter(item => item.category === selectedCategory);

    if (searchTerm) {
        filteredItems = filteredItems.filter(item =>
            item.item_name.toLowerCase().includes(searchTerm)
        );
    }

    // Update item dropdown
    itemSelect.innerHTML = `
        <option value="">Choose an item...</option>
        ${filteredItems.map(item => `
            <option value="${item.id}" data-unit="${item.unit}">${item.item_name} (${item.unit})</option>
        `).join('')}
    `;
}

// Note: searchItemsGlobally removed - now using instant client-side filtering in filterItems()

// Cafe Stock functions
window.showCafeStock = showCafeStock;
window.loadCafeCategories = loadCafeCategories;
window.loadCafeStockTable = loadCafeStockTable;
window.renderCafeStockTable = renderCafeStockTable;
window.updateCafePagination = updateCafePagination;
window.changeCafePage = changeCafePage;
window.filterCafeStock = filterCafeStock;
window.showAddCafeItemModal = showAddCafeItemModal;
window.handleAddCafeUnitChange = handleAddCafeUnitChange;
window.handleAddCafeCategoryChange = handleAddCafeCategoryChange;
window.showCafeStockOutForm = showCafeStockOutForm;
window.filterCafeItemsByCategory = filterCafeItemsByCategory;
window.addSelectedCafeItem = addSelectedCafeItem;
window.removeFromCafeBatch = removeFromCafeBatch;
window.editCafeItem = editCafeItem;
window.deleteCafeItem = deleteCafeItem;
window.confirmCafeStartNewMonth = confirmCafeStartNewMonth;
window.executeCafeStartNewMonth = executeCafeStartNewMonth;

// Transaction form filters and utilities
window.closeModal = closeModal;
window.filterItemsByCategory = filterItemsByCategory;
window.addSelectedItem = addSelectedItem;
window.removeFromBatch = removeFromBatch;
window.filterItemsBySearch = filterItemsBySearch;


// Show export date range modal
window.showExportDateModal = function (type) {
    const modalContent = `
        <div>
            <h3 style="margin-bottom: 20px;">Select Date Range for Export</h3>
            <div class="form-group">
                <label class="form-label">Start Date</label>
                <input type="date" id="exportStartDate" class="form-input" required>
            </div>
            <div class="form-group">
                <label class="form-label">End Date</label>
                <input type="date" id="exportEndDate" class="form-input" required>
            </div>
            <div class="form-actions" style="margin-top: 20px;">
                <button onclick="modal.close()" class="btn btn-secondary">Cancel</button>
                <button onclick="executeExport('${type}')" class="btn btn-primary">Export</button>
            </div>
        </div>
    `;

    modal.showCustom('Export Date Range', modalContent, { width: '450px' });

    // Set default dates (last 15 days)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 14);

    document.getElementById('exportStartDate').value = startDate.toISOString().split('T')[0];
    document.getElementById('exportEndDate').value = endDate.toISOString().split('T')[0];
};

// Execute export with selected dates
window.executeExport = async function (type) {
    const startDate = document.getElementById('exportStartDate').value;
    const endDate = document.getElementById('exportEndDate').value;

    if (!startDate || !endDate) {
        toast.error('Please select both start and end dates');
        return;
    }

    if (new Date(startDate) > new Date(endDate)) {
        toast.error('Start date must be before end date');
        return;
    }

    modal.close();

    try {
        const endpoint = type === 'stock-room' ? '/api/export/stock-room' : '/api/export/cafe-stock';
        const response = await fetch(`${endpoint}?start_date=${startDate}&end_date=${endDate}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });

        if (!response.ok) {
            throw new Error('Export failed');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const fileName = type === 'stock-room' ? 'Stock_Room_Inventory' : 'Cafe_Stock_Inventory';
        a.download = `${fileName}_${startDate}_to_${endDate}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        toast.success(`${type === 'stock-room' ? 'Stock Room' : 'Café Stock'} data exported successfully!`);
    } catch (error) {
        console.error('Export error:', error);
        toast.error('Failed to export data');
    }
};

// Export Stock Room
window.exportStockRoom = function () {
    showExportDateModal('stock-room');
};

// Export Café Stock
window.exportCafeStock = function () {
    showExportDateModal('cafe-stock');
};

// Delete transaction with confirmation
window.deleteTransactionConfirm = function (transactionId, source) {
    const modalContent = `
        <div>
            <p style="font-size: 16px; color: #374151; margin-bottom: 16px;">
                Are you sure you want to delete this <strong>${source}</strong> transaction?
            </p>
            <p style="font-size: 14px; color: #EF4444; margin-bottom: 24px;">
                ⚠️ This action cannot be undone.
            </p>
            <div class="form-actions" style="display: flex; gap: 10px; justify-content: flex-end;">
                <button onclick="modal.close()" class="btn btn-secondary">Cancel</button>
                <button onclick="executeDeleteTransaction('${transactionId}', '${source}')" class="btn btn-danger">Delete</button>
            </div>
        </div>
    `;

    modal.showCustom('Confirm Delete', modalContent, { width: '450px' });
};

// Execute delete transaction
window.executeDeleteTransaction = async function (transactionId, source) {
    modal.close();

    try {
        const endpoint = source.includes('Café') ? `/cafe/transactions/${transactionId}` : `/transactions/${transactionId}`;

        const result = await api.delete(endpoint);
        toast.success('Transaction deleted successfully!');
        loadTransactionHistory();
        if (source.includes('Café')) {
            // Refresh Café Stock table so totals/current stock recalculate
            try { await loadCafeStockTable(); } catch (_) {}
        }

        if (!source.includes('Café') && result && result.deleted_transaction) {
            const tx = result.deleted_transaction;
            const itemId = tx.item_id;
            const qty = Math.abs(parseFloat(tx.quantity || 0)) || 0;
            const list = Array.isArray(window.allItemsData) ? window.allItemsData : [];
            const idx = list.findIndex(i => i.id === itemId);
            if (idx !== -1) {
                const item = { ...list[idx] };
                if (tx.transaction_type === 'IN') {
                    item.total_in = (parseFloat(item.total_in || 0) - qty);
                    item.current_stock = (parseFloat(item.current_stock || 0) - qty);
                } else if (tx.transaction_type === 'OUT') {
                    item.total_out = (parseFloat(item.total_out || 0) - qty);
                    item.current_stock = (parseFloat(item.current_stock || 0) + qty);
                } else if (tx.transaction_type === 'ADJUSTMENT') {
                    if (tx.adjustment_type === 'Over') {
                        item.total_in = (parseFloat(item.total_in || 0) - qty);
                        item.current_stock = (parseFloat(item.current_stock || 0) - qty);
                    } else if (tx.adjustment_type === 'Short') {
                        item.total_out = (parseFloat(item.total_out || 0) - qty);
                        item.current_stock = (parseFloat(item.current_stock || 0) + qty);
                    }
                }
                window.allItemsData[idx] = item;
                if (app.currentPage === 'items') {
                    renderAllItems();
                }
            }

            try {
                await loadAllItemsData();
                if (app.currentPage === 'items') {
                    renderAllItems();
                }
            } catch (e) {}
        }
    } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete transaction');
    }
};


// Scroll to low stock section
window.scrollToLowStock = function () {
    const lowStockSection = document.getElementById('lowStockSection');
    if (lowStockSection) {
        lowStockSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Highlight the section briefly
        lowStockSection.style.backgroundColor = '#FEF3C7';
        setTimeout(() => {
            lowStockSection.style.backgroundColor = '';
        }, 1500);
    }
};


// Show import Excel modal
window.showImportExcelModal = function() {
    const modalContent = `
        <div>
            <p style="margin-bottom: 20px; color: #374151;">
                Upload an Excel file (.xlsx) to import stock data. The system will automatically extract product information and create inventory records.
            </p>
            <div class="form-group">
                <label class="form-label">Select Excel File</label>
                <input type="file" id="excelFileInput" accept=".xlsx" class="form-input" style="padding: 8px;">
            </div>
            <div id="importPreview" style="margin-top: 16px; display: none;">
                <p style="font-size: 14px; color: #6B7280; margin-bottom: 8px;">File selected:</p>
                <p id="fileName" style="font-weight: 500; color: #374151;"></p>
            </div>
            <div class="form-actions" style="margin-top: 24px;">
                <button onclick="modal.close()" class="btn btn-secondary">Cancel</button>
                <button onclick="executeImportExcel()" class="btn btn-primary" id="importBtn" disabled>Import Data</button>
            </div>
        </div>
    `;
    
    modal.showCustom('Import Excel File', modalContent, { width: '500px' });
    
    // Add file change listener
    setTimeout(() => {
        const fileInput = document.getElementById('excelFileInput');
        const importBtn = document.getElementById('importBtn');
        const preview = document.getElementById('importPreview');
        const fileName = document.getElementById('fileName');
        
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                const file = e.target.files[0];
                fileName.textContent = file.name;
                preview.style.display = 'block';
                importBtn.disabled = false;
            } else {
                preview.style.display = 'none';
                importBtn.disabled = true;
            }
        });
    }, 100);
};

// Execute Excel import
window.executeImportExcel = async function() {
    const fileInput = document.getElementById('excelFileInput');
    const importBtn = document.getElementById('importBtn');
    
    if (!fileInput.files.length) {
        toast.error('Please select a file');
        return;
    }
    
    const file = fileInput.files[0];
    
    // Validate file type
    if (!file.name.endsWith('.xlsx')) {
        toast.error('Please select a valid Excel file (.xlsx)');
        return;
    }
    
    // Show progress modal
    showImportProgress();
    
    try {
        const formData = new FormData();
        formData.append('file', file);
        
        // Simulate progress (since we can't track actual backend progress easily)
        let progress = 0;
        const progressInterval = setInterval(() => {
            if (progress < 90) {
                progress += Math.random() * 15;
                if (progress > 90) progress = 90;
                updateImportProgress(Math.floor(progress));
            }
        }, 300);
        
        const response = await fetch('/api/import/excel', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: formData
        });
        
        clearInterval(progressInterval);
        updateImportProgress(100);
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.message || result.error || 'Import failed');
        }
        
        // Wait a moment to show 100%
        await new Promise(resolve => setTimeout(resolve, 500));
        
        modal.close();
        
        // Show success message with summary
        let summaryMessage = `${result.message}\n\n`;
        summaryMessage += `✅ Items Imported: ${result.summary.itemsImported}\n`;
        summaryMessage += `✅ Transactions Created: ${result.summary.transactionsCreated}`;
        
        if (result.summary.errors && result.summary.errors.length > 0) {
            summaryMessage += `\n\n⚠️ Warnings:\n${result.summary.errors.slice(0, 5).join('\n')}`;
            if (result.summary.errors.length > 5) {
                summaryMessage += `\n... and ${result.summary.errors.length - 5} more`;
            }
        }
        
        alert(summaryMessage);
        toast.success('Stock Data Imported Successfully!');
        
        // Reload items table
        loadItemsTable();
        
    } catch (error) {
        console.error('Import error:', error);
        modal.close();
        toast.error(error.message || 'Failed to import Excel file');
    }
};

// Show import progress modal
function showImportProgress() {
    const modalContent = `
        <div style="text-align: center; padding: 20px;">
            <h3 style="margin-bottom: 20px; color: #374151;">Importing Data...</h3>
            <div style="width: 100%; background: #E5E7EB; border-radius: 10px; height: 30px; overflow: hidden; margin-bottom: 16px;">
                <div id="importProgressBar" style="width: 0%; height: 100%; background: linear-gradient(90deg, #10B981 0%, #059669 100%); transition: width 0.3s ease; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 14px;">
                    0%
                </div>
            </div>
            <p id="importProgressText" style="color: #6B7280; font-size: 14px;">Processing Excel file...</p>
        </div>
    `;
    
    modal.showCustom('Import Progress', modalContent, { width: '450px' });
}

// Update import progress
function updateImportProgress(percentage) {
    const progressBar = document.getElementById('importProgressBar');
    const progressText = document.getElementById('importProgressText');
    
    if (progressBar) {
        progressBar.style.width = percentage + '%';
        progressBar.textContent = percentage + '%';
    }
    
    if (progressText) {
        if (percentage < 30) {
            progressText.textContent = 'Reading Excel file...';
        } else if (percentage < 60) {
            progressText.textContent = 'Processing items...';
        } else if (percentage < 90) {
            progressText.textContent = 'Creating database records...';
        } else if (percentage < 100) {
            progressText.textContent = 'Finalizing import...';
        } else {
            progressText.textContent = 'Import complete!';
        }
    }
}

// Add inline editing functionality for table cells
function addInlineEditing() {
    // Get all editable cells
    const editableCells = document.querySelectorAll('.editable-cell');
    
    editableCells.forEach(cell => {
        cell.addEventListener('dblclick', function() {
            // Don't edit if already editing
            if (cell.querySelector('input') || cell.querySelector('select')) return;
            
            const field = cell.dataset.field;
            const itemId = cell.dataset.itemId;
            const currentValue = cell.dataset.originalValue || cell.textContent.trim();

            if (field === 'total_in' || field === 'total_out') {
                const isCafeTable = (cell.closest('table') && cell.closest('table').dataset && cell.closest('table').dataset.type === 'cafe');
                window.totalEditContext = isCafeTable ? 'cafe' : 'main';
                showTotalEditModal(field, itemId, currentValue);
                return;
            }
            
            // Create appropriate input element based on field type
            let inputElement;
            
            if (field === 'category') {
                const select = document.createElement('select');
                select.className = 'inline-edit-input';
                select.style.cssText = 'width: 100%; padding: 4px; border: 1px solid #3B82F6; border-radius: 4px; background: white; font-size: inherit;';
                select.innerHTML = '<option value="">Select Category</option>';
                let foundCurrentValue = false;
                const categories = Array.isArray(window.allCategories) ? window.allCategories : null;
                if (categories && categories.length > 0) {
                    categories.forEach(cat => {
                        const opt = document.createElement('option');
                        opt.value = cat;
                        opt.textContent = cat;
                        if (currentValue === cat) { opt.selected = true; foundCurrentValue = true; }
                        select.appendChild(opt);
                    });
                } else {
                    Object.keys(CATEGORY_STRUCTURE).forEach(key => {
                        const cat = CATEGORY_STRUCTURE[key];
                        const mainOption = document.createElement('option');
                        mainOption.value = key;
                        mainOption.textContent = `${cat.icon} ${cat.name}`;
                        if (currentValue === key) { mainOption.selected = true; foundCurrentValue = true; }
                        select.appendChild(mainOption);
                        Object.keys(cat.subcategories).forEach(subKey => {
                            const subOption = document.createElement('option');
                            subOption.value = `${key}-${subKey}`;
                            subOption.textContent = `  ↳ ${cat.subcategories[subKey]}`;
                            if (currentValue === `${key}-${subKey}`) { subOption.selected = true; foundCurrentValue = true; }
                            select.appendChild(subOption);
                        });
                    });
                }
                const customOption = document.createElement('option');
                customOption.value = 'custom';
                customOption.textContent = '➕ Custom Category';
                select.appendChild(customOption);
                if (currentValue && !foundCurrentValue) {
                    const currentOpt = document.createElement('option');
                    currentOpt.value = currentValue;
                    currentOpt.textContent = currentValue;
                    currentOpt.selected = true;
                    select.insertBefore(currentOpt, customOption);
                }
                inputElement = select;
            } else if (field === 'item_name' || field === 'unit') {
                // Create text input for text fields
                const input = document.createElement('input');
                input.type = 'text';
                input.value = currentValue;
                input.className = 'inline-edit-input';
                input.style.cssText = 'width: 100%; padding: 4px; border: 1px solid #3B82F6; border-radius: 4px; background: white; font-size: inherit;';
                inputElement = input;
            } else {
                // Create number input for numeric fields
                const input = document.createElement('input');
                input.type = 'number';
                input.value = currentValue;
                input.className = 'inline-edit-input';
                input.style.cssText = 'width: 100%; padding: 4px; border: 1px solid #3B82F6; border-radius: 4px; background: white; font-size: inherit;';
                
                // Set appropriate step and min values
                if (field === 'reorder_level') {
                    input.step = '1';
                    input.min = '0';
                } else {
                    input.step = '0.01';
                    input.min = '0';
                }
                
                inputElement = input;
            }
            
            // Store original content
            const originalContent = cell.innerHTML;
            
            // Add editing class to remove hover effects
            cell.classList.add('editing');
            
            // Replace cell content with input
            cell.innerHTML = '';
            cell.appendChild(inputElement);
            inputElement.focus();
            
            if (inputElement.tagName === 'INPUT') {
                inputElement.select();
            }
            
            let hasSaved = false;
            const saveHandler = async function() {
                if (hasSaved) return;
                hasSaved = true;
                await saveInlineEdit(cell, inputElement, field, itemId, originalContent);
            };
            
            // Handle save on blur for text/number inputs (no delay)
            if (inputElement.tagName === 'INPUT') {
                inputElement.addEventListener('blur', function() {
                    saveHandler();
                }, { once: true });
            }
            
            // Handle save on Enter key for inputs
            if (inputElement.tagName === 'INPUT') {
                inputElement.addEventListener('keypress', async function(e) {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        await saveHandler();
                    }
                }, { once: true });
            }
            
            // Handle save on change for selects
            if (inputElement.tagName === 'SELECT') {
                inputElement.addEventListener('change', async function() {
                    await saveHandler();
                }, { once: true });
            }
            
            // Handle Escape key to cancel
            inputElement.addEventListener('keydown', function(e) {
                if (e.key === 'Escape') {
                    if (cell && cell.isConnected) {
                        try { cell.innerHTML = originalContent; } catch (_) {}
                    }
                }
            });
        });
    });
}

function showTotalEditModal(field, itemId, currentTotal) {
    const isIn = field === 'total_in';
    const title = isIn ? 'Add to Total IN' : 'Add to Total OUT';
    const today = new Date().toISOString().split('T')[0];
    const content = `
        <div>
            <div class="form-group">
                <label class="form-label">Current Total</label>
                <input type="number" id="totalEditCurrent" class="form-input" value="${Math.round(parseFloat(currentTotal || 0))}" disabled>
            </div>
            <div class="form-group">
                <label class="form-label">Add Quantity *</label>
                <input type="number" id="totalEditQty" class="form-input" min="0" step="0.01" placeholder="Enter quantity to add">
            </div>
            <div class="form-group">
                <label class="form-label">Transaction Date *</label>
                <input type="date" id="totalEditDate" class="form-input" value="${today}">
            </div>
            <div class="form-group">
                <label class="form-label">${isIn ? 'Source' : 'Destination'}</label>
                <input type="text" id="totalEditSource" class="form-input" placeholder="${isIn ? 'e.g., Supplier, Purchase' : 'e.g., Kitchen, Cafe'}" value="${isIn ? 'Ms Che' : 'Cafe'}">
            </div>
            <div class="form-actions" style="margin-top: 16px; display: flex; gap: 8px; justify-content: flex-end;">
                <button class="btn btn-secondary" onclick="modal.close()">Cancel</button>
                <button class="btn btn-primary" onclick="submitTotalEdit('${field}', '${itemId}')">Save</button>
            </div>
        </div>
    `;
    modal.showCustom(title, content, { width: '500px' });
}

async function submitTotalEdit(field, itemId) {
    const qtyEl = document.getElementById('totalEditQty');
    const dateEl = document.getElementById('totalEditDate');
    if (!qtyEl || !dateEl) return;
    const qty = parseFloat(qtyEl.value);
    const date = dateEl.value;
    if (isNaN(qty) || qty <= 0 || !date) {
        toast.error('Enter a valid quantity and date');
        return;
    }

    const isIn = field === 'total_in';
    const context = (window.totalEditContext === 'cafe') ? 'cafe' : 'main';
    let endpoint;
    let body;
    if (context === 'cafe') {
        endpoint = '/cafe/transactions';
        body = {
            cafe_item_id: itemId,
            transaction_type: isIn ? 'IN' : 'OUT',
            quantity: qty,
            transaction_date: date,
            source_destination: (document.getElementById('totalEditSource')?.value || 'Manual Edit'),
            remarks: isIn ? 'Manual IN via total edit' : 'Manual OUT via total edit'
        };
    } else {
        endpoint = isIn ? '/transactions/in' : '/transactions/out';
        body = {
            item_id: itemId,
            quantity: qty,
            transaction_date: date,
            source_destination: (document.getElementById('totalEditSource')?.value || 'Manual Edit'),
            remarks: isIn ? 'Manual IN via total edit' : 'Manual OUT via total edit'
        };
    }

    const list = Array.isArray(window.allItemsData) ? window.allItemsData : [];
    const idx = list.findIndex(i => String(i.id) === String(itemId));
    const prevItem = idx !== -1 ? { ...list[idx] } : null;

    if (context === 'main' && idx !== -1) {
        const cached = { ...list[idx] };
        if (isIn) {
            cached.total_in = (parseFloat(cached.total_in || 0) + qty);
            cached.current_stock = (parseFloat(cached.current_stock || 0) + qty);
        } else {
            cached.total_out = (parseFloat(cached.total_out || 0) + qty);
            cached.current_stock = (parseFloat(cached.current_stock || 0) - qty);
        }
        window.allItemsData[idx] = cached;
    }

    modal.close();
    if (app.currentPage === 'items') {
        renderAllItems();
    }

    api.post(endpoint, body)
        .then(() => {
            toast.success(isIn ? 'Total IN updated' : 'Total OUT updated');
            if (context === 'main') {
                Promise.resolve(loadAllItemsData()).then(() => {
                    if (app.currentPage === 'items') {
                        renderAllItems();
                    }
                });
            } else {
                // Refresh cafe table
                Promise.resolve(loadCafeStockTable());
            }
        })
        .catch(err => {
            toast.error(err.message || 'Failed to update total');
            if (context === 'main' && idx !== -1 && prevItem) {
                window.allItemsData[idx] = prevItem;
                if (app.currentPage === 'items') {
                    renderAllItems();
                }
            }
        });
}

window.submitTotalEdit = submitTotalEdit;

// Save inline edit
async function saveInlineEdit(cell, inputElement, field, itemId, originalContent) {
    let newValue;
    
    if (inputElement.tagName === 'SELECT') {
        newValue = inputElement.value;
    } else {
        newValue = inputElement.value.trim();
    }
    
    const originalValue = cell.dataset.originalValue || '';
    
    if (newValue === originalValue) {
        cell.innerHTML = originalContent;
        cell.classList.remove('editing');
        return;
    }
    
    // Validation based on field type
    if (field === 'item_name' && !newValue) {
        toast.error('Item name cannot be empty');
        cell.innerHTML = originalContent;
        cell.classList.remove('editing');
        return;
    }
    
    if (field === 'unit' && !newValue) {
        toast.error('Unit cannot be empty');
        cell.innerHTML = originalContent;
        cell.classList.remove('editing');
        return;
    }
    
    if (['prev_balance', 'total_in', 'total_out', 'current_stock', 'reorder_level'].includes(field)) {
        if (!newValue || isNaN(newValue) || parseFloat(newValue) < 0) {
            toast.error('Please enter a valid positive number');
            cell.innerHTML = originalContent;
            cell.classList.remove('editing');
            return;
        }
    }
    
    try {
        const row = cell.closest('tr');
        const isCafe = cell.closest('table').dataset.type === 'cafe';
        
        if (isCafe) {
             const oldNum = parseFloat(originalValue || '0');
             const newNum = parseFloat(newValue);
             
             if (field === 'item_name' || field === 'unit' || field === 'category') {
                 let updateData = {};
                 if (field === 'category' && newValue === 'custom') {
                    const customCategory = prompt('Enter custom category name:');
                    if (customCategory && customCategory.trim()) {
                        updateData.category = customCategory.trim();
                        newValue = updateData.category;
                    } else {
                        cell.innerHTML = originalContent;
                        cell.classList.remove('editing');
                        return;
                    }
                 } else {
                     updateData[field] = newValue;
                 }

                 await api.put(`/cafe/items/${itemId}`, updateData);
                 
                 if (field === 'category') {
                    cell.innerHTML = `<span class="badge" style="background-color: #E0E7FF; color: #4338CA;">${newValue || 'Other'}</span>`;
                 } else {
                    cell.innerHTML = newValue;
                 }
                 cell.dataset.originalValue = newValue;
                 cell.classList.remove('editing');
                 toast.success('Item updated');
             } else if (field === 'current_stock') {
                 await api.put(`/cafe/items/${itemId}`, { current_stock: newNum });
                 cell.innerHTML = newNum;
                 cell.dataset.originalValue = newNum;
                 cell.classList.remove('editing');
                 toast.success('Stock adjusted');
             } else if (field === 'total_in' || field === 'total_out' || field === 'prev_balance') {
                 const diff = newNum - oldNum;
                 if (diff === 0) {
                     cell.innerHTML = originalContent;
                     cell.classList.remove('editing');
                     return;
                 }
                 
                 if (field === 'total_in') {
                     if (diff < 0) {
                         toast.error('Cannot reduce Total IN directly. Delete transactions instead.');
                         cell.innerHTML = originalContent;
                         cell.classList.remove('editing');
                         return;
                     }
                     await api.post('/cafe/transactions', {
                         cafe_item_id: itemId,
                         transaction_type: 'IN',
                         quantity: diff,
                         remarks: 'Manual Total IN adjustment'
                     });
                     // Update current stock too
                     const currentStockCell = row.querySelector('[data-field="current_stock"]');
                     if (currentStockCell) {
                         const cur = parseFloat(currentStockCell.dataset.originalValue || 0);
                         currentStockCell.innerHTML = cur + diff;
                         currentStockCell.dataset.originalValue = cur + diff;
                     }
                 } else if (field === 'total_out') {
                     if (diff < 0) {
                         toast.error('Cannot reduce Total OUT directly. Delete transactions instead.');
                         cell.innerHTML = originalContent;
                         cell.classList.remove('editing');
                         return;
                     }
                     await api.post('/cafe/transactions', {
                         cafe_item_id: itemId,
                         transaction_type: 'OUT',
                         quantity: diff,
                         remarks: 'Manual Total OUT adjustment'
                     });
                     // Update current stock too
                     const currentStockCell = row.querySelector('[data-field="current_stock"]');
                     if (currentStockCell) {
                         const cur = parseFloat(currentStockCell.dataset.originalValue || 0);
                         currentStockCell.innerHTML = Math.max(0, cur - diff);
                         currentStockCell.dataset.originalValue = Math.max(0, cur - diff);
                     }
                } else if (field === 'prev_balance') {
                    // Set an Opening Balance marker for today to define Prev explicitly
                    const todayStr = new Date().toISOString().split('T')[0];
                    await api.post('/cafe/transactions', {
                        cafe_item_id: itemId,
                        transaction_type: 'IN',
                        quantity: newNum,
                        transaction_date: todayStr,
                        source_destination: 'Opening Balance',
                        remarks: 'Start New Month'
                    });
                    // Update current stock based on the difference
                    const currentStockCell = row.querySelector('[data-field="current_stock"]');
                    if (currentStockCell) {
                        const cur = parseFloat(currentStockCell.dataset.originalValue || 0);
                        currentStockCell.innerHTML = Math.max(0, cur + diff);
                        currentStockCell.dataset.originalValue = Math.max(0, cur + diff);
                    }
                }
                 
                 cell.innerHTML = newNum;
                 cell.dataset.originalValue = newNum;
                 cell.classList.remove('editing');
                 toast.success(`${field.replace('_', ' ').toUpperCase()} updated`);
             }
             return;
        }

        const list = Array.isArray(window.allItemsData) ? window.allItemsData : [];
        const idx = list.findIndex(i => i.id === itemId);
        const prevItem = idx !== -1 ? { ...list[idx] } : null;
        const prevContent = originalContent;
        const prevValue = cell.dataset.originalValue;

        // Special handling for prev_balance / total_in / total_out via transactions
        if (['prev_balance', 'total_in', 'total_out'].includes(field)) {
            const oldNum = parseFloat(prevValue || cell.textContent || '0') || 0;
            const newNum = parseFloat(newValue);
            const diff = newNum - oldNum;
            if (diff === 0) {
                cell.innerHTML = originalContent;
                return;
            }

            // Optimistic UI update
            cell.innerHTML = `${Math.round(newNum)}`;
            cell.dataset.originalValue = `${Math.round(newNum)}`;
            if (idx !== -1) {
                const cached = { ...list[idx] };
                const todayStr = new Date().toISOString().split('T')[0];
                const periodStart = new Date();
                periodStart.setDate(periodStart.getDate() - 30);
                const periodStartStr = periodStart.toISOString().split('T')[0];

                try {
                    if (field === 'prev_balance') {
                        if (diff > 0) {
                            await api.post('/transactions/in', {
                                item_id: itemId,
                                quantity: diff,
                                transaction_date: periodStartStr,
                                source_destination: 'Opening Balance (Manual Edit)',
                                remarks: 'Prev balance adjusted'
                            });
                        } else {
                            await api.post('/transactions/adjust', {
                                item_id: itemId,
                                quantity: Math.abs(diff),
                                adjustment_type: 'Short',
                                transaction_date: periodStartStr,
                                source_destination: 'Opening Balance (Manual Edit)',
                                remarks: 'Prev balance reduced'
                            });
                        }
                        cached.prev_balance = newNum;
                        cached.current_stock = Math.max(0, (parseFloat(cached.current_stock || 0) + diff));
                        toast.success('PREV BALANCE updated');
                    } else if (field === 'total_in') {
                        if (diff < 0) {
                            // Safe behavior: cannot reduce period IN directly
                            toast.error('To decrease Total IN, delete transactions in History');
                            cell.innerHTML = prevContent;
                            cell.dataset.originalValue = prevValue;
                            return;
                        }
                        if (diff > 0) {
                            await api.post('/transactions/in', {
                                item_id: itemId,
                                quantity: diff,
                                transaction_date: todayStr,
                                source_destination: 'Manual Edit',
                                remarks: 'Total IN adjusted'
                            });
                            cached.total_in = newNum;
                            cached.current_stock = (parseFloat(cached.current_stock || 0) + diff);
                            toast.success('TOTAL IN updated');
                        }
                    } else if (field === 'total_out') {
                        if (diff < 0) {
                            toast.error('To decrease Total OUT, delete transactions in History');
                            cell.innerHTML = prevContent;
                            cell.dataset.originalValue = prevValue;
                            return;
                        }
                        if (diff > 0) {
                            await api.post('/transactions/out', {
                                item_id: itemId,
                                quantity: diff,
                                transaction_date: todayStr,
                                source_destination: 'Manual Edit',
                                remarks: 'Total OUT adjusted'
                            });
                            cached.total_out = newNum;
                            cached.current_stock = Math.max(0, (parseFloat(cached.current_stock || 0) - diff));
                            toast.success('TOTAL OUT updated');
                        }
                    }

                    window.allItemsData[idx] = cached;
                    if (app.currentPage === 'items') {
                        renderAllItems();
                    }

                    // Background refresh to fully sync
                    try {
                        await loadAllItemsData();
                        if (app.currentPage === 'items') {
                            renderAllItems();
                        }
                    } catch (e) {}
                    return;
                } catch (err) {
                    if (cell && cell.isConnected) {
                        try { cell.innerHTML = prevContent; } catch (_) {}
                        cell.dataset.originalValue = prevValue;
                    }
                    window.allItemsData[idx] = prevItem;
                    throw err;
                }
            }
        }

        // Default path: update item fields via PUT
        const currentItemData = {
            item_name: row.querySelector('[data-field="item_name"]').dataset.originalValue,
            unit: row.querySelector('[data-field="unit"]').dataset.originalValue,
            category: row.querySelector('[data-field="category"]').dataset.originalValue,
            reorder_level: parseInt(row.querySelector('[data-field="reorder_level"]').dataset.originalValue) || 0
        };
        const updateData = { ...currentItemData };
        switch (field) {
            case 'item_name': updateData.item_name = newValue; break;
            case 'unit': updateData.unit = newValue; break;
            case 'category':
                if (newValue === 'custom') {
                    const customCategory = prompt('Enter custom category name:');
                    if (customCategory && customCategory.trim()) {
                        updateData.category = customCategory.trim();
                    } else {
                        cell.innerHTML = originalContent;
                        return;
                    }
                } else {
                    updateData.category = newValue;
                }
                break;
            case 'current_stock': updateData.current_stock = parseFloat(newValue); break;
            case 'reorder_level': updateData.reorder_level = parseInt(newValue); break;
        }

        if (field === 'category') {
            const categoryValue = updateData.category || newValue;
            cell.innerHTML = `<span class="badge" style="background-color: #E0E7FF; color: #4338CA; font-size: 11px;">${categoryValue || 'Other'}</span>`;
            cell.dataset.originalValue = categoryValue;
        } else {
            cell.innerHTML = newValue;
            cell.dataset.originalValue = newValue;
        }

        if (idx !== -1) {
            const patched = { ...list[idx] };
            if (field === 'reorder_level' || field === 'current_stock') {
                patched[field] = field === 'reorder_level' ? parseInt(newValue) : parseFloat(newValue);
            } else {
                patched[field] = newValue;
            }
            window.allItemsData[idx] = patched;
        }

        try {
            const updatedItem = await api.put(`/items/${itemId}`, updateData);
            if (idx !== -1 && updatedItem) {
                window.allItemsData[idx] = { ...window.allItemsData[idx], ...updatedItem };
            }
            toast.success(`${field.replace('_', ' ').toUpperCase()} updated successfully!`);
        } catch (err) {
            if (cell && cell.isConnected) {
                try { cell.innerHTML = prevContent; } catch (_) {}
                cell.dataset.originalValue = prevValue;
            }
            if (idx !== -1 && prevItem) {
                window.allItemsData[idx] = prevItem;
            }
            throw err;
        }
        
    } catch (error) {
        console.error('Failed to update item:', error);
        toast.error(error.message || 'Failed to update item');
        if (cell && cell.isConnected) {
            try { cell.innerHTML = originalContent; } catch (_) {}
        }
    } finally {
        // no global loading overlay for inline edits
    }
}
function updateItemsPagination(totalItems, perPage) {
    const paginationInfo = document.getElementById('itemsPaginationInfo');
    const paginationButtons = document.getElementById('itemsPaginationButtons');
    if (!paginationInfo || !paginationButtons) return;
    const totalPages = Math.ceil(totalItems / perPage) || 1;
    const startItem = (window.itemsPage - 1) * perPage + 1;
    const endItem = Math.min(window.itemsPage * perPage, totalItems);
    paginationInfo.textContent = `Showing ${startItem}-${endItem} of ${totalItems} items`;
    let buttonsHTML = '';
    if (window.itemsPage > 1) {
        buttonsHTML += `<button onclick="changeItemsPage(${window.itemsPage - 1})" class="btn btn-secondary" style="padding: 8px 12px;">← Previous</button>`;
    }
    buttonsHTML += `<span style="padding: 8px 16px; color: #6B7280;">Page ${window.itemsPage} of ${totalPages}</span>`;
    if (window.itemsPage < totalPages) {
        buttonsHTML += `<button onclick="changeItemsPage(${window.itemsPage + 1})" class="btn btn-secondary" style="padding: 8px 12px;">Next →</button>`;
    }
    paginationButtons.innerHTML = buttonsHTML;
}

function changeItemsPage(newPage) {
    window.itemsPage = newPage;
    renderAllItems();
}
window.changeItemsPage = changeItemsPage;
