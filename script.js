// MedVault Frontend Application Logic

// Application State Management
class MedVaultApp {
    constructor() {
        this.currentUser = null;
        this.records = [];
        this.accessLogs = [];
        this.init();
    }

    init() {
        // Check if user is logged in
        this.checkAuthStatus();
        this.bindEvents();
        this.loadUserData();
    }

    // Authentication Methods
    checkAuthStatus() {
        const userData = localStorage.getItem('medvault_user');
        if (userData) {
            this.currentUser = JSON.parse(userData);
        }

        // Redirect logic based on page and auth status
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const publicPages = ['index.html', 'login.html', 'signup.html', ''];
        const privatPages = ['dashboard.html', 'upload.html', 'records.html'];

        if (!this.currentUser && privatPages.includes(currentPage)) {
            window.location.href = 'login.html';
        } else if (this.currentUser && publicPages.includes(currentPage) && currentPage !== 'index.html') {
            window.location.href = 'dashboard.html';
        }
    }

    login(email, password) {
        // Simulate login validation
        const users = JSON.parse(localStorage.getItem('medvault_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            this.currentUser = user;
            localStorage.setItem('medvault_user', JSON.stringify(user));
            
            // Update last accessed
            this.updateLastAccessed();
            
            return { success: true };
        } else {
            return { success: false, message: 'Invalid email or password' };
        }
    }

    signup(userData) {
        const users = JSON.parse(localStorage.getItem('medvault_users') || '[]');
        
        // Check if user already exists
        if (users.some(u => u.email === userData.email)) {
            return { success: false, message: 'User with this email already exists' };
        }

        // Create new user
        const newUser = {
            id: Date.now().toString(),
            name: userData.name,
            email: userData.email,
            password: userData.password,
            createdAt: new Date().toISOString(),
            lastAccessed: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('medvault_users', JSON.stringify(users));

        // Auto login after signup
        this.currentUser = newUser;
        localStorage.setItem('medvault_user', JSON.stringify(newUser));

        return { success: true };
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('medvault_user');
        window.location.href = 'login.html';
    }

    // User Data Methods
    loadUserData() {
        if (!this.currentUser) return;

        // Load user's records
        const allRecords = JSON.parse(localStorage.getItem('medvault_records') || '[]');
        this.records = allRecords.filter(record => record.userId === this.currentUser.id);

        // Load access logs
        const allLogs = JSON.parse(localStorage.getItem('medvault_access_logs') || '[]');
        this.accessLogs = allLogs.filter(log => log.userId === this.currentUser.id);

        // Update UI if on appropriate pages
        this.updateUI();
    }

    updateLastAccessed() {
        if (!this.currentUser) return;

        this.currentUser.lastAccessed = new Date().toISOString();
        localStorage.setItem('medvault_user', JSON.stringify(this.currentUser));

        // Update in users array
        const users = JSON.parse(localStorage.getItem('medvault_users') || '[]');
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            users[userIndex].lastAccessed = this.currentUser.lastAccessed;
            localStorage.setItem('medvault_users', JSON.stringify(users));
        }
    }

    // Record Management
    uploadRecord(recordData) {
        if (!this.currentUser) return { success: false, message: 'User not authenticated' };

        const newRecord = {
            id: Date.now().toString(),
            userId: this.currentUser.id,
            fileName: recordData.fileName,
            description: recordData.description,
            category: recordData.category,
            encrypted: recordData.encrypted,
            uploadDate: new Date().toISOString(),
            fileSize: recordData.fileSize || 0
        };

        // Save to localStorage
        const allRecords = JSON.parse(localStorage.getItem('medvault_records') || '[]');
        allRecords.push(newRecord);
        localStorage.setItem('medvault_records', JSON.stringify(allRecords));

        // Update local records
        this.records.push(newRecord);

        return { success: true, record: newRecord };
    }

    shareRecord(recordId, doctorEmail, expiryHours) {
        if (!this.currentUser) return { success: false, message: 'User not authenticated' };

        const record = this.records.find(r => r.id === recordId);
        if (!record) return { success: false, message: 'Record not found' };

        // Create access log entry
        const accessLog = {
            id: Date.now().toString(),
            userId: this.currentUser.id,
            recordId: recordId,
            recordName: record.fileName,
            accessedBy: doctorEmail,
            timestamp: new Date().toISOString(),
            expiryDate: new Date(Date.now() + expiryHours * 60 * 60 * 1000).toISOString(),
            status: 'pending'
        };

        // Save access log
        const allLogs = JSON.parse(localStorage.getItem('medvault_access_logs') || '[]');
        allLogs.push(accessLog);
        localStorage.setItem('medvault_access_logs', JSON.stringify(allLogs));

        // Update local logs
        this.accessLogs.push(accessLog);

        return { success: true };
    }

    // Settings Management
    changePassword(currentPassword, newPassword) {
        if (!this.currentUser) return { success: false, message: 'User not authenticated' };

        if (this.currentUser.password !== currentPassword) {
            return { success: false, message: 'Current password is incorrect' };
        }

        // Update password
        this.currentUser.password = newPassword;
        localStorage.setItem('medvault_user', JSON.stringify(this.currentUser));

        // Update in users array
        const users = JSON.parse(localStorage.getItem('medvault_users') || '[]');
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            users[userIndex].password = newPassword;
            localStorage.setItem('medvault_users', JSON.stringify(users));
        }

        return { success: true };
    }

