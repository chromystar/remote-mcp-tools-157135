// Injected script for deeper ChatGPT integration
(function() {
    'use strict';
    
    // Create a communication bridge between content script and page context
    window.mcpToolsHub = {
        version: '1.0.0',
        
        /**
         * Execute MCP tool and insert result into chat
         */
        async executeMCPTool(toolName, parameters) {
            try {
                // Send message to content script
                const result = await new Promise((resolve) => {
                    window.postMessage({
                        type: 'MCP_EXECUTE_TOOL',
                        toolName: toolName,
                        parameters: parameters
                    }, '*');
                    
                    // Listen for response
                    const handler = (event) => {
                        if (event.data.type === 'MCP_TOOL_RESULT' && event.data.toolName === toolName) {
                            window.removeEventListener('message', handler);
                            resolve(event.data.result);
                        }
                    };
                    
                    window.addEventListener('message', handler);
                });
                
                return result;
                
            } catch (error) {
                console.error('Error executing MCP tool:', error);
                throw error;
            }
        },
        
        /**
         * Get available MCP tools
         */
        async getAvailableTools() {
            return new Promise((resolve) => {
                window.postMessage({
                    type: 'MCP_GET_TOOLS'
                }, '*');
                
                const handler = (event) => {
                    if (event.data.type === 'MCP_TOOLS_LIST') {
                        window.removeEventListener('message', handler);
                        resolve(event.data.tools);
                    }
                };
                
                window.addEventListener('message', handler);
            });
        },
        
        /**
         * Insert text into ChatGPT input
         */
        insertTextIntoChat(text) {
            const chatInput = document.querySelector('[role="textbox"], textarea[placeholder*="Message"]');
            if (chatInput) {
                chatInput.value = text;
                chatInput.textContent = text;
                
                // Trigger events
                chatInput.dispatchEvent(new Event('input', { bubbles: true }));
                chatInput.dispatchEvent(new Event('change', { bubbles: true }));
                
                chatInput.focus();
                return true;
            }
            return false;
        },
        
        /**
         * Get current chat context
         */
        getChatContext() {
            const messages = [];
            const messageElements = document.querySelectorAll('[data-message-author-role]');
            
            messageElements.forEach(element => {
                const role = element.getAttribute('data-message-author-role');
                const content = element.textContent.trim();
                if (content) {
                    messages.push({ role, content });
                }
            });
            
            return messages;
        }
    };
    
    // Listen for messages from content script
    window.addEventListener('message', async (event) => {
        if (event.source !== window) return;
        
        switch (event.data.type) {
            case 'MCP_EXECUTE_TOOL_REQUEST':
                try {
                    // Forward to background script via content script
                    const result = await chrome.runtime.sendMessage({
                        action: 'executeTool',
                        toolName: event.data.toolName,
                        parameters: event.data.parameters
                    });
                    
                    window.postMessage({
                        type: 'MCP_TOOL_RESULT',
                        toolName: event.data.toolName,
                        result: result
                    }, '*');
                    
                } catch (error) {
                    window.postMessage({
                        type: 'MCP_TOOL_ERROR',
                        toolName: event.data.toolName,
                        error: error.message
                    }, '*');
                }
                break;
                
            case 'MCP_GET_TOOLS_REQUEST':
                try {
                    const result = await chrome.runtime.sendMessage({
                        action: 'getTools'
                    });
                    
                    window.postMessage({
                        type: 'MCP_TOOLS_LIST',
                        tools: result.tools || []
                    }, '*');
                    
                } catch (error) {
                    window.postMessage({
                        type: 'MCP_TOOLS_ERROR',
                        error: error.message
                    }, '*');
                }
                break;
        }
    });
    
    // Notify content script that inject script is ready
    window.postMessage({
        type: 'MCP_INJECT_READY'
    }, '*');
    
    console.log('MCP Tools Hub inject script loaded');
})();