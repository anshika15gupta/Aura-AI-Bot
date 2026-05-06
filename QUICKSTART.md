# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Backend Setup (2 min)
```bash
# Navigate to API
cd Aura-AI-Bot.Api

# Add your OpenAI API key to appsettings.json
# "OpenAI": { "ApiKey": "sk-..." }

# Build and run
dotnet restore
dotnet ef database update
dotnet run
```

**API Running at:** `http://localhost:5000`

### Step 2: Frontend Setup (2 min)
```bash
# In new terminal
cd ai-chat-web

# Install and start
npm install
npm start
```

**UI Running at:** `http://localhost:3000`

### Step 3: Test the App (1 min)
1. Open `http://localhost:3000`
2. Click "Register here"
3. Create account with any credentials
4. Start chatting!

## 📖 API Testing with Postman/Curl

### 1. Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "Test123!",
    "displayName": "Test User"
  }'
```

### 2. Login (get token)
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "Test123!"
  }'
```

### 3. Save Token
Copy the `token` from response. Use as:
```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 4. Create Conversation
```bash
curl -X POST http://localhost:5000/api/conversation \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "My First Chat",
    "systemPrompt": "You are a helpful AI assistant."
  }'
```

### 5. Send Message
```bash
curl -X POST http://localhost:5000/api/chat/1/message \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"content": "Hello! What can you do?"}'
```

## 🔧 Configuration

### OpenAI API Key
**Location:** `Aura-AI-Bot.Api/appsettings.json`

```json
"OpenAI": {
  "ApiKey": "sk-your-key-here"
}
```

### JWT Secret
**Location:** `Aura-AI-Bot.Api/appsettings.json`

```json
"Jwt": {
  "Secret": "minimum-32-character-secret-key-for-jwt"
}
```

### Database Connection
**Location:** `Aura-AI-Bot.Api/appsettings.json`

```json
"ConnectionStrings": {
  "DefaultConnection": "Data Source=ChatBoot.db"
}
```

## 📊 Swagger API Documentation

Once backend is running, visit:
```
http://localhost:5000/swagger
```

Try API endpoints directly from the browser!

## 🆘 Common Issues

| Issue | Solution |
|-------|----------|
| "OpenAI API key invalid" | Check `appsettings.json` has correct key |
| "Port 5000 in use" | `netstat -ano \| findstr :5000` then kill process |
| "npm: command not found" | Install Node.js from nodejs.org |
| "dotnet: command not found" | Install .NET 8 SDK |
| CORS error | Ensure backend running on `http://localhost:5000` |

## 📚 Next Steps

1. **Customize System Prompts** - Edit in conversation settings
2. **Add More AI Models** - Switch between GPT-3.5/4 in `Program.cs`
3. **Database Backup** - Copy `ChatBoot.db` to backup directory
4. **Deploy to Cloud** - See `DEPLOYMENT.md`

---

**Ready to deploy?** Check [DEPLOYMENT.md](DEPLOYMENT.md) for production setup!
