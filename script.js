// ==========================================
// Minecraft Content Browser - Nexora2.0
// Professional Gaming Platform
// ==========================================

// API Configuration
const MODRINTH_API = 'https://api.modrinth.com/v2/search';
const MODRINTH_VERSIONS_API = 'https://api.modrinth.com/v2/project';
const DEFAULT_LIMIT = 20;

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resultsGrid = document.getElementById('results');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const navItems = document.querySelectorAll('.nav-item[data-type]');

// Modal Elements
const downloadModal = document.getElementById('downloadModal');
const modalClose = document.querySelectorAll('.modal-close');
const modalLoading = document.getElementById('modalLoading');
const modalError = document.getElementById('modalError');
const modalForm = document.getElementById('modalForm');
const mcVersionSelect = document.getElementById('mcVersion');
const loaderSelect = document.getElementById('loader');
const downloadBtn = document.getElementById('downloadBtn');

// Login Modal Elements
const loginModal = document.getElementById('loginModal');
const loginBtn = document.querySelector('.login-btn');
const tabBtns = document.querySelectorAll('.tab-btn');
const loginForms = document.querySelectorAll('.login-form');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

// Mobile Menu
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navMenu = document.querySelector('.nav-menu');

// Dropdown
const dropdown = document.querySelector('.dropdown');
const dropdownToggle = document.querySelector('.dropdown-toggle');
const dropdownMenu = document.querySelector('.dropdown-menu');

// Hero Buttons
const exploreModsBtn = document.getElementById('exploreModsBtn');
const trendingBtn = document.getElementById('trendingBtn');

// State Management
let currentContentType = 'mod';
let currentQuery = '';
let currentProjectSlug = '';
let projectVersions = [];

// ==========================================
// Authentication System (localStorage)
// ==========================================

// Get stored users or initialize empty array
function getUsers() {
    const users = localStorage.getItem('nexora_users');
    return users ? JSON.parse(users) : [];
}

// Save users to localStorage
function saveUsers(users) {
    localStorage.setItem('nexora_users', JSON.stringify(users));
}

// Get current logged-in user
function getCurrentUser() {
    const user = localStorage.getItem('nexora_current_user');
    return user ? JSON.parse(user) : null;
}

// Set current logged-in user
function setCurrentUser(user) {
    localStorage.setItem('nexora_current_user', JSON.stringify(user));
}

// Clear current logged-in user
function clearCurrentUser() {
    localStorage.removeItem('nexora_current_user');
}

// Register new user
function registerUser(username, email, password) {
    const users = getUsers();
    
    // Check if email already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return { success: false, message: 'Email already registered' };
    }
    
    // Check if username already exists
    const existingUsername = users.find(u => u.username === username);
    if (existingUsername) {
        return { success: false, message: 'Username already taken' };
    }
    
    // Add new user
    const newUser = {
        id: Date.now(),
        username: username,
        email: email,
        password: password,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    saveUsers(users);
    
    return { success: true, message: 'Account created successfully!', user: newUser };
}

// Login user
function loginUser(email, password) {
    const users = getUsers();
    
    // Find user by email
    const user = users.find(u => u.email === email);
    
    if (!user) {
        return { success: false, message: 'No account found with this email' };
    }
    
    // Check password
    if (user.password !== password) {
        return { success: false, message: 'Incorrect password' };
    }
    
    // Set current user
    setCurrentUser(user);
    
    return { success: true, message: 'Login successful!', user: user };
}

// Logout user
function logoutUser() {
    clearCurrentUser();
    updateNavbarAuth();
    showNotification('Logged out successfully', 'success');
}