    deleteAccount() {
        if (!this.currentUser) return { success: false, message: 'User not authenticated' };

        // Remove user from users array
        const users = JSON.parse(localStorage.getItem('medvault_users') || '[]');
        const filteredUsers = users.filter(u => u.id !== this.currentUser.id);
        localStorage.setItem('medvault_users', JSON.stringify(filteredUsers));

        // Remove user's records
        const allRecords = JSON.parse(localStorage.getItem('medvault_records') || '[]');
        const filteredRecords = allRecords.filter(r => r.userId !== this.currentUser.id);
        localStorage.setItem('medvault_records', JSON.stringify(filteredRecords));

        // Remove user's access logs
        const allLogs = JSON.parse(localStorage.getItem('medvault_access_logs') || '[]');
        const filteredLogs = allLogs.filter(l => l.userId !== this.currentUser.id);
        localStorage.setItem('medvault_access_logs', JSON.stringify(filteredLogs));

        // Logout
        this.logout();

        return { success: true };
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

        // Update navbar user display on all pages
        this.updateNavbarUser();
    }

    updateNavbarUser() {
        const userDisplayElements = document.querySelectorAll('#userDisplayName');
        const welcomeElements = document.querySelectorAll('#welcomeUserName');
        
        if (this.currentUser) {
            const firstName = this.currentUser.name.split(' ')[0];
            userDisplayElements.forEach(el => el.textContent = firstName);
            welcomeElements.forEach(el => el.textContent = firstName);
        }
    }

