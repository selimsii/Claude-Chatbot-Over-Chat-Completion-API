// services/anthropicAPI.js
const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');
const ChatManager = require('../db/chatManager');

const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY
});

const chatManager = new ChatManager();

// Chat endpoint
router.post('/chat', async (req, res) => {
    const { userId, conversationId, message, model } = req.body;
    
    try {
        // Save user message
        await chatManager.saveMessage(conversationId, 'user', message);
        
        // Get conversation history
        let history = await chatManager.getOptimizedHistory(conversationId);
        
        for (let i = 0; i < history.length; i++) {
            if (history[i].role === 'system') {
                history = history.slice(i + 1);
                break;
            }
        }
        const token = process.env.MAX_TOKENT;
        const response = await anthropic.messages.create({
            model: model || 'claude-sonnet-4',
            messages: history,
            max_tokens: token || 10000
        });
        
        const assistantMessage = response.content[0].text;
        
        // Save assistant response
        await chatManager.saveMessage(conversationId, 'assistant', assistantMessage);
        
        // Track token usage
        await chatManager.trackTokenUsage(
            userId,
            response.usage.input_tokens,
            response.usage.output_tokens
        );
        
        res.json({
            response: assistantMessage,
            usage: response.usage
        });
        
    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: 'Bir hata oluştu' });
    }
});

// Create conversation
router.post('/conversations', async (req, res) => {
    const { userId, title } = req.body;
    
    try {
        const conversationId = await chatManager.createConversation(userId, title);
        res.json({ conversationId });
    } catch (error) {
        console.error('Error creating conversation:', error);
        res.status(500).json({ error: 'Konuşma oluşturulamadı' });
    }
});

// Get user conversations
router.get('/conversations/:userId', async (req, res) => {
    try {
        const conversations = await chatManager.getUserConversations(req.params.userId);
        res.json(conversations);
    } catch (error) {
        console.error('Error loading conversations:', error);
        res.status(500).json({ error: 'Konuşmalar yüklenemedi' });
    }
});

// Get conversation messages
router.get('/conversations/:conversationId/messages', async (req, res) => {
    try {
        const messages = await chatManager.getConversationHistory(req.params.conversationId);
        res.json(messages);
    } catch (error) {
        console.error('Error loading messages:', error);
        res.status(500).json({ error: 'Mesajlar yüklenemedi' });
    }
});

// Update conversation title
router.patch('/conversations/:conversationId', async (req, res) => {
    const { title } = req.body;
    
    try {
        await chatManager.updateConversationTitle(req.params.conversationId, title);
        res.json({ success: true });
    } catch (error) {
        console.error('Error updating title:', error);
        res.status(500).json({ error: 'Başlık güncellenemedi' });
    }
});

module.exports = router;