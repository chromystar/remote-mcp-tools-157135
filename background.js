// Background service worker for MCP Tools Hub extension
import { MCPClient } from './mcp-client.js';

class MCPBackground {
    constructor() {
        this.mcpClient = null;
        this.initialize();
    }
    
    /**
     * Initialize the background service
     */
    initialize() {
        // Listen for extension installation/startup
        chrome.runtime.onStartup.addListener(() => this.onStartup());
        chrome.runtime.onInstalled.addListener(() => this.onInstalled());
        
        // Listen for messages from content scripts and popup
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => 
            this.handleMessage(request, sender, sendResponse)
        );
        
        // Listen for storage changes
        chrome.storage.onChanged.addListener((changes, namespace) => 
            this.onStorageChanged(changes, namespace)
        );
        
        console.log('MCP Tools Hub background service initialized');
    }
    
    /**
     * Handle extension startup
     */
    onStartup() {
        console.log('MCP Tools Hub extension started');
        this.initializeMCPClient();
    }
    
    /**
     * Handle extension installation
     */
    onInstalled() {
        console.log('MCP Tools Hub extension installed');
        this.initializeMCPClient();
    }
    
    /**
     * Initialize MCP client with stored settings
     */
    async initializeMCPClient() {
        try {
            const settings = await chrome.storage.sync.get(['mcpServerUrl', 'mcpAuthToken']);
            
            if (settings.mcpServerUrl) {
                this.mcpClient = new MCPClient(settings.mcpServerUrl, settings.mcpAuthToken);
                console.log('MCP client initialized with server:', settings.mcpServerUrl);
            }
        } catch (error) {
            console.error('Failed to initialize MCP client:', error);
        }
    }
    
    /**
     * Handle storage changes
     */
    onStorageChanged(changes, namespace) {
        if (namespace === 'sync') {
            if (changes.mcpServerUrl || changes.mcpAuthToken) {
                console.log('MCP settings changed, reinitializing client');
                this.initializeMCPClient();
            }
        }
    }
    
    /**
     * Handle messages from content scripts and popup
     */
    async handleMessage(request, sender, sendResponse) {
        try {
            switch (request.action) {
                case 'getTools':
                    return this.handleGetTools(sendResponse);
                    
                case 'executeTool':
                    return this.handleExecuteTool(request.toolName, request.parameters, sendResponse);
                    
                case 'testConnection':
                    return this.handleTestConnection(request.serverUrl, request.authToken, sendResponse);
                    
                case 'getSettings':
                    return this.handleGetSettings(sendResponse);
                    
                default:
                    sendResponse({ error: 'Unknown action: ' + request.action });
            }
        } catch (error) {
            console.error('Error handling message:', error);
            sendResponse({ error: error.message });
        }
        
        return true; // Keep message channel open for async response
    }
    
    /**
     * Handle get tools request
     */
    async handleGetTools(sendResponse) {
        if (!this.mcpClient) {
            sendResponse({ error: 'MCP client not initialized. Please check your settings.' });
            return;
        }
        
        try {
            const tools = await this.mcpClient.getTools();
            sendResponse({ success: true, tools });
        } catch (error) {
            console.error('Error fetching tools:', error);
            sendResponse({ error: 'Failed to fetch tools: ' + error.message });
        }
    }
    
    /**
     * Handle tool execution request
     */
    async handleExecuteTool(toolName, parameters, sendResponse) {
        if (!this.mcpClient) {
            sendResponse({ error: 'MCP client not initialized. Please check your settings.' });
            return;
        }
        
        try {
            const result = await this.mcpClient.executeTool(toolName, parameters);
            sendResponse({ success: true, result });
        } catch (error) {
            console.error('Error executing tool:', error);
            sendResponse({ error: 'Failed to execute tool: ' + error.message });
        }
    }
    
    /**
     * Handle connection test request
     */
    async handleTestConnection(serverUrl, authToken, sendResponse) {
        try {
            const testClient = new MCPClient(serverUrl, authToken);
            await testClient.testConnection();
            sendResponse({ success: true });
        } catch (error) {
            console.error('Connection test failed:', error);
            sendResponse({ error: 'Connection test failed: ' + error.message });
        }
    }
    
    /**
     * Handle get settings request
     */
    async handleGetSettings(sendResponse) {
        try {
            const settings = await chrome.storage.sync.get(['mcpServerUrl', 'mcpAuthToken']);
            sendResponse({ success: true, settings });
        } catch (error) {
            console.error('Error getting settings:', error);
            sendResponse({ error: 'Failed to get settings: ' + error.message });
        }
    }
}

// Initialize the background service
new MCPBackground();