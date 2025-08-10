# Claude-Chatbot-Over-Chat-Completion-API

> 🌐 **Language**: [Türkçe](README.md) | **English**

A modern web-based Claude AI chatbot application. Provides intelligent conversation experience using Anthropic's Claude API and stores all conversations in MySQL database.

## 🚀 Features

- **Claude AI Integration**: Natural language processing with Anthropic's advanced Claude model
- **Chat History**: All conversations stored in MySQL database
- **Multi-Conversation Management**: Create and manage multiple chat sessions
- **Token Usage Tracking**: API usage statistics and cost calculation
- **Modern Interface**: Responsive and user-friendly web interface
- **Real-time Chat**: Instant messaging experience

## 📋 Requirements

- **Node.js**: v20.16.0 or higher
- **MySQL**: 8.0+ (local or remote server)
- **Anthropic API Key**: For Claude API access

## 🛠️ Installation

### 1. Clone the Project
```bash
git clone <repository-url>
cd Claude-Chatbot-Over-Chat-Completion-API
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create `.env` file and add the following information:
```env
# Anthropic API
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# MySQL Database
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=chatbot_db
DB_PORT=3306
```

### 4. Create MySQL Database
Create the following tables in your MySQL server:

#### Users Table
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100),
    email VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Conversations Table
```sql
CREATE TABLE conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    title VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
```

#### Messages Table
```sql
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conversation_id INT NOT NULL,
    role ENUM('user', 'assistant') NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
);
```

#### Token Usage Table
```sql
CREATE TABLE token_usage (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    input_tokens INT DEFAULT 0,
    output_tokens INT DEFAULT 0,
    total_cost DECIMAL(10,4) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
```

### 5. Start the Application
```bash
npm start
```

The application will run at `http://localhost:3000`.

## 📁 Project Structure

```
MYCLAUDEAPI/
├── db/
│   ├── chatManager.js      # Chat management functions
│   └── mySQLis.js         # MySQL connection operations
├── js/
│   └── chat.js            # Frontend chat logic
├── node_modules/          # NPM dependencies
├── public/
│   └── icon.png          # Application icon
├── services/
│   └── anthropicAPI.js   # Claude API integration
├── styles/               # CSS files
├── .env                  # Environment variables
├── .gitignore           # Git ignore rules
├── example.env          # Example environment variables
├── index.html           # Main HTML file
├── index.js             # Main server file
├── package.json         # NPM configuration
└── package-lock.json    # NPM lock file
```

## 🔧 Configuration

### API Settings
You can modify Claude model parameters in `services/anthropicAPI.js`:
- Model version
- Maximum token count
- Temperature value

### Database Settings
You can customize MySQL connection parameters in `db/mySQLis.js`.

## 💾 Database Schema

### Tables
- **users**: User information
- **conversations**: Chat sessions
- **messages**: All messages (user and assistant)
- **token_usage**: API usage statistics and cost tracking

### Relationships
- Users → Conversations (1:N)
- Conversations → Messages (1:N)
- Users → Token Usage (1:N)

## 🎯 Usage

1. **New Conversation**: Start a new chat on the main page
2. **Send Message**: Type your message in the text area and press Enter
3. **Chat History**: Access your previous conversations from the left panel
4. **Token Statistics**: View your usage information

## 🔒 Security

- API keys are securely stored in `.env` file
- Database connections use parameterized queries
- User inputs are sanitized

## 📊 Statistics

The application tracks the following metrics:
- Daily token usage
- API cost calculation
- Conversation counts
- Message statistics

## 🚧 Development

### Development Mode
```bash
npm run dev
```

### Dependencies
- **@anthropic-ai/sdk**: Claude API integration
- **mysql2**: MySQL database connection
- **express**: Web server framework
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment variables management

## 🤝 Contributing

1. Fork it
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

1. **API Key Error**: Make sure you have the correct Anthropic API key in the `.env` file
2. **Database Connection**: Ensure MySQL service is running and connection details are correct
3. **Port Conflict**: If port 3000 is in use, change the port number in `index.js` file

### Debug
Check console logs and examine error messages. Make sure MySQL and Node.js services are running.

## 📞 Contact

You can open an issue or send a pull request for your questions.

---

**Note**: This application is developed for educational purposes. It is recommended to perform security tests before using it in production environment.