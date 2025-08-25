// Options page JavaScript for MCP Tools Hub extension
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('settingsForm');
    const serverUrlInput = document.getElementById('serverUrl');
    const authTokenInput = document.getElementById('authToken');
    const testConnectionBtn = document.getElementById('testConnection');
    const statusDiv = document.getElementById('status');
    const connectionStatus = document.getElementById('connectionStatus');
    
    // Load existing settings
    loadSettings();
    
    // Form submission handler
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        saveSettings();
    });
    
    // Test connection handler
    testConnectionBtn.addEventListener('click', function() {
        testConnection();
    });
    
    /**
     * Load settings from chrome.storage.sync
     */
    async function loadSettings() {
        try {
            const result = await chrome.storage.sync.get(['mcpServerUrl', 'mcpAuthToken']);
            
            if (result.mcpServerUrl) {
                serverUrlInput.value = result.mcpServerUrl;
                document.getElementById('currentUrl').textContent = result.mcpServerUrl;
            }
            
            if (result.mcpAuthToken) {
                authTokenInput.value = result.mcpAuthToken;
                document.getElementById('currentToken').textContent = '****** (configured)';
            }
        } catch (error) {
            showStatus('Error loading settings: ' + error.message, 'error');
        }
    }
    
    /**
     * Save settings to chrome.storage.sync
     */
    async function saveSettings() {
        const serverUrl = serverUrlInput.value.trim();
        const authToken = authTokenInput.value.trim();
        
        if (!serverUrl) {
            showStatus('Please enter a server URL', 'error');
            return;
        }
        
        try {
            // Validate URL format
            new URL(serverUrl);
            
            await chrome.storage.sync.set({
                mcpServerUrl: serverUrl,
                mcpAuthToken: authToken
            });
            
            // Update current config display
            document.getElementById('currentUrl').textContent = serverUrl;
            document.getElementById('currentToken').textContent = authToken ? '****** (configured)' : 'Not configured';
            
            showStatus('Settings saved successfully!', 'success');
            
            // Clear connection status when settings change
            connectionStatus.style.display = 'none';
            
        } catch (error) {
            showStatus('Error saving settings: ' + error.message, 'error');
        }
    }
    
    /**
     * Test connection to MCP server
     */
    async function testConnection() {
        const serverUrl = serverUrlInput.value.trim();
        const authToken = authTokenInput.value.trim();
        
        if (!serverUrl) {
            showStatus('Please enter a server URL first', 'error');
            return;
        }
        
        testConnectionBtn.disabled = true;
        testConnectionBtn.textContent = 'Testing...';
        connectionStatus.style.display = 'none';
        
        try {
            // Test connection by trying to fetch tools list
            const response = await fetch(`${serverUrl}/tools`, {
                method: 'GET',
                headers: {
                    'Authorization': authToken ? `Bearer ${authToken}` : '',
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                connectionStatus.textContent = 'Connected';
                connectionStatus.className = 'connection-status connected';
                connectionStatus.style.display = 'inline-block';
                showStatus('Connection test successful!', 'success');
            } else {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
        } catch (error) {
            connectionStatus.textContent = 'Failed';
            connectionStatus.className = 'connection-status disconnected';
            connectionStatus.style.display = 'inline-block';
            showStatus('Connection test failed: ' + error.message, 'error');
        } finally {
            testConnectionBtn.disabled = false;
            testConnectionBtn.textContent = 'Test Connection';
        }
    }
    
    /**
     * Show status message
     */
    function showStatus(message, type) {
        statusDiv.textContent = message;
        statusDiv.className = `status ${type}`;
        statusDiv.style.display = 'block';
        
        // Auto-hide success messages after 3 seconds
        if (type === 'success') {
            setTimeout(() => {
                statusDiv.style.display = 'none';
            }, 3000);
        }
    }
});