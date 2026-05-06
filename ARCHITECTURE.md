# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer (React)                      │
│  - Authentication UI (Login/Register)                            │
│  - Chat Interface                                                │
│  - Conversation Management                                       │
│  - Real-time Message Display (Streaming)                         │
└─────────────────────┬───────────────────────────────────────────┘
                      │ HTTP/REST
                      │ JWT Tokens
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API Layer (ASP.NET Core)                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Controllers (AuthController, ConversationController)     │  │
│  │ - Request validation                                     │  │
│  │ - Response formatting                                    │  │
│  │ - Error handling                                         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                      │                                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Services Layer                                           │  │
│  │ - AuthService (JWT, Password Hashing)                   │  │
│  │ - UserService (User Management)                         │  │
│  │ - ChatService (OpenAI Integration)                      │  │
│  │ - ConversationService (Conversation Management)         │  │
│  │ - VectorSearchService (Semantic Search)                 │  │
│  │ - TokenService (Token Counting)                         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                      │                                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Repository Pattern (Data Access)                        │  │
│  │ - UserRepository                                        │  │
│  │ - ConversationRepository                                │  │
│  │ - MessageRepository                                     │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────┬───────────────────────────────────────────┘
                      │ Entity Framework Core
                      │ SQL Queries
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Data Layer & External Services                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │  SQLite/SQL  │  │ OpenAI API   │  │ Vector Database      │  │
│  │  Database    │  │ (gpt-4)      │  │ (In-memory for dev)  │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Core Project (`Aura-AI-Bot.Core`)
- **Models:** Domain entities (User, Conversation, Message, VectorEmbedding)
- **DTOs:** Data transfer objects for API communication
- **Interfaces:** Service contracts

### Data Project (`Aura-AI-Bot.Data`)
- **ChatDbContext:** Entity Framework Core DbContext
- **Repositories:** Data access layer
  - UserRepository
  - ConversationRepository
  - MessageRepository

### Services Project (`Aura-AI-Bot.Services`)
- **Auth Services:**
  - AuthService: JWT token generation, password hashing
  - UserService: User management, authentication
- **Chat Services:**
  - ChatService: OpenAI integration, message handling
  - ConversationService: Conversation CRUD operations
  - VectorSearchService: Semantic search implementation
  - TokenService: Token counting and estimation

### API Project (`Aura-AI-Bot.Api`)
- **Controllers:**
  - AuthController: Authentication endpoints
  - ConversationController: Conversation management
  - ChatController: Chat messaging
- **Middleware:** Error handling, logging
- **Configuration:** Dependency injection, middleware setup

### Frontend (`ai-chat-web`)
- **Context:** AuthContext for global auth state
- **Pages:** Login, Register, Chat
- **Components:** ProtectedRoute wrapper
- **Styles:** CSS for styling

## Data Flow

### Authentication Flow
```
User Input (Login/Register)
    ↓
AuthController (Validate)
    ↓
UserService (Check credentials / Create user)
    ↓
AuthService (Hash password / Generate JWT)
    ↓
UserRepository (Save/Query)
    ↓
Database
```

### Chat Flow
```
User Message (Frontend)
    ↓
ChatController (Authenticate, Validate)
    ↓
ChatService (Get conversation history)
    ↓
Build prompt with system + history
    ↓
OpenAI API (Get response)
    ↓
TokenService (Count tokens)
    ↓
MessageRepository (Save to DB)
    ↓
VectorSearchService (Index embeddings)
    ↓
Response to Client (Streaming)
```

## Database Schema

### Users Table
```
ID (PK) → Username (Unique) → Email (Unique) → PasswordHash
        → DisplayName → CreatedAt → LastLoginAt → IsActive
```

### Conversations Table
```
ID (PK) → UserID (FK) → Title → SystemPrompt
        → CreatedAt → UpdatedAt → MessageCount → ConversationContext
```

### Messages Table
```
ID (PK) → ConversationID (FK) → Role (user/assistant) → Content
        → CreatedAt → TokenCount → EmbeddingID
```

### VectorEmbeddings Table
```
ID (PK) → ConversationID (FK) → TextContent → EmbeddingVector
        → CreatedAt → MessageID
```

## Key Design Patterns

### 1. Repository Pattern
- Abstraction of data access
- Easy to test with mocks
- Single responsibility per repository

### 2. Dependency Injection
- Services registered in Program.cs
- Loose coupling
- Easy configuration

### 3. Service Layer
- Business logic separation
- Reusable across controllers
- Clear interfaces

### 4. DTO Pattern
- Separation of API contracts from domain models
- Data transformation
- API versioning flexibility

### 5. Streaming
- Server-Sent Events (SSE)
- Real-time response updates
- Better UX

## Security Architecture

### Authentication & Authorization
```
┌─────────────┐
│   Login     │
└──────┬──────┘
       │
       ▼
   ┌─────────────────────┐
   │ Verify Credentials  │ (UserService)
   │ Hash Password       │ (BCrypt)
   └──────┬──────────────┘
          │
          ▼
   ┌─────────────────────┐
   │ Generate JWT Token  │ (AuthService)
   │ - User ID           │
   │ - Username          │
   │ - Email             │
   └──────┬──────────────┘
          │
          ▼
   ┌─────────────────────┐
   │ Return Token        │
   └─────────────────────┘

Protected Resource:
1. Client sends token in Authorization header
2. Middleware validates signature + expiration
3. Extract claims from token
4. Grant/Deny access
```

### Password Security
- **Algorithm:** BCrypt
- **Cost Factor:** 10
- **Salt:** Auto-generated

## Scaling Considerations

### Horizontal Scaling
1. **Stateless APIs:** No session data stored in-process
2. **Load Balancer:** Distribute requests
3. **Shared Database:** All instances access same data
4. **Redis Cache:** Optional for session/cache

### Vertical Scaling
1. **Database Optimization:** Indexing, query optimization
2. **Connection Pooling:** Reuse connections
3. **Caching:** In-memory cache for frequent queries

### Performance Optimization
1. **Lazy Loading:** Load messages on-demand
2. **Pagination:** Batch message loading
3. **Compression:** Gzip responses
4. **CDN:** Serve static assets

## Error Handling

```
Request
    ↓
[Try-Catch Block]
    ↓
    ├─ Validation Error → 400 Bad Request
    ├─ Authentication Error → 401 Unauthorized
    ├─ Authorization Error → 403 Forbidden
    ├─ Not Found → 404 Not Found
    ├─ Business Logic Error → 422 Unprocessable Entity
    └─ Server Error → 500 Internal Server Error
    ↓
Logged
    ↓
Response
```

## Integration Points

### OpenAI API
- **Endpoint:** `https://api.openai.com/v1/chat/completions`
- **Authentication:** API Key
- **Models:** GPT-4, GPT-3.5-Turbo
- **Rate Limits:** Configurable

### Database
- **Default:** SQLite (local development)
- **Production:** SQL Server, PostgreSQL
- **ORM:** Entity Framework Core 8.0

### Frontend-Backend Communication
- **Protocol:** HTTP/REST
- **Authentication:** Bearer token (JWT)
- **Streaming:** Server-Sent Events (SSE)
- **Content Type:** JSON

---

**Last Updated:** April 2026
**Version:** 1.0.0
