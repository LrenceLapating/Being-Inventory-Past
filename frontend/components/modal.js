// Modal component for dialogs

class Modal {
    constructor() {
        this.modalContainer = null;
    }
    
    show(title, content, onConfirm, confirmText = 'Confirm', cancelText = 'Cancel') {
        // Remove existing modal if any
        this.close();
        
        // Create modal
        this.modalContainer = document.createElement('div');
        this.modalContainer.className = 'modal-overlay';
        this.modalContainer.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close" onclick="window.modalInstance.close()">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="window.modalInstance.close()">${cancelText}</button>
                    <button class="btn btn-primary" id="modalConfirmBtn">${confirmText}</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(this.modalContainer);
        
        // Add event listener for confirm button
        document.getElementById('modalConfirmBtn').addEventListener('click', () => {
            if (onConfirm) {
                const result = onConfirm();
                if (result !== false) {
                    this.close();
                }
            } else {
                this.close();
            }
        });
        
        // Close on overlay click
        this.modalContainer.addEventListener('click', (e) => {
            if (e.target === this.modalContainer) {
                this.close();
            }
        });
        
        // Focus first input if exists
        setTimeout(() => {
            const firstInput = this.modalContainer.querySelector('input, textarea');
            if (firstInput) firstInput.focus();
        }, 100);
    }
    
    // Show custom modal with custom content and options (no footer buttons)
    showCustom(title, content, options = {}) {
        // Remove existing modal if any
        this.close();
        
        // Create modal
        this.modalContainer = document.createElement('div');
        this.modalContainer.className = 'modal-overlay';
        
        const width = options.width || '600px';
        
        this.modalContainer.innerHTML = `
            <div class="modal-dialog" style="max-width: ${width};">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close" onclick="window.modalInstance.close()">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        `;
        
        document.body.appendChild(this.modalContainer);
        
        // Close on overlay click
        this.modalContainer.addEventListener('click', (e) => {
            if (e.target === this.modalContainer) {
                this.close();
            }
        });
        
        // Focus first input if exists
        setTimeout(() => {
            const firstInput = this.modalContainer.querySelector('input, textarea, select');
            if (firstInput) firstInput.focus();
        }, 100);
    }
    
    close() {
        if (this.modalContainer) {
            this.modalContainer.remove();
            this.modalContainer = null;
        }
    }
    
    // Prompt for input
    prompt(title, placeholder, onConfirm) {
        const content = `
            <div class="form-group">
                <input type="text" id="modalInput" class="form-input" placeholder="${placeholder}" required>
            </div>
        `;
        
        this.show(title, content, () => {
            const input = document.getElementById('modalInput');
            const value = input.value.trim();
            
            if (!value) {
                input.style.borderColor = '#EF4444';
                return false; // Don't close modal
            }
            
            if (onConfirm) {
                onConfirm(value);
            }
        }, 'Add', 'Cancel');
    }
}

// Add modal styles
if (!document.getElementById('modal-styles')) {
    const style = document.createElement('style');
    style.id = 'modal-styles';
    style.textContent = `
        .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.2s ease;
        }
        
        .modal-dialog {
            background-color: white;
            border-radius: 8px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            max-width: 500px;
            width: 90%;
            animation: slideUp 0.3s ease;
        }
        
        .modal-header {
            padding: 20px 24px;
            border-bottom: 1px solid #E5E7EB;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .modal-header h3 {
            margin: 0;
            font-size: 18px;
            color: #1F2937;
        }
        
        .modal-close {
            background: none;
            border: none;
            font-size: 28px;
            color: #6B7280;
            cursor: pointer;
            padding: 0;
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 4px;
            transition: all 0.2s ease;
        }
        
        .modal-close:hover {
            background-color: #F3F4F6;
            color: #1F2937;
        }
        
        .modal-body {
            padding: 24px;
        }
        
        .modal-footer {
            padding: 16px 24px;
            border-top: 1px solid #E5E7EB;
            display: flex;
            justify-content: flex-end;
            gap: 10px;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes slideUp {
            from {
                transform: translateY(20px);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
}

// Create singleton instance
const modal = new Modal();
window.modalInstance = modal;

export default modal;