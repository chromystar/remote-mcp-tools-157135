// Popup JavaScript for MCP Tools Hub extension
document.addEventListener('DOMContentLoaded', function() {
    const connectionStatus = document.getElementById('connectionStatus');
    const toolsInfo = document.getElementById('toolsInfo');
    const toolsCount = document.getElementById('toolsCount');
    const openSettingsBtn = document.getElementById('openSettings');
    const refreshToolsBtn = document.getElementById('refreshTools');
    
    // Initialize popup
    init();
    
    // Event listeners
    openSettingsBtn.addEventListener('click', openSettings);
    refreshToolsBtn.addEventListener('click', refreshConnection);
    
    /**
     * Initialize the popup
     */
    async function init() {
        await checkConnection();
    }
    
    /**
     * Check connection and load tools count
     */
    async function checkConnection() {
        try {
            connectionStatus.textContent = 'Checking connection...';
            connectionStatus.className = 'status disconnected';
            refreshToolsBtn.disabled = true;
            
            // Get settings first
            const settings = await chrome.storage.sync.get(['mcpServerUrl', 'mcpAuthToken']);
            
            if (!settings.mcpServerUrl) {
                connectionStatus.textContent = 'No MCP server configured';
                connectionStatus.className = 'status disconnected';
                toolsInfo.style.display = 'none';
                return;
            }
            
            // Test connection and get tools
            const response = await new Promise((resolve) => {
                chrome.runtime.sendMessage(
                    { action: 'getTools' },
                    resolve
                );
            });
            
            if (response.error) {
                connectionStatus.textContent = `Connection failed: ${response.error}`;
                connectionStatus.className = 'status disconnected';
                toolsInfo.style.display = 'none';
            } else {
                const toolsLength = response.tools ? response.tools.length : 0;
                connectionStatus.textContent = `Connected to ${settings.mcpServerUrl}`;
                connectionStatus.className = 'status connected';
                toolsCount.textContent = toolsLength;
                toolsInfo.style.display = 'block';
            }
            
        } catch (error) {
            connectionStatus.textContent = `Error: ${error.message}`;
            connectionStatus.className = 'status disconnected';
            toolsInfo.style.display = 'none';
        } finally {
            refreshToolsBtn.disabled = false;
        }
    }
    
    /**
     * Open extension settings
     */
    function openSettings() {
        if (chrome.runtime.openOptionsPage) {
            chrome.runtime.openOptionsPage();
        } else {
            window.open(chrome.runtime.getURL('options.html'));
        }
        window.close();
    }
    
    /**
     * Refresh connection status
     */
    async function refreshConnection() {
        await checkConnection();
    }
});