// js/chat.js

// Configuration
const API_BASE_URL = `http://localhost:3000/api`;
let currentUserId = localStorage.getItem('userId') || generateUserId();
let currentConversationId =  null;
let messageHistory = [];
let isLoading = false;

// Save userId
function generateUserId() {
    const userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('userId', userId);
    return userId;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadUserConversations();
    
    // Event listeners
    document.getElementById('messageInput').addEventListener('keydown', handleKeyPress);
    document.getElementById('messageInput').addEventListener('input', autoResize);
    document.getElementById('sendButton').addEventListener('click', sendMessage);
});

// Initialize chat
async function initializeChat() {
    
    // Create new conversation if none exists
    if (!currentConversationId) {
        await createNewChat();
    }
    
    document.getElementById('messageInput').focus();
}

// Auto-resize textarea
function autoResize(event) {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
    
    // Update token counter
    const text = textarea.value;
    const tokenCount = Math.ceil(text.length / 4);
    document.getElementById('tokenCounter').textContent = `~${tokenCount} token`;
}

// Handle Enter key
function handleKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

// Send message
async function sendMessage() {
    await initializeChat();
    const input = document.getElementById('messageInput');
    const message = input.value.trim();

    if (!message || isLoading) return;

    // Clear welcome message
    const welcomeMsg = document.querySelector('.welcome-message');
    if (welcomeMsg) welcomeMsg.remove();

    // Disable input
    isLoading = true;
    updateUIState();

    // Add user message
    addMessage('user', message);
    
    // Clear input
    input.value = '';
    autoResize({ target: input });

    // Show typing indicator
    showTypingIndicator();

    try {
        // Call API
        const response = await fetch(`${API_BASE_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: currentUserId,
                conversationId: currentConversationId,
                message: message,
                model: document.getElementById('modelSelect').value
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // Remove typing indicator
        hideTypingIndicator();
        
        // Add assistant message
        addMessage('assistant', data.response);
        
        // Update conversation title if it's the first message
        if (messageHistory.length <= 2) {
            updateConversationTitle(message);
        }
        
        // Log token usage
        if (data.usage) {
            console.log('Token usage:', data.usage);
        }

    } catch (error) {
        hideTypingIndicator();
        addMessage('assistant', '❌ Üzgünüm, bir hata oluştu. Lütfen tekrar deneyin.');
        console.error('Error:', error);
    } finally {
        isLoading = false;
        updateUIState();
        input.focus();
    }
}

// Add message to chat
function addMessage(role, content) {
    const messagesDiv = document.getElementById('chatMessages');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message';
    
    const avatar = document.createElement('div');
    avatar.className = `message-avatar ${role}-avatar`;
    avatar.textContent = role === 'user' ? 'U' : 'A';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    // Process content
    contentDiv.innerHTML = processMarkdown(content);
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    messagesDiv.appendChild(messageDiv);
    
    // Scroll to bottom
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    
    // Update history
    messageHistory.push({ role, content });
}

// Basic markdown processing
function processMarkdown(text) {
    return text
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>');
}

// Typing indicator
function showTypingIndicator() {
    const messagesDiv = document.getElementById('chatMessages');
    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.id = 'typingIndicator';
    indicator.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
    messagesDiv.appendChild(indicator);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

// Update UI state
function updateUIState() {
    const sendButton = document.getElementById('sendButton');
    const messageInput = document.getElementById('messageInput');
    
    sendButton.disabled = isLoading;
    messageInput.disabled = isLoading;
}

// Create new chat
async function createNewChat() {
    try {
        const response = await fetch(`${API_BASE_URL}/conversations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: currentUserId,
                title: 'Yeni Sohbet'
            })
        });

        const data = await response.json();
        currentConversationId = data.conversationId;
        
        localStorage.setItem('conversationId', currentConversationId);
        messageHistory = [];
        
        // Clear messages
        document.getElementById('chatMessages').innerHTML = `
            <div class="welcome-message">
                <img class="welcome-icon" src="./public/icon.png">
                <h3>Merhaba! Ben SemaCan AI ! 👋</h3>
                <p>Size nasıl yardımcı olabilirim?</p>
            </div>
        `;
        
        // Add to sidebar
        addConversationToSidebar(data.conversationId, 'Yeni Sohbet', true);
        
    } catch (error) {
        console.error('Error creating conversation:', error);
    }
}

// Load user conversations
async function loadUserConversations() {
    try {
        const response = await fetch(`${API_BASE_URL}/conversations/${currentUserId}`);
        const conversations = await response.json();
        
        const chatList = document.getElementById('chatList');
        chatList.innerHTML = '';
        
    for (let i = conversations.length - 1; i >= 0; i--) {
        const conv = conversations[i];
        addConversationToSidebar(conv.id, conv.title, conv.id === currentConversationId);
    }
        


    } catch (error) {
        console.error('Error loading conversations:', error);
    }
}

// Add conversation to sidebar
function addConversationToSidebar(id, title, isActive = false) {
    const chatList = document.getElementById('chatList');
    const chatItem = document.createElement('div');
    chatItem.className = `chat-item ${isActive ? 'active' : ''}`;
    chatItem.textContent = title;
    chatItem.dataset.conversationId = id;
    chatItem.onclick = () => loadConversation(id);
    
    chatList.insertBefore(chatItem, chatList.firstChild);
}

// Load conversation
async function loadConversation(conversationId) {
    try {
        // Update active state
        document.querySelectorAll('.chat-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-conversation-id="${conversationId}"]`).classList.add('active');
        
        // Load messages
        const response = await fetch(`${API_BASE_URL}/conversations/${conversationId}/messages`);
        const messages = await response.json();
        
        currentConversationId = conversationId;
        messageHistory = messages;
        
        // Clear and reload messages
        document.getElementById('chatMessages').innerHTML = '';
        messages.forEach(msg => {
            addMessage(msg.role, msg.content);
        });
        
    } catch (error) {
        console.error('Error loading conversation:', error);
    }
}

// Update conversation title
async function updateConversationTitle(firstMessage) {
    const truncatedTitle = firstMessage.length > 30 
        ? firstMessage.substring(0, 30) + '...' 
        : firstMessage;
    
    // Update in sidebar
    const chatItem = document.querySelector(`[data-conversation-id="${currentConversationId}"]`);
    if (chatItem) {
        chatItem.textContent = truncatedTitle;
    }
    
    // Update in backend
    try {
        await fetch(`${API_BASE_URL}/conversations/${currentConversationId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ title: truncatedTitle })
        });
    } catch (error) {
        console.error('Error updating title:', error);
    }
}

// Sidebar toggle
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}