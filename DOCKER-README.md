# Docker Deployment Guide

This guide explains how to deploy all Keycloak practice apps using Docker.

## Quick Start

### 1. Create Environment File

Copy the example environment file and fill in your secrets:

```bash
cp .env.example .env
```

Edit `.env` with your client secrets (you'll get these from Keycloak after setup).

### 2. Build and Run All Services

```bash
# Build all images
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

### 3. Wait for Keycloak to Start

Keycloak takes about 1-2 minutes to fully start. Check its status:

```bash
docker-compose logs keycloak
```

Wait until you see: `Keycloak started in XXXs`

### 4. Configure Keycloak

Open http://localhost:8080/admin and login with:
- Username: `admin`
- Password: `admin`

Then follow the setup instructions from the main README to create:
- The `practice-realm`
- All the clients
- Test users

## Services and Ports

| Service | URL | Description |
|---------|-----|-------------|
| Keycloak | http://localhost:8080 | Identity Provider |
| App 1 | http://localhost:3000 | Basic Authentication |
| App 2 | http://localhost:3001 | Role-Based Access Control |
| App 3 | http://localhost:3002 | API Protection |
| App 4 | http://localhost:3003 | Social Login |
| App 5 Portal A | http://localhost:3004 | SSO Demo - Dashboard |
| App 5 Portal B | http://localhost:3005 | SSO Demo - Settings |
| App 6 | http://localhost:3006 | Admin API |

## Backend Services (Internal)

| Service | Internal Port | Description |
|---------|---------------|-------------|
| app2-backend | 3010 | RBAC API |
| app3-backend | 3020 | API Protection Backend |
| app6-backend | 3060 | Admin API Backend |

## Docker Commands

### Start Services
```bash
docker-compose up -d
```

### Stop Services
```bash
docker-compose down
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f keycloak
docker-compose logs -f app1-basic-auth
```

### Rebuild After Changes
```bash
# Rebuild specific service
docker-compose build app1-basic-auth
docker-compose up -d app1-basic-auth

# Rebuild all
docker-compose build
docker-compose up -d
```

### Clean Up Everything
```bash
# Stop and remove containers, networks
docker-compose down

# Also remove volumes (Keycloak data)
docker-compose down -v

# Remove built images
docker-compose down --rmi all
```

## Troubleshooting

### Keycloak Not Starting
- Check if port 8080 is available
- View logs: `docker-compose logs keycloak`
- Ensure Docker has enough memory (at least 2GB)

### App Shows Connection Error
- Wait for Keycloak to fully start
- Ensure the client is created in Keycloak
- Check that redirect URIs match the ports

### Backend Not Responding
- Check backend logs: `docker-compose logs app2-backend`
- Ensure environment variables are set correctly

### Permission Denied (Linux/Mac)
```bash
sudo docker-compose up -d
```

## Environment Variables

| Variable | Used By | Description |
|----------|---------|-------------|
| ADMIN_CLIENT_SECRET | App 6 Backend | Secret for admin-cli client |
| APP3_CLIENT_SECRET | App 3 Backend | Secret for app3-api client |

## Data Persistence

Keycloak data is stored in a Docker volume named `keycloak_data`. This means:
- Your realm, clients, and users persist between restarts
- To reset everything, run: `docker-compose down -v`

## Production Considerations

For production deployment, you should:
1. Use HTTPS with proper certificates
2. Use a production database (PostgreSQL)
3. Set strong admin passwords
4. Configure proper CORS settings
5. Use environment-specific Keycloak URLs
