/**
 * Control Panel Module
 * Manages all control panel interactions and settings
 */

const ControlPanel = (function() {
    let state = {
        mode: 'horizontal',
        gap: 10,
        backgroundColor: '#ffffff',
        gridSize: { rows: 2, cols: 2 },
        exportFormat: 'png',
        exportQuality: 1
    };

    let debounceTimer = null;
    const DEBOUNCE_DELAY = 300;

    /**
     * Initialize the control panel
     */
    function init() {
        bindModeSelectors();
        bindGridSettings();
        bindGapControl();
        bindColorControl();
        bindActionButtons();
        bindExportSettings();
    }

    /**
     * Bind mode selector radio buttons
     */
    function bindModeSelectors() {
        const modeInputs = document.querySelectorAll('input[name="mode"]');
        modeInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                state.mode = e.target.value;
                onModeChange();
            });
        });
    }

    /**
     * Handle mode change
     */
    function onModeChange() {
        // Show/hide grid settings based on mode
        const gridSettings = document.getElementById('gridSettings');
        if (state.mode === 'grid') {
            gridSettings.style.display = 'block';
        } else {
            gridSettings.style.display = 'none';
        }

        // Update canvas interactivity based on mode
        const canvas = CanvasManager.getCanvas();
        if (canvas) {
            if (state.mode === 'free') {
                CanvasManager.setSelection(true);
            } else {
                CanvasManager.setSelection(false);
            }
        }

        // Trigger refresh with debounce
        debouncedRefresh();
    }

    /**
     * Bind grid settings inputs
     */
    function bindGridSettings() {
        const gridRows = document.getElementById('gridRows');
        const gridCols = document.getElementById('gridCols');

        gridRows.addEventListener('input', (e) => {
            state.gridSize.rows = parseInt(e.target.value) || 2;
            debouncedRefresh();
        });

        gridCols.addEventListener('input', (e) => {
            state.gridSize.cols = parseInt(e.target.value) || 2;
            debouncedRefresh();
        });
    }

    /**
     * Bind gap slider control
     */
    function bindGapControl() {
        const gapSlider = document.getElementById('gapSlider');
        const gapValue = document.getElementById('gapValue');

        gapSlider.addEventListener('input', (e) => {
            state.gap = parseInt(e.target.value) || 0;
            gapValue.textContent = `${state.gap}px`;
        });

        gapSlider.addEventListener('change', () => {
            debouncedRefresh();
        });
    }

    /**
     * Bind color picker control
     */
    function bindColorControl() {
        const bgColor = document.getElementById('bgColor');
        const colorValue = document.getElementById('colorValue');

        bgColor.addEventListener('input', (e) => {
            state.backgroundColor = e.target.value;
            colorValue.textContent = e.target.value;
            CanvasManager.setBackgroundColor(state.backgroundColor);
        });
    }

    /**
     * Bind action buttons (delete, clear)
     */
    function bindActionButtons() {
        const deleteBtn = document.getElementById('deleteBtn');
        const clearBtn = document.getElementById('clearBtn');

        deleteBtn.addEventListener('click', onDeleteSelected);
        clearBtn.addEventListener('click', onClearAll);
    }

    /**
     * Handle delete selected button click
     */
    function onDeleteSelected() {
        if (state.mode === 'free') {
            const activeObject = CanvasManager.getActiveObject();
            if (activeObject) {
                CanvasManager.removeObject(activeObject);
                showStatus('已删除选中图片', 'success');
            }
        }
    }

    /**
     * Handle clear all button click
     */
    function onClearAll() {
        if (confirm('确定要清空所有图片吗？')) {
            ImageHandler.clearAll();
            CanvasManager.clear();
            showStatus('已清空所有图片', 'success');
        }
    }

    /**
     * Bind export settings controls
     */
    function bindExportSettings() {
        const exportFormat = document.getElementById('exportFormat');
        const exportQuality = document.getElementById('exportQuality');
        const qualityGroup = document.getElementById('qualityGroup');
        const qualityValue = document.getElementById('qualityValue');

        exportFormat.addEventListener('change', (e) => {
            state.exportFormat = e.target.value;
            if (state.exportFormat === 'jpeg') {
                qualityGroup.style.display = 'flex';
            } else {
                qualityGroup.style.display = 'none';
            }
        });

        exportQuality.addEventListener('input', (e) => {
            state.exportQuality = parseFloat(e.target.value);
            qualityValue.textContent = `${Math.round(state.exportQuality * 100)}%`;
        });
    }

    /**
     * Debounced refresh to avoid excessive updates
     */
    function debouncedRefresh() {
        if (debounceTimer) {
            clearTimeout(debounceTimer);
        }
        debounceTimer = setTimeout(() => {
            refresh();
            debounceTimer = null;
        }, DEBOUNCE_DELAY);
    }

    /**
     * Refresh the canvas with current settings
     */
    function refresh() {
        const images = ImageHandler.getImages();
        SpliceModes.applyMode(state.mode, images, {
            gap: state.gap,
            backgroundColor: state.backgroundColor,
            gridSize: state.gridSize
        });
    }

    /**
     * Update delete button state
     */
    function updateDeleteButton() {
        const deleteBtn = document.getElementById('deleteBtn');
        const hasSelection = state.mode === 'free' && CanvasManager.getActiveObject();
        deleteBtn.disabled = !hasSelection;
    }

    /**
     * Show status message
     * @param {string} message - The message to display
     * @param {string} type - Message type ('success', 'error')
     */
    function showStatus(message, type = 'success') {
        const statusBar = document.getElementById('statusBar');
        const statusText = document.getElementById('statusText');

        statusText.textContent = message;
        statusBar.className = `status-bar show ${type}`;

        setTimeout(() => {
            statusBar.classList.remove('show');
        }, 3000);
    }

    /**
     * Get current state
     * @returns {Object} Current state object
     */
    function getState() {
        return { ...state };
    }

    /**
     * Update state
     * @param {Object} newState - New state properties to update
     */
    function updateState(newState) {
        state = { ...state, ...newState };
    }

    /**
     * Reset to default state
     */
    function reset() {
        state = {
            mode: 'horizontal',
            gap: 10,
            backgroundColor: '#ffffff',
            gridSize: { rows: 2, cols: 2 },
            exportFormat: 'png',
            exportQuality: 1
        };

        // Update UI controls
        document.querySelector('input[name="mode"][value="horizontal"]').checked = true;
        document.getElementById('gapSlider').value = 10;
        document.getElementById('gapValue').textContent = '10px';
        document.getElementById('bgColor').value = '#ffffff';
        document.getElementById('colorValue').textContent = '#ffffff';
        document.getElementById('gridRows').value = 2;
        document.getElementById('gridCols').value = 2;
        document.getElementById('gridSettings').style.display = 'none';

        onModeChange();
    }

    // Public API
    return {
        init,
        refresh,
        updateDeleteButton,
        showStatus,
        getState,
        updateState,
        reset
    };
})();
