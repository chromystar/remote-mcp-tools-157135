// MCP Client for communicating with MCP servers
export class MCPClient {
    constructor(serverUrl, authToken = null) {
        this.serverUrl = serverUrl.replace(/\/$/, ''); // Remove trailing slash
        this.authToken = authToken;
        this.headers = {
            'Content-Type': 'application/json'
        };
        
        if (this.authToken) {
            this.headers['Authorization'] = `Bearer ${this.authToken}`;
        }
    }
    
    /**
     * Test connection to the MCP server
     */
    async testConnection() {
        try {
            const response = await fetch(`${this.serverUrl}/health`, {
                method: 'GET',
                headers: this.headers
            });
            
            if (!response.ok) {
                // If /health endpoint doesn't exist, try /tools as fallback
                return this.getTools();
            }
            
            return await response.json();
        } catch (error) {
            throw new Error(`Connection failed: ${error.message}`);
        }
    }
    
    /**
     * Get available tools from the MCP server
     */
    async getTools() {
        try {
            const response = await fetch(`${this.serverUrl}/tools`, {
                method: 'GET',
                headers: this.headers
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            
            // Handle different response formats
            if (data.tools) {
                return data.tools;
            } else if (Array.isArray(data)) {
                return data;
            } else if (data.result && Array.isArray(data.result)) {
                return data.result;
            } else {
                console.warn('Unexpected tools response format:', data);
                return [];
            }
            
        } catch (error) {
            console.error('Error fetching tools:', error);
            throw new Error(`Failed to fetch tools: ${error.message}`);
        }
    }
    
    /**
     * Execute a tool on the MCP server
     */
    async executeTool(toolName, parameters = {}) {
        try {
            const requestBody = {
                tool: toolName,
                parameters: parameters
            };
            
            const response = await fetch(`${this.serverUrl}/tools/execute`, {
                method: 'POST',
                headers: this.headers,
                body: JSON.stringify(requestBody)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const result = await response.json();
            
            // Handle different response formats
            if (result.result !== undefined) {
                return result.result;
            } else if (result.output !== undefined) {
                return result.output;
            } else {
                return result;
            }
            
        } catch (error) {
            console.error('Error executing tool:', error);
            throw new Error(`Failed to execute tool "${toolName}": ${error.message}`);
        }
    }
    
    /**
     * Get tool schema/definition
     */
    async getToolSchema(toolName) {
        try {
            const response = await fetch(`${this.serverUrl}/tools/${toolName}/schema`, {
                method: 'GET',
                headers: this.headers
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            return await response.json();
            
        } catch (error) {
            console.error('Error fetching tool schema:', error);
            throw new Error(`Failed to fetch schema for tool "${toolName}": ${error.message}`);
        }
    }
    
    /**
     * List available resources
     */
    async getResources() {
        try {
            const response = await fetch(`${this.serverUrl}/resources`, {
                method: 'GET',
                headers: this.headers
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            
            // Handle different response formats
            if (data.resources) {
                return data.resources;
            } else if (Array.isArray(data)) {
                return data;
            } else {
                return [];
            }
            
        } catch (error) {
            console.error('Error fetching resources:', error);
            throw new Error(`Failed to fetch resources: ${error.message}`);
        }
    }
    
    /**
     * Read a resource
     */
    async readResource(resourceUri) {
        try {
            const requestBody = {
                uri: resourceUri
            };
            
            const response = await fetch(`${this.serverUrl}/resources/read`, {
                method: 'POST',
                headers: this.headers,
                body: JSON.stringify(requestBody)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const result = await response.json();
            return result.contents || result;
            
        } catch (error) {
            console.error('Error reading resource:', error);
            throw new Error(`Failed to read resource "${resourceUri}": ${error.message}`);
        }
    }
    
    /**
     * Get server capabilities
     */
    async getCapabilities() {
        try {
            const response = await fetch(`${this.serverUrl}/capabilities`, {
                method: 'GET',
                headers: this.headers
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            return await response.json();
            
        } catch (error) {
            console.error('Error fetching capabilities:', error);
            throw new Error(`Failed to fetch server capabilities: ${error.message}`);
        }
    }
    
    /**
     * Update authentication token
     */
    updateAuthToken(newToken) {
        this.authToken = newToken;
        
        if (newToken) {
            this.headers['Authorization'] = `Bearer ${newToken}`;
        } else {
            delete this.headers['Authorization'];
        }
    }
    
    /**
     * Update server URL
     */
    updateServerUrl(newUrl) {
        this.serverUrl = newUrl.replace(/\/$/, ''); // Remove trailing slash
    }
}