    updateDashboard() {
        if (!this.currentUser) return;

        // Update statistics
        document.getElementById('totalRecords').textContent = this.records.length;
        
        const lastAccessedEl = document.getElementById('lastAccessed');
        if (this.currentUser.lastAccessed) {
            const lastAccessed = new Date(this.currentUser.lastAccessed);
            lastAccessedEl.textContent = this.formatDate(lastAccessed);
        }

        const pendingLogs = this.accessLogs.filter(log => log.status === 'pending');
        document.getElementById('pendingRequests').textContent = pendingLogs.length;

        // Update profile information in settings modal
        document.getElementById('profileName').textContent = this.currentUser.name;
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

        if (this.records.length === 0) {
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

        tbody.innerHTML = this.accessLogs.map(log => `
            <tr>
                <td>
                    <i class="fas fa-file-alt text-primary me-2"></i>
                    ${log.recordName}
                </td>
                <td>
                    <i class="fas fa-user-md text-info me-2"></i>
                    ${log.accessedBy}
                </td>
                <td>${this.formatDate(new Date(log.timestamp))}</td>
                <td>
                    <span class="status-badge status-${log.status}">
                        ${log.status}
                    </span>
                </td>
            </tr>
        `).join('');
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
        const record = this.records.find(r => r.id === recordId);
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
        // Logout buttons
        document.addEventListener('click', (e) => {
            if (e.target.id === 'logoutBtn' || e.target.closest('#logoutBtn')) {
                e.preventDefault();
                this.logout();
            }
        });

        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', this.handleLogin.bind(this));
            this.bindPasswordToggle('togglePassword', 'password');
        }

        // Signup form
        const signupForm = document.getElementById('signupForm');
        if (signupForm) {
            signupForm.addEventListener('submit', this.handleSignup.bind(this));
            this.bindPasswordToggle('toggleSignupPassword', 'signupPassword');
            this.bindPasswordToggle('toggleConfirmPassword', 'confirmPassword');
            this.bindSignupValidation();
        }

        // Upload form
        const uploadForm = document.getElementById('uploadForm');
        if (uploadForm) {
            uploadForm.addEventListener('submit', this.handleUpload.bind(this));
            this.bindFileUpload();
        }

        // Share record form
        const shareForm = document.getElementById('shareRecordForm');
        if (shareForm) {
            document.getElementById('shareRecordBtn')?.addEventListener('click', this.handleShareRecord.bind(this));
        }

        // Change password form
        const changePasswordForm = document.getElementById('changePasswordForm');
        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', this.handleChangePassword.bind(this));
        }

        // Delete account
        document.getElementById('confirmDeleteAccount')?.addEventListener('click', this.handleDeleteAccount.bind(this));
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
        const form = document.getElementById('signupForm');
        const submitBtn = document.getElementById('signupBtn');
        const inputs = form.querySelectorAll('input[required]');
        const agreeTerms = document.getElementById('agreeTerms');

        const validateForm = () => {
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            let isValid = true;
            
            // Check all required fields
            inputs.forEach(input => {
                if (!input.value.trim()) isValid = false;
            });

            // Check password length
            if (password.length < 8) isValid = false;

            // Check password match
            if (password !== confirmPassword) isValid = false;

            // Check terms agreement
            if (!agreeTerms.checked) isValid = false;

            submitBtn.disabled = !isValid;
        };

