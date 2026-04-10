/* ==========================================
   Dashboard Functionality - Nexora2.0
   Filters, pagination, sorting & view modes
   ========================================== */

// ==========================================
// State Management
// ==========================================
let currentPage = 1;
const ITEMS_PER_PAGE = 20;
let currentView = 'grid'; // 'grid' or 'list'
let allMods = [];
let filteredMods = [];

// Active filters
let activeFilters = {
    versions: ['1.20.1'],
    loaders: ['fabric', 'forge'],
    categories: [],
    environments: ['client', 'server'],
    sort: 'relevance'
};

// ==========================================
// Filter Sidebar Functionality
// ==========================================

// Collapsible filter sections
function setupCollapsibleFilters() {
    const filterHeaders = document.querySelectorAll('.filter-header');
    
    filterHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const section = header.parentElement;
            section.classList.toggle('collapsed');
        });
    });
}

// Mobile sidebar toggle
function setupMobileSidebar() {
    const mobileFilterBtn = document.getElementById('mobileFilterBtn');
    const closeSidebar = document.getElementById('closeSidebar');
    const sidebar = document.getElementById('filterSidebar');
    const overlay = document.getElementById('sidebarOverlay');

    function openSidebar() {
        sidebar.classList.add('open');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeSidebarFn() {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (mobileFilterBtn) {
        mobileFilterBtn.addEventListener('click', openSidebar);
    }

    if (closeSidebar) {
        closeSidebar.addEventListener('click', closeSidebarFn);
    }

    if (overlay) {
        overlay.addEventListener('click', closeSidebarFn);
    }
}

// Filter search functionality
function setupFilterSearch() {
    const versionSearch = document.getElementById('versionSearch');
    if (!versionSearch) return;

    versionSearch.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const options = document.querySelectorAll('#versionOptions .filter-option');
        
        options.forEach(option => {
            const text = option.textContent.toLowerCase();
            option.style.display = text.includes(searchTerm) ? 'flex' : 'none';
        });
    });
}

// Show more versions
function setupShowMoreVersions() {
    const showMoreBtn = document.getElementById('showMoreVersions');
    const versionOptions = document.getElementById('versionOptions');
    
    if (!showMoreBtn || !versionOptions) return;

    // Initially hide older versions
    const allOptions = versionOptions.querySelectorAll('.filter-option');
    allOptions.forEach((option, index) => {
        if (index >= 8) {
            option.style.display = 'none';
        }
    });

    showMoreBtn.addEventListener('click', () => {
        allOptions.forEach(option => {
            option.style.display = 'flex';
        });
        showMoreBtn.style.display = 'none';
    });
}

// ==========================================
// Filter Change Handlers
// ==========================================
function setupFilterListeners() {
    // Version checkboxes
    document.querySelectorAll('#versionOptions input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const value = e.target.value;
            if (e.target.checked) {
                if (!activeFilters.versions.includes(value)) {
                    activeFilters.versions.push(value);
                }
            } else {
                activeFilters.versions = activeFilters.versions.filter(v => v !== value);
            }
            applyFilters();
        });
    });

    // Loader checkboxes
    document.querySelectorAll('#loaderFilter input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const value = e.target.value;
            if (e.target.checked) {
                if (!activeFilters.loaders.includes(value)) {
                    activeFilters.loaders.push(value);
                }
            } else {
                activeFilters.loaders = activeFilters.loaders.filter(l => l !== value);
            }
            applyFilters();
        });
    });

    // Category checkboxes
    document.querySelectorAll('#categoryFilter input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const value = e.target.value;
            if (e.target.checked) {
                if (!activeFilters.categories.includes(value)) {
                    activeFilters.categories.push(value);
                }
            } else {
                activeFilters.categories = activeFilters.categories.filter(c => c !== value);
            }
            applyFilters();
        });
    });

    // Environment checkboxes
    document.querySelectorAll('#environmentFilter input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const value = e.target.value;
            if (e.target.checked) {
                if (!activeFilters.environments.includes(value)) {
                    activeFilters.environments.push(value);
                }
            } else {
                activeFilters.environments = activeFilters.environments.filter(env => env !== value);
            }
            applyFilters();
        });
    });

    // Sort radio buttons
    document.querySelectorAll('#sortFilter input[type="radio"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            activeFilters.sort = e.target.value;
            applyFilters();
        });
    });

    // Clear filters button
    const clearFiltersBtn = document.getElementById('clearFilters');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearAllFilters);
    }
}

// Clear all filters
function clearAllFilters() {
    // Reset active filters
    activeFilters = {
        versions: [],
        loaders: [],
        categories: [],
        environments: [],
        sort: 'relevance'
    };

    // Uncheck all checkboxes
    document.querySelectorAll('.filter-sidebar input[type="checkbox"]').forEach(cb => {
        cb.checked = false;
    });

    // Reset sort to relevance
    const relevanceRadio = document.querySelector('#sortFilter input[value="relevance"]');
    if (relevanceRadio) {
        relevanceRadio.checked = true;
    }

    applyFilters();
    showNotification('All filters cleared', 'info');
}

// ==========================================
// Filter Application
// ==========================================
function applyFilters() {
    // Start with all mods
    filteredMods = [...allMods];

    // Apply version filter (if any selected)
    if (activeFilters.versions.length > 0) {
        filteredMods = filteredMods.filter(mod => {
            // Check if mod supports any of the selected versions
            return mod.game_versions && mod.game_versions.some(v => 
                activeFilters.versions.includes(v)
            );
        });
    }

    // Apply loader filter (if any selected)
    if (activeFilters.loaders.length > 0) {
        filteredMods = filteredMods.filter(mod => {
            // Check mod loaders (simplified - would need version data)
            return true; // Placeholder - actual implementation needs version endpoint
        });
    }

    // Apply sorting
    sortMods();

    // Reset to page 1
    currentPage = 1;

    // Render results
    renderResults();
    updatePagination();
    updateResultsCount();
}

// Sort mods
function sortMods() {
    switch (activeFilters.sort) {
        case 'downloads':
            filteredMods.sort((a, b) => b.downloads - a.downloads);
            break;
        case 'newest':
            filteredMods.sort((a, b) => new Date(b.date_created) - new Date(a.date_created));
            break;
        case 'updated':
            filteredMods.sort((a, b) => new Date(b.date_modified) - new Date(a.date_modified));
            break;
        case 'follows':
            filteredMods.sort((a, b) => b.followers - a.followers);
            break;
        default: // relevance
            break;
    }
}

// ==========================================
// View Mode Toggle
// ==========================================
function setupViewToggle() {
    const gridViewBtn = document.getElementById('gridViewBtn');
    const listViewBtn = document.getElementById('listViewBtn');
    const resultsContainer = document.getElementById('results');

    if (gridViewBtn) {
        gridViewBtn.addEventListener('click', () => {
            currentView = 'grid';
            resultsContainer.className = 'results-grid grid-view';
            gridViewBtn.classList.add('active');
            listViewBtn.classList.remove('active');
            renderResults();
        });
    }

    if (listViewBtn) {
        listViewBtn.addEventListener('click', () => {
            currentView = 'list';
            resultsContainer.className = 'results-grid list-view';
            listViewBtn.classList.add('active');
            gridViewBtn.classList.remove('active');
            renderResults();
        });
    }
}

// ==========================================
// Pagination System
// ==========================================
function setupPagination() {
    const prevPage = document.getElementById('prevPage');
    const nextPage = document.getElementById('nextPage');

    if (prevPage) {
        prevPage.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderResults();
                updatePagination();
                scrollToResults();
            }
        });
    }

    if (nextPage) {
        nextPage.addEventListener('click', () => {
            const totalPages = Math.ceil(filteredMods.length / ITEMS_PER_PAGE);
            if (currentPage < totalPages) {
                currentPage++;
                renderResults();
                updatePagination();
                scrollToResults();
            }
        });
    }
}

function updatePagination() {
    const totalPages = Math.ceil(filteredMods.length / ITEMS_PER_PAGE);
    const pageNumbers = document.getElementById('pageNumbers');
    const prevPage = document.getElementById('prevPage');
    const nextPage = document.getElementById('nextPage');

    if (!pageNumbers) return;

    // Update prev/next buttons
    if (prevPage) {
        prevPage.disabled = currentPage === 1;
    }
    if (nextPage) {
        nextPage.disabled = currentPage === totalPages || totalPages === 0;
    }

    // Generate page numbers
    let pagesHTML = '';
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        pagesHTML += `<button class="page-number ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }

    pageNumbers.innerHTML = pagesHTML;

    // Add click handlers to page numbers
    pageNumbers.querySelectorAll('.page-number').forEach(btn => {
        btn.addEventListener('click', (e) => {
            currentPage = parseInt(e.target.dataset.page);
            renderResults();
            updatePagination();
            scrollToResults();
        });
    });
}

function scrollToResults() {
    const resultsSection = document.querySelector('.dashboard-section');
    if (resultsSection) {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function updateResultsCount() {
    const resultsCount = document.getElementById('resultsCount');
    if (resultsCount) {
        const start = (currentPage - 1) * ITEMS_PER_PAGE + 1;
        const end = Math.min(currentPage * ITEMS_PER_PAGE, filteredMods.length);
        resultsCount.textContent = `Showing ${start}-${end} of ${filteredMods.length} results`;
    }
}

// ==========================================
// Enhanced Card Rendering
// ==========================================
function renderResults() {
    const resultsContainer = document.getElementById('results');
    if (!resultsContainer) return;

    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    const pageMods = filteredMods.slice(start, end);

    if (pageMods.length === 0) {
        if (allMods.length === 0) {
            resultsContainer.innerHTML = '<div class="no-results">🔍 No results found. Try a different search or category.</div>';
        } else {
            resultsContainer.innerHTML = '<div class="no-results">🔍 No results match your filters. Try adjusting your criteria.</div>';
        }
        return;
    }

    resultsContainer.innerHTML = pageMods.map((mod, index) => createAdvancedCard(mod, index)).join('');
    
    // Add click handlers for download buttons
    resultsContainer.querySelectorAll('.mod-download-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const slug = btn.dataset.slug;
            openDownloadModal(slug);
        });
    });

    // Add click handlers for tags
    resultsContainer.querySelectorAll('.tag').forEach(tag => {
        tag.addEventListener('click', (e) => {
            e.stopPropagation();
            applyTagFilter(tag.dataset.type, tag.dataset.value);
        });
    });
}

function createAdvancedCard(mod, index) {
    const iconUrl = mod.icon_url || 'https://via.placeholder.com/64';
    const title = escapeHtml(mod.title);
    const author = mod.author || 'Unknown';
    const description = truncateText(mod.description || 'No description available', 120);
    const downloads = formatNumber(mod.downloads || 0);
    const followers = formatNumber(mod.followers || 0);
    const updated = timeAgo(mod.date_modified);
    const gameVersions = mod.game_versions ? mod.game_versions.slice(0, 3).join(', ') : '';

    // Create tags
    const tags = [];
    
    // Loader tags
    if (mod.loaders && mod.loaders.length > 0) {
        mod.loaders.forEach(loader => {
            tags.push(`<span class="tag loader" data-type="loader" data-value="${loader}">${loader}</span>`);
        });
    }

    // Environment tags
    if (mod.client_side && mod.server_side) {
        tags.push(`<span class="tag environment" data-type="environment" data-value="both">Client & Server</span>`);
    } else if (mod.client_side) {
        tags.push(`<span class="tag environment" data-type="environment" data-value="client">Client</span>`);
    } else if (mod.server_side) {
        tags.push(`<span class="tag environment" data-type="environment" data-value="server">Server</span>`);
    }

    // Category tag
    if (mod.categories && mod.categories.length > 0) {
        const category = mod.categories[0];
        tags.push(`<span class="tag" data-type="category" data-value="${category}">${category}</span>`);
    }

    return `
        <div class="mod-card animate-on-scroll" onclick="openDownloadModal('${mod.slug}')" style="animation-delay: ${index * 0.05}s">
            <div class="mod-card-header">
                <img src="${iconUrl}" alt="${title}" class="mod-card-icon">
                <div class="mod-card-info">
                    <h3 class="mod-card-title">${title}</h3>
                    <p class="mod-card-author">by ${author}</p>
                </div>
            </div>
            <div class="mod-card-content">
                <p class="mod-card-description">${description}</p>
                <div class="mod-card-tags">
                    ${tags.join('')}
                    ${gameVersions ? `<span class="tag">${gameVersions}</span>` : ''}
                </div>
                <div class="mod-card-stats">
                    <span class="mod-stat">
                        <span class="mod-stat-icon">⬇</span>
                        ${downloads}
                    </span>
                    <span class="mod-stat">
                        <span class="mod-stat-icon">❤</span>
                        ${followers}
                    </span>
                </div>
            </div>
            <div class="mod-card-footer">
                <span class="mod-card-updated">Updated ${updated}</span>
                <button class="mod-download-btn" data-slug="${mod.slug}">Download Now</button>
            </div>
        </div>
    `;
}

// ==========================================
// Tag Filtering
// ==========================================
function applyTagFilter(type, value) {
    switch (type) {
        case 'loader':
            if (!activeFilters.loaders.includes(value)) {
                activeFilters.loaders.push(value);
                // Update checkbox
                const checkbox = document.querySelector(`#loaderFilter input[value="${value}"]`);
                if (checkbox) checkbox.checked = true;
            }
            break;
        case 'category':
            if (!activeFilters.categories.includes(value)) {
                activeFilters.categories.push(value);
                const checkbox = document.querySelector(`#categoryFilter input[value="${value}"]`);
                if (checkbox) checkbox.checked = true;
            }
            break;
        case 'environment':
            if (!activeFilters.environments.includes(value)) {
                activeFilters.environments.push(value);
                const checkbox = document.querySelector(`#environmentFilter input[value="${value}"]`);
                if (checkbox) checkbox.checked = true;
            }
            break;
    }
    applyFilters();
}

