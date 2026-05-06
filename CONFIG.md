# Environment Configuration

## Required Environment Variables

### Backend (.NET)

#### Development
```bash
# .env or appsettings.Development.json
OPENAI_API_KEY=sk-your-key-here
JWT_SECRET=your-secret-key-min-32-chars
DATABASE_URL=Data Source=ChatBoot.db
```

#### Production
```bash
OPENAI_API_KEY=sk-your-key-here
JWT_SECRET=your-production-secret-key-min-32-chars
DATABASE_URL=Server=yourserver;Database=ChatBoot;
LOG_LEVEL=Information
```

### Frontend (React)

#### .env.local (Development)
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ENV=development
```

#### .env.production
```
REACT_APP_API_URL=https://your-api-domain.com
REACT_APP_ENV=production
```

## Configuration Files

### appsettings.json (Backend)
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information"
    }
  },
  "ConnectionStrings": {
    "DefaultConnection": "Data Source=ChatBoot.db"
  },
  "Jwt": {
    "Secret": "your-secret-key-must-be-at-least-32-characters-long",
    "Issuer": "Aura-AI-Bot",
    "Audience": "Aura-AI-BotUsers"
  },
  "OpenAI": {
    "ApiKey": "sk-your-openai-api-key",
    "Model": "gpt-4"
  }
}
```

### appsettings.Development.json
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Debug"
    }
  }
}
```

### package.json (Frontend)
```json
{
  "proxy": "http://localhost:5000",
  "devDependencies": {
    "react-scripts": "5.0.0"
  }
}
```

## Database Configuration

### SQLite (Default)
No additional setup required. Database file: `ChatBoot.db`

### SQL Server
Update `appsettings.json`:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost;Database=ChatBoot;Integrated Security=true;"
}
```

Update `Program.cs`:
```csharp
.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"))
```

### PostgreSQL
```json
"ConnectionStrings": {
  "DefaultConnection": "Host=localhost;Database=chatboot;Username=postgres;Password=password"
}
```

Update `Program.cs`:
```csharp
.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"))
```

## OpenAI Models

Configure in `appsettings.json`:

```json
"OpenAI": {
  "Model": "gpt-4"        // or "gpt-3.5-turbo"
}
```

Available models:
- `gpt-4` - Most capable (recommended for production)
- `gpt-3.5-turbo` - Faster, cheaper
- `gpt-4-turbo-preview` - Latest preview

## Security Configuration

### JWT Token
- **Default Expiration:** 24 hours
- **Algorithm:** HS256
- **Secret:** Minimum 32 characters

Update expiration in `AuthService.cs`:
```csharp
expires: DateTime.UtcNow.AddHours(48) // Change duration
```

### CORS
Update `Program.cs`:
```csharp
// Production: Restrict to specific origin
options.AddPolicy("AllowAll", b =>
{
    b.WithOrigins("https://your-domain.com")
     .AllowAnyMethod()
     .AllowAnyHeader();
});
```

### Password Security
- **Algorithm:** BCrypt
- **Cost Factor:** 10 (default)

## Logging Configuration

### Backend Logging Levels
- `Trace` - Very detailed
- `Debug` - Development debugging
- `Information` - General info
- `Warning` - Warning messages
- `Error` - Errors
- `Critical` - Critical errors

Set in `appsettings.json`:
```json
"Logging": {
  "LogLevel": {
    "Default": "Information",
    "Microsoft": "Warning",
    "Microsoft.EntityFrameworkCore": "Debug"
  }
}
```

## Performance Configuration

### Entity Framework Core
Connection pooling enabled by default.

### Response Compression
Enable in `Program.cs`:
```csharp
builder.Services.AddResponseCompression();

app.UseResponseCompression();
```

### API Rate Limiting
Add to `Program.cs`:
```csharp
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
});
```

## Development vs Production

### Development
- Debug logging enabled
- CORS: All origins
- HTTPS: Optional
- Swagger: Enabled

### Production
- Information logging
- CORS: Specific origins
- HTTPS: Required
- Swagger: Disabled

Toggle in `Program.cs`:
```csharp
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
else
{
    app.UseHsts();
}
```

---

**Last Updated:** April 2026
