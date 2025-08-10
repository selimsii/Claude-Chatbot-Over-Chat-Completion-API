// db/chatManager.js
const { pool } = require('./mySQL');

class ChatManager {
    constructor() {
        this.messageCache = new Map();
    }

    // Create new conversation
    async createConversation(userId, title = "Yeni Sohbet") {
        try {
            // First, ensure user exists
            await pool.execute(
                'INSERT IGNORE INTO users (user_id) VALUES (?)',
                [userId]
            );

            // Create conversation
            const [result] = await pool.execute(
                'INSERT INTO conversations (user_id, title) VALUES (?, ?)',
                [userId, title]
            );
            
            return result.insertId;
        } catch (error) {
            console.error('Error creating conversation:', error);
            throw error;
        }
    }

    // Save message
    async saveMessage(conversationId, role, content) {
        try {
            const tokenCount = this.estimateTokens(content);
            
            const [result] = await pool.execute(
                'INSERT INTO messages (conversation_id, role, content, token_count) VALUES (?, ?, ?, ?)',
                [conversationId, role, content, tokenCount]
            );
            
            // Update conversation updated_at
            await pool.execute(
                'UPDATE conversations SET updated_at = NOW() WHERE id = ?',
                [conversationId]
            );
            
            // Clear cache
            this.invalidateCache(conversationId);
            
            return result.insertId;
        } catch (error) {
            console.error('Error saving message:', error);
            throw error;
        }
    }

    // Get conversation history
    async getConversationHistory(conversationId, limit = 50) {
        try {
            const cacheKey = `${conversationId}_${limit}`;
            
            // Check cache first
            if (this.messageCache.has(cacheKey)) {
                return this.messageCache.get(cacheKey);
            }

            
            const limitParam = parseInt(limit);
            const conversationIdParam = parseInt(conversationId);

            const [messages] = await pool.execute(
                `SELECT role, content, created_at 
                 FROM messages 
                 WHERE conversation_id = ? 
                 ORDER BY created_at DESC 
                 LIMIT ${limitParam}`,
                [conversationIdParam]
            );
            
            // Reverse to get chronological order
            const orderedMessages = messages.reverse();
            
            // Cache the result
            this.messageCache.set(cacheKey, orderedMessages);
            
            return orderedMessages;
        } catch (error) {
            console.error('Error getting conversation history:', error);
            throw error;
        }
    }

    // Get optimized history (with token limit)
    async getOptimizedHistory(conversationId, maxTokens = 3000 ) {
        try {
            const [messages] = await pool.execute(
                `SELECT role, content, token_count
                 FROM messages
                 WHERE conversation_id = ?
                 ORDER BY created_at DESC`,
                [conversationId]
            );

            let totalTokens = 0;
            const optimizedMessages = [];
            
            // Add messages from newest to oldest until token limit
            for (const msg of messages) {
                if (totalTokens + (msg.token_count || 0) > maxTokens) break;
                
                optimizedMessages.unshift({
                    role: msg.role,
                    content: msg.content
                });
                
                totalTokens += msg.token_count || 0;
            }

            // Add context if messages were truncated
            if (messages.length > optimizedMessages.length) {
                optimizedMessages.unshift({
                    role: `system`,
                    content: `[Previous ${messages.length - optimizedMessages.length} messages truncated due to length]`
                });
            }

            return optimizedMessages;
        } catch (error) {
            console.error('Error getting optimized history:', error);
            throw error;
        }
    }

    // Get user conversations
    async getUserConversations(userId, limit = 20) {
        try {

            const limitParam = parseInt(limit);

            const [conversations] = await pool.execute(
                `SELECT 
                    c.id,
                    c.title,
                    c.created_at,
                    c.updated_at,
                    COUNT(m.id) as message_count,
                    SUM(m.token_count) as total_tokens
                 FROM conversations c
                 LEFT JOIN messages m ON c.id = m.conversation_id
                 WHERE c.user_id = ?
                 GROUP BY c.id
                 ORDER BY c.updated_at DESC
                 LIMIT ${limitParam}`,
                [userId]
            );
            
            return conversations;
        } catch (error) {
            console.error('Error getting user conversations:', error);
            throw error;
        }
    }

    // Update conversation title
    async updateConversationTitle(conversationId, title) {
        try {
            await pool.execute(
                'UPDATE conversations SET title = ? WHERE id = ?',
                [title, conversationId]
            );
        } catch (error) {
            console.error('Error updating conversation title:', error);
            throw error;
        }
    }

    // Track token usage
    async trackTokenUsage(userId, inputTokens, outputTokens) {
        try {
            // Calculate cost (example pricing)
            const inputCost = (inputTokens * 0.003) / 1000;  // $3 per 1M tokens
            const outputCost = (outputTokens * 0.015) / 1000; // $15 per 1M tokens
            const totalCost = inputCost + outputCost;
            
            await pool.execute(
                `INSERT INTO token_usage (user_id, date, input_tokens, output_tokens, total_cost)
                 VALUES (?, CURDATE(), ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                 input_tokens = input_tokens + VALUES(input_tokens),
                 output_tokens = output_tokens + VALUES(output_tokens),
                 total_cost = total_cost + VALUES(total_cost)`,
                [userId, inputTokens, outputTokens, totalCost]
            );
        } catch (error) {
            console.error('Error tracking token usage:', error);
            throw error;
        }
    }

    // Get user token usage
    async getUserTokenUsage(userId, days = 30) {
        try {
            const [usage] = await pool.execute(
                `SELECT 
                    date,
                    input_tokens,
                    output_tokens,
                    total_cost
                 FROM token_usage
                 WHERE user_id = ? AND date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
                 ORDER BY date DESC`,
                [userId, days]
            );
            
            return usage;
        } catch (error) {
            console.error('Error getting token usage:', error);
            throw error;
        }
    }

    // Delete conversation
    async deleteConversation(conversationId) {
        try {
            await pool.execute(
                'DELETE FROM conversations WHERE id = ?',
                [conversationId]
            );
            
            this.invalidateCache(conversationId);
        } catch (error) {
            console.error('Error deleting conversation:', error);
            throw error;
        }
    }

    // Utility functions
    estimateTokens(text) {
        // Rough estimation: ~4 characters per token
        return Math.ceil(text.length / 4);
    }

    invalidateCache(conversationId) {
        // Remove all cache entries for this conversation
        for (const [key] of this.messageCache) {
            if (key.startsWith(conversationId)) {
                this.messageCache.delete(key);
            }
        }
    }
}

module.exports = ChatManager;