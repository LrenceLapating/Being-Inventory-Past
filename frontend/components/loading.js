// Loading indicator component
const loading = {
    // Show loading overlay
    show: (message = 'Loading...') => {
        // Remove existing loader if any
        loading.hide();
        
        const loader = document.createElement('div');
        loader.id = 'loading-overlay';
        loader.innerHTML = `
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>${message}</p>
            </div>
        `;
        document.body.appendChild(loader);
    },
    
    // Hide loading overlay
    hide: () => {
        const loader = document.getElementById('loading-overlay');
        if (loader) {
            loader.remove();
        }
    },
    
    // Show inline loading in a specific element
    showInline: (elementId, message = 'Loading...') => {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        element.innerHTML = `
            <div class="loading-inline">
                <div class="spinner-small"></div>
                <span>${message}</span>
            </div>
        `;
    },
    
    // Show table loading
    showTable: (tbodyId, colspan = 9) => {
        const tbody = document.getElementById(tbodyId);
        if (!tbody) return;
        
        tbody.innerHTML = `
            <tr>
                <td colspan="${colspan}" style="text-align: center; padding: 40px;">
                    <div class="loading-inline">
                        <div class="spinner-small"></div>
                        <span>Loading data...</span>
                    </div>
                </td>
            </tr>
        `;
    }
};

export default loading;