// ==========================================
// Time Ago Helper
// ==========================================
function timeAgo(dateString) {
    if (!dateString) return 'Unknown';
    
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;
    if (seconds < 31536000) return `${Math.floor(seconds / 2592000)}mo ago`;
    return `${Math.floor(seconds / 31536000)}y ago`;
}

// ==========================================
// Initialize Dashboard
// ==========================================
function initDashboard() {
    setupCollapsibleFilters();
    setupMobileSidebar();
    setupFilterSearch();
    setupShowMoreVersions();
    setupFilterListeners();
    setupViewToggle();
    setupPagination();
}

// Run initialization
setTimeout(initDashboard, 100);

// ==========================================
// Override performSearch to use dashboard
// ==========================================
const originalPerformSearch = window.performSearch;

if (originalPerformSearch) {
    window.performSearch = async function() {
        const currentQuery = document.getElementById('searchInput')?.value.trim() || '';
        showLoading();
        hideError();

        try {
            // Build URL parameters safely
            const params = new URLSearchParams();
            
            // Always add required parameters
            params.append('limit', '100');
            params.append('index', 'relevance');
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
            console.log('🔍 Dashboard API Request URL:', apiUrl);

            // Make API request
            const response = await fetch(apiUrl, {
                headers: { 'User-Agent': 'KyroxCORE/1.0.0' }
            });

            // Check if response is OK
            if (!response.ok) {
                throw new Error(`API request failed with status ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            allMods = data.hits || [];
            filteredMods = [...allMods];
            
            console.log('✅ Dashboard API Response:', allMods.length, 'results');
            
            // Check if results exist
            if (allMods.length === 0) {
                filteredMods = [];
            }
            
            // Apply current filters
            applyFilters();
        } catch (error) {
            console.error('❌ Dashboard search error:', error);
            
            // User-friendly error message
            let errorMessage = 'Failed to load content. ';
            
            if (error.message.includes('400')) {
                errorMessage += 'Invalid request. Please try again.';
            } else if (error.message.includes('429')) {
                errorMessage += 'Too many requests. Please wait a moment.';
            } else {
                errorMessage += 'Please check your connection and try again.';
            }
            
            showError(errorMessage);
        } finally {
            hideLoading();
        }
    };
}