// Update navbar based on auth state
function updateNavbarAuth() {
    const currentUser = getCurrentUser();
    const loginBtn = document.querySelector('.login-btn');
    
    if (!loginBtn) return;
    
    if (currentUser) {
        // User is logged in - show profile/logout
        loginBtn.innerHTML = `
            <div class="user-profile">
                <span class="user-name">👤 ${escapeHtml(currentUser.username)}</span>
                <button class="logout-btn" onclick="logoutUser()">Logout</button>
            </div>
        `;
        loginBtn.classList.add('logged-in');
    } else {
        // User is not logged in - show login button
        loginBtn.innerHTML = 'Login';
        loginBtn.classList.remove('logged-in');
    }
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style based on type
    if (type === 'success') {
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 15px 30px;
            background: linear-gradient(135deg, #2ed573, #7bed9f);
            color: #1a1a2e;
            border: 2px solid #2ed573;
            border-radius: 12px;
            font-weight: 600;
            z-index: 10001;
            animation: slideInRight 0.3s ease;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        `;
    } else if (type === 'error') {
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 15px 30px;
            background: linear-gradient(135deg, #ff4757, #ff6b81);
            color: white;
            border: 2px solid #ff4757;
            border-radius: 12px;
            font-weight: 600;
            z-index: 10001;
            animation: slideInRight 0.3s ease;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        `;
    } else {
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 15px 30px;
            background: linear-gradient(135deg, #00d4ff, #0066ff);
            color: #1a1a2e;
            border: 2px solid #00d4ff;
            border-radius: 12px;
            font-weight: 600;
            z-index: 10001;
            animation: slideInRight 0.3s ease;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        `;
    }
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100px)';
        notification.style.transition = 'all 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ==========================================
// Loading Screen
// ==========================================
window.addEventListener('load', () => {
    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        loadingScreen.classList.add('fade-out');
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 500);
    }, 1500);
});

// ==========================================
// Mobile Menu Toggle
// ==========================================
if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        mobileMenuBtn.classList.toggle('active');
    });
}

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (!navMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
        navMenu.classList.remove('active');
        mobileMenuBtn.classList.remove('active');
    }
});

// ==========================================
// Dropdown Menu
// ==========================================
if (dropdown) {
    dropdown.addEventListener('mouseenter', () => {
        dropdownMenu.classList.add('show');
    });

    dropdown.addEventListener('mouseleave', () => {
        dropdownMenu.classList.remove('show');
    });

    // Mobile dropdown toggle
    dropdownToggle.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            e.preventDefault();
            dropdownMenu.classList.toggle('show');
        }
    });
}

// ==========================================
// Event Listeners
// ==========================================

// Search button click
searchBtn.addEventListener('click', performSearch);

// Enter key in search input
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        performSearch();
    }
});

// Navigation menu items
navItems.forEach(item => {
    item.addEventListener('click', () => {
        navItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        currentContentType = item.dataset.type;
        performSearch();
        
        // Close mobile menu
        if (window.innerWidth <= 768) {
            navMenu.classList.remove('active');
            mobileMenuBtn.classList.remove('active');
        }
    });
});

// Modal close buttons
modalClose.forEach(btn => {
    btn.addEventListener('click', () => {
        downloadModal.classList.add('hidden');
        loginModal.classList.add('hidden');
    });
});

// Close modals when clicking outside
downloadModal.addEventListener('click', (e) => {
    if (e.target === downloadModal) {
        downloadModal.classList.add('hidden');
    }
});

loginModal.addEventListener('click', (e) => {
    if (e.target === loginModal) {
        loginModal.classList.add('hidden');
    }
});

// Download button in modal
downloadBtn.addEventListener('click', handleDownload);

// Close modals with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        downloadModal.classList.add('hidden');
        loginModal.classList.add('hidden');
    }
});

// Login button
if (loginBtn) {
    loginBtn.addEventListener('click', () => {
        loginModal.classList.remove('hidden');
    });
}

// Tab switching in login modal
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        loginForms.forEach(f => f.classList.remove('active'));
        
        btn.classList.add('active');
        const tab = btn.dataset.tab;
        document.getElementById(`${tab}Form`).classList.add('active');
    });
});

// Login form submission
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    // Validate email format
    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    // Validate password length
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }
    
    // Attempt login
    const result = loginUser(email, password);
    
    if (result.success) {
        showNotification(result.message, 'success');
        loginModal.classList.add('hidden');
        loginForm.reset();
        updateNavbarAuth();
    } else {
        showNotification(result.message, 'error');
    }
});

// Signup form submission
signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('signupUsername').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    
    // Validate username
    if (username.length < 3) {
        showNotification('Username must be at least 3 characters', 'error');
        return;
    }
    
    // Validate email format
    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    // Validate password length
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }
    
    // Attempt registration
    const result = registerUser(username, email, password);
    
    if (result.success) {
        showNotification(result.message, 'success');
        // Auto login after signup
        setCurrentUser(result.user);
        loginModal.classList.add('hidden');
        signupForm.reset();
        updateNavbarAuth();
    } else {
        showNotification(result.message, 'error');
    }
});

// Hero buttons
if (exploreModsBtn) {
    exploreModsBtn.addEventListener('click', () => {
        currentContentType = 'mod';
        navItems.forEach(i => i.classList.remove('active'));
        document.querySelector('[data-type="mod"]').classList.add('active');
        performSearch();
    });
}

if (trendingBtn) {
    trendingBtn.addEventListener('click', showTrending);
}

// ==========================================
// Main Search Function
// ==========================================
async function performSearch() {
    currentQuery = searchInput.value.trim() || '';
    
    showLoading();
    hideError();
    clearResults();

    try {
        // Build URL parameters safely
        const params = new URLSearchParams();
        
        // Always add limit
        params.append('limit', DEFAULT_LIMIT);
        
        // Always add index/sort method
        params.append('index', 'relevance');
        
        // Add query parameter (even if empty string)
        params.append('query', currentQuery);
    
        // Add project_type filter using proper facets format
        if (currentContentType) {
            // Correct format: [["project_type:mod"]]
            const facets = JSON.stringify([[`project_type:${currentContentType}`]]);
            params.append('facets', facets);
        }
    
        // Build final URL
        const apiUrl = `${MODRINTH_API}?${params.toString()}`;
        
        // Debug: Log the final API URL
        console.log('🔍 API Request URL:', apiUrl);
        
        // Make API request
        const response = await fetch(apiUrl, {
            headers: {
                'User-Agent': 'KyroxCORE/1.0.0'
            }
        });
    
        // Check if response is OK
        if (!response.ok) {
            throw new Error(`API request failed with status ${response.status}: ${response.statusText}`);
        }
    
        const data = await response.json();
        
        console.log('✅ API Response:', data.hits?.length || 0, 'results');
            
        // Display results (handles empty results automatically)
        displayResults(data.hits || []);
        
    } catch (error) {
        console.error('❌ Search error:', error);
        
        // User-friendly error message
        let errorMessage = 'Failed to load content. ';
        
        if (error.message.includes('400')) {
            errorMessage += 'Invalid request. Please try again.';
        } else if (error.message.includes('429')) {
            errorMessage += 'Too many requests. Please wait a moment.';
        } else if (error.message.includes('500')) {
            errorMessage += 'Server error. Please try again later.';
        } else {
            errorMessage += 'Please check your connection and try again.';
        }
        
        showError(errorMessage);
    } finally {
        hideLoading();
    }
}

// ==========================================
// Trending Function
// ==========================================
async function showTrending() {
    searchInput.value = '';
    currentQuery = '';
    
    showLoading();
    hideError();
    clearResults();

    try {
        const params = new URLSearchParams({
            limit: DEFAULT_LIMIT,
            facets: `[["project_type:${currentContentType}"]]`,
            sort: 'downloads'
        });

        const response = await fetch(`${MODRINTH_API}?${params}`, {
            headers: {
                'User-Agent': 'KyroxCORE/1.0.0'
            }
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();
        displayResults(data.hits);
        
    } catch (error) {
        console.error('Trending error:', error);
        showError(`Failed to load trending content: ${error.message}`);
    } finally {
        hideLoading();
    }
}

// ==========================================
// Display Results
// ==========================================
function displayResults(hits) {
    if (!hits || hits.length === 0) {
        resultsGrid.innerHTML = '<p class="no-results">No results found. Try a different search term.</p>';
        return;
    }

    resultsGrid.innerHTML = hits.map((project, index) => createCard(project, index)).join('');
}

// ==========================================
// Create Card HTML
// ==========================================
function createCard(project, index) {
    return `
        <div class="card" style="animation-delay: ${index * 0.05}s">
            <div class="card-icon">
                <img src="${project.icon_url || 'https://via.placeholder.com/80'}" 
                     alt="${escapeHtml(project.title)}"
                     onerror="this.src='https://via.placeholder.com/80'">
            </div>
            <div class="card-content">
                <h3 class="card-title">${escapeHtml(project.title)}</h3>
                <p class="card-description">${truncateText(project.description, 120)}</p>
                <div class="card-stats">
                    <span class="stat">⬇ ${formatNumber(project.downloads)} downloads</span>
                    <span class="stat">❤ ${formatNumber(project.followers)} followers</span>
                </div>
                <button class="card-btn download-trigger" data-slug="${project.slug}">
                    Download Now 🚀
                </button>
            </div>
        </div>
    `;
}

// Event delegation for download buttons
resultsGrid.addEventListener('click', (e) => {
    const downloadBtn = e.target.closest('.download-trigger');
    if (downloadBtn) {
        const slug = downloadBtn.dataset.slug;
        openDownloadModal(slug);
    }
});

// ==========================================
// Modal Functions
// ==========================================

async function openDownloadModal(slug) {
    currentProjectSlug = slug;
    projectVersions = [];
    
    downloadModal.classList.remove('hidden');
    showModalLoading();
    hideModalError();
    modalForm.classList.add('hidden');
    
    clearDropdowns();
    
    try {
        const response = await fetch(`${MODRINTH_VERSIONS_API}/${slug}/version`, {
            headers: {
                'User-Agent': 'KyroxCORE/1.0.0'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch version data');
        }
        
        projectVersions = await response.json();
        
        if (!projectVersions || projectVersions.length === 0) {
            throw new Error('No versions available for this project');
        }
        
        populateDropdowns(projectVersions);
        
        hideModalLoading();
        modalForm.classList.remove('hidden');
        
    } catch (error) {
        console.error('Error fetching versions:', error);
        hideModalLoading();
        showModalError(error.message);
    }
}

function populateDropdowns(versions) {
    const gameVersionsSet = new Set();
    const loadersSet = new Set();
    
    versions.forEach(version => {
        version.game_versions.forEach(gv => gameVersionsSet.add(gv));
        version.loaders.forEach(loader => loadersSet.add(loader));
    });
    
    const gameVersions = Array.from(gameVersionsSet).sort((a, b) => {
        const aParts = a.split('.').map(Number);
        const bParts = b.split('.').map(Number);
        
        for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
            const aVal = aParts[i] || 0;
            const bVal = bParts[i] || 0;
            if (bVal !== aVal) return bVal - aVal;
        }
        return 0;
    });
    
    const loaders = Array.from(loadersSet).sort();
    
    gameVersions.forEach(version => {
        const option = document.createElement('option');
        option.value = version;
        option.textContent = version;
        mcVersionSelect.appendChild(option);
    });
    
    loaders.forEach(loader => {
        const option = document.createElement('option');
        option.value = loader;
        option.textContent = loader.charAt(0).toUpperCase() + loader.slice(1);
        loaderSelect.appendChild(option);
    });
}

function handleDownload() {
    const selectedMcVersion = mcVersionSelect.value;
    const selectedLoader = loaderSelect.value;
    
    if (!selectedMcVersion || !selectedLoader) {
        showModalError('Please select both Minecraft version and loader');
        return;
    }
    
    hideModalError();
    
    const matchingVersions = projectVersions.filter(version => {
        return version.game_versions.includes(selectedMcVersion) && 
               version.loaders.includes(selectedLoader);
    });
    
    if (matchingVersions.length === 0) {
        showModalError(`No version found for Minecraft ${selectedMcVersion} with ${selectedLoader}`);
        return;
    }
    
    const selectedVersion = matchingVersions[0];
    
    if (!selectedVersion.files || selectedVersion.files.length === 0) {
        showModalError('Download file not available');
        return;
    }
    
    const fileUrl = selectedVersion.files[0].url;
    window.open(fileUrl, '_blank');
    
    setTimeout(() => {
        downloadModal.classList.add('hidden');
    }, 500);
}

function closeModal() {
    downloadModal.classList.add('hidden');
    loginModal.classList.add('hidden');
    clearDropdowns();
    hideModalError();
    modalForm.classList.add('hidden');
}

function clearDropdowns() {
    mcVersionSelect.innerHTML = '<option value="">Select Minecraft Version</option>';
    loaderSelect.innerHTML = '<option value="">Select Loader</option>';
}

function showModalLoading() {
    modalLoading.classList.remove('hidden');
}

function hideModalLoading() {
    modalLoading.classList.add('hidden');
}

function showModalError(message) {
    modalError.textContent = message;
    modalError.classList.remove('hidden');
}

function hideModalError() {
    modalError.classList.add('hidden');
}

// ==========================================
// UI State Management
// ==========================================

function showLoading() {
    loadingEl.classList.remove('hidden');
}

function hideLoading() {
    loadingEl.classList.add('hidden');
}

function showError(message) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
}

function hideError() {
    errorEl.classList.add('hidden');
}

function clearResults() {
    resultsGrid.innerHTML = '';
}

// ==========================================
// Utility Functions
// ==========================================

function truncateText(text, maxLength) {
    if (!text) return 'No description available.';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num ? num.toString() : '0';
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ==========================================
// Initial Load
// ==========================================

// Check if user is already logged in
updateNavbarAuth();

// Load enhanced UI sections
loadFeaturedMod();
loadTrendingMods();
loadRecentUploads();
animateStats();
setupCategoryCards();

// Perform initial search
performSearch();

// ==========================================
// Enhanced UI Functions
// ==========================================

// Animate stats counters
function animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.dataset.target);
                animateCounter(entry.target, target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(stat => observer.observe(stat));
}

function animateCounter(element, target) {
    let current = 0;
    const increment = target / 100;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = formatNumber(Math.floor(current));
    }, 20);
}

// Setup category cards
function setupCategoryCards() {
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const type = card.dataset.type;
            currentContentType = type;
            
            // Update active nav item
            navItems.forEach(item => {
                item.classList.remove('active');
                if (item.dataset.type === type) {
                    item.classList.add('active');
                }
            });
            
            // Scroll to results
            document.querySelector('.results-section').scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
            
            // Perform search
            performSearch();
        });
    });
}

// Load featured mod
async function loadFeaturedMod() {
    try {
        const params = new URLSearchParams({
            limit: '1',
            index: 'follows',
            query: ''
        });
        
        const apiUrl = `${MODRINTH_API}?${params.toString()}`;
        console.log('🔍 Featured Mod API:', apiUrl);
        
        const response = await fetch(apiUrl, {
            headers: { 'User-Agent': 'KyroxCORE/1.0.0' }
        });
        
        if (!response.ok) {
            console.error('Failed to load featured mod:', response.status);
            return;
        }
        
        const data = await response.json();
        if (data.hits && data.hits.length > 0) {
            const mod = data.hits[0];
            
            document.getElementById('featuredIcon').src = mod.icon_url || 'https://via.placeholder.com/200';
            document.getElementById('featuredTitle').textContent = mod.title;
            document.getElementById('featuredDescription').textContent = truncateText(mod.description, 200);
            document.getElementById('featuredDownloads').textContent = formatNumber(mod.downloads);
            document.getElementById('featuredFollowers').textContent = formatNumber(mod.followers);
            
            document.getElementById('featuredDownloadBtn').onclick = () => {
                openDownloadModal(mod.slug);
            };
        }
    } catch (error) {
        console.error('Error loading featured mod:', error);
    }
}

// Load trending mods
async function loadTrendingMods() {
    try {
        const params = new URLSearchParams({
            limit: '10',
            index: 'downloads',
            query: ''
        });
        
        const apiUrl = `${MODRINTH_API}?${params.toString()}`;
        console.log('🔍 Trending Mods API:', apiUrl);
        
        const response = await fetch(apiUrl, {
            headers: { 'User-Agent': 'KyroxCORE/1.0.0' }
        });
        
        if (!response.ok) {
            console.error('Failed to load trending mods:', response.status);
            return;
        }
        
        const data = await response.json();
        const trendingContainer = document.getElementById('trendingMods');
        
        if (data.hits && data.hits.length > 0) {
            trendingContainer.innerHTML = data.hits.map(mod => `
                <div class="trending-card" onclick="openDownloadModal('${mod.slug}')">
                    <div class="card-icon">
                        <img src="${mod.icon_url || 'https://via.placeholder.com/60'}" alt="${escapeHtml(mod.title)}">
                    </div>
                    <h3 class="card-title">${escapeHtml(mod.title)}</h3>
                    <p class="card-description">${truncateText(mod.description, 60)}</p>
                    <div class="card-stats">
                        <span class="stat">⬇ ${formatNumber(mod.downloads)}</span>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading trending mods:', error);
    }
}

// Load recent uploads
async function loadRecentUploads() {
    try {
        const params = new URLSearchParams({
            limit: '6',
            index: 'newest',
            query: ''
        });
        
        const apiUrl = `${MODRINTH_API}?${params.toString()}`;
        console.log('🔍 Recent Uploads API:', apiUrl);
        
        const response = await fetch(apiUrl, {
            headers: { 'User-Agent': 'KyroxCORE/1.0.0' }
        });
        
        if (!response.ok) {
            console.error('Failed to load recent uploads:', response.status);
            return;
        }
        
        const data = await response.json();
        const recentContainer = document.getElementById('recentUploads');
        
        if (data.hits && data.hits.length > 0) {
            recentContainer.innerHTML = data.hits.map((mod, index) => createCard(mod, index)).join('');
        }
    } catch (error) {
        console.error('Error loading recent uploads:', error);
    }
}
