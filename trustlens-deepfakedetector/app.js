/**
 * TrustLens - Deepfake Detector
 * A simple web application to detect deepfake media
 * Created by: Augustya Verma
 * Department: CSE, Usha Martin University
 */

// ========================================
// Global Variables and State Management
// ========================================

// Store analysis history in memory (since localStorage is restricted in sandbox)
let analysisHistory = [];

// Current selected file
let currentFile = null;

// ========================================
// DOM Element References
// ========================================

const uploadBox = document.getElementById('uploadBox');
const fileInput = document.getElementById('fileInput');
const filePreview = document.getElementById('filePreview');
const fileName = document.getElementById('fileName');
const previewContent = document.getElementById('previewContent');
const removeFileBtn = document.getElementById('removeFile');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsSection = document.getElementById('resultsSection');
const alertBox = document.getElementById('alertBox');
const navLinks = document.querySelectorAll('.nav-link');
const pages = document.querySelectorAll('.page');

// ========================================
// Event Listeners Setup
// ========================================

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

/**
 * Initialize all event listeners and app state
 */
function initializeApp() {
    // Upload box click handler
    uploadBox.addEventListener('click', () => {
        fileInput.click();
    });

    // File input change handler
    fileInput.addEventListener('change', handleFileSelect);

    // Remove file button
    removeFileBtn.addEventListener('click', clearFile);

    // Analyze button
    analyzeBtn.addEventListener('click', analyzeFile);

    // Navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetPage = link.getAttribute('data-page');
            navigateToPage(targetPage);
        });
    });

    // Clear history button
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', clearHistory);
    }

    // Drag and drop functionality
    setupDragAndDrop();
}

// ========================================
// File Upload Handling
// ========================================

/**
 * Handle file selection from input
 */
function handleFileSelect(event) {
    const file = event.target.files[0];
    
    if (!file) {
        return;
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'video/mp4', 'video/avi', 'video/quicktime'];
    if (!validTypes.includes(file.type)) {
        showAlert('Please upload a valid image (JPG, PNG) or video (MP4, AVI) file', 'error');
        return;
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024; // 50MB in bytes
    if (file.size > maxSize) {
        showAlert('File size exceeds 50MB limit', 'error');
        return;
    }

    currentFile = file;
    displayFilePreview(file);
    analyzeBtn.disabled = false;
}

/**
 * Display preview of selected file
 */
function displayFilePreview(file) {
    // Hide upload box, show preview
    uploadBox.style.display = 'none';
    filePreview.style.display = 'block';
    
    // Display file name
    fileName.textContent = file.name;

    // Create preview based on file type
    const reader = new FileReader();
    
    reader.onload = function(e) {
        previewContent.innerHTML = '';
        
        if (file.type.startsWith('image/')) {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.alt = 'Preview';
            previewContent.appendChild(img);
        } else if (file.type.startsWith('video/')) {
            const video = document.createElement('video');
            video.src = e.target.result;
            video.controls = true;
            previewContent.appendChild(video);
        }
    };
    
    reader.readAsDataURL(file);
}

/**
 * Clear selected file and reset UI
 */
function clearFile() {
    currentFile = null;
    fileInput.value = '';
    uploadBox.style.display = 'block';
    filePreview.style.display = 'none';
    previewContent.innerHTML = '';
    analyzeBtn.disabled = true;
    resultsSection.style.display = 'none';
}

/**
 * Setup drag and drop functionality
 */
function setupDragAndDrop() {
    uploadBox.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadBox.style.borderColor = 'var(--color-primary)';
        uploadBox.style.backgroundColor = 'var(--color-secondary)';
    });

    uploadBox.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadBox.style.borderColor = '';
        uploadBox.style.backgroundColor = '';
    });

    uploadBox.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadBox.style.borderColor = '';
        uploadBox.style.backgroundColor = '';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            handleFileSelect({ target: { files: files } });
        }
    });
}

// ========================================
// Deepfake Detection Simulation
// ========================================

/**
 * Simulate AI-based deepfake detection
 * In a real application, this would call a backend ML model
 * For this student project, we simulate the analysis
 */
function simulateDeepfakeDetection(fileName) {
    return new Promise((resolve) => {
        // Simulate processing time (1.5 to 3 seconds)
        const processingTime = Math.random() * 1500 + 1500;
        
        setTimeout(() => {
            // Randomly determine if file is "Real" or "Fake"
            const isReal = Math.random() > 0.5;
            const result = isReal ? 'Real' : 'Fake';
            
            // Generate confidence score (70% to 99%)
            const confidence = Math.random() * 0.29 + 0.70;
            const confidencePercent = Math.round(confidence * 100);
            
            resolve({
                result: result,
                confidence: confidencePercent,
                fileName: fileName,
                timestamp: new Date().toISOString()
            });
        }, processingTime);
    });
}

/**
 * Analyze the selected file
 */
