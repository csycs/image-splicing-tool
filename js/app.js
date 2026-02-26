/**
 * Application Entry Point
 * Initializes and coordinates all modules
 */

const App = (function() {
    /**
     * Initialize the application
     */
    function init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initialize);
        } else {
            initialize();
        }
    }

    /**
     * Initialize all modules
     */
    function initialize() {
        try {
            // Initialize canvas
            CanvasManager.init('canvas', {
                width: 1200,
                height: 800,
                backgroundColor: '#ffffff'
            });

            // Initialize control panel
            ControlPanel.init();

            // Initialize export handler
            ExportHandler.init();

            // Set up drag and drop
            setupDragAndDrop();

            // Set up file upload
            setupFileUpload();

            // Set up canvas event listeners
            setupCanvasEvents();

            console.log('Image Splicing Tool initialized successfully');
        } catch (error) {
            console.error('Initialization error:', error);
            ControlPanel.showStatus('初始化失败: ' + error.message, 'error');
        }
    }

    /**
     * Set up drag and drop functionality
     */
    function setupDragAndDrop() {
        const dropZone = document.getElementById('dropZone');

        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, preventDefaults, false);
            document.body.addEventListener(eventName, preventDefaults, false);
        });

        // Highlight drop zone when dragging over it
        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, highlight, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, unhighlight, false);
        });

        // Handle dropped files
        dropZone.addEventListener('drop', handleDrop, false);
    }

    /**
     * Prevent default browser behavior
     * @param {Event} e - The event
     */
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    /**
     * Highlight the drop zone
     * @param {Event} e - The event
     */
    function highlight(e) {
        const dropZone = document.getElementById('dropZone');
        dropZone.classList.add('drag-over');
    }

    /**
     * Remove highlight from drop zone
     * @param {Event} e - The event
     */
    function unhighlight(e) {
        const dropZone = document.getElementById('dropZone');
        dropZone.classList.remove('drag-over');
    }

    /**
     * Handle dropped files
     * @param {Event} e - The drop event
     */
    async function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;

        if (files.length > 0) {
            await handleFiles(files);
        }
    }

    /**
     * Set up file upload via click
     */
    function setupFileUpload() {
        const uploadTrigger = document.getElementById('uploadTrigger');
        const fileInput = document.getElementById('fileInput');

        uploadTrigger.addEventListener('click', () => {
            fileInput.click();
        });

        fileInput.addEventListener('change', async (e) => {
            if (e.target.files.length > 0) {
                await handleFiles(e.target.files);
                fileInput.value = ''; // Reset for next upload
            }
        });
    }

    /**
     * Handle uploaded files
     * @param {FileList} files - The files to process
     */
    async function handleFiles(files) {
        try {
            const [success, failed] = await ImageHandler.handleFiles(files);

            // Show success message
            if (success.length > 0) {
                ImageHandler.updateThumbnails();
                ControlPanel.refresh();
                const count = success.length;
                ControlPanel.showStatus(`成功添加 ${count} 张图片`, 'success');
            }

            // Show error messages for failed files
            if (failed.length > 0) {
                failed.forEach(({ file, error }) => {
                    console.error(`Failed to process ${file.name}: ${error}`);
                });
                ControlPanel.showStatus(
                    `${success.length} 张图片成功，${failed.length} 张失败`,
                    failed.length === success.length ? 'error' : 'success'
                );
            }
        } catch (error) {
            console.error('File handling error:', error);
            ControlPanel.showStatus('文件处理失败: ' + error.message, 'error');
        }
    }

    /**
     * Set up canvas event listeners
     */
    function setupCanvasEvents() {
        const canvas = CanvasManager.getCanvas();

        // Update delete button state when selection changes
        canvas.on('selection:created', updateDeleteButtonState);
        canvas.on('selection:updated', updateDeleteButtonState);
        canvas.on('selection:cleared', updateDeleteButtonState);

        // Auto-save state after modifications (only in free mode)
        canvas.on('object:modified', () => {
            const state = ControlPanel.getState();
            if (state.mode === 'free') {
                // Could add auto-save functionality here
            }
        });
    }

    /**
     * Update delete button state based on selection
     */
    function updateDeleteButtonState() {
        ControlPanel.updateDeleteButton();
    }

    /**
     * Get application info
     * @returns {Object} Application information
     */
    function getInfo() {
        return {
            name: '图片拼接工具',
            version: '1.0.0',
            description: 'A web-based image splicing tool',
            dependencies: ['fabric.js 5.3.0']
        };
    }

    // Public API
    return {
        init,
        getInfo
    };
})();

// Initialize the application when the script loads
App.init();
