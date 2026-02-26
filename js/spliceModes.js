/**
 * Splice Modes Module
 * Implements different image splicing layouts
 */

const SpliceModes = (function() {
    /**
     * Horizontal splicing mode
     * Images arranged from left to right
     * @param {Array} images - Array of image objects
     * @param {number} gap - Gap between images
     */
    function horizontal(images, gap = 10) {
        if (images.length === 0) return;

        const canvas = CanvasManager.getCanvas();
        const canvasWidth = canvas.getWidth();
        const canvasHeight = canvas.getHeight();
        const maxHeight = Math.max(...images.map(img => img.fabricImage.height));

        let totalWidth = gap * (images.length - 1);
        images.forEach(img => {
            totalWidth += img.fabricImage.width;
        });

        // Calculate scale to fit canvas width
        const scale = Math.min(1, (canvasWidth - gap * 2) / totalWidth);
        const scaledGap = gap * scale;

        let currentX = (canvasWidth - totalWidth * scale) / 2;

        // Create all images first, then add them
        const promises = images.map((imageObj) => {
            return new Promise((resolve) => {
                const img = imageObj.fabricImage;
                const imgScale = scale;
                const scaledImgWidth = img.width * imgScale;
                const scaledImgHeight = img.height * imgScale;
                const x = currentX;
                const y = (canvasHeight - scaledImgHeight) / 2;

                currentX += scaledImgWidth + scaledGap;

                img.clone((clonedImg) => {
                    clonedImg.set({
                        left: x,
                        top: y,
                        scaleX: imgScale,
                        scaleY: imgScale,
                        selectable: false
                    });
                    canvas.add(clonedImg);
                    resolve();
                });
            });
        });

        // Render all after all clones are created
        Promise.all(promises).then(() => {
            CanvasManager.renderAll();
        });
    }

    /**
     * Vertical splicing mode
     * Images arranged from top to bottom
     * @param {Array} images - Array of image objects
     * @param {number} gap - Gap between images
     */
    function vertical(images, gap = 10) {
        if (images.length === 0) return;

        const canvas = CanvasManager.getCanvas();
        const canvasWidth = canvas.getWidth();
        const canvasHeight = canvas.getHeight();
        const maxWidth = Math.max(...images.map(img => img.fabricImage.width));

        let totalHeight = gap * (images.length - 1);
        images.forEach(img => {
            totalHeight += img.fabricImage.height;
        });

        // Calculate scale to fit canvas height
        const scale = Math.min(1, (canvasHeight - gap * 2) / totalHeight);
        const scaledGap = gap * scale;

        let currentY = (canvasHeight - totalHeight * scale) / 2;

        // Create all images first, then add them
        const promises = images.map((imageObj) => {
            return new Promise((resolve) => {
                const img = imageObj.fabricImage;
                const imgScale = scale;
                const scaledImgWidth = img.width * imgScale;
                const scaledImgHeight = img.height * imgScale;
                const x = (canvasWidth - scaledImgWidth) / 2;
                const y = currentY;

                currentY += scaledImgHeight + scaledGap;

                img.clone((clonedImg) => {
                    clonedImg.set({
                        left: x,
                        top: y,
                        scaleX: imgScale,
                        scaleY: imgScale,
                        selectable: false
                    });
                    canvas.add(clonedImg);
                    resolve();
                });
            });
        });

        // Render all after all clones are created
        Promise.all(promises).then(() => {
            CanvasManager.renderAll();
        });
    }

    /**
     * Grid splicing mode
     * Images arranged in a grid
     * @param {Array} images - Array of image objects
     * @param {number} gap - Gap between images
     * @param {Object} gridSize - Grid dimensions {rows, cols}
     */
    function grid(images, gap = 10, gridSize = { rows: 2, cols: 2 }) {
        if (images.length === 0) return;

        const canvas = CanvasManager.getCanvas();
        const { rows, cols } = gridSize;

        const cellWidth = (canvas.getWidth() - gap * (cols + 1)) / cols;
        const cellHeight = (canvas.getHeight() - gap * (rows + 1)) / rows;

        // Create all images first, then add them
        const promises = images.map((imageObj, index) => {
            if (index >= rows * cols) {
                return Promise.resolve();
            }

            return new Promise((resolve) => {
                const row = Math.floor(index / cols);
                const col = index % cols;

                const img = imageObj.fabricImage;

                // Calculate scale to fit cell
                const scaleX = cellWidth / img.width;
                const scaleY = cellHeight / img.height;
                const scale = Math.min(scaleX, scaleY);

                const scaledWidth = img.width * scale;
                const scaledHeight = img.height * scale;

                const x = gap + col * (cellWidth + gap) + (cellWidth - scaledWidth) / 2;
                const y = gap + row * (cellHeight + gap) + (cellHeight - scaledHeight) / 2;

                img.clone((clonedImg) => {
                    clonedImg.set({
                        left: x,
                        top: y,
                        scaleX: scale,
                        scaleY: scale,
                        selectable: false
                    });
                    canvas.add(clonedImg);
                    resolve();
                });
            });
        });

        // Render all after all clones are created
        Promise.all(promises).then(() => {
            CanvasManager.renderAll();
        });
    }

    /**
     * Free collage mode
     * Images can be freely positioned, scaled, and rotated
     * @param {Array} images - Array of image objects
     */
    function free(images) {
        if (images.length === 0) return;

        const canvas = CanvasManager.getCanvas();
        const centerX = canvas.getWidth() / 2;
        const centerY = canvas.getHeight() / 2;

        // Calculate a reasonable initial scale
        const maxDim = Math.max(canvas.getWidth(), canvas.getHeight());
        const initialScale = Math.min(0.3, maxDim / 1000);

        // Create all images first, then add them
        const promises = images.map((imageObj, index) => {
            return new Promise((resolve) => {
                const img = imageObj.fabricImage;

                // Create a unique position for each image
                const offset = (index - (images.length - 1) / 2) * 200;
                const x = centerX + offset;
                const y = centerY + (index % 2 === 0 ? -50 : 50);

                img.clone((clonedImg) => {
                    clonedImg.set({
                        left: x,
                        top: y,
                        originX: 'center',
                        originY: 'center',
                        scaleX: initialScale,
                        scaleY: initialScale,
                        selectable: true,
                        hasControls: true,
                        hasBorders: true
                    });
                    clonedImg.setControlsVisibility({
                        bl: true,
                        br: true,
                        tl: true,
                        tr: true,
                        mt: true,
                        mb: true,
                        ml: true,
                        mr: true,
                        mtr: true
                    });
                    canvas.add(clonedImg);
                    resolve();
                });
            });
        });

        // Render all after all clones are created
        Promise.all(promises).then(() => {
            CanvasManager.renderAll();
        });
    }

    /**
     * Apply a splicing mode
     * @param {string} mode - The mode to apply ('horizontal', 'vertical', 'grid', 'free')
     * @param {Array} images - Array of image objects
     * @param {Object} settings - Settings including gap and grid size
     */
    function applyMode(mode, images, settings = {}) {
        const canvas = CanvasManager.getCanvas();
        canvas.clear();
        CanvasManager.setBackgroundColor(settings.backgroundColor || '#ffffff');

        if (images.length === 0) {
            CanvasManager.renderAll();
            return;
        }

        switch (mode) {
            case 'horizontal':
                horizontal(images, settings.gap || 10);
                break;
            case 'vertical':
                vertical(images, settings.gap || 10);
                break;
            case 'grid':
                grid(images, settings.gap || 10, settings.gridSize || { rows: 2, cols: 2 });
                break;
            case 'free':
                free(images);
                break;
            default:
                horizontal(images, settings.gap || 10);
        }
    }

    /**
     * Refresh the current mode (re-apply with current settings)
     * @param {string} mode - Current mode
     * @param {Array} images - Array of image objects
     * @param {Object} settings - Current settings
     */
    function refresh(mode, images, settings) {
        applyMode(mode, images, settings);
    }

    // Public API
    return {
        horizontal,
        vertical,
        grid,
        free,
        applyMode,
        refresh
    };
})();