async function analyzeFile() {
    if (!currentFile) {
        showAlert('Please select a file first', 'error');
        return;
    }

    // Show loading state
    showLoadingState(true);
    resultsSection.style.display = 'none';

    try {
        // Simulate deepfake detection
        const analysisResult = await simulateDeepfakeDetection(currentFile.name);
        
        // Save to history
        saveToHistory(analysisResult);
        
        // Display results
        displayResults(analysisResult);
        
        // Show success message
        showAlert('Analysis completed successfully!', 'success');
        
    } catch (error) {
        showAlert('Error during analysis. Please try again.', 'error');
        console.error('Analysis error:', error);
    } finally {
        showLoadingState(false);
    }
}

/**
 * Display analysis results
 */
function displayResults(result) {
    // Show results section
    resultsSection.style.display = 'block';
    
    // Set result status
    const resultStatus = document.getElementById('resultStatus');
    resultStatus.textContent = result.result;
    resultStatus.className = 'result-value ' + result.result.toLowerCase();
    
    // Set confidence
    const resultConfidence = document.getElementById('resultConfidence');
    resultConfidence.textContent = result.confidence + '%';
    
    // Set file name
    const resultFile = document.getElementById('resultFile');
    resultFile.textContent = result.fileName;
    
    // Update confidence bar
    const confidenceFill = document.getElementById('confidenceFill');
    confidenceFill.style.width = result.confidence + '%';
    confidenceFill.textContent = result.confidence + '%';
    
    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Show/hide loading state on analyze button
 */
function showLoadingState(isLoading) {
    const btnText = analyzeBtn.querySelector('.btn-text');
    const btnLoader = analyzeBtn.querySelector('.btn-loader');
    
    if (isLoading) {
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline';
        analyzeBtn.disabled = true;
    } else {
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
        analyzeBtn.disabled = false;
    }
}

// ========================================
// History Management
// ========================================

/**
 * Save analysis result to history
 */
function saveToHistory(result) {
    // Add to beginning of array (most recent first)
    analysisHistory.unshift({
        id: Date.now(),
        fileName: result.fileName,
        result: result.result,
        confidence: result.confidence,
        timestamp: result.timestamp
    });
    
    // Keep only last 50 records
    if (analysisHistory.length > 50) {
        analysisHistory = analysisHistory.slice(0, 50);
    }
    
    // Update history display if on history page
    updateHistoryDisplay();
}

/**
 * Update history page display
 */
function updateHistoryDisplay() {
    const historyList = document.getElementById('historyList');
    const historyCount = document.getElementById('historyCount');
    
    if (!historyList || !historyCount) return;
    
    // Update count
    historyCount.textContent = analysisHistory.length + ' record' + (analysisHistory.length !== 1 ? 's' : '');
    
    // Clear list
    historyList.innerHTML = '';
    
    // Show empty state if no history
    if (analysisHistory.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <p>No analysis history yet</p>
                <p class="empty-subtext">Upload and analyze files to see results here</p>
            </div>
        `;
        return;
    }
    
    // Display history items
    analysisHistory.forEach(item => {
        const historyItem = createHistoryItem(item);
        historyList.appendChild(historyItem);
    });
}

/**
 * Create history item element
 */
function createHistoryItem(item) {
    const div = document.createElement('div');
    div.className = 'history-item';
    
    const date = new Date(item.timestamp);
    const timeString = date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    div.innerHTML = `
        <div class="history-item-info">
            <div class="history-item-name">${item.fileName}</div>
            <div class="history-item-details">
                <span>📅 ${timeString}</span>
                <span>🎯 ${item.confidence}% confidence</span>
            </div>
        </div>
        <div class="history-item-result ${item.result.toLowerCase()}">
            ${item.result}
        </div>
    `;
    
    return div;
}

/**
 * Clear all history
 */
function clearHistory() {
    if (analysisHistory.length === 0) {
        showAlert('No history to clear', 'error');
        return;
    }
    
    if (confirm('Are you sure you want to clear all analysis history?')) {
        analysisHistory = [];
        updateHistoryDisplay();
        showAlert('History cleared successfully', 'success');
    }
}

// ========================================
// Navigation
// ========================================

/**
 * Navigate to different pages
 */
function navigateToPage(pageName) {
    // Remove active class from all nav links
    navLinks.forEach(link => link.classList.remove('active'));
    
    // Add active class to clicked link
    const activeLink = document.querySelector(`[data-page="${pageName}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // Hide all pages
    pages.forEach(page => page.classList.remove('active'));
    
    // Show target page
    const targetPage = document.getElementById(pageName + '-page');
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Update history display if navigating to history page
    if (pageName === 'history') {
        updateHistoryDisplay();
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ========================================
// UI Utilities
// ========================================

/**
 * Show alert message
 */
function showAlert(message, type = 'success') {
    alertBox.textContent = message;
    alertBox.className = 'alert ' + type;
    alertBox.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        alertBox.style.display = 'none';
    }, 5000);
}

// ========================================
// Console Message
// ========================================

console.log('%c🔍 TrustLens - Deepfake Detector', 'color: #21808d; font-size: 16px; font-weight: bold;');
console.log('%cCreated by Augustya Verma | CSE Dept | Usha Martin University', 'color: #626c71; font-size: 12px;');
console.log('%cThis is a student project demonstrating deepfake detection concepts.', 'color: #626c71; font-size: 12px;');