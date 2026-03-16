// Student Marketplace Data
let listings = [];
let currentCategory = 'all';
let filteredListings = listings;

// Location mapping
const locationMap = {
    'main_gate': '🚪 Main Gate',
    'library': '📚 Library',
    'cafeteria': '🍽️ Cafeteria',
    'hostel_a': '🏢 Hostel A',
    'hostel_b': '🏢 Hostel B',
    'hostel_c': '🏢 Hostel C',
    'sports_field': '⚽ Sports Field',
    'students_center': '🏛️ Students\' Center',
    'other': '📍 Other Location'
};

// DOM Elements
const uploadBtn = document.getElementById('uploadBtn');
const uploadModal = document.getElementById('uploadModal');
const itemModal = document.getElementById('itemModal');
const uploadForm = document.getElementById('uploadForm');
const listingsGrid = document.getElementById('listingsGrid');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');
const closeButtons = document.querySelectorAll('.close-btn');
const productImageInput = document.getElementById('productImage');
const imagePreview = document.getElementById('imagePreview');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadListings();
    displayListings(listings);
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Upload Button
    uploadBtn.addEventListener('click', openUploadModal);

    // Close Modals
    closeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('show');
        });
    });

    // Close Modal on Outside Click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('show');
        }
    });

    // Upload Form Submit
    uploadForm.addEventListener('submit', handleUploadSubmit);

    // Image Preview
    productImageInput.addEventListener('change', previewImage);

    // Category Filters
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            filterAndSearch();
        });
    });

    // Search
    searchInput.addEventListener('input', filterAndSearch);
}

// Open Upload Modal
function openUploadModal() {
    uploadModal.classList.add('show');
    uploadForm.reset();
    imagePreview.innerHTML = '';
}

// Preview Image
function previewImage(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            imagePreview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
}

// Handle Upload Submit
function handleUploadSubmit(e) {
    e.preventDefault();

    const studentName = document.getElementById('studentName').value;
    const studentEmail = document.getElementById('studentEmail').value;
    const productTitle = document.getElementById('productTitle').value;
    const category = document.getElementById('category').value;
    const productDescription = document.getElementById('productDescription').value;
    const price = parseFloat(document.getElementById('price').value);
    const location = document.getElementById('location').value;
    const locationDetails = document.getElementById('locationDetails').value;
    const imageFile = productImageInput.files[0];

    if (!imageFile) {
        alert('Please select an image');
        return;
    }

    // Read image as data URL
    const reader = new FileReader();
    reader.onload = (event) => {
        const newListing = {
            id: Date.now(),
            studentName,
            studentEmail,
            productTitle,
            category,
            productDescription,
            price,
            location,
            locationDetails,
            image: event.target.result,
            datePosted: new Date().toLocaleDateString(),
            available: true
        };

        listings.unshift(newListing);
        saveListings();
        displayListings(listings);
        uploadModal.classList.remove('show');
        uploadForm.reset();
        imagePreview.innerHTML = '';
        
        showNotification(`✅ Item "${productTitle}" posted successfully!`);
    };
    reader.readAsDataURL(imageFile);
}

