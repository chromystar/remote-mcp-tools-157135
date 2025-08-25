# MCP Tools Hub - Chrome Extension

A Chrome extension that seamlessly integrates MCP (Model Context Protocol) tools with ChatGPT, allowing you to enhance your AI conversations with custom tools and capabilities.

## 🚀 Features

- **Easy Configuration**: Simple settings page for MCP server URL and authentication
- **Secure Storage**: Authentication tokens stored securely using Chrome's sync storage
- **ChatGPT Integration**: Clean, native-looking button integrated into ChatGPT interface
- **Tool Discovery**: Automatically fetch and display available MCP tools
- **One-Click Usage**: Insert tool capabilities directly into your ChatGPT conversations
- **Error Handling**: Comprehensive error handling with user-friendly feedback
- **Cross-Platform**: Works on all platforms where Chrome extensions are supported

## 📋 Requirements

- Google Chrome or Chromium-based browser
- An MCP server with HTTP API endpoints
- Optional: Authentication token for secured MCP servers

## 🛠️ Installation

### Option 1: Load as Unpacked Extension (Recommended for Development)

1. **Download or Clone the Extension**
   ```bash
   git clone <repository-url>
   cd mcp-tools-hub-extension
   ```

2. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions/`
   - Or go to Chrome menu > More Tools > Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the Extension**
   - Click "Load unpacked" button
   - Select the extension directory containing `manifest.json`
   - The extension should now appear in your extensions list

### Option 2: Create Extension Package (For Distribution)

1. **Pack the Extension**
   - Go to `chrome://extensions/`
   - Click "Pack extension"
   - Select the extension directory
   - This creates a `.crx` file

2. **Install the Package**
   - Drag and drop the `.crx` file onto the extensions page
   - Follow the installation prompts

## ⚙️ Configuration

### 1. Configure MCP Server

1. **Open Extension Settings**
   - Click the MCP Tools Hub icon in your Chrome toolbar
   - Click "Open Settings" button
   - Or right-click the extension icon and select "Options"

2. **Enter Server Details**
   - **MCP Server URL**: Enter your MCP server's base URL (e.g., `https://your-mcp-server.com/api`)
   - **Authentication Token**: Enter your API token (if required by your server)

3. **Test Connection**
   - Click "Test Connection" to verify your settings
   - You should see a "Connected" status if everything is configured correctly

4. **Save Settings**
   - Click "Save Settings" to store your configuration securely

### 2. MCP Server Requirements

Your MCP server should support the following HTTP endpoints:

- `GET /tools` - List available tools
- `POST /tools/execute` - Execute a specific tool
- `GET /health` (optional) - Health check endpoint

**Expected Response Format for `/tools`:**
```json
{
  "tools": [
    {
      "name": "tool_name",
      "description": "Tool description",
      "inputSchema": {
        "type": "object",
        "properties": {
          "parameter1": {"type": "string"}
        }
      }
    }
  ]
}
```

## 🎯 Usage

### 1. Access ChatGPT

1. Navigate to [chat.openai.com](https://chat.openai.com) or [chatgpt.com](https://chatgpt.com)
2. Log into your ChatGPT account

### 2. Load MCP Tools

1. Look for the green "MCP Tools" button near the chat input area
2. Click the button to fetch available tools from your configured MCP server
3. A panel will appear showing all available tools

### 3. Use Tools in Conversations

1. **Browse Available Tools**: Review the tools list with descriptions and parameters
2. **Select a Tool**: Click "Use Tool" next to any tool you want to use
3. **Integrate with Chat**: The tool information will be inserted into your chat input
4. **Continue Conversation**: Send your message and ChatGPT will understand the available tool

### 4. Tool Execution

- The extension handles tool discovery and integration
- Actual tool execution depends on your MCP server implementation
- Tools are presented to ChatGPT as available capabilities for enhanced responses

## 🔧 Troubleshooting

### Common Issues

**1. "No MCP server configured" Error**
- Solution: Open extension settings and configure your MCP server URL

**2. "Connection failed" Error**
- Check that your MCP server URL is correct and accessible
- Verify your authentication token is valid
- Ensure your server supports the required endpoints

**3. "MCP Tools" Button Not Appearing**
- Refresh the ChatGPT page
- Ensure you're on chat.openai.com or chatgpt.com
- Check that the extension is enabled in chrome://extensions/

**4. Tools Not Loading**
- Verify your MCP server is responding to `/tools` endpoint
- Check browser console for detailed error messages
- Test connection in extension settings

### Debug Mode

1. Open Chrome DevTools (F12)
2. Check the Console tab for error messages
3. Look for messages starting with "MCP Tools Hub"

## 🔒 Security & Privacy

- **Secure Storage**: Authentication tokens are stored using Chrome's secure sync storage
- **HTTPS Only**: Supports HTTPS connections for secure communication
- **No Data Collection**: Extension doesn't collect or transmit personal data
- **Local Processing**: All tool integration happens locally in your browser

## 🏗️ Development

### File Structure
```
mcp-tools-hub/
├── manifest.json          # Extension manifest
├── content.js             # ChatGPT page integration
├── background.js          # Service worker for MCP communication
├── mcp-client.js          # MCP server client library
├── options.html/js        # Settings page
├── popup.html/js          # Extension popup
├── styles.css             # Styling for injected elements
├── inject.js              # Advanced page integration
├── icon16.png             # Extension icons
├── icon48.png
├── icon128.png
└── README.md
```

### Key Components

- **Content Script** (`content.js`): Injects UI elements into ChatGPT
- **Background Service** (`background.js`): Handles MCP server communication
- **MCP Client** (`mcp-client.js`): HTTP client for MCP protocol
- **Options Page** (`options.html`): User configuration interface
- **Popup** (`popup.html`): Quick status and settings access

### Testing

1. Load extension in developer mode
2. Configure a test MCP server
3. Test on ChatGPT pages
4. Verify tool loading and integration
5. Check error handling scenarios

## 📝 License

This extension is provided as-is for educational and development purposes. Please ensure compliance with ChatGPT's terms of service and your MCP server's usage policies.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues and questions:
1. Check the troubleshooting section above
2. Review browser console for error messages
3. Verify MCP server configuration and connectivity
4. Create an issue with detailed information about your setup and the problem

---

**Note**: This extension is designed to work with MCP (Model Context Protocol) servers and requires a compatible server setup for full functionality.