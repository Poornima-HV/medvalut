// MedVault Frontend Application Logic

const BASE_URL = 'http://localhost:8080/api';

class MedVaultApp {
    constructor() {
        this.token = null;
        this.currentUser = null; // Will be decoded from token
        this.records = [];
        this.accessLogs = [];
        this.init();
    }

    async init() {
        this.loadToken();
        this.checkAuthStatus();
        this.bindEvents();
        if (this.token) {
            await this.loadUserData();
        }
    }

    loadToken() {
        this.token = localStorage.getItem('medvault_token');
        if (this.token) {
            // Decode user info from token for display purposes
            try {
                const payload = JSON.parse(atob(this.token.split('.')[1]));
                this.currentUser = { email: payload.sub }; // 'sub' is the user's email
            } catch (e) {
                console.error("Failed to decode token", e);
                this.logout();
            }
        }
    }

    // Authentication Methods
    checkAuthStatus() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const publicPages = ['index.html', 'login.html', 'signup.html', ''];
        const privatePages = ['dashboard.html', 'upload.html', 'records.html'];

        if (!this.token && privatePages.includes(currentPage)) {
            window.location.href = 'login.html';
        } else if (this.token && publicPages.includes(currentPage) && currentPage !== 'index.html') {
            window.location.href = 'dashboard.html';
        }
    }

    async login(email, password) {
        try {
            const response = await fetch(`${BASE_URL}/auth/signin`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            if (!response.ok) {
                const error = await response.json();
                return { success: false, message: error.message || 'Invalid email or password' };
            }

            const data = await response.json();
            this.token = data.accessToken;
            localStorage.setItem('medvault_token', this.token);
            this.loadToken(); // Set currentUser
            
            return { success: true };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'An error occurred during login.' };
        }
    }

    async signup(userData) {
        try {
            const response = await fetch(`${BASE_URL}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fullName: userData.name,
                    email: userData.email,
                    password: userData.password
                })
            });

            if (!response.ok) {
                const error = await response.json();
                return { success: false, message: error.message || 'Signup failed' };
            }

            // Automatically log in after successful signup
            return await this.login(userData.email, userData.password);
        } catch (error) {
            console.error('Signup error:', error);
            return { success: false, message: 'An error occurred during signup.' };
        }
    }

    logout() {
        this.token = null;
        this.currentUser = null;
        localStorage.removeItem('medvault_token');
        window.location.href = 'login.html';
    }

    // API Helper
    async fetchWithAuth(url, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...this.getAuthHeader(),
            ...options.headers,
        };

        const response = await fetch(url, { ...options, headers });

        if (response.status === 401) {
            this.logout();
            throw new Error('Unauthorized');
        }

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'API request failed');
        }

        return response.json();
    }

    getAuthHeader() {
        return this.token ? { 'Authorization': `Bearer ${this.token}` } : {};
    }


    // User Data Methods
    async loadUserData() {
        if (!this.token) return;

        try {
            // Fetch records
            this.records = await this.fetchWithAuth(`${BASE_URL}/records`);
            // TODO: Fetch access logs when the endpoint is ready
            this.accessLogs = [];

            this.updateUI();
        } catch (error) {
            console.error("Failed to load user data:", error);
            this.showAlert('Failed to load user data. Please try logging in again.', 'danger');
        }
    }

    // Record Management
    async uploadRecord(recordData) {
        if (!this.token) return { success: false, message: 'User not authenticated' };

        try {
            const newRecord = await this.fetchWithAuth(`${BASE_URL}/records/upload`, {
                method: 'POST',
                body: JSON.stringify({
                    fileName: recordData.fileName,
                    description: recordData.description,
                    category: recordData.category,
                    encrypted: recordData.encrypted,
                    fileSize: recordData.fileSize || 0
                })
            });

            this.records.push(newRecord);
            this.updateRecordsTable(); // Refresh UI
            return { success: true, record: newRecord };

        } catch (error) {
            console.error("Upload error:", error);
            return { success: false, message: error.message };
        }
    }

    async shareRecord(recordId, doctorEmail, expiryHours) {
        // TODO: Implement when share endpoint is ready
        this.showAlert('Sharing functionality is not yet connected to the backend.', 'info');
        return { success: false, message: 'Not implemented' };
    }

    // Settings Management
    async changePassword(currentPassword, newPassword) {
        // TODO: Implement when change password endpoint is ready
        this.showAlert('Password change is not yet connected to the backend.', 'info');
        return { success: false, message: 'Not implemented' };
    }

    async deleteAccount() {
        // TODO: Implement when delete account endpoint is ready
        this.showAlert('Account deletion is not yet connected to the backend.', 'info');
        return { success: false, message: 'Not implemented' };
    }

    // UI Update Methods
    updateUI() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';

        switch (currentPage) {
            case 'dashboard.html':
                this.updateDashboard();
                break;
            case 'records.html':
                this.updateRecordsPage();
                break;
        }
        this.updateNavbarUser();
    }

    updateNavbarUser() {
        const userDisplayElements = document.querySelectorAll('#userDisplayName');
        const welcomeElements = document.querySelectorAll('#welcomeUserName');
        
        if (this.currentUser) {
            // For now, we only have email. We can expand this later.
            const displayName = this.currentUser.email.split('@')[0];
            userDisplayElements.forEach(el => el.textContent = displayName);
            welcomeElements.forEach(el => el.textContent = displayName);
        }
    }

    updateDashboard() {
        if (!this.currentUser) return;
        document.getElementById('totalRecords').textContent = this.records.length;
        document.getElementById('lastAccessed').textContent = 'N/A'; // This was a simulated feature
        document.getElementById('pendingRequests').textContent = this.accessLogs.length;

        // Update profile information in settings modal
        document.getElementById('profileName').textContent = 'N/A'; // Need to fetch this
        document.getElementById('profileEmail').textContent = this.currentUser.email;
    }

    updateRecordsPage() {
        this.updateRecordsTable();
        this.updateAccessLogsTable();
        this.updateShareRecordModal();
    }

    updateRecordsTable() {
        const tbody = document.getElementById('recordsTableBody');
        const noRecordsMessage = document.getElementById('noRecordsMessage');
        const tableContainer = document.getElementById('recordsTableContainer');

        if (!this.records || this.records.length === 0) {
            tableContainer.classList.add('d-none');
            noRecordsMessage.classList.remove('d-none');
            return;
        }

        tableContainer.classList.remove('d-none');
        noRecordsMessage.classList.add('d-none');

        tbody.innerHTML = this.records.map(record => `
            <tr>
                <td>
                    <i class="fas fa-file-alt text-primary me-2"></i>
                    ${record.fileName}
                </td>
                <td>
                    <span class="category-badge category-${record.category}">
                        ${this.formatCategory(record.category)}
                    </span>
                </td>
                <td>${this.formatDate(new Date(record.uploadDate))}</td>
                <td>
                    <div class="btn-group btn-group-sm" role="group">
                        <button type="button" class="btn btn-outline-primary" onclick="app.viewRecord('${record.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button type="button" class="btn btn-outline-success" onclick="app.showShareModal('${record.id}')">
                            <i class="fas fa-share-alt"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    updateAccessLogsTable() {
        const tbody = document.getElementById('accessLogsTableBody');
        const noLogsMessage = document.getElementById('noAccessLogsMessage');

        if (this.accessLogs.length === 0) {
            tbody.innerHTML = '';
            noLogsMessage.classList.remove('d-none');
            return;
        }

        noLogsMessage.classList.add('d-none');
        // ... rendering logic for access logs ...
    }

    updateShareRecordModal() {
        const select = document.getElementById('shareRecordSelect');
        if (select) {
            select.innerHTML = '<option value="">Select a record...</option>' +
                this.records.map(record => `
                    <option value="${record.id}">${record.fileName}</option>
                `).join('');
        }
    }

    // Modal Methods
    viewRecord(recordId) {
        const record = this.records.find(r => r.id == recordId);
        if (!record) return;

        document.getElementById('viewFileName').textContent = record.fileName;
        document.getElementById('viewCategory').textContent = this.formatCategory(record.category);
        document.getElementById('viewUploadDate').textContent = this.formatDate(new Date(record.uploadDate));
        document.getElementById('viewDescription').textContent = record.description;
        document.getElementById('viewEncrypted').innerHTML = record.encrypted ?
            '<i class="fas fa-check text-success"></i> Yes' :
            '<i class="fas fa-times text-danger"></i> No';

        const modal = new bootstrap.Modal(document.getElementById('viewRecordModal'));
        modal.show();
    }

    showShareModal(recordId = null) {
        if (recordId) {
            document.getElementById('shareRecordSelect').value = recordId;
        }
        const modal = new bootstrap.Modal(document.getElementById('shareRecordModal'));
        modal.show();
    }

    // Event Binding
    bindEvents() {
        document.addEventListener('click', (e) => {
            if (e.target.id === 'logoutBtn' || e.target.closest('#logoutBtn')) {
                e.preventDefault();
                this.logout();
            }
        });

        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', this.handleLogin.bind(this));
            this.bindPasswordToggle('togglePassword', 'password');
        }

        const signupForm = document.getElementById('signupForm');
        if (signupForm) {
            signupForm.addEventListener('submit', this.handleSignup.bind(this));
            this.bindPasswordToggle('toggleSignupPassword', 'signupPassword');
            this.bindPasswordToggle('toggleConfirmPassword', 'confirmPassword');
            this.bindSignupValidation();
        }

        const uploadForm = document.getElementById('uploadForm');
        if (uploadForm) {
            uploadForm.addEventListener('submit', this.handleUpload.bind(this));
            this.bindFileUpload();
        }

        // ... other bindings ...
    }

    bindPasswordToggle(toggleId, inputId) {
        const toggle = document.getElementById(toggleId);
        const input = document.getElementById(inputId);
        
        if (toggle && input) {
            toggle.addEventListener('click', () => {
                const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
                input.setAttribute('type', type);
                toggle.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
            });
        }
    }

    bindSignupValidation() {
        // This remains largely the same
        const form = document.getElementById('signupForm');
        const submitBtn = document.getElementById('signupBtn');
        const inputs = form.querySelectorAll('input[required]');
        const agreeTerms = document.getElementById('agreeTerms');

        const validateForm = () => {
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            let isValid = true;
            inputs.forEach(input => { if (!input.value.trim()) isValid = false; });
            if (password.length < 8) isValid = false;
            if (password !== confirmPassword) isValid = false;
            if (!agreeTerms.checked) isValid = false;
            submitBtn.disabled = !isValid;
        };

        inputs.forEach(input => input.addEventListener('input', validateForm));
        agreeTerms.addEventListener('change', validateForm);
    }

    bindFileUpload() {
        // This remains the same
        const fileInput = document.getElementById('fileUpload');
        const preview = document.getElementById('filePreview');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    document.getElementById('fileName').textContent = file.name;
                    document.getElementById('fileSize').textContent = this.formatFileSize(file.size);
                    preview.classList.remove('d-none');
                } else {
                    preview.classList.add('d-none');
                }
            });
        }
    }

    // Form Handlers
    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const loginBtn = document.getElementById('loginBtn');
        const errorDiv = document.getElementById('loginError');
        
        this.setButtonLoading(loginBtn, true);
        
        const result = await this.login(email, password);

        if (result.success) {
            window.location.href = 'dashboard.html';
        } else {
            this.showError(errorDiv, 'loginErrorMessage', result.message);
            this.setButtonLoading(loginBtn, false);
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        const formData = {
            name: document.getElementById('fullName').value,
            email: document.getElementById('signupEmail').value,
            password: document.getElementById('signupPassword').value
        };
        const signupBtn = document.getElementById('signupBtn');
        const errorDiv = document.getElementById('signupError');
        
        this.setButtonLoading(signupBtn, true);
        
        const result = await this.signup(formData);

        if (result.success) {
            window.location.href = 'dashboard.html';
        } else {
            this.showError(errorDiv, 'signupErrorMessage', result.message);
            this.setButtonLoading(signupBtn, false);
        }
    }

    async handleUpload(e) {
        e.preventDefault();
        
        const fileInput = document.getElementById('fileUpload');
        const file = fileInput.files[0];
        
        if (!file) {
            this.showError(document.getElementById('uploadError'), 'uploadErrorMessage', 'Please select a file');
            return;
        }
        
        const recordData = {
            fileName: file.name,
            description: document.getElementById('description').value,
            category: document.getElementById('category').value,
            encrypted: document.getElementById('encryptFile').checked,
            fileSize: file.size
        };
        
        const uploadBtn = document.getElementById('uploadBtn');
        this.setButtonLoading(uploadBtn, true);
        
        const result = await this.uploadRecord(recordData);
        
        if (result.success) {
            this.showSuccess(document.getElementById('uploadSuccess'), 'uploadSuccessMessage', 'File uploaded successfully!');
            document.getElementById('uploadForm').reset();
            document.getElementById('filePreview').classList.add('d-none');
        } else {
            this.showError(document.getElementById('uploadError'), 'uploadErrorMessage', result.message);
        }
        
        this.setButtonLoading(uploadBtn, false);
    }

    // Utility Methods (mostly unchanged)
    setButtonLoading(button, loading) {
        if (loading) {
            button.disabled = true;
            button.classList.add('btn-loading');
            const textSpan = button.querySelector('span');
            if (textSpan) textSpan.textContent = 'Loading...';
        } else {
            button.disabled = false;
            button.classList.remove('btn-loading');
            const textSpan = button.querySelector('span');
            if (textSpan) {
                if (button.id === 'loginBtn') textSpan.textContent = 'Sign In';
                else if (button.id === 'signupBtn') textSpan.textContent = 'Create Account';
                else if (button.id === 'uploadBtn') textSpan.textContent = 'Upload Record';
            }
        }
    }

    showError(errorDiv, messageId, message) {
        if (errorDiv && messageId) {
            document.getElementById(messageId).textContent = message;
            errorDiv.classList.remove('d-none');
            setTimeout(() => errorDiv.classList.add('d-none'), 5000);
        }
    }

    showSuccess(successDiv, messageId, message) {
        if (successDiv && messageId) {
            document.getElementById(messageId).textContent = message;
            successDiv.classList.remove('d-none');
            setTimeout(() => successDiv.classList.add('d-none'), 5000);
        }
    }

    showAlert(message, type = 'info') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
        alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        alertDiv.innerHTML = `${message}<button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;
        document.body.appendChild(alertDiv);
        setTimeout(() => alertDiv.remove(), 5000);
    }

    formatDate(date) {
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    formatCategory(category) {
        const categories = { 'prescription': 'Prescription', 'lab-report': 'Lab Report', 'imaging': 'Imaging', 'vaccination': 'Vaccination', 'consultation': 'Consultation', 'other': 'Other' };
        return categories[category] || category;
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.app = new MedVaultApp();
});