// Display Listings
function displayListings(listingsToDisplay) {
    listingsGrid.innerHTML = '';

    if (listingsToDisplay.length === 0) {
        listingsGrid.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📭</div>
                <p>No items found</p>
                <small>Be the first to post an item!</small>
            </div>
        `;
        return;
    }

    listingsToDisplay.forEach(listing => {
        const listingCard = document.createElement('div');
        listingCard.className = 'listing-card';
        
        const locationDisplay = locationMap[listing.location] || listing.location;

        listingCard.innerHTML = `
            <div class="listing-image">
                <img src="${listing.image}" alt="${listing.productTitle}">
                <div class="listing-category-badge">${listing.category.toUpperCase()}</div>
            </div>
            <div class="listing-info">
                <div class="listing-title">${listing.productTitle}</div>
                <div class="listing-price">Ksh ${listing.price.toLocaleString()}</div>
                <div class="listing-location">📍 ${locationDisplay}</div>
                <div class="listing-seller">👤 ${listing.studentName}</div>
                <div class="listing-description">${listing.productDescription}</div>
                <button class="view-details-btn" onclick="viewItemDetails(${listing.id})">View Details</button>
            </div>
        `;

        listingCard.addEventListener('click', () => viewItemDetails(listing.id));
        listingsGrid.appendChild(listingCard);
    });
}

// Filter and Search
function filterAndSearch() {
    const searchTerm = searchInput.value.toLowerCase();

    filteredListings = listings.filter(listing => {
        const matchesCategory = currentCategory === 'all' || listing.category === currentCategory;
        const matchesSearch = listing.productTitle.toLowerCase().includes(searchTerm) ||
                             listing.productDescription.toLowerCase().includes(searchTerm);
        return matchesCategory && matchesSearch;
    });

    displayListings(filteredListings);
}

// View Item Details
function viewItemDetails(listingId) {
    const listing = listings.find(l => l.id === listingId);
    if (!listing) return;

    const locationDisplay = locationMap[listing.location] || listing.location;
    const fullLocation = listing.locationDetails ? `${locationDisplay} - ${listing.locationDetails}` : locationDisplay;

    const itemDetail = document.getElementById('itemDetail');
    itemDetail.innerHTML = `
        <div class="item-detail-image">
            <img src="${listing.image}" alt="${listing.productTitle}">
        </div>
        <div class="item-detail-info">
            <h2>${listing.productTitle}</h2>
            <div class="item-detail-category">${listing.category.toUpperCase()}</div>
            <div class="item-detail-price">Ksh ${listing.price.toLocaleString()}</div>
            
            <div class="item-detail-specs">
                <strong>📝 Description:</strong>
                <p>${listing.productDescription}</p>
            </div>

            <div class="item-detail-specs">
                <strong>📍 Pickup Location:</strong>
                <p>${fullLocation}</p>
            </div>

            <div class="item-detail-specs">
                <strong>📅 Posted:</strong>
                <p>${listing.datePosted}</p>
            </div>

            <div class="item-detail-seller">
                <h4>Seller Information</h4>
                <div class="seller-info">
                    <strong>👤 Name:</strong> ${listing.studentName}
                </div>
                <div class="seller-info">
                    <strong>📧 Contact:</strong> <a href="mailto:${listing.studentEmail}" style="color: #2a5298;">${listing.studentEmail}</a>
                </div>
            </div>

            <button class="contact-seller-btn" onclick="contactSeller('${listing.studentEmail}', '${listing.productTitle}')">📞 Contact Seller</button>
        </div>
    `;

    itemModal.classList.add('show');
}

// Contact Seller
function contactSeller(email, productTitle) {
    const subject = `Interest in: ${productTitle}`;
    const body = `Hi,\n\nI'm interested in your item: ${productTitle}\n\nPlease let me know the details.\n\nThank you!`;
    
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Show Notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background-color: #2a5298;
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        z-index: 2000;
        animation: slideInRight 0.3s ease-in-out;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;

    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);

    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease-in-out reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Local Storage Functions
function saveListings() {
    localStorage.setItem('pwaniMarketplaceListings', JSON.stringify(listings));
}

function loadListings() {
    const savedListings = localStorage.getItem('pwaniMarketplaceListings');
    if (savedListings) {
        listings = JSON.parse(savedListings);
    } else {
        // Load sample listings
        listings = getSampleListings();
    }
}

// Generate Sample Listings with Data URLs (emoji-based placeholders)
function getSampleListings() {
    return [
        {
            id: 1,
            studentName: 'John Mwangi',
            studentEmail: 'john.mwangi@pwani.ac.ke',
            productTitle: 'Introduction to Calculus Textbook',
            category: 'textbooks',
            productDescription: 'Used but in good condition. Includes lecture notes and solutions. Great for first-year students.',
            price: 2500,
            location: 'library',
            locationDetails: 'Near the entrance',
            image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23e8d5c4" width="400" height="300"/%3E%3Ctext x="200" y="100" font-size="80" text-anchor="middle" fill="%238b4513"%3E📖%3C/text%3E%3Ctext x="200" y="200" font-size="20" text-anchor="middle" fill="%23666"%3ECalculus%3C/text%3E%3C/svg%3E',
            datePosted: new Date().toLocaleDateString(),
            available: true
        },
        {
            id: 2,
            studentName: 'Alice Kipchoge',
            studentEmail: 'alice.kipchoge@pwani.ac.ke',
            productTitle: 'iPhone 11 (128GB) - Black',
            category: 'electronics',
            productDescription: 'Excellent condition, original charger included, no scratches. Selling as upgrading to iPhone 13.',
            price: 35000,
            location: 'cafeteria',
            locationDetails: '',
            image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23222" width="400" height="300"/%3E%3Ctext x="200" y="150" font-size="80" text-anchor="middle" fill="%23fff"%3E📱%3C/text%3E%3C/svg%3E',
            datePosted: new Date(Date.now() - 86400000).toLocaleDateString(),
            available: true
        },
        {
            id: 3,
            studentName: 'Peter Ochieng',
            studentEmail: 'peter.ochieng@pwani.ac.ke',
            productTitle: 'Laptop-Friendly Desk (Foldable)',
            category: 'accommodation',
            productDescription: 'Portable study desk, perfect for hostel rooms. Adjustable height, lightweight, easy to carry.',
            price: 5000,
            location: 'hostel_a',
            locationDetails: 'Room 205 or meet at main gate',
            image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23daa520" width="400" height="300"/%3E%3Ctext x="200" y="150" font-size="80" text-anchor="middle" fill="%23654321"%3E🪑%3C/text%3E%3C/svg%3E',
            datePosted: new Date(Date.now() - 172800000).toLocaleDateString(),
            available: true
        },
        {
            id: 4,
            studentName: 'Grace Njoroge',
            studentEmail: 'grace.njoroge@pwani.ac.ke',
            productTitle: 'Designer Handbag - Original',
            category: 'clothing',
            productDescription: 'Authentic designer bag, purchased abroad. Very minimal use. Brown leather.',
            price: 8000,
            location: 'students_center',
            locationDetails: '',
            image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%238b4513" width="400" height="300"/%3E%3Ctext x="200" y="150" font-size="80" text-anchor="middle" fill="%23d2b48c"%3E👜%3C/text%3E%3C/svg%3E',
            datePosted: new Date(Date.now() - 259200000).toLocaleDateString(),
            available: true
        },
        {
            id: 5,
            studentName: 'David Kiplagat',
            studentEmail: 'david.kiplagat@pwani.ac.ke',
            productTitle: 'Data Structures & Algorithms Book',
            category: 'textbooks',
            productDescription: 'Essential programming reference. Used by CS majors. Clean, highlighted sections.',
            price: 1800,
            location: 'library',
            locationDetails: 'Near computer labs',
            image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23008080" width="400" height="300"/%3E%3Ctext x="200" y="150" font-size="80" text-anchor="middle" fill="%23fff"%3E💻%3C/text%3E%3C/svg%3E',
            datePosted: new Date(Date.now() - 345600000).toLocaleDateString(),
            available: true
        },
        {
            id: 6,
            studentName: 'Zainab Hassan',
            studentEmail: 'zainab.hassan@pwani.ac.ke',
            productTitle: 'Sony Headphones (Wireless)',
            category: 'electronics',
            productDescription: 'Great sound quality, 30-hour battery life. Minimal wear. Includes all accessories.',
            price: 6500,
            location: 'sports_field',
            locationDetails: 'Near the gate entrance',
            image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23000" width="400" height="300"/%3E%3Ctext x="200" y="150" font-size="80" text-anchor="middle" fill="%23fff"%3E🎧%3C/text%3E%3C/svg%3E',
            datePosted: new Date().toLocaleDateString(),
            available: true
        }
    ];
}