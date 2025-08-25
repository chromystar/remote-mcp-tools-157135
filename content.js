// Content script for ChatGPT integration
(function() {
    'use strict';
    
    let mcpButton = null;
    let mcpToolsPanel = null;
    let availableTools = [];
    
    // Initialize the extension when the page loads
    init();
    
    /**
     * Initialize the MCP Tools integration
     */
    function init() {
        // Wait for ChatGPT interface to load
        waitForElement('[data-testid="send-button"], button[data-testid*="send"]', () => {
            createMCPButton();
            createToolsPanel();
        });
        
        // Listen for navigation changes in SPA
        observeUrlChanges();
    }
    
    /**
     * Wait for a specific element to appear in the DOM
     */
    function waitForElement(selector, callback, maxAttempts = 50) {
        let attempts = 0;
        
        function check() {
            const element = document.querySelector(selector);
            if (element) {
                callback(element);
            } else if (attempts < maxAttempts) {
                attempts++;
                setTimeout(check, 200);
            }
        }
        
        check();
    }
    
    /**
     * Create and inject the MCP Tools button
     */
    function createMCPButton() {
        if (mcpButton) return;
        
        // Find the chat input area or send button container
        const chatContainer = document.querySelector('[data-testid="send-button"]')?.parentElement ||
                             document.querySelector('form')?.parentElement ||
                             document.querySelector('[role="textbox"]')?.parentElement;
        
        if (!chatContainer) {
            setTimeout(createMCPButton, 1000);
            return;
        }
        
        // Create the MCP button
        mcpButton = document.createElement('button');
        mcpButton.id = 'mcp-tools-button';
        mcpButton.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
            <span>MCP Tools</span>
        `;
        mcpButton.className = 'mcp-tools-btn';
        mcpButton.title = 'Load MCP Tools';
        
        // Add click handler
        mcpButton.addEventListener('click', handleMCPButtonClick);
        
        // Insert button near the send button
        chatContainer.insertBefore(mcpButton, chatContainer.firstChild);
    }
    
    /**
     * Create the tools panel
     */
    function createToolsPanel() {
        if (mcpToolsPanel) return;
        
        mcpToolsPanel = document.createElement('div');
        mcpToolsPanel.id = 'mcp-tools-panel';
        mcpToolsPanel.className = 'mcp-tools-panel hidden';
        mcpToolsPanel.innerHTML = `
            <div class="mcp-panel-header">
                <h3>MCP Tools</h3>
                <button id="mcp-close-panel" class="mcp-close-btn">×</button>
            </div>
            <div class="mcp-panel-content">
                <div id="mcp-tools-list">Loading tools...</div>
            </div>
        `;
        
        // Add to page
        document.body.appendChild(mcpToolsPanel);
        
        // Add close handler
        document.getElementById('mcp-close-panel').addEventListener('click', () => {
            mcpToolsPanel.classList.add('hidden');
        });
    }
    
    /**
     * Handle MCP button click
     */
    async function handleMCPButtonClick() {
        try {
            mcpButton.disabled = true;
            mcpButton.innerHTML = `
                <div class="mcp-spinner"></div>
                <span>Loading...</span>
            `;
            
            // Get settings
            const settings = await chrome.storage.sync.get(['mcpServerUrl', 'mcpAuthToken']);
            
            if (!settings.mcpServerUrl) {
                showError('Please configure your MCP server in the extension settings first.');
                return;
            }
            
            // Fetch tools from MCP server
            const tools = await fetchMCPTools(settings.mcpServerUrl, settings.mcpAuthToken);
            availableTools = tools;
            
            // Update tools panel
            updateToolsPanel(tools);
            
            // Show panel
            mcpToolsPanel.classList.remove('hidden');
            
        } catch (error) {
            console.error('Error loading MCP tools:', error);
            showError('Failed to load MCP tools: ' + error.message);
        } finally {
            // Reset button
            mcpButton.disabled = false;
            mcpButton.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
                <span>MCP Tools</span>
            `;
        }
    }
    
    /**
     * Fetch tools from MCP server
     */
    async function fetchMCPTools(serverUrl, authToken) {
        const response = await fetch(`${serverUrl}/tools`, {
            method: 'GET',
            headers: {
                'Authorization': authToken ? `Bearer ${authToken}` : '',
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        return data.tools || data; // Handle different response formats
    }
    
    /**
     * Update the tools panel with fetched tools
     */
    function updateToolsPanel(tools) {
        const toolsList = document.getElementById('mcp-tools-list');
        
        if (!tools || tools.length === 0) {
            toolsList.innerHTML = '<p class="mcp-no-tools">No tools available</p>';
            return;
        }
        
        toolsList.innerHTML = tools.map(tool => `
            <div class="mcp-tool-item" data-tool-name="${tool.name}">
                <div class="mcp-tool-header">
                    <h4>${tool.name}</h4>
                    <button class="mcp-use-tool-btn" data-tool-name="${tool.name}">Use Tool</button>
                </div>
                <p class="mcp-tool-description">${tool.description || 'No description available'}</p>
                ${tool.inputSchema ? `
                    <details class="mcp-tool-schema">
                        <summary>Parameters</summary>
                        <pre>${JSON.stringify(tool.inputSchema, null, 2)}</pre>
                    </details>
                ` : ''}
            </div>
        `).join('');
        
        // Add click handlers for tool buttons
        toolsList.querySelectorAll('.mcp-use-tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const toolName = e.target.dataset.toolName;
                insertToolIntoChat(toolName);
            });
        });
    }
    
    /**
     * Insert tool usage into ChatGPT chat
     */
    function insertToolIntoChat(toolName) {
        const tool = availableTools.find(t => t.name === toolName);
        if (!tool) return;
        
        // Find the chat input
        const chatInput = document.querySelector('[role="textbox"], textarea[placeholder*="Message"]');
        if (!chatInput) {
            showError('Could not find chat input field');
            return;
        }
        
        // Create tool usage text
        const toolText = `Please use the MCP tool "${toolName}" ${tool.description ? `(${tool.description})` : ''}. ` +
                        `The tool is available on the configured MCP server.`;
        
        // Insert text
        chatInput.value = toolText;
        chatInput.textContent = toolText;
        
        // Trigger input events
        chatInput.dispatchEvent(new Event('input', { bubbles: true }));
        chatInput.dispatchEvent(new Event('change', { bubbles: true }));
        
        // Focus the input
        chatInput.focus();
        
        // Close panel
        mcpToolsPanel.classList.add('hidden');
    }
    
    /**
     * Show error message
     */
    function showError(message) {
        // Create error notification
        const errorDiv = document.createElement('div');
        errorDiv.className = 'mcp-error-notification';
        errorDiv.textContent = message;
        
        document.body.appendChild(errorDiv);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 5000);
    }
    
    /**
     * Observe URL changes for SPA navigation
     */
    function observeUrlChanges() {
        let currentUrl = location.href;
        
        const observer = new MutationObserver(() => {
            if (location.href !== currentUrl) {
                currentUrl = location.href;
                
                // Reinitialize on navigation
                setTimeout(() => {
                    if (!document.getElementById('mcp-tools-button')) {
                        createMCPButton();
                    }
                }, 1000);
            }
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
    
})();