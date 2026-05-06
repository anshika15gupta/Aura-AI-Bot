# Testing & Verification Guide

## ✅ Step-by-Step Verification

### Phase 1: Backend Verification (5 min)

#### Check 1: Backend is Running
```bash
# Open PowerShell and check if API is responding
curl http://localhost:5000/swagger

# OR use browser
# Visit: http://localhost:5000/swagger
# Should see Swagger UI with API documentation
```

**Expected Result:** ✅ Swagger page loads with all endpoints listed

---

#### Check 2: Database Created
```bash
# Navigate to API folder
cd Aura-AI-Bot.Api

# Check if database file exists
ls ChatBoot.db

# OR check on Windows
dir ChatBoot.db
```

**Expected Result:** ✅ `ChatBoot.db` file exists (~100KB)

---

#### Check 3: API Health Check
```bash
# Test with Swagger UI:
# 1. Visit http://localhost:5000/swagger
# 2. Expand "Auth" section
# 3. Click on POST /api/auth/register
# 4. Click "Try it out"
# 5. Fill in the form:

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "Test123!",
  "displayName": "Test User"
}

# 6. Click Execute
```

**Expected Result:** ✅ Response code 200 with user data and JWT token

---

### Phase 2: Frontend Verification (5 min)

#### Check 4: Frontend is Running
```bash
# In browser, visit
http://localhost:3000

# Should see login page with gradient background
```

**Expected Result:** ✅ Login page loads without errors

---

#### Check 5: Registration Works
```
1. Click "Register here" link
2. Fill in the form:
   - Username: testuser123
   - Email: test123@example.com
   - Password: Test123!
   - Display Name: Test User
3. Click Register button
```

**Expected Result:** ✅ Redirects to chat page (you're logged in)

---

#### Check 6: Chat Interface Works
```
1. You should see chat interface with:
   ✓ Sidebar on left (dark, with username)
   ✓ Main chat area (center)
   ✓ Message input at bottom
2. Click "+ New Chat" button
3. Should create new conversation
```

**Expected Result:** ✅ New conversation appears in sidebar

---

### Phase 3: Full Flow Test (3 min)

#### Check 7: Send Message to AI
```
1. Type in message box: "Hello, what is AI?"
2. Press Send or Enter
3. Wait for response
```

**Expected Result:** ✅ AI responds with answer (may take 5-10 seconds first time)

---

#### Check 8: Message Streaming Works
```
1. Send another message: "Explain machine learning in 2 sentences"
2. Watch response appear word-by-word (streaming)
3. Response should be saved automatically
```

**Expected Result:** ✅ Real-time streaming display, response saved

---

### Phase 4: Advanced Features Test

#### Check 9: Conversation Management
```
1. Send 3 messages in current chat
2. Click "+ New Chat" to create another
3. Send a message: "Who was Einstein?"
4. Click first conversation in sidebar
5. Should see original messages
```

**Expected Result:** ✅ Conversations switch properly, messages persist

---

#### Check 10: Logout Works
```
1. Click "Logout" button (bottom of sidebar)
2. Should redirect to login page
3. All data cleared from memory
```

**Expected Result:** ✅ Logout successful, token cleared

---

## 🔍 Debugging: Checking for Errors

### Check Backend Logs

#### Terminal Output
```bash
# Backend terminal should show:
info: Microsoft.Hosting.Lifetime
      Now listening on: http://localhost:5000
      
# If you see errors:
fail: Microsoft.EntityFrameworkCore.Database.Command
      An error occurred executing the command...
```

**Issue:** Database not initialized  
**Solution:**
```bash
dotnet ef database update
dotnet run
```

---

### Check Frontend Console

**Open Browser DevTools:**
```
F12 → Console tab

Look for:
✅ No red errors
✅ "GET /swagger 200" (successful API call)
✅ Messages from chat service
```

**Common Errors:**

| Error | Cause | Solution |
|-------|-------|----------|
| `Connection refused on port 5000` | Backend not running | Run `dotnet run` in Aura-AI-Bot.Api folder |
| `CORS error` | Backend CORS not configured | Check Program.cs CORS setup |
| `401 Unauthorized` | Token expired | Logout and login again |
| `OpenAI API key invalid` | Wrong API key | Check appsettings.json |

---

### Check Browser Network Tab

```
F12 → Network tab → Send a message

Look for requests:
✅ POST /api/auth/login (Status: 200)
✅ POST /api/conversation (Status: 200)  
✅ POST /api/chat/1/message (Status: 200)
✅ POST /api/chat/1/message-stream (Status: 200)

Response should include:
{
  "id": 1,
  "role": "assistant",
  "content": "...",
  "tokenCount": 150
}
```

---

## 📊 Testing with Postman/cURL

### Test 1: Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "displayName": "John Doe"
  }'

# Expected Response (200):
{
  "userId": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "displayName": "John Doe",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresAt": "2026-04-28T10:30:00Z"
}
```

✅ **Success:** Token returned

---

### Test 2: Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "SecurePass123!"
  }'

# Expected Response (200):
# Same as register - returns token
```

✅ **Success:** Can login with credentials

---

### Test 3: Create Conversation
```bash
# Replace TOKEN with actual token from login
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X POST http://localhost:5000/api/conversation \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "My First Chat",
    "systemPrompt": "You are a helpful AI assistant."
  }'

# Expected Response (200):
{
  "id": 1,
  "title": "My First Chat",
  "systemPrompt": "You are a helpful AI assistant.",
  "createdAt": "2026-04-27T10:00:00Z",
  "updatedAt": "2026-04-27T10:00:00Z",
  "messageCount": 0,
  "messages": []
}
```

✅ **Success:** Conversation created

---

### Test 4: Send Message
```bash
TOKEN="your_token_here"

curl -X POST http://localhost:5000/api/chat/1/message \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"content": "What is machine learning?"}'

# Expected Response (200):
{
  "id": 1,
  "role": "assistant",
  "content": "Machine learning is a subset of artificial intelligence...",
  "createdAt": "2026-04-27T10:05:00Z",
  "tokenCount": 45
}
```

✅ **Success:** AI responded with message

---

## 📋 Verification Checklist

### Backend ✅
- [ ] `dotnet run` starts without errors
- [ ] Swagger UI loads at http://localhost:5000/swagger
- [ ] Database file `ChatBoot.db` exists
- [ ] Can register user via API
- [ ] Can login via API
- [ ] Token is returned and valid
- [ ] Conversation can be created
- [ ] Message can be sent (requires OpenAI key)
- [ ] API responds with proper JSON
- [ ] Error messages are clear

### Frontend ✅
- [ ] `npm start` runs without errors
- [ ] Page loads at http://localhost:3000
- [ ] No errors in browser console
- [ ] Can register new user
- [ ] Can see chat interface
- [ ] Can type and send messages
- [ ] Messages appear in real-time
- [ ] Conversation list shows on sidebar
- [ ] Can create new conversations
- [ ] Can logout successfully

### Database ✅
- [ ] Users table has data
- [ ] Conversations table has data
- [ ] Messages table has data
- [ ] No orphaned records
- [ ] Foreign keys work correctly

### OpenAI Integration ✅
- [ ] API key is valid
- [ ] Can make requests to OpenAI
- [ ] Responses are formatted correctly
- [ ] Token counting is accurate

---

## 🆘 Troubleshooting Quick Fix Guide

| Issue | Check | Fix |
|-------|-------|-----|
| **Backend won't start** | Error message in terminal | Check API key in appsettings.json |
| **Port 5000 in use** | `netstat -ano \| findstr :5000` | Kill process or use different port |
| **Database error** | `ChatBoot.db` file | Run `dotnet ef database update` |
| **OpenAI error** | Check response in console | Verify API key and account has credits |
| **Frontend not connecting** | Check Network tab in DevTools | Ensure backend is running on port 5000 |
| **CORS error** | Browser console | Check Program.cs CORS configuration |
| **Messages not saving** | Check browser Network tab | Look for 200 response from API |
| **Streaming not working** | Network tab shows incomplete response | Check browser supports SSE |

---

## 🧪 Performance Testing

### Test Response Time
```bash
# Measure API response time
time curl -X POST http://localhost:5000/api/chat/1/message \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"content": "Hello"}'

# Expected: < 5 seconds for first message, < 3 seconds for subsequent
```

### Test Concurrent Users
```bash
# Simple load test (requires Apache Bench)
ab -n 100 -c 10 http://localhost:5000/swagger

# Expected: All requests succeed with < 1% errors
```

---

## ✅ Final Verification Summary

**When everything is working, you should see:**

1. ✅ Backend running on http://localhost:5000
2. ✅ Frontend running on http://localhost:3000  
3. ✅ Can register/login successfully
4. ✅ Can create conversations
5. ✅ Can send messages to AI
6. ✅ AI responds with real answers
7. ✅ Messages appear in real-time (streaming)
8. ✅ Conversation history persists
9. ✅ No errors in console
10. ✅ Database file exists

**If all checks pass: 🎉 Your application is working perfectly!**

---

**Last Updated:** April 27, 2026
