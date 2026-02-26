/**
 * Export Handler Module
 * Handles exporting the canvas as an image
 */

const ExportHandler = (function() {
    /**
     * Initialize the export handler
     */
    function init() {
        const exportBtn = document.getElementById('exportBtn');
        exportBtn.addEventListener('click', exportImage);
    }

    /**
     * Export the canvas as an image
     */
    async function exportImage() {
        // Check if there are any images
        if (!ImageHandler.hasImages()) {
            ControlPanel.showStatus('请先添加图片', 'error');
            return;
        }

        try {
            // Deselect any active object to avoid selection handles in export
            CanvasManager.discardActiveObject();

            const state = ControlPanel.getState();
            const options = {
                format: state.exportFormat,
                quality: state.exportQuality,
                multiplier: 1
            };

            // Generate data URL
            const dataURL = CanvasManager.toDataURL(options);

            // Generate filename
            const filename = generateFilename(state.exportFormat);

            // Download the image
            downloadImage(dataURL, filename);

            ControlPanel.showStatus('导出成功', 'success');
        } catch (error) {
            console.error('Export error:', error);
            ControlPanel.showStatus('导出失败: ' + error.message, 'error');
        }
    }

    /**
     * Generate a filename for the exported image
     * @param {string} format - Image format (png, jpeg)
     * @returns {string} Generated filename
     */
    function generateFilename(format) {
        const now = new Date();
        const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, -5);
        const ext = format === 'jpeg' ? 'jpg' : format;
        return `spliced-image-${timestamp}.${ext}`;
    }

    /**
     * Trigger download of the image
     * @param {string} dataURL - The data URL of the image
     * @param {string} filename - The filename to save as
     */
    function downloadImage(dataURL, filename) {
        const link = document.createElement('a');
        link.href = dataURL;
        link.download = filename;

        // Add to DOM, click, and remove
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    /**
     * Export with custom options
     * @param {Object} options - Export options
     */
    async function exportWithOptions(options) {
        if (!ImageHandler.hasImages()) {
            ControlPanel.showStatus('请先添加图片', 'error');
            return;
        }

        try {
            CanvasManager.discardActiveObject();
            const dataURL = CanvasManager.toDataURL(options);
            const filename = generateFilename(options.format);
            downloadImage(dataURL, filename);
            ControlPanel.showStatus('导出成功', 'success');
        } catch (error) {
            console.error('Export error:', error);
            ControlPanel.showStatus('导出失败: ' + error.message, 'error');
        }
    }

    /**
     * Export as PNG (default)
     */
    function exportAsPNG() {
        exportWithOptions({ format: 'png', quality: 1 });
    }

    /**
     * Export as JPEG
     * @param {number} quality - JPEG quality (0.1 - 1.0)
     */
    function exportAsJPEG(quality = 1) {
        exportWithOptions({ format: 'jpeg', quality });
    }

    /**
     * Get data URL without downloading
     * @param {Object} options - Export options
     * @returns {string} Data URL
     */
    function getDataURL(options = {}) {
        CanvasManager.discardActiveObject();
        return CanvasManager.toDataURL(options);
    }

    // Public API
    return {
        init,
        exportImage,
        exportWithOptions,
        exportAsPNG,
        exportAsJPEG,
        getDataURL
    };
})();