        inputs.forEach(input => input.addEventListener('input', validateForm));
        agreeTerms.addEventListener('change', validateForm);
    }

    bindFileUpload() {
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
    handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const loginBtn = document.getElementById('loginBtn');
        const errorDiv = document.getElementById('loginError');
        
        // Show loading state
        this.setButtonLoading(loginBtn, true);
        
        setTimeout(() => {
            const result = this.login(email, password);
            
            if (result.success) {
                window.location.href = 'dashboard.html';
            } else {
                this.showError(errorDiv, 'loginErrorMessage', result.message);
                this.setButtonLoading(loginBtn, false);
            }
        }, 1000); // Simulate network delay
    }

    handleSignup(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('fullName').value,
            email: document.getElementById('signupEmail').value,
            password: document.getElementById('signupPassword').value
        };
        
        const signupBtn = document.getElementById('signupBtn');
        const errorDiv = document.getElementById('signupError');
        
        this.setButtonLoading(signupBtn, true);
        
        setTimeout(() => {
            const result = this.signup(formData);
            
            if (result.success) {
                window.location.href = 'dashboard.html';
            } else {
                this.showError(errorDiv, 'signupErrorMessage', result.message);
                this.setButtonLoading(signupBtn, false);
            }
        }, 1000);
    }

    handleUpload(e) {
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
        
        setTimeout(() => {
            const result = this.uploadRecord(recordData);
            
            if (result.success) {
                this.showSuccess(document.getElementById('uploadSuccess'), 'uploadSuccessMessage', 'File uploaded successfully!');
                document.getElementById('uploadForm').reset();
                document.getElementById('filePreview').classList.add('d-none');
                this.setButtonLoading(uploadBtn, false);
            } else {
                this.showError(document.getElementById('uploadError'), 'uploadErrorMessage', result.message);
                this.setButtonLoading(uploadBtn, false);
            }
        }, 2000); // Simulate upload time
    }

    handleShareRecord(e) {
        e.preventDefault();
        
        const recordId = document.getElementById('shareRecordSelect').value;
        const doctorEmail = document.getElementById('doctorEmail').value;
        const expiryHours = parseInt(document.getElementById('accessExpiry').value);
        
        if (!recordId || !doctorEmail) {
            this.showAlert('Please fill in all required fields', 'danger');
            return;
        }
        
        const result = this.shareRecord(recordId, doctorEmail, expiryHours);
        
        if (result.success) {
            this.showAlert('Record shared successfully!', 'success');
            bootstrap.Modal.getInstance(document.getElementById('shareRecordModal')).hide();
            document.getElementById('shareRecordForm').reset();
            this.updateAccessLogsTable();
        } else {
            this.showAlert(result.message, 'danger');
        }
    }

    handleChangePassword(e) {
        e.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmNewPassword = document.getElementById('confirmNewPassword').value;
        
        if (newPassword !== confirmNewPassword) {
            this.showAlert('New passwords do not match', 'danger');
            return;
        }
        
        if (newPassword.length < 8) {
            this.showAlert('New password must be at least 8 characters long', 'danger');
            return;
        }
        
        const result = this.changePassword(currentPassword, newPassword);
        
        if (result.success) {
            this.showAlert('Password changed successfully!', 'success');
            document.getElementById('changePasswordForm').reset();
        } else {
            this.showAlert(result.message, 'danger');
        }
    }

    handleDeleteAccount() {
        const result = this.deleteAccount();
        if (result.success) {
            // User will be redirected by logout() in deleteAccount()
        }
    }

    // Utility Methods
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
                // Restore original text based on button id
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
        // Create and show a temporary alert
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
        alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(alertDiv);
        
        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    }

    formatDate(date) {
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    formatCategory(category) {
        const categories = {
            'prescription': 'Prescription',
            'lab-report': 'Lab Report',
            'imaging': 'Imaging',
            'vaccination': 'Vaccination',
            'consultation': 'Consultation',
            'other': 'Other'
        };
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

// Add some demo data for testing (remove in production)
document.addEventListener('DOMContentLoaded', function() {
    // Only add demo data if no users exist
    const existingUsers = localStorage.getItem('medvault_users');
    if (!existingUsers) {
        const demoUsers = [
            {
                id: 'demo1',
                name: 'John Doe',
                email: 'john@example.com',
                password: 'password123',
                createdAt: new Date().toISOString(),
                lastAccessed: new Date().toISOString()
            }
        ];
        localStorage.setItem('medvault_users', JSON.stringify(demoUsers));
        
        // Add demo records
        const demoRecords = [
            {
                id: 'record1',
                userId: 'demo1',
                fileName: 'Blood_Test_Results.pdf',
                description: 'Complete blood count and lipid panel results',
                category: 'lab-report',
                encrypted: true,
                uploadDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                fileSize: 245760
            },
            {
                id: 'record2',
                userId: 'demo1',
                fileName: 'Prescription_Medication.jpg',
                description: 'Current prescription for blood pressure medication',
                category: 'prescription',
                encrypted: true,
                uploadDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                fileSize: 1048576
            }
        ];
        localStorage.setItem('medvault_records', JSON.stringify(demoRecords));
        
        // Add demo access logs
        const demoLogs = [
            {
                id: 'log1',
                userId: 'demo1',
                recordId: 'record1',
                recordName: 'Blood_Test_Results.pdf',
                accessedBy: 'dr.smith@hospital.com',
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                expiryDate: new Date(Date.now() + 22 * 60 * 60 * 1000).toISOString(),
                status: 'viewed'
            }
        ];
        localStorage.setItem('medvault_access_logs', JSON.stringify(demoLogs));
    }
});
