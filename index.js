let images = [];
        let folders = [];
        let currentView = 'home'; // 'home' or folder name
        let currentImageIndex = 0;

        // DOM elements
        const uploadArea = document.getElementById('upload-area');
        const addButton = document.getElementById('add-button');
        const folderButton = document.getElementById('folder-button');
        const fileInput = document.getElementById('file-input');
        const gallery = document.getElementById('gallery');
        const foldersGrid = document.getElementById('folders-grid');
        const breadcrumb = document.getElementById('breadcrumb');
        const folderModal = document.getElementById('folder-modal');
        const folderNameInput = document.getElementById('folder-name-input');
        const createFolderBtn = document.getElementById('create-folder-btn');
        const cancelFolderBtn = document.getElementById('cancel-folder-btn');
        const lightbox = document.getElementById('lightbox');
        const lightboxImg = document.getElementById('lightbox-img');
        const closeBtn = document.getElementById('close-btn');
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');

        // File upload handlers
        uploadArea.addEventListener('click', () => fileInput.click());
        addButton.addEventListener('click', () => fileInput.click());
        folderButton.addEventListener('click', openFolderModal);
        fileInput.addEventListener('change', handleFileSelect);

        // Folder modal handlers
        createFolderBtn.addEventListener('click', createFolder);
        cancelFolderBtn.addEventListener('click', closeFolderModal);
        folderNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') createFolder();
            if (e.key === 'Escape') closeFolderModal();
        });

        // Drag and drop handlers
        uploadArea.addEventListener('dragover', handleDragOver);
        uploadArea.addEventListener('dragleave', handleDragLeave);
        uploadArea.addEventListener('drop', handleDrop);

        // Also allow drag and drop on folder cards
        document.addEventListener('dragover', (e) => {
            e.preventDefault();
            const folderCard = e.target.closest('.folder-card');
            if (folderCard) {
                folderCard.style.background = 'rgba(255,255,255,0.3)';
            }
        });

        document.addEventListener('dragleave', (e) => {
            const folderCard = e.target.closest('.folder-card');
            if (folderCard) {
                folderCard.style.background = '';
            }
        });

        function handleDragOver(e) {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        }

        function handleDragLeave(e) {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
        }

        function handleDrop(e) {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            
            // Check if dropped on a folder card
            const folderCard = e.target.closest('.folder-card');
            if (folderCard) {
                const folderName = folderCard.dataset.folder;
                const files = e.dataTransfer.files;
                processFiles(files, folderName);
                folderCard.style.background = '';
                return;
            }
            
            const files = e.dataTransfer.files;
            processFiles(files);
        }

        function handleFileSelect(e) {
            const files = e.target.files;
            processFiles(files);
        }

        function processFiles(files, targetFolder = null) {
            Array.from(files).forEach(file => {
                if (file.type.startsWith('image/')) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        const imageData = {
                            src: e.target.result,
                            name: file.name,
                            id: Date.now() + Math.random(),
                            folder: targetFolder || (currentView === 'home' ? 'general' : currentView)
                        };
                        
                        // Create 'general' folder if it doesn't exist and we're adding to it
                        if (imageData.folder === 'general' && !folders.includes('general')) {
                            folders.push('general');
                        }
                        
                        images.push(imageData);
                        updateView();
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        // Navigation functions
        function goToHome() {
            currentView = 'home';
            updateView();
        }

        function openFolder(folderName) {
            currentView = folderName;
            updateView();
        }

        function updateBreadcrumb() {
            breadcrumb.innerHTML = '';
            
            const homeItem = document.createElement('div');
            homeItem.className = `breadcrumb-item ${currentView === 'home' ? 'active' : ''}`;
            homeItem.innerHTML = '🏠 Home';
            homeItem.onclick = goToHome;
            breadcrumb.appendChild(homeItem);
            
            if (currentView !== 'home') {
                const separator = document.createElement('div');
                separator.className = 'breadcrumb-separator';
                separator.innerHTML = '>';
                breadcrumb.appendChild(separator);
                
                const folderItem = document.createElement('div');
                folderItem.className = 'breadcrumb-item active';
                folderItem.innerHTML = `📁 ${currentView}`;
                breadcrumb.appendChild(folderItem);
            }
        }

        // Folder management functions
        function openFolderModal() {
            folderModal.classList.add('active');
            folderNameInput.focus();
        }

        function closeFolderModal() {
            folderModal.classList.remove('active');
            folderNameInput.value = '';
        }

        function createFolder() {
            const folderName = folderNameInput.value.trim();
            if (folderName && !folders.includes(folderName)) {
                folders.push(folderName);
                updateView();
                closeFolderModal();
            }
        }

        function deleteFolder(folderName) {
            // Remove folder from list
            folders = folders.filter(f => f !== folderName);
            
            // Remove images from deleted folder
            images = images.filter(img => img.folder !== folderName);
            
            // Go back to home if current folder was deleted
            if (currentView === folderName) {
                currentView = 'home';
            }
            
            updateView();
        }

        function updateView() {
            updateBreadcrumb();
            
            if (currentView === 'home') {
                // Show folders grid
                foldersGrid.style.display = 'grid';
                gallery.style.display = 'none';
                updateFoldersGrid();
            } else {
                // Show images in current folder
                foldersGrid.style.display = 'none';
                gallery.style.display = 'grid';
                updateGallery();
            }
        }

        function updateFoldersGrid() {
            foldersGrid.innerHTML = '';
            
            if (folders.length === 0) {
                foldersGrid.innerHTML = `
                    <div class="empty-gallery">
                        <div class="empty-gallery-icon">📁</div>
                        <div>No folders yet! Create a folder to organize your photos.</div>
                    </div>
                `;
                return;
            }

            folders.forEach(folder => {
                const folderImages = images.filter(img => img.folder === folder);
                const folderCard = document.createElement('div');
                folderCard.className = 'folder-card';
                folderCard.dataset.folder = folder;
                
                // Create preview images (max 3)
                const previewImages = folderImages.slice(0, 3);
                const previewHtml = previewImages.map(img => 
                    `<img src="${img.src}" alt="${img.name}">`
                ).join('');
                
                folderCard.innerHTML = `
                    <div class="folder-icon">📁</div>
                    <div class="folder-name">${folder}</div>
                    <div class="folder-count">${folderImages.length} image${folderImages.length !== 1 ? 's' : ''}</div>
                    ${previewHtml ? `<div class="folder-preview">${previewHtml}</div>` : ''}
                    <button class="folder-delete" onclick="deleteFolder('${folder}')" title="Delete folder">×</button>
                `;
                
                folderCard.addEventListener('click', (e) => {
                    if (!e.target.classList.contains('folder-delete')) {
                        openFolder(folder);
                    }
                });
                
                // Add drag and drop to folder cards
                folderCard.addEventListener('drop', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const files = e.dataTransfer.files;
                    processFiles(files, folder);
                    folderCard.style.background = '';
                });
                
                foldersGrid.appendChild(folderCard);
            });
        }

        function updateGallery() {
            gallery.innerHTML = '';
            
            // Filter images based on current folder
            const filteredImages = images.filter(img => img.folder === currentView);
            
            if (filteredImages.length === 0) {
                gallery.innerHTML = `
                    <div class="empty-gallery">
                        <div class="empty-gallery-icon">🖼️</div>
                        <div>No images in "${currentView}" folder yet. Upload some photos!</div>
                    </div>
                `;
                return;
            }

            filteredImages.forEach((image, filteredIndex) => {
                const originalIndex = images.indexOf(image);
                const galleryItem = document.createElement('div');
                galleryItem.className = 'gallery-item';
                galleryItem.innerHTML = `
                    <img src="${image.src}" alt="${image.name}">
                    <button class="delete-btn" onclick="deleteImage(${originalIndex})" title="Delete image">×</button>
                `;
                galleryItem.addEventListener('click', (e) => {
                    if (!e.target.classList.contains('delete-btn')) {
                        openLightbox(originalIndex);
                    }
                });
                gallery.appendChild(galleryItem);
            });
        }

        function deleteImage(index) {
            images.splice(index, 1);
            updateView();
            
            // Close lightbox if the deleted image was being viewed
            if (lightbox.classList.contains('active') && currentImageIndex === index) {
                closeLightbox();
            } else if (currentImageIndex > index) {
                currentImageIndex--;
            }
        }

        // Lightbox functionality
        function openLightbox(index) {
            if (images.length === 0) return;
            
            currentImageIndex = index;
            lightboxImg.src = images[index].src;
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
            updateNavButtons();
        }

        function closeLightbox() {
            lightbox.classList.remove('active');
            document.body.style.overflow = 'auto';
        }

        function showPrevImage() {
            if (images.length === 0) return;
            
            currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
            lightboxImg.style.opacity = '0';
            lightboxImg.style.transform = 'scale(0.8)';
            
            setTimeout(() => {
                lightboxImg.src = images[currentImageIndex].src;
                lightboxImg.style.opacity = '1';
                lightboxImg.style.transform = 'scale(1)';
                updateNavButtons();
            }, 150);
        }

        function showNextImage() {
            if (images.length === 0) return;
            
            currentImageIndex = (currentImageIndex + 1) % images.length;
            lightboxImg.style.opacity = '0';
            lightboxImg.style.transform = 'scale(0.8)';
            
            setTimeout(() => {
                lightboxImg.src = images[currentImageIndex].src;
                lightboxImg.style.opacity = '1';
                lightboxImg.style.transform = 'scale(1)';
                updateNavButtons();
            }, 150);
        }

        function updateNavButtons() {
            prevBtn.disabled = images.length <= 1;
            nextBtn.disabled = images.length <= 1;
        }

        // Event listeners
        closeBtn.addEventListener('click', closeLightbox);
        prevBtn.addEventListener('click', showPrevImage);
        nextBtn.addEventListener('click', showNextImage);

        // Close lightbox when clicking outside the image
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (lightbox.classList.contains('active')) {
                switch(e.key) {
                    case 'Escape':
                        closeLightbox();
                        break;
                    case 'ArrowLeft':
                        showPrevImage();
                        break;
                    case 'ArrowRight':
                        showNextImage();
                        break;
                    case 'Delete':
                    case 'Backspace':
                        if (images.length > 0) {
                            deleteImage(currentImageIndex);
                        }
                        break;
                }
            }
        });

        // Initialize gallery
        updateView();

        // Make functions global so they can be called from onclick
        window.deleteImage = deleteImage;
        window.deleteFolder = deleteFolder;
        window.goToHome = goToHome;