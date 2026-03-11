# QuickEats - Food Delivery Mobile App

A modern food delivery mobile application built with **Expo (React Native)** for the frontend and **FastAPI** for the backend, featuring real-time order tracking, restaurant browsing, and a seamless checkout experience.

---

## Table of Contents

- [Features](#features)
- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Deployment Instructions](#deployment-instructions)
  - [Prerequisites](#prerequisites)
  - [Local Development](#local-development)
  - [Docker Deployment](#docker-deployment)
  - [Production Deployment](#production-deployment)
- [Environment Variables](#environment-variables)
- [Testing](#testing)

---

## Features

- **User Authentication**: Register, login, and guest checkout
- **Restaurant Browsing**: Browse restaurants with filtering by cuisine
- **Menu Exploration**: View restaurant details and menu items
- **Shopping Cart**: Add/remove items with quantity management
- **Order Placement**: Multiple payment methods (COD, Online)
- **Order Tracking**: Real-time order status updates with timeline
- **Order History**: View past orders with complete details

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                           QuickEats Architecture                              │
└──────────────────────────────────────────────────────────────────────────────┘

                              ┌─────────────────┐
                              │   Mobile App    │
                              │   (Expo Go)     │
                              └────────┬────────┘
                                       │
                              ┌────────▼────────┐
                              │   Web Preview   │
                              │  (Metro Bundle) │
                              └────────┬────────┘
                                       │
┌──────────────────────────────────────┴──────────────────────────────────────┐
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                         FRONTEND (Port 3000)                          │   │
│  │                                                                        │   │
│  │   ┌─────────────┐    ┌─────────────┐    ┌─────────────────────────┐   │   │
│  │   │  Screens    │    │  Context    │    │     Components          │   │   │
│  │   │             │    │  (State)    │    │                         │   │   │
│  │   │ • index     │◄──►│ AppContext  │◄──►│ • RestaurantCard       │   │   │
│  │   │ • cart      │    │             │    │ • MenuItemCard         │   │   │
│  │   │ • orders    │    │ • user      │    │ • OrderTimeline        │   │   │
│  │   │ • profile   │    │ • cart      │    │                         │   │   │
│  │   │ • restaurant│    │ • restaurants│   └─────────────────────────┘   │   │
│  │   │ • order     │    │             │                                   │   │
│  │   └─────────────┘    └──────┬──────┘                                   │   │
│  │                              │                                          │   │
│  │                     ┌────────▼────────┐                                 │   │
│  │                     │    API Utils    │                                 │   │
│  │                     │   (api.ts)      │                                 │   │
│  │                     └────────┬────────┘                                 │   │
│  └──────────────────────────────┼────────────────────────────────────────┘   │
│                                 │                                            │
│                          HTTPS /api/*                                        │
│                                 │                                            │
│  ┌──────────────────────────────▼────────────────────────────────────────┐   │
│  │                         BACKEND (Port 8001)                           │   │
│  │                                                                        │   │
│  │   ┌─────────────────────────────────────────────────────────────┐    │   │
│  │   │                     FastAPI Server                           │    │   │
│  │   │                                                               │    │   │
│  │   │   ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │    │   │
│  │   │   │    Auth      │  │  Restaurants │  │     Orders       │  │    │   │
│  │   │   │              │  │              │  │                  │  │    │   │
│  │   │   │ POST /auth/  │  │ GET /        │  │ POST /orders     │  │    │   │
│  │   │   │   register   │  │   restaurants│  │ GET /orders/user │  │    │   │
│  │   │   │ POST /auth/  │  │ GET /        │  │ GET /orders/{id} │  │    │   │
│  │   │   │   login      │  │   restaurants│  │ PATCH /orders/   │  │    │   │
│  │   │   │              │  │   /{id}      │  │   {id}/status    │  │    │   │
│  │   │   └──────────────┘  └──────────────┘  └──────────────────┘  │    │   │
│  │   │                                                               │    │   │
│  │   └─────────────────────────────┬───────────────────────────────┘    │   │
│  │                                 │                                     │   │
│  └─────────────────────────────────┼─────────────────────────────────────┘   │
│                                    │                                          │
│                              Motor (Async)                                    │
│                                    │                                          │
│  ┌─────────────────────────────────▼─────────────────────────────────────┐   │
│  │                         DATABASE (Port 27017)                          │   │
│  │                                                                        │   │
│  │   ┌───────────────────────────────────────────────────────────────┐   │   │
│  │   │                        MongoDB                                 │   │   │
│  │   │                                                                 │   │   │
│  │   │   ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐   │   │   │
│  │   │   │   users     │  │ restaurants │  │      orders         │   │   │   │
│  │   │   │             │  │             │  │                     │   │   │   │
│  │   │   │ • id        │  │ • id        │  │ • id                │   │   │   │
│  │   │   │ • name      │  │ • name      │  │ • user_id           │   │   │   │
│  │   │   │ • email     │  │ • cuisine   │  │ • restaurant_id     │   │   │   │
│  │   │   │ • password  │  │ • rating    │  │ • items             │   │   │   │
│  │   │   │ • created_at│  │ • menu[]    │  │ • status            │   │   │   │
│  │   │   └─────────────┘  └─────────────┘  └─────────────────────┘   │   │   │
│  │   │                                                                 │   │   │
│  │   └───────────────────────────────────────────────────────────────┘   │   │
│  │                                                                        │   │
│  └────────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              User Flow                                       │
└─────────────────────────────────────────────────────────────────────────────┘

  ┌─────────┐      ┌──────────────┐      ┌──────────────┐      ┌───────────┐
  │  User   │─────►│  Home Screen │─────►│  Restaurant  │─────►│   Menu    │
  │ Opens   │      │  (Browse)    │      │   Details    │      │   Items   │
  │  App    │      │              │      │              │      │           │
  └─────────┘      └──────────────┘      └──────────────┘      └─────┬─────┘
                                                                      │
                   ┌──────────────────────────────────────────────────┘
                   │ Add to Cart
                   ▼
  ┌─────────┐      ┌──────────────┐      ┌──────────────┐      ┌───────────┐
  │ Order   │◄─────│   Checkout   │◄─────│    Cart      │◄─────│  Floating │
  │ Created │      │   Screen     │      │   Screen     │      │  Cart Btn │
  └────┬────┘      └──────────────┘      └──────────────┘      └───────────┘
       │
       │ Navigate to Order
       ▼
  ┌──────────────┐      ┌──────────────┐
  │   Order      │─────►│   Orders     │
  │   Details    │      │   History    │
  │  (Timeline)  │      │              │
  └──────────────┘      └──────────────┘
```

### Order Status Flow

```
┌─────────────┐     ┌─────────────┐     ┌────────────────┐     ┌───────────┐
│   PLACED    │────►│  PREPARING  │────►│ OUT_FOR_DELIVERY│────►│ DELIVERED │
│             │     │             │     │                │     │           │
│  (0-2 min)  │     │  (2-5 min)  │     │   (5-8 min)    │     │  (8+ min) │
└─────────────┘     └─────────────┘     └────────────────┘     └───────────┘
```

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| Expo | 54.x | React Native framework |
| React Native | 0.81.x | Mobile UI framework |
| Expo Router | 6.x | File-based routing |
| React Navigation | 7.x | Navigation management |
| TypeScript | 5.9.x | Type safety |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| FastAPI | 0.110.x | REST API framework |
| Motor | 3.3.x | Async MongoDB driver |
| Pydantic | 2.6.x | Data validation |
| Passlib | 1.7.x | Password hashing |

### Database
| Technology | Version | Purpose |
|------------|---------|---------|
| MongoDB | 6.x+ | Document database |

---

## Project Structure

```
/app
├── backend/
│   ├── .env                    # Backend environment variables
│   ├── requirements.txt        # Python dependencies
│   └── server.py              # FastAPI application
│
├── frontend/
│   ├── app/                   # Expo Router pages
│   │   ├── _layout.tsx        # Root layout with providers
│   │   ├── index.tsx          # Home screen (restaurants)
│   │   ├── cart.tsx           # Shopping cart
│   │   ├── orders.tsx         # Order history
│   │   ├── profile.tsx        # User profile/auth
│   │   ├── restaurant/
│   │   │   └── [id].tsx       # Restaurant detail
│   │   └── order/
│   │       └── [id].tsx       # Order detail/tracking
│   │
│   ├── components/            # Reusable UI components
│   │   ├── RestaurantCard.tsx
│   │   ├── MenuItemCard.tsx
│   │   └── OrderTimeline.tsx
│   │
│   ├── context/
│   │   └── AppContext.tsx     # Global state management
│   │
│   ├── types/
│   │   └── models.ts          # TypeScript interfaces
│   │
│   ├── utils/
│   │   ├── api.ts             # API client utilities
│   │   └── constants.ts       # Colors, categories
│   │
│   ├── .env                   # Frontend environment variables
│   ├── app.json               # Expo configuration
│   └── package.json           # Node dependencies
│
├── tests/                     # Test files
├── config.json                # App configuration
└── entrypoint.sh             # Container entrypoint
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login existing user |

### Restaurants
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/restaurants` | List all restaurants |
| GET | `/api/restaurants/{id}` | Get restaurant with menu |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Create new order |
| GET | `/api/orders/user/{user_id}` | Get orders for user |
| GET | `/api/orders/{id}` | Get order details |
| PATCH | `/api/orders/{id}/status` | Update order status |

---

## Deployment Instructions

### Prerequisites

- **Node.js** >= 18.x
- **Python** >= 3.10
- **MongoDB** >= 6.x
- **Yarn** (recommended) or npm
- **Expo CLI**: `npm install -g expo-cli`

### Local Development

#### 1. Clone and Setup

```bash
# Navigate to project
cd /app

# Install backend dependencies
cd backend
pip install -r requirements.txt

# Install frontend dependencies
cd ../frontend
yarn install
```

#### 2. Configure Environment Variables

**Backend** (`/app/backend/.env`):
```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="quickeats_db"
```

**Frontend** (`/app/frontend/.env`):
```env
EXPO_PUBLIC_BACKEND_URL=http://localhost:8001
```

#### 3. Start MongoDB

```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:6

# Or using local MongoDB
mongod --dbpath /path/to/data
```

#### 4. Start Backend Server

```bash
cd /app/backend
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

#### 5. Start Frontend (Expo)

```bash
cd /app/frontend
yarn start
# or
expo start
```

#### 6. Access the App

- **Web Preview**: http://localhost:3000
- **Expo Go**: Scan QR code from terminal
- **API Docs**: http://localhost:8001/docs

---

### Docker Deployment

#### Docker Compose Setup

Create `docker-compose.yml` in project root:

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:6
    container_name: quickeats-mongo
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    restart: unless-stopped

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: quickeats-backend
    ports:
      - "8001:8001"
    environment:
      - MONGO_URL=mongodb://mongodb:27017
      - DB_NAME=quickeats_db
    depends_on:
      - mongodb
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: quickeats-frontend
    ports:
      - "3000:3000"
    environment:
      - EXPO_PUBLIC_BACKEND_URL=http://backend:8001
    depends_on:
      - backend
    restart: unless-stopped

volumes:
  mongodb_data:
```

#### Backend Dockerfile (`/app/backend/Dockerfile`)

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8001

CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8001"]
```

#### Deploy with Docker Compose

```bash
# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

### Production Deployment

#### Option 1: Cloud Platform (AWS/GCP/Azure)

1. **Database**: Use managed MongoDB (MongoDB Atlas)
   ```env
   MONGO_URL="mongodb+srv://user:pass@cluster.mongodb.net/quickeats?retryWrites=true"
   ```

2. **Backend**: Deploy as containerized service
   - AWS ECS / Google Cloud Run / Azure Container Apps
   - Configure environment variables
   - Set up load balancer

3. **Frontend**: Build and deploy as static site or Expo publish
   ```bash
   # For web deployment
   expo export --platform web
   
   # For app stores
   eas build --platform all
   ```

#### Option 2: Kubernetes Deployment

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: quickeats-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: quickeats-backend
  template:
    metadata:
      labels:
        app: quickeats-backend
    spec:
      containers:
      - name: backend
        image: quickeats/backend:latest
        ports:
        - containerPort: 8001
        env:
        - name: MONGO_URL
          valueFrom:
            secretKeyRef:
              name: quickeats-secrets
              key: mongo-url
---
apiVersion: v1
kind: Service
metadata:
  name: quickeats-backend-svc
spec:
  selector:
    app: quickeats-backend
  ports:
  - port: 8001
    targetPort: 8001
  type: ClusterIP
```

#### Option 3: Supervisor (Current Setup)

The app is configured to run with Supervisor:

```bash
# Restart backend
sudo supervisorctl restart backend

# Restart frontend
sudo supervisorctl restart expo

# Check status
sudo supervisorctl status
```

---

## Environment Variables

### Backend

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `MONGO_URL` | Yes | MongoDB connection string | - |
| `DB_NAME` | Yes | Database name | `test_database` |

### Frontend

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `EXPO_PUBLIC_BACKEND_URL` | Yes | Backend API base URL | - |
| `EXPO_PACKAGER_HOSTNAME` | No | Expo packager hostname | - |

---

## Testing

### Backend Testing

```bash
cd /app/backend

# Run tests
pytest

# Run with coverage
pytest --cov=. --cov-report=html
```

### Frontend Testing

```bash
cd /app/frontend

# Run linting
yarn lint

# Type checking
npx tsc --noEmit
```

### API Testing (curl examples)

```bash
# Health check
curl http://localhost:8001/api/

# List restaurants
curl http://localhost:8001/api/restaurants

# Register user
curl -X POST http://localhost:8001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "John", "email": "john@example.com", "password": "secret123"}'

# Create order
curl -X POST http://localhost:8001/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user-id-here",
    "user_name": "John",
    "restaurant_id": "rest-bistro-burger",
    "delivery_address": "123 Main St",
    "payment_method": "cod",
    "notes": "",
    "items": [{"menu_item_id": "bb-classic", "quantity": 2}]
  }'
```

---

## License

MIT License - See LICENSE file for details.
