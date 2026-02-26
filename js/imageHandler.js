/**
 * Image Handler Module
 * Handles file upload, validation, and image processing
 */

const ImageHandler = (function() {
    const images = [];
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

    /**
     * Validate a file
     * @param {File} file - The file to validate
     * @returns {Object} Validation result with isValid and message properties
     */
    function validateFile(file) {
        if (!ALLOWED_TYPES.includes(file.type)) {
            return {
                isValid: false,
                message: `不支持的文件类型: ${file.type}。请上传 JPG、PNG、GIF 或 WebP 格式的图片。`
            };
        }

        if (file.size > MAX_FILE_SIZE) {
            return {
                isValid: false,
                message: `文件过大: ${(file.size / 1024 / 1024).toFixed(2)}MB。最大支持 10MB。`
            };
        }

        return { isValid: true };
    }

    /**
     * Read a file as data URL
     * @param {File} file - The file to read
     * @returns {Promise<string>} Data URL of the file
     */
    function readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
        });
    }

    /**
     * Create a fabric image from data URL
     * @param {string} dataURL - The data URL of the image
     * @returns {Promise<fabric.Image>} The fabric image object
     */
    function createFabricImage(dataURL) {
        return new Promise((resolve, reject) => {
            fabric.Image.fromURL(dataURL, (img) => {
                if (img) {
                    resolve(img);
                } else {
                    reject(new Error('Failed to create fabric image'));
                }
            });
        });
    }

    /**
     * Create a thumbnail element
     * @param {string} dataURL - The data URL of the image
     * @param {number} index - The image index
     * @returns {HTMLElement} The thumbnail element
     */
    function createThumbnail(dataURL, index) {
        const thumb = document.createElement('div');
        thumb.className = 'thumbnail';
        thumb.dataset.index = index;

        const img = document.createElement('img');
        img.src = dataURL;
        img.alt = `Image ${index + 1}`;

        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.innerHTML = '×';
        removeBtn.title = '删除图片';
        removeBtn.onclick = (e) => {
            e.stopPropagation();
            removeImage(index);
        };

        thumb.appendChild(img);
        thumb.appendChild(removeBtn);

        thumb.onclick = () => selectImage(index);

        return thumb;
    }

    /**
     * Add a file to the images list
     * @param {File} file - The file to add
     * @returns {Promise<Object>} The added image object
     */
    async function addFile(file) {
        const validation = validateFile(file);
        if (!validation.isValid) {
            throw new Error(validation.message);
        }

        const dataURL = await readFileAsDataURL(file);
        const fabricImg = await createFabricImage(dataURL);

        const imageObj = {
            id: Date.now() + Math.random(),
            file,
            dataURL,
            fabricImage: fabricImg,
            name: file.name,
            size: file.size,
            type: file.type
        };

        images.push(imageObj);

        return imageObj;
    }

    /**
     * Handle multiple files
     * @param {FileList} files - The files to add
     * @returns {Promise<Array<Array<Object>>>} Array of [success, failed] file arrays
     */
    async function handleFiles(files) {
        const success = [];
        const failed = [];

        for (const file of files) {
            try {
                const image = await addFile(file);
                success.push(image);
            } catch (error) {
                failed.push({ file, error: error.message });
            }
        }

        return [success, failed];
    }

    /**
     * Remove an image by index
     * @param {number} index - The index of the image to remove
     */
    function removeImage(index) {
        if (index >= 0 && index < images.length) {
            images.splice(index, 1);
            updateThumbnails();
        }
    }

    /**
     * Remove an image by ID
     * @param {string|number} id - The ID of the image to remove
     */
    function removeImageById(id) {
        const index = images.findIndex(img => img.id === id);
        if (index !== -1) {
            removeImage(index);
        }
    }

    /**
     * Select an image
     * @param {number} index - The index of the image to select
     */
    function selectImage(index) {
        const thumbnails = document.querySelectorAll('.thumbnail');
        thumbnails.forEach(thumb => thumb.classList.remove('selected'));

        if (index >= 0 && index < images.length) {
            const thumb = document.querySelector(`.thumbnail[data-index="${index}"]`);
            if (thumb) {
                thumb.classList.add('selected');
            }
        }
    }

    /**
     * Update the thumbnail display
     */
    function updateThumbnails() {
        const strip = document.getElementById('imageStrip');
        const uploadTrigger = document.getElementById('uploadTrigger');

        // Remove all existing thumbnails
        const existingThumbs = strip.querySelectorAll('.thumbnail');
        existingThumbs.forEach(thumb => thumb.remove());

        // Add new thumbnails
        images.forEach((image, index) => {
            const thumb = createThumbnail(image.dataURL, index);
            strip.insertBefore(thumb, uploadTrigger);
        });

        // Update indices
        updateThumbnailIndices();
    }

    /**
     * Update thumbnail indices after removal
     */
    function updateThumbnailIndices() {
        const thumbnails = strip.querySelectorAll('.thumbnail');
        thumbnails.forEach((thumb, index) => {
            thumb.dataset.index = index;
        });
    }

    /**
     * Clear all images
     */
    function clearAll() {
        images.length = 0;
        updateThumbnails();
    }

    /**
     * Get all images
     * @returns {Array} Array of image objects
     */
    function getImages() {
        return [...images];
    }

    /**
     * Get an image by index
     * @param {number} index - The index of the image
     * @returns {Object|null} The image object or null
     */
    function getImage(index) {
        return images[index] || null;
    }

    /**
     * Get the count of images
     * @returns {number} Number of images
     */
    function getCount() {
        return images.length;
    }

    /**
     * Check if there are any images
     * @returns {boolean} True if there are images
     */
    function hasImages() {
        return images.length > 0;
    }

    // Public API
    return {
        validateFile,
        readFileAsDataURL,
        createFabricImage,
        addFile,
        handleFiles,
        removeImage,
        removeImageById,
        selectImage,
        updateThumbnails,
        clearAll,
        getImages,
        getImage,
        getCount,
        hasImages
    };
})();
