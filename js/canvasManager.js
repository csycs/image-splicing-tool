/**
 * Canvas Manager Module
 * Manages fabric.Canvas instance and provides core canvas operations
 */

const CanvasManager = (function() {
    let canvas = null;
    const DEFAULT_WIDTH = 1200;
    const DEFAULT_HEIGHT = 800;

    /**
     * Initialize the fabric canvas
     * @param {string} canvasId - The ID of the canvas element
     * @param {Object} options - Canvas configuration options
     * @returns {fabric.Canvas} The initialized canvas instance
     */
    function init(canvasId, options = {}) {
        const config = {
            width: options.width || DEFAULT_WIDTH,
            height: options.height || DEFAULT_HEIGHT,
            backgroundColor: options.backgroundColor || '#ffffff',
            preserveObjectStacking: true,
            selection: true,
            ...options
        };

        canvas = new fabric.Canvas(canvasId, config);
        return canvas;
    }

    /**
     * Get the canvas instance
     * @returns {fabric.Canvas} The canvas instance
     */
    function getCanvas() {
        return canvas;
    }

    /**
     * Add an image to the canvas
     * @param {fabric.Image} img - The fabric image object
     * @param {Object} options - Position and scale options
     */
    function addImage(img, options = {}) {
        if (!canvas) {
            console.error('Canvas not initialized');
            return;
        }

        const { left = 0, top = 0, scaleX = 1, scaleY = 1 } = options;
        img.set({
            left,
            top,
            scaleX,
            scaleY,
            selectable: true
        });

        canvas.add(img);
    }

    /**
     * Remove an object from the canvas
     * @param {fabric.Object} obj - The object to remove
     */
    function removeObject(obj) {
        if (!canvas || !obj) return;
        canvas.remove(obj);
        canvas.discardActiveObject();
        renderAll();
    }

    /**
     * Clear all objects from the canvas
     */
    function clear() {
        if (!canvas) return;
        canvas.clear();
        canvas.setBackgroundColor('#ffffff', renderAll);
    }

    /**
     * Render all objects on the canvas
     */
    function renderAll() {
        if (!canvas) return;
        canvas.renderAll();
    }

    /**
     * Set canvas background color
     * @param {string} color - The background color
     */
    function setBackgroundColor(color) {
        if (!canvas) return;
        canvas.setBackgroundColor(color, renderAll);
    }

    /**
     * Resize the canvas
     * @param {number} width - New width
     * @param {number} height - New height
     */
    function resize(width, height) {
        if (!canvas) return;
        canvas.setWidth(width);
        canvas.setHeight(height);
        renderAll();
    }

    /**
     * Get all objects on the canvas
     * @returns {Array} Array of fabric objects
     */
    function getObjects() {
        if (!canvas) return [];
        return canvas.getObjects();
    }

    /**
     * Get the currently selected object
     * @returns {fabric.Object|null} The selected object or null
     */
    function getActiveObject() {
        if (!canvas) return null;
        return canvas.getActiveObject();
    }

    /**
     * Clear the current selection
     */
    function discardActiveObject() {
        if (!canvas) return;
        canvas.discardActiveObject();
        renderAll();
    }

    /**
     * Set an object as the active selection
     * @param {fabric.Object} obj - The object to select
     */
    function setActiveObject(obj) {
        if (!canvas || !obj) return;
        canvas.setActiveObject(obj);
        renderAll();
    }

    /**
     * Enable or disable object selection
     * @param {boolean} selectable - Whether objects should be selectable
     */
    function setSelection(selectable) {
        if (!canvas) return;
        canvas.selection = selectable;
        const objects = getObjects();
        objects.forEach(obj => {
            obj.selectable = selectable;
        });
        renderAll();
    }

    /**
     * Get canvas dimensions
     * @returns {Object} Object with width and height properties
     */
    function getDimensions() {
        if (!canvas) return { width: 0, height: 0 };
        return {
            width: canvas.getWidth(),
            height: canvas.getHeight()
        };
    }

    /**
     * Set canvas dimensions
     * @param {number} width - Canvas width
     * @param {number} height - Canvas height
     */
    function setDimensions(width, height) {
        if (!canvas) return;
        canvas.setDimensions({ width, height });
        renderAll();
    }

    /**
     * Export canvas to data URL
     * @param {Object} options - Export options
     * @returns {string} Data URL of the canvas
     */
    function toDataURL(options = {}) {
        if (!canvas) return null;

        const defaultOptions = {
            format: 'png',
            quality: 1,
            multiplier: 1
        };

        return canvas.toDataURL({ ...defaultOptions, ...options });
    }

    /**
     * Center an object on the canvas
     * @param {fabric.Object} obj - The object to center
     */
    function centerObject(obj) {
        if (!canvas || !obj) return;
        canvas.centerObject(obj);
        renderAll();
    }

    /**
     * Center all objects on the canvas
     */
    function centerAllObjects() {
        if (!canvas) return;
        const objects = getObjects();
        objects.forEach(obj => centerObject(obj));
    }

    // Public API
    return {
        init,
        getCanvas,
        addImage,
        removeObject,
        clear,
        renderAll,
        setBackgroundColor,
        resize,
        getObjects,
        getActiveObject,
        discardActiveObject,
        setActiveObject,
        setSelection,
        getDimensions,
        setDimensions,
        toDataURL,
        centerObject,
        centerAllObjects
    };
})();
