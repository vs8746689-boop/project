// ==========================================
// FIREBASE CONFIGURATION
// ==========================================
// Replace these values with your own Firebase project credentials

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFirestore, collection, query, orderBy, onSnapshot } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Your Firebase configuration object
// IMPORTANT: Replace these values with your actual Firebase config
// (Same config as in script.js)
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ==========================================
// DOM ELEMENTS
// ==========================================
const feedbackContainer = document.getElementById('feedbackContainer');
const loading = document.getElementById('loading');
const emptyState = document.getElementById('emptyState');
const statsContainer = document.getElementById('statsContainer');
const totalCountElement = document.getElementById('totalCount');
const avgRatingElement = document.getElementById('avgRating');

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

/**
 * Formats a Firebase timestamp to readable date/time
 * @param {object} timestamp - Firebase timestamp object
 * @returns {string} - Formatted date string
 */
function formatDate(timestamp) {
    if (!timestamp) return 'N/A';
    
    const date = timestamp.toDate();
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    
    return date.toLocaleDateString('en-US', options);
}

/**
 * Generates star rating HTML
 * @param {number} rating - Rating value (1-5)
 * @returns {string} - HTML string for stars
 */
function generateStars(rating) {
    let starsHTML = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            starsHTML += '<span class="star">★</span>';
        } else {
            starsHTML += '<span class="star empty">★</span>';
        }
    }
    return starsHTML;
}

/**
 * Calculates the relative time from now
 * @param {object} timestamp - Firebase timestamp object
 * @returns {string} - Relative time string (e.g., "2 hours ago")
 */
function getRelativeTime(timestamp) {
    if (!timestamp) return '';
    
    const now = new Date();
    const date = timestamp.toDate();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    
    return formatDate(timestamp);
}

// ==========================================
// CREATE FEEDBACK CARD
// ==========================================

/**
 * Creates HTML for a single feedback card
 * @param {object} feedbackData - Feedback document data
 * @param {string} docId - Document ID
 * @returns {string} - HTML string for the feedback card
 */
function createFeedbackCard(feedbackData, docId) {
    const { name, email, subject, rating, message, timestamp } = feedbackData;
    
    return `
        <div class="feedback-card" data-id="${docId}">
            <div class="feedback-header">
                <div class="feedback-info">
                    <h3>${name}</h3>
                    <p class="feedback-email">${email}</p>
                </div>
                <div class="feedback-rating">
                    ${generateStars(rating)}
                </div>
            </div>
            
            <div class="feedback-subject">
                📚 ${subject}
            </div>
            
            <div class="feedback-message">
                ${message}
            </div>
            
            <div class="feedback-footer">
                <span>📅 ${formatDate(timestamp)}</span>
                <span>${getRelativeTime(timestamp)}</span>
            </div>
        </div>
    `;
}

// ==========================================
// LOAD AND DISPLAY FEEDBACK
// ==========================================

/**
 * Loads all feedback from Firestore and displays it
 * Uses real-time listener to automatically update when new feedback is added
 */
function loadFeedback() {
    // Create query to get all feedback, ordered by timestamp (newest first)
    const feedbackQuery = query(
        collection(db, 'feedback'),
        orderBy('timestamp', 'desc')
    );
    
    // Set up real-time listener
    onSnapshot(feedbackQuery, (querySnapshot) => {
        // Hide loading spinner
        loading.style.display = 'none';
        
        // Check if there's any feedback
        if (querySnapshot.empty) {
            feedbackContainer.innerHTML = '';
            emptyState.style.display = 'block';
            statsContainer.style.display = 'none';
            return;
        }
        
        // Clear container
        feedbackContainer.innerHTML = '';
        emptyState.style.display = 'none';
        statsContainer.style.display = 'grid';
        
        // Variables for statistics
        let totalRating = 0;
        let feedbackCount = 0;
        
        // Loop through each document and create card
        querySnapshot.forEach((doc) => {
            const feedbackData = doc.data();
            const card = createFeedbackCard(feedbackData, doc.id);
            feedbackContainer.innerHTML += card;
            
            // Update statistics
            totalRating += feedbackData.rating;
            feedbackCount++;
        });
        
        // Update statistics display
        totalCountElement.textContent = feedbackCount;
        const avgRating = (totalRating / feedbackCount).toFixed(1);
        avgRatingElement.textContent = `${avgRating} ⭐`;
        
        console.log(`Loaded ${feedbackCount} feedback entries`);
        
    }, (error) => {
        console.error('Error loading feedback:', error);
        loading.style.display = 'none';
        feedbackContainer.innerHTML = `
            <div class="empty-state">
                <h3>Error Loading Feedback</h3>
                <p>${error.message}</p>
            </div>
        `;
    });
}

// ==========================================
// INITIALIZE
// ==========================================

// Load feedback when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('Admin page initialized');
    loadFeedback();
});
