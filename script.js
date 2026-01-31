// ==========================================
// FIREBASE CONFIGURATION
// ==========================================
// Replace these values with your own Firebase project credentials
// You can find these in Firebase Console > Project Settings > Your apps

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFirestore, collection, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Your Firebase configuration object
// IMPORTANT: Replace these values with your actual Firebase config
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
const feedbackForm = document.getElementById('feedbackForm');
const successMessage = document.getElementById('successMessage');
const submitBtn = document.getElementById('submitBtn');
const messageTextarea = document.getElementById('message');
const charCount = document.getElementById('charCount');
const ratingText = document.getElementById('ratingText');
const stars = document.querySelectorAll('.star');

let selectedRating = 0;

// ==========================================
// STAR RATING FUNCTIONALITY
// ==========================================

/**
 * Updates the visual state of stars based on rating
 * @param {number} rating - Rating value (1-5)
 */
function updateStars(rating) {
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

/**
 * Updates the rating text display
 * @param {number} rating - Rating value (1-5)
 */
function updateRatingText(rating) {
    const ratingLabels = {
        1: 'Poor',
        2: 'Fair',
        3: 'Good',
        4: 'Very Good',
        5: 'Excellent'
    };
    
    if (rating > 0) {
        ratingText.textContent = `${rating} star${rating > 1 ? 's' : ''} - ${ratingLabels[rating]}`;
        ratingText.style.color = '#f59e0b';
    } else {
        ratingText.textContent = 'Please select a rating';
        ratingText.style.color = '#6b7280';
    }
}

// Event listeners for star rating
stars.forEach(star => {
    // Click event - select rating
    star.addEventListener('click', () => {
        selectedRating = parseInt(star.getAttribute('data-rating'));
        document.getElementById('rating').value = selectedRating;
        updateStars(selectedRating);
        updateRatingText(selectedRating);
    });

    // Hover event - preview rating
    star.addEventListener('mouseenter', () => {
        const hoverRating = parseInt(star.getAttribute('data-rating'));
        updateStars(hoverRating);
    });
});

// Reset stars to selected rating when mouse leaves
document.getElementById('starRating').addEventListener('mouseleave', () => {
    updateStars(selectedRating);
});

// ==========================================
// CHARACTER COUNT FOR TEXTAREA
// ==========================================

messageTextarea.addEventListener('input', () => {
    const currentLength = messageTextarea.value.length;
    const maxLength = 500;
    
    charCount.textContent = `${currentLength} / ${maxLength} characters`;
    
    // Prevent exceeding max length
    if (currentLength > maxLength) {
        messageTextarea.value = messageTextarea.value.substring(0, maxLength);
        charCount.textContent = `${maxLength} / ${maxLength} characters`;
    }
});

// ==========================================
// FORM VALIDATION
// ==========================================

/**
 * Validates email format
 * @param {string} email - Email address to validate
 * @returns {boolean} - True if valid, false otherwise
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validates the entire form
 * @returns {object} - {isValid: boolean, errors: array}
 */
function validateForm() {
    const errors = [];
    
    const name = document.getElementById('studentName').value.trim();
    const email = document.getElementById('email').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const rating = document.getElementById('rating').value;
    const message = document.getElementById('message').value.trim();
    
    if (!name) {
        errors.push('Student name is required');
    }
    
    if (!email) {
        errors.push('Email is required');
    } else if (!isValidEmail(email)) {
        errors.push('Please enter a valid email address');
    }
    
    if (!subject) {
        errors.push('Subject/Course name is required');
    }
    
    if (!rating || rating < 1 || rating > 5) {
        errors.push('Please select a rating (1-5 stars)');
    }
    
    if (!message) {
        errors.push('Feedback message is required');
    } else if (message.length < 10) {
        errors.push('Feedback message must be at least 10 characters');
    }
    
    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

// ==========================================
// FORM SUBMISSION
// ==========================================

/**
 * Handles form submission and saves data to Firebase
 * @param {Event} e - Form submit event
 */
feedbackForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Validate form
    const validation = validateForm();
    
    if (!validation.isValid) {
        alert('Please fix the following errors:\n\n' + validation.errors.join('\n'));
        return;
    }
    
    // Disable submit button to prevent double submission
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    
    try {
        // Collect form data
        const feedbackData = {
            name: document.getElementById('studentName').value.trim(),
            email: document.getElementById('email').value.trim(),
            subject: document.getElementById('subject').value.trim(),
            rating: parseInt(document.getElementById('rating').value),
            message: document.getElementById('message').value.trim(),
            timestamp: serverTimestamp() // Firebase server timestamp
        };
        
        // Add document to Firestore 'feedback' collection
        const docRef = await addDoc(collection(db, 'feedback'), feedbackData);
        
        console.log('Feedback submitted successfully with ID:', docRef.id);
        
        // Hide form and show success message
        feedbackForm.style.display = 'none';
        successMessage.classList.add('show');
        
        // Reset form after 3 seconds and show it again
        setTimeout(() => {
            feedbackForm.reset();
            selectedRating = 0;
            updateStars(0);
            updateRatingText(0);
            charCount.textContent = '0 / 500 characters';
            
            feedbackForm.style.display = 'block';
            successMessage.classList.remove('show');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Feedback';
        }, 3000);
        
    } catch (error) {
        console.error('Error submitting feedback:', error);
        alert('Error submitting feedback. Please try again.\n\nError: ' + error.message);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Feedback';
    }
});

// ==========================================
// INITIALIZE
// ==========================================
console.log('Student Feedback System initialized successfully!');
