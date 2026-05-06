# Development Guide

## Project Setup for Developers

### Prerequisites
- .NET 8 SDK
- Node.js 18+
- npm or yarn
- Git
- Visual Studio Code or Visual Studio 2022
- OpenAI API Key

### Initial Setup

```bash
# Clone repository
git clone <repository-url>
cd "AI Chat Boot"

# Backend setup
cd Aura-AI-Bot.Api
dotnet restore

# Configure appsettings.json with OpenAI key
# Edit appsettings.json and add your API key

# Apply migrations
dotnet ef database update

# Frontend setup (new terminal)
cd ai-chat-web
npm install
```

## Development Workflow

### Running Locally

#### Terminal 1: Backend
```bash
cd Aura-AI-Bot.Api
dotnet run
# Runs on http://localhost:5000
# Swagger at http://localhost:5000/swagger
```

#### Terminal 2: Frontend
```bash
cd ai-chat-web
npm start
# Runs on http://localhost:3000
```

#### Terminal 3: Database (optional)
```bash
# If using SQL Server
# Can use SQL Server Management Studio or Azure Data Studio
```

### File Structure Best Practices

```
Aura-AI-Bot.Api/
├── Controllers/
│   ├── AuthController.cs      # Auth endpoints
│   ├── ChatController.cs       # Chat endpoints
│   └── ConversationController.cs # Conversation endpoints
├── Program.cs                  # Startup configuration
└── appsettings.json           # Configuration

ai-chat-web/
├── src/
│   ├── pages/                 # Page components
│   ├── components/            # Reusable components
│   ├── context/               # React Context
│   ├── styles/                # CSS files
│   ├── App.tsx                # Root component
│   └── index.tsx              # Entry point
└── package.json               # Dependencies
```

## Adding Features

### Adding a New API Endpoint

1. **Create DTO** in `Aura-AI-Bot.Core/Models/DTOs/`
```csharp
public class NewFeatureRequest
{
    public string Parameter { get; set; }
}
```

2. **Add Repository Method** in `Aura-AI-Bot.Data/Repositories/`
```csharp
public async Task<T> GetAsync(int id)
{
    return await _context.Table.FindAsync(id);
}
```

3. **Add Service Method** in `Aura-AI-Bot.Services/`
```csharp
public async Task<Result> ProcessAsync(NewFeatureRequest request)
{
    // Business logic
}
```

4. **Add Controller Endpoint** in `Aura-AI-Bot.Api/Controllers/`
```csharp
[HttpPost("endpoint")]
public async Task<ActionResult<Response>> NewEndpoint([FromBody] NewFeatureRequest request)
{
    var result = await _service.ProcessAsync(request);
    return Ok(result);
}
```

### Adding a React Component

1. **Create Component** in `ai-chat-web/src/components/`
```tsx
import React from 'react';

interface Props {
  data: string;
}

const MyComponent: React.FC<Props> = ({ data }) => {
  return <div>{data}</div>;
};

export default MyComponent;
```

2. **Use in Page** in `ai-chat-web/src/pages/`
```tsx
import MyComponent from '../components/MyComponent';

// In your page component
<MyComponent data="value" />
```

### Adding Database Migration

```bash
# Create new migration
dotnet ef migrations add MigrationName

# Apply migration
dotnet ef database update

# Revert migration
dotnet ef migrations remove
```

## Testing

### Unit Testing Backend

Create `Aura-AI-Bot.Tests` project:

```bash
dotnet new xunit -n Aura-AI-Bot.Tests
dotnet add reference ../Aura-AI-Bot.Api/Aura-AI-Bot.Api.csproj
```

Example test:
```csharp
[Fact]
public void TestAuthService()
{
    var authService = new AuthService(config);
    var hash = authService.HashPassword("test123");
    Assert.True(authService.VerifyPassword("test123", hash));
}
```

### Frontend Testing

```bash
cd ai-chat-web
npm test
```

## Debugging

### Backend Debugging

**Visual Studio:**
- Set breakpoints
- Press F5 to debug
- Use Debug > Windows > Watch

**VS Code:**
Add to `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": ".NET Core Launch",
      "type": "coreclr",
      "request": "launch",
      "program": "${workspaceFolder}/Aura-AI-Bot.Api/bin/Debug/net8.0/Aura-AI-Bot.Api.dll",
      "args": [],
      "cwd": "${workspaceFolder}/Aura-AI-Bot.Api"
    }
  ]
}
```

### Frontend Debugging

**Browser DevTools:**
- F12 to open Developer Tools
- Console for errors
- Network tab for API calls
- React DevTools extension

## Code Standards

### C# Conventions
- **Naming:** PascalCase for public members
- **Constants:** UPPER_SNAKE_CASE
- **Private members:** _camelCase
- **Async methods:** Suffix with Async
- **Interfaces:** Prefix with I

Example:
```csharp
public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    private const string DEFAULT_ROLE = "User";

    public async Task<User> GetUserAsync(int id)
    {
        return await _userRepository.GetUserByIdAsync(id);
    }
}
```

### TypeScript/React Conventions
- **Components:** PascalCase
- **Functions:** camelCase
- **Constants:** UPPER_SNAKE_CASE
- **Interfaces:** Prefix with I (optional)
- **Props:** Define interfaces

Example:
```tsx
interface UserProps {
  userId: number;
  userName: string;
}

const UserComponent: React.FC<UserProps> = ({ userId, userName }) => {
  return <div>{userName}</div>;
};
```

## Common Commands

### Backend
```bash
# Restore dependencies
dotnet restore

# Build
dotnet build

# Run
dotnet run

# Test
dotnet test

# Publish
dotnet publish -c Release
```

### Frontend
```bash
# Install dependencies
npm install

# Start dev server
npm start

# Build for production
npm run build

# Run tests
npm test

# Lint code
npm run lint
```

## Environment Setup

### macOS
```bash
# Install .NET
brew install dotnet

# Install Node.js
brew install node
```

### Windows
- Download .NET from https://dotnet.microsoft.com/download
- Download Node.js from https://nodejs.org

### Linux
```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install dotnet-sdk-8.0
sudo apt-get install nodejs npm
```

## VS Code Extensions

Recommended extensions:
- C# Dev Kit
- C# Extensions
- REST Client
- Thunder Client
- ES7+ React/Redux/React-Native snippets
- Prettier Code Formatter
- ESLint

## Troubleshooting

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :5000
kill -9 <PID>
```

### Database Issues
```bash
# Reset database
dotnet ef database drop -f
dotnet ef database update
```

### Node Modules Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Build Errors
```bash
# Clean solution
dotnet clean
dotnet build
```

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/feature-name

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push to remote
git push origin feature/feature-name

# Create Pull Request
# Review and merge to main
```

## Performance Profiling

### .NET Performance
```bash
# Use dotnet trace
dotnet trace collect --name Aura-AI-Bot.Api
dotnet trace analyze trace_*.nettrace
```

### React Performance
- Use React DevTools Profiler
- Chrome DevTools Performance tab
- Lighthouse audit

## Documentation

Keep documentation updated:
- Update README.md for major changes
- Document new endpoints in ARCHITECTURE.md
- Add configuration examples in CONFIG.md

---

**Last Updated:** April 2026
