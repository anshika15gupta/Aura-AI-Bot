# Deployment Guide

## Deployment Options

### 1. Azure App Service

#### Backend Deployment
```bash
# Create resource group
az group create --name Aura-AI-BotRG --location eastus

# Create App Service Plan
az appservice plan create \
  --name Aura-AI-BotPlan \
  --resource-group Aura-AI-BotRG \
  --sku B2 --is-linux

# Create Web App
az webapp create \
  --name Aura-AI-Bot-api \
  --resource-group Aura-AI-BotRG \
  --plan Aura-AI-BotPlan \
  --runtime "DOTNET:8.0"

# Deploy
dotnet publish -c Release
cd bin/Release/net8.0/publish
az webapp deployment source config-zip \
  --resource-group Aura-AI-BotRG \
  --name Aura-AI-Bot-api \
  --src-path publish.zip
```

#### Frontend Deployment
```bash
# Build React
cd ai-chat-web
npm run build

# Create Static Web App
az staticwebapp create \
  --name Aura-AI-Bot-web \
  --resource-group Aura-AI-BotRG \
  --source ./build \
  --branch main

# Deploy
az staticwebapp publish ./build \
  --name Aura-AI-Bot-web \
  --resource-group Aura-AI-BotRG
```

### 2. Docker Containerization

#### Backend Dockerfile
```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /source
COPY . .
RUN dotnet restore
RUN dotnet publish -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 80
ENV ASPNETCORE_URLS=http://+:80
ENTRYPOINT ["dotnet", "Aura-AI-Bot.Api.dll"]
```

#### Frontend Dockerfile
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Build & Run
```bash
# Build backend image
docker build -t Aura-AI-Bot-api:latest -f Aura-AI-Bot.Api/Dockerfile .

# Build frontend image
docker build -t Aura-AI-Bot-web:latest -f ai-chat-web/Dockerfile ./ai-chat-web

# Run containers
docker run -d \
  -p 5000:80 \
  -e OPENAI_API_KEY=sk-your-key \
  -e JWT_SECRET=your-secret \
  Aura-AI-Bot-api:latest

docker run -d -p 3000:80 Aura-AI-Bot-web:latest
```

### 3. Docker Compose

#### docker-compose.yml
```yaml
version: '3.8'
services:
  api:
    build:
      context: .
      dockerfile: Aura-AI-Bot.Api/Dockerfile
    ports:
      - "5000:80"
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - JWT_SECRET=${JWT_SECRET}
      - ConnectionStrings__DefaultConnection=Server=db;Database=ChatBoot;User Id=sa;Password=YourPassword123!;
    depends_on:
      - db
    networks:
      - Aura-AI-Bot-network

  web:
    build:
      context: ./ai-chat-web
      dockerfile: Dockerfile
    ports:
      - "3000:80"
    environment:
      - REACT_APP_API_URL=http://localhost:5000
    networks:
      - Aura-AI-Bot-network
    depends_on:
      - api

  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    ports:
      - "1433:1433"
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=YourPassword123!
    volumes:
      - sqldata:/var/opt/mssql
    networks:
      - Aura-AI-Bot-network

networks:
  Aura-AI-Bot-network:
    driver: bridge

volumes:
  sqldata:
```

#### Deploy
```bash
docker-compose up -d
```

### 4. Heroku Deployment

#### Create Procfile
```
web: dotnet run --urls http://+:$PORT/
```

#### Create buildpacks.txt
```
heroku/csharp
heroku/nodejs
```

#### Deploy
```bash
heroku login
heroku create Aura-AI-Bot-app
heroku config:set OPENAI_API_KEY=sk-your-key
heroku config:set JWT_SECRET=your-secret
git push heroku main
```

### 5. AWS Deployment

#### Using EC2
```bash
# SSH into instance
ssh -i key.pem ec2-user@instance-ip

# Install .NET
wget https://dot.net/v1/dotnet-install.sh -O dotnet-install.sh
chmod +x ./dotnet-install.sh
./dotnet-install.sh --version latest

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash
sudo yum install -y nodejs

# Clone and deploy
git clone <your-repo>
cd AI\ Chat\ Boot
dotnet run --project Aura-AI-Bot.Api
```

#### Using Elastic Beanstalk
```bash
eb init -p "IIS (Windows)" -r us-east-1 Aura-AI-Bot
eb create Aura-AI-Bot-env
eb deploy
```

## Production Checklist

### Security
- [ ] Change JWT secret to strong value (32+ chars)
- [ ] Rotate OpenAI API key regularly
- [ ] Enable HTTPS/TLS
- [ ] Set CORS to specific domains
- [ ] Enable rate limiting
- [ ] Use environment variables for secrets
- [ ] Implement HSTS headers
- [ ] Enable security headers

### Performance
- [ ] Enable response compression
- [ ] Configure caching headers
- [ ] Use CDN for static assets
- [ ] Enable database query caching
- [ ] Configure connection pooling
- [ ] Monitor API response times

### Monitoring
- [ ] Set up Application Insights
- [ ] Configure error logging
- [ ] Set up alerts for errors
- [ ] Monitor API usage
- [ ] Track OpenAI costs
- [ ] Monitor database performance

### Maintenance
- [ ] Automated daily backups
- [ ] Regular security updates
- [ ] Monitor log files
- [ ] Update dependencies monthly
- [ ] Test disaster recovery

## Environment Variables for Production

```bash
# Application
ASPNETCORE_ENVIRONMENT=Production
ASPNETCORE_URLS=https://+:443

# Database
ConnectionStrings__DefaultConnection=Server=your-server;Database=ChatBoot;

# OpenAI
OPENAI_API_KEY=sk-prod-key-here

# JWT
Jwt__Secret=your-production-secret-key-32-chars-minimum
Jwt__Issuer=Aura-AI-Bot
Jwt__Audience=Aura-AI-BotUsers

# Logging
LOG_LEVEL=Information
APPLICATIONINSIGHTS_CONNECTION_STRING=...

# Frontend
REACT_APP_API_URL=https://your-api-domain.com
```

## Scaling Considerations

### Horizontal Scaling
- Use load balancer (ALB/NLB)
- Containerize application
- Use managed databases
- Implement session affinity

### Database Optimization
- Connection pooling
- Query optimization
- Indexing strategy
- Read replicas for reporting

### Caching
- Redis for session cache
- HTTP caching headers
- Database query cache

## Cost Optimization

### Azure
- Use App Service B2 tier minimum
- Use Azure SQL Database
- Enable auto-scaling

### AWS
- Use t3 instances
- Enable reserved instances
- Use RDS for database

### OpenAI
- Monitor token usage
- Use gpt-3.5-turbo for cost savings
- Implement request batching

---

**Last Updated:** April 2026
