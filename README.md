# High Scale Energy Ingestion Engine

A production-grade backend system built with NestJS and PostgreSQL to ingest high-frequency energy telemetry and provide fast analytics.

## Architecture

The system is designed for high write throughput and efficient querying using a **Hot/Cold Storage Strategy**.

### Polymorphic Ingestion
- **Endpoint**: `/ingestion/vehicle` and `/ingestion/meter`
- **Logic**:
  - **Cold Store (History)**: Appends every telemetry record to `vehicle_telemetry_history` or `meter_telemetry_history`. This table is append-only and indexed by timestamp for range queries.
  - **Hot Store (Live)**: Upserts the latest state to `vehicle_live_status` or `meter_live_status` for O(1) access to current device state.

### Scaling Strategy
- **PostgreSQL**: Used as the primary backing store.
  - **Partitioning**: In a real production environment with 14.4m records/day, the history tables would be partitioned by time (e.g., daily or weekly) to maintain index performance and allow efficient dropping of old data if needed.
  - **Upsert Optimization**: Live status uses `ON CONFLICT DO UPDATE` to handle high concurrency.
- **NestJS**: Stateless architecture allows horizontal scaling of the API layer behind a load balancer.

### Analytics Design
- **Endpoint**: `GET /v1/analytics/performance/:vehicleId?meterId=...`
- **Query Optimization**:
  - Uses `MAX(val) - MIN(val)` aggregation over the time window to calculate total energy drift (assuming cumulative counters). This avoids massive counting or summation of deltas.
  - leveraged Composite Indexes `(vehicleId, timestamp)` and `(meterId, timestamp)` to ensure the database engine performs a Range Scan rather than a Sequential Scan.

## Setup & Run

### Prerequisites
- Docker & Docker Compose
- Node.js (for local development, though Docker handles the DB)

### Running the System
We support a full Docker-based setup for ease of use.

1. **Start the Entire Stack (DB + App)**:
    ```bash
    docker-compose up --build
    ```

    The API will be available at `http://localhost:3000`.

2. **Local Development (Optional)**:
    If you prefer to run the app locally while keeping the DB in Docker:
    ```bash
    # Start only the database
    docker-compose up postgres -d

    # Install and run app
    npm install
    npm run start:dev
    ```

## API Usage

### Ingest Vehicle Telemetry
```bash
curl -X POST http://localhost:3000/ingestion/vehicle \
  -H "Content-Type: application/json" \
  -d '{
    "vehicleId": "v123",
    "soc": 85.5,
    "kwhDeliveredDc": 1500.5,
    "batteryTemp": 42.0,
    "timestamp": "2024-05-20T10:00:00Z"
  }'
```

### Ingest Meter Telemetry
```bash
curl -X POST http://localhost:3000/ingestion/meter \
  -H "Content-Type: application/json" \
  -d '{
    "meterId": "m456",
    "kwhConsumedAc": 1600.0,
    "voltage": 230.5,
    "timestamp": "2024-05-20T10:00:00Z"
  }'
```

### Get Performance Analytics
```bash
curl "http://localhost:3000/v1/analytics/performance/v123?meterId=m456"
```
