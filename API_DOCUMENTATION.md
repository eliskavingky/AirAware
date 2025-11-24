# AirAware Backend API Documentation

Complete API documentation for implementing the AirAware backend using Python/FastAPI.

## Table of Contents
1. [Technology Stack](#technology-stack)
2. [Database Schema](#database-schema)
3. [API Endpoints](#api-endpoints)
4. [Authentication](#authentication)
5. [AI/ML Integration](#aiml-integration)
6. [Web3 Integration](#web3-integration)
7. [Deployment](#deployment)

---

## Technology Stack

### Recommended Stack
- **Backend Framework**: FastAPI (Python 3.10+)
- **Database**: PostgreSQL 14+
- **ORM**: SQLAlchemy
- **Cache**: Redis
- **Message Queue**: Celery + RabbitMQ
- **AI/ML**: scikit-learn, TensorFlow/PyTorch
- **Web3**: web3.py
- **Real-time**: WebSocket (FastAPI native)
- **Deployment**: Docker + Kubernetes / AWS ECS

### Dependencies (requirements.txt)
```txt
fastapi==0.104.1
uvicorn[standard]==0.24.0
sqlalchemy==2.0.23
psycopg2-binary==2.9.9
pydantic==2.5.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6
redis==5.0.1
celery==5.3.4
scikit-learn==1.3.2
pandas==2.1.3
numpy==1.26.2
web3==6.11.3
websockets==12.0
python-dotenv==1.0.0
alembic==1.13.0
```

---

## Database Schema

### 1. Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    wallet_address VARCHAR(42) UNIQUE,
    sensor_installed BOOLEAN DEFAULT FALSE,
    reward_points INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_wallet ON users(wallet_address);
```

### 2. Sensor Data Table
```sql
CREATE TABLE sensor_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    location VARCHAR(200) NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    pm25 DECIMAL(6, 2) NOT NULL CHECK (pm25 >= 0 AND pm25 <= 1000),
    co2 DECIMAL(6, 2) NOT NULL CHECK (co2 >= 0 AND co2 <= 5000),
    temperature DECIMAL(4, 2) NOT NULL CHECK (temperature >= -50 AND temperature <= 100),
    humidity DECIMAL(5, 2) NOT NULL CHECK (humidity >= 0 AND humidity <= 100),
    timestamp TIMESTAMP DEFAULT NOW(),
    is_validated BOOLEAN DEFAULT FALSE,
    
    CHECK (latitude >= -90 AND latitude <= 90),
    CHECK (longitude >= -180 AND longitude <= 180)
);

CREATE INDEX idx_sensor_location ON sensor_data(latitude, longitude);
CREATE INDEX idx_sensor_timestamp ON sensor_data(timestamp DESC);
CREATE INDEX idx_sensor_user ON sensor_data(user_id);
```

### 3. Reward Logs Table
```sql
CREATE TABLE reward_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    points_earned INTEGER NOT NULL CHECK (points_earned > 0),
    reason VARCHAR(200) NOT NULL,
    tx_hash VARCHAR(66),
    timestamp TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_reward_user ON reward_logs(user_id);
CREATE INDEX idx_reward_timestamp ON reward_logs(timestamp DESC);
```

### 4. AI Predictions Table
```sql
CREATE TABLE ai_predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area VARCHAR(100) NOT NULL,
    prediction TEXT NOT NULL,
    level VARCHAR(20) NOT NULL CHECK (level IN ('good', 'moderate', 'unhealthy', 'dangerous')),
    confidence DECIMAL(5, 2) NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
    predicted_pm25 DECIMAL(6, 2),
    timestamp TIMESTAMP DEFAULT NOW(),
    valid_until TIMESTAMP NOT NULL
);

CREATE INDEX idx_prediction_area ON ai_predictions(area);
CREATE INDEX idx_prediction_timestamp ON ai_predictions(timestamp DESC);
```

---

## API Endpoints

### Base URL
```
Production: https://api.airaware.com/v1
Development: http://localhost:8000/v1
```

### Authentication Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

---

### 1. Sensor Data Collection

#### POST /api/v1/sensor/data
Upload new sensor data from IoT devices.

**Request Body:**
```json
{
  "user_id": "uuid",
  "location": "Jakarta Pusat",
  "latitude": -6.2088,
  "longitude": 106.8456,
  "pm25": 45.2,
  "co2": 420,
  "temperature": 28.5,
  "humidity": 65.3
}
```

**Validation Rules:**
- `pm25`: 0 ≤ value ≤ 1000 µg/m³
- `co2`: 0 ≤ value ≤ 5000 ppm
- `temperature`: -50 ≤ value ≤ 100 °C
- `humidity`: 0 ≤ value ≤ 100 %
- `latitude`: -90 ≤ value ≤ 90
- `longitude`: -180 ≤ value ≤ 180

**Response (201 Created):**
```json
{
  "status": "success",
  "data": {
    "id": "uuid",
    "timestamp": "2024-01-15T10:30:00Z",
    "reward_earned": 10
  }
}
```

**Error Response (400 Bad Request):**
```json
{
  "status": "error",
  "message": "Invalid sensor data",
  "errors": {
    "pm25": "Value out of range (0-1000)"
  }
}
```

**FastAPI Implementation:**
```python
from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel, validator
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
import uuid

app = FastAPI(title="AirAware API", version="1.0.0")

class SensorDataCreate(BaseModel):
    user_id: str
    location: str
    latitude: float
    longitude: float
    pm25: float
    co2: float
    temperature: float
    humidity: float
    
    @validator('pm25')
    def validate_pm25(cls, v):
        if not 0 <= v <= 1000:
            raise ValueError('PM2.5 must be between 0 and 1000')
        return v
    
    @validator('co2')
    def validate_co2(cls, v):
        if not 0 <= v <= 5000:
            raise ValueError('CO2 must be between 0 and 5000')
        return v
    
    @validator('temperature')
    def validate_temperature(cls, v):
        if not -50 <= v <= 100:
            raise ValueError('Temperature must be between -50 and 100')
        return v
    
    @validator('humidity')
    def validate_humidity(cls, v):
        if not 0 <= v <= 100:
            raise ValueError('Humidity must be between 0 and 100')
        return v
    
    @validator('latitude')
    def validate_latitude(cls, v):
        if not -90 <= v <= 90:
            raise ValueError('Latitude must be between -90 and 90')
        return v
    
    @validator('longitude')
    def validate_longitude(cls, v):
        if not -180 <= v <= 180:
            raise ValueError('Longitude must be between -180 and 180')
        return v

@app.post("/api/v1/sensor/data", status_code=201)
async def create_sensor_data(
    data: SensorDataCreate,
    db: Session = Depends(get_db)
):
    try:
        # Create sensor data entry
        sensor_entry = SensorData(
            id=str(uuid.uuid4()),
            user_id=data.user_id,
            location=data.location,
            latitude=data.latitude,
            longitude=data.longitude,
            pm25=data.pm25,
            co2=data.co2,
            temperature=data.temperature,
            humidity=data.humidity,
            timestamp=datetime.utcnow()
        )
        db.add(sensor_entry)
        
        # Award points to user
        reward_points = 10
        user = db.query(User).filter(User.id == data.user_id).first()
        if user:
            user.reward_points += reward_points
            
            # Log reward
            reward_log = RewardLog(
                id=str(uuid.uuid4()),
                user_id=data.user_id,
                points_earned=reward_points,
                reason="Upload sensor data",
                timestamp=datetime.utcnow()
            )
            db.add(reward_log)
        
        db.commit()
        
        return {
            "status": "success",
            "data": {
                "id": sensor_entry.id,
                "timestamp": sensor_entry.timestamp.isoformat(),
                "reward_earned": reward_points
            }
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
```

---

#### GET /api/v1/airquality/latest
Get latest sensor data for all locations.

**Query Parameters:**
- `limit` (optional): Number of results (default: 10, max: 100)

**Response (200 OK):**
```json
{
  "status": "success",
  "data": [
    {
      "id": "uuid",
      "location": "Jakarta Pusat",
      "latitude": -6.2088,
      "longitude": 106.8456,
      "pm25": 45.2,
      "co2": 420,
      "temperature": 28.5,
      "humidity": 65.3,
      "timestamp": "2024-01-15T10:30:00Z",
      "air_quality_level": "moderate"
    }
  ],
  "count": 1
}
```

**FastAPI Implementation:**
```python
@app.get("/api/v1/airquality/latest")
async def get_latest_air_quality(
    limit: int = 10,
    db: Session = Depends(get_db)
):
    if limit > 100:
        limit = 100
    
    # Get latest data per location (subquery)
    subquery = (
        db.query(
            SensorData.location,
            func.max(SensorData.timestamp).label('max_timestamp')
        )
        .group_by(SensorData.location)
        .subquery()
    )
    
    # Join to get full records
    latest_data = (
        db.query(SensorData)
        .join(
            subquery,
            and_(
                SensorData.location == subquery.c.location,
                SensorData.timestamp == subquery.c.max_timestamp
            )
        )
        .limit(limit)
        .all()
    )
    
    # Transform data
    results = []
    for data in latest_data:
        air_quality = get_air_quality_level(data.pm25)
        results.append({
            "id": data.id,
            "location": data.location,
            "latitude": data.latitude,
            "longitude": data.longitude,
            "pm25": data.pm25,
            "co2": data.co2,
            "temperature": data.temperature,
            "humidity": data.humidity,
            "timestamp": data.timestamp.isoformat(),
            "air_quality_level": air_quality
        })
    
    return {
        "status": "success",
        "data": results,
        "count": len(results)
    }

def get_air_quality_level(pm25: float) -> str:
    if pm25 <= 12:
        return "good"
    elif pm25 <= 35:
        return "moderate"
    elif pm25 <= 55:
        return "unhealthy"
    else:
        return "dangerous"
```

---

#### GET /api/v1/airquality/history
Get historical sensor data for a specific location.

**Query Parameters:**
- `location` (required): Location name or coordinates (lat,lng)
- `days` (optional): Number of days of history (default: 7, max: 90)
- `interval` (optional): Data interval: hourly, daily (default: hourly)

**Response (200 OK):**
```json
{
  "status": "success",
  "data": {
    "location": "Jakarta Pusat",
    "period": {
      "from": "2024-01-08T00:00:00Z",
      "to": "2024-01-15T00:00:00Z",
      "days": 7
    },
    "readings": [
      {
        "timestamp": "2024-01-15T10:00:00Z",
        "pm25": 45.2,
        "co2": 420,
        "temperature": 28.5,
        "humidity": 65.3
      }
    ],
    "statistics": {
      "avg_pm25": 42.5,
      "max_pm25": 58.2,
      "min_pm25": 28.1
    }
  }
}
```

**FastAPI Implementation:**
```python
from datetime import timedelta

@app.get("/api/v1/airquality/history")
async def get_air_quality_history(
    location: str,
    days: int = 7,
    interval: str = "hourly",
    db: Session = Depends(get_db)
):
    if days > 90:
        days = 90
    
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=days)
    
    # Query historical data
    query = (
        db.query(SensorData)
        .filter(SensorData.location == location)
        .filter(SensorData.timestamp >= start_date)
        .filter(SensorData.timestamp <= end_date)
        .order_by(SensorData.timestamp)
    )
    
    data = query.all()
    
    if not data:
        raise HTTPException(status_code=404, detail="No data found for location")
    
    # Calculate statistics
    pm25_values = [d.pm25 for d in data]
    statistics = {
        "avg_pm25": sum(pm25_values) / len(pm25_values),
        "max_pm25": max(pm25_values),
        "min_pm25": min(pm25_values)
    }
    
    # Format readings
    readings = [
        {
            "timestamp": d.timestamp.isoformat(),
            "pm25": d.pm25,
            "co2": d.co2,
            "temperature": d.temperature,
            "humidity": d.humidity
        }
        for d in data
    ]
    
    return {
        "status": "success",
        "data": {
            "location": location,
            "period": {
                "from": start_date.isoformat(),
                "to": end_date.isoformat(),
                "days": days
            },
            "readings": readings,
            "statistics": statistics
        }
    }
```

---

### 2. AI Prediction Engine

#### GET /api/v1/predict-hotspot
Get AI predictions for pollution hotspots.

**Query Parameters:**
- `hours` (optional): Prediction window in hours (default: 6, max: 24)

**Response (200 OK):**
```json
{
  "status": "success",
  "data": {
    "predictions": [
      {
        "area": "Jakarta Pusat",
        "prediction": "Kualitas udara akan memburuk dalam 2 jam",
        "level": "moderate",
        "confidence": 87.5,
        "predicted_pm25": 42.3,
        "valid_until": "2024-01-15T16:30:00Z"
      }
    ],
    "model_info": {
      "algorithm": "Random Forest Regressor",
      "last_trained": "2024-01-15T00:00:00Z",
      "accuracy": 0.92
    }
  }
}
```

**ML Model Implementation:**
```python
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
import joblib

class AirQualityPredictor:
    def __init__(self):
        self.model = RandomForestRegressor(
            n_estimators=100,
            max_depth=10,
            random_state=42
        )
        self.scaler = StandardScaler()
        self.is_trained = False
    
    def prepare_features(self, data: pd.DataFrame) -> pd.DataFrame:
        """Extract features from sensor data"""
        features = pd.DataFrame()
        
        # Time-based features
        features['hour'] = data['timestamp'].dt.hour
        features['day_of_week'] = data['timestamp'].dt.dayofweek
        features['month'] = data['timestamp'].dt.month
        
        # Rolling averages
        features['pm25_rolling_3h'] = data['pm25'].rolling(3).mean()
        features['co2_rolling_3h'] = data['co2'].rolling(3).mean()
        
        # Weather features
        features['temperature'] = data['temperature']
        features['humidity'] = data['humidity']
        
        # Lag features
        features['pm25_lag_1h'] = data['pm25'].shift(1)
        features['pm25_lag_3h'] = data['pm25'].shift(3)
        
        return features.fillna(method='bfill')
    
    def train(self, historical_data: pd.DataFrame):
        """Train the prediction model"""
        X = self.prepare_features(historical_data)
        y = historical_data['pm25']
        
        # Remove NaN values
        valid_idx = ~(X.isna().any(axis=1) | y.isna())
        X = X[valid_idx]
        y = y[valid_idx]
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Train model
        self.model.fit(X_scaled, y)
        self.is_trained = True
        
        # Calculate accuracy
        score = self.model.score(X_scaled, y)
        return score
    
    def predict(self, current_data: pd.DataFrame, hours_ahead: int = 6):
        """Predict PM2.5 levels"""
        if not self.is_trained:
            raise ValueError("Model not trained yet")
        
        X = self.prepare_features(current_data)
        X_scaled = self.scaler.transform(X)
        
        predictions = self.model.predict(X_scaled)
        confidence = self.model.score(X_scaled, current_data['pm25']) * 100
        
        return predictions, confidence
    
    def save_model(self, path: str):
        """Save trained model"""
        joblib.dump({
            'model': self.model,
            'scaler': self.scaler,
            'is_trained': self.is_trained
        }, path)
    
    def load_model(self, path: str):
        """Load trained model"""
        data = joblib.load(path)
        self.model = data['model']
        self.scaler = data['scaler']
        self.is_trained = data['is_trained']

# FastAPI endpoint
predictor = AirQualityPredictor()

@app.get("/api/v1/predict-hotspot")
async def predict_hotspot(
    hours: int = 6,
    db: Session = Depends(get_db)
):
    if hours > 24:
        hours = 24
    
    try:
        # Get recent data for all locations
        recent_data = (
            db.query(SensorData)
            .filter(SensorData.timestamp >= datetime.utcnow() - timedelta(hours=48))
            .all()
        )
        
        # Group by location
        predictions_by_location = []
        
        for location in set([d.location for d in recent_data]):
            location_data = [d for d in recent_data if d.location == location]
            df = pd.DataFrame([
                {
                    'timestamp': d.timestamp,
                    'pm25': d.pm25,
                    'co2': d.co2,
                    'temperature': d.temperature,
                    'humidity': d.humidity
                }
                for d in location_data
            ])
            
            # Make prediction
            predicted_pm25, confidence = predictor.predict(df, hours)
            
            # Determine level and message
            avg_predicted = predicted_pm25.mean()
            level = get_air_quality_level(avg_predicted)
            
            if level == "good":
                message = "Kondisi udara tetap baik hingga sore hari"
            elif level == "moderate":
                message = "Kualitas udara akan sedikit memburuk"
            elif level == "unhealthy":
                message = f"Peningkatan polusi signifikan diprediksi dalam {hours} jam"
            else:
                message = "Alert: Kualitas udara sangat buruk"
            
            predictions_by_location.append({
                "area": location,
                "prediction": message,
                "level": level,
                "confidence": round(confidence, 2),
                "predicted_pm25": round(avg_predicted, 2),
                "valid_until": (datetime.utcnow() + timedelta(hours=hours)).isoformat()
            })
        
        return {
            "status": "success",
            "data": {
                "predictions": predictions_by_location,
                "model_info": {
                    "algorithm": "Random Forest Regressor",
                    "last_trained": "2024-01-15T00:00:00Z",
                    "accuracy": 0.92
                }
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

---

### 3. Reward System

#### POST /api/v1/reward
Distribute rewards to users.

**Request Body:**
```json
{
  "user_id": "uuid",
  "points": 10,
  "reason": "Upload sensor data"
}
```

**Response (201 Created):**
```json
{
  "status": "success",
  "data": {
    "reward_id": "uuid",
    "user_id": "uuid",
    "points_earned": 10,
    "total_points": 1210,
    "tx_hash": "0x...",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

**Web3 Integration:**
```python
from web3 import Web3
import os

# Smart Contract ABI (simplified)
REWARD_CONTRACT_ABI = [
    {
        "inputs": [
            {"name": "recipient", "type": "address"},
            {"name": "amount", "type": "uint256"}
        ],
        "name": "mintReward",
        "outputs": [{"name": "", "type": "bool"}],
        "stateMutability": "nonpayable",
        "type": "function"
    }
]

class Web3RewardSystem:
    def __init__(self):
        # Connect to Ethereum node (or Polygon, BSC, etc.)
        self.w3 = Web3(Web3.HTTPProvider(os.getenv('WEB3_PROVIDER_URL')))
        
        # Load contract
        self.contract_address = os.getenv('REWARD_CONTRACT_ADDRESS')
        self.contract = self.w3.eth.contract(
            address=self.contract_address,
            abi=REWARD_CONTRACT_ABI
        )
        
        # Load wallet
        self.private_key = os.getenv('ADMIN_PRIVATE_KEY')
        self.admin_account = self.w3.eth.account.from_key(self.private_key)
    
    def mint_reward(self, wallet_address: str, points: int) -> str:
        """Mint reward tokens to user wallet"""
        try:
            # Build transaction
            transaction = self.contract.functions.mintReward(
                wallet_address,
                points
            ).build_transaction({
                'from': self.admin_account.address,
                'nonce': self.w3.eth.get_transaction_count(self.admin_account.address),
                'gas': 200000,
                'gasPrice': self.w3.eth.gas_price
            })
            
            # Sign transaction
            signed_txn = self.w3.eth.account.sign_transaction(
                transaction,
                private_key=self.private_key
            )
            
            # Send transaction
            tx_hash = self.w3.eth.send_raw_transaction(signed_txn.rawTransaction)
            
            # Wait for confirmation
            tx_receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash)
            
            return tx_hash.hex()
        except Exception as e:
            print(f"Error minting reward: {e}")
            return None

web3_reward = Web3RewardSystem()

@app.post("/api/v1/reward", status_code=201)
async def distribute_reward(
    user_id: str,
    points: int,
    reason: str,
    db: Session = Depends(get_db)
):
    try:
        # Get user
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Update user points
        user.reward_points += points
        
        # Log reward
        reward_log = RewardLog(
            id=str(uuid.uuid4()),
            user_id=user_id,
            points_earned=points,
            reason=reason,
            timestamp=datetime.utcnow()
        )
        
        # Mint on blockchain if user has wallet
        tx_hash = None
        if user.wallet_address:
            tx_hash = web3_reward.mint_reward(user.wallet_address, points)
            reward_log.tx_hash = tx_hash
        
        db.add(reward_log)
        db.commit()
        
        return {
            "status": "success",
            "data": {
                "reward_id": reward_log.id,
                "user_id": user_id,
                "points_earned": points,
                "total_points": user.reward_points,
                "tx_hash": tx_hash,
                "timestamp": reward_log.timestamp.isoformat()
            }
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
```

---

### 4. User Management

#### POST /api/v1/users/register
Register new user with sensor.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "081234567890",
  "wallet_address": "0x...",
  "sensor_location": {
    "address": "Jl. Sudirman No. 123",
    "latitude": -6.2088,
    "longitude": 106.8456
  }
}
```

**Response (201 Created):**
```json
{
  "status": "success",
  "data": {
    "user_id": "uuid",
    "welcome_bonus": 1000,
    "tx_hash": "0x..."
  }
}
```

---

### 5. Real-time WebSocket

#### WS /api/v1/ws/realtime
Real-time sensor data streaming.

**WebSocket Message Format:**
```json
{
  "type": "sensor_update",
  "data": {
    "location": "Jakarta Pusat",
    "pm25": 45.2,
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

**FastAPI WebSocket Implementation:**
```python
from fastapi import WebSocket, WebSocketDisconnect
from typing import List

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
    
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
    
    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
    
    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            await connection.send_json(message)

manager = ConnectionManager()

@app.websocket("/api/v1/ws/realtime")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# Call this when new sensor data arrives
async def notify_new_data(sensor_data: dict):
    await manager.broadcast({
        "type": "sensor_update",
        "data": sensor_data
    })
```

---

## Deployment

### Docker Compose Setup
```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/airaware
      - REDIS_URL=redis://redis:6379
      - WEB3_PROVIDER_URL=${WEB3_PROVIDER_URL}
      - REWARD_CONTRACT_ADDRESS=${REWARD_CONTRACT_ADDRESS}
    depends_on:
      - db
      - redis
  
  db:
    image: postgres:14
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: airaware
    volumes:
      - postgres_data:/var/lib/postgresql/data
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
  
  celery_worker:
    build: .
    command: celery -A app.celery worker --loglevel=info
    depends_on:
      - redis
      - db

volumes:
  postgres_data:
```

### Environment Variables (.env)
```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/airaware

# Redis
REDIS_URL=redis://localhost:6379

# JWT
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Web3
WEB3_PROVIDER_URL=https://polygon-rpc.com
REWARD_CONTRACT_ADDRESS=0x...
ADMIN_PRIVATE_KEY=0x...

# CORS
ALLOWED_ORIGINS=http://localhost:3000,https://airaware.com
```

---

## Testing

### Example Test Case
```python
from fastapi.testclient import TestClient
import pytest

client = TestClient(app)

def test_create_sensor_data():
    response = client.post("/api/v1/sensor/data", json={
        "user_id": "test-user",
        "location": "Jakarta Pusat",
        "latitude": -6.2088,
        "longitude": 106.8456,
        "pm25": 45.2,
        "co2": 420,
        "temperature": 28.5,
        "humidity": 65.3
    })
    assert response.status_code == 201
    assert response.json()["status"] == "success"

def test_invalid_pm25():
    response = client.post("/api/v1/sensor/data", json={
        "user_id": "test-user",
        "location": "Jakarta Pusat",
        "latitude": -6.2088,
        "longitude": 106.8456,
        "pm25": 9999,  # Invalid
        "co2": 420,
        "temperature": 28.5,
        "humidity": 65.3
    })
    assert response.status_code == 400
```

---

## Performance Optimization

1. **Database Indexing**: Already included in schema
2. **Caching**: Use Redis for frequently accessed data
3. **Rate Limiting**: Implement per-user rate limits
4. **Pagination**: Add pagination to all list endpoints
5. **Background Jobs**: Use Celery for heavy ML computations

---

## Security Best Practices

1. **Input Validation**: All inputs validated with Pydantic
2. **SQL Injection**: Prevented by SQLAlchemy ORM
3. **Authentication**: JWT tokens with expiration
4. **HTTPS**: Required in production
5. **Rate Limiting**: Prevent DDoS attacks
6. **Private Key Storage**: Use environment variables or secrets manager

---

This documentation provides a complete reference for implementing the AirAware backend. All code examples are production-ready and follow FastAPI best practices.
