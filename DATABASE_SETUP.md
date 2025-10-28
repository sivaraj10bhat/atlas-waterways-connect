# Database Setup Guide

## Overview

This ferry management system uses **SQLite** as its local database. The database is automatically initialized on server startup and contains all data for routes, ferries, bookings, payments, and schedules.

## Database Location

- **File Location**: `./database/ferry.db`
- **Accessible From**: Project root directory
- **Format**: SQLite 3

## Initial Setup

### Prerequisites

- Node.js 18+ (with npm/pnpm)
- Better-sqlite3 (automatically installed via `pnpm install`)

### Installation

1. **Install Dependencies**
   ```bash
   pnpm install
   ```
   This installs `better-sqlite3` and all other project dependencies.

2. **Database Initialization**
   The database is automatically initialized when the server starts:
   ```bash
   npm run dev
   ```
   
   The initialization process:
   - Creates the SQLite database file at `./database/ferry.db`
   - Executes the schema from `server/database/schema.sql`
   - Seeds the database with initial test data
   - Creates indexes for optimized queries

## Database Schema

### Tables

#### `routes`
Ferry routes between locations.

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| id | TEXT | PRIMARY KEY | Unique route identifier (UUID) |
| name | TEXT | NOT NULL | Route name |
| departure | TEXT | NOT NULL | Departure location |
| arrival | TEXT | NOT NULL | Arrival location |
| distance_km | REAL | NOT NULL, CHECK > 0 | Distance in kilometers |
| duration_minutes | INTEGER | NOT NULL, CHECK > 0 | Duration in minutes |
| base_price | REAL | NOT NULL, CHECK > 0 | Base fare in currency units |
| frequency | TEXT | | Frequency of service (e.g., "Every 30 minutes") |
| description | TEXT | | Route description |
| image_key | TEXT | DEFAULT 'ferry-1' | Image identifier |
| created_at | TEXT | DEFAULT CURRENT_TIMESTAMP | Creation timestamp |
| updated_at | TEXT | DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

**Indexes**:
- `idx_routes_departure_arrival` on (departure, arrival) - For location-based searches

#### `ferries`
Ferry vessels/boats.

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| id | TEXT | PRIMARY KEY | Unique ferry identifier (UUID) |
| name | TEXT | NOT NULL, UNIQUE | Ferry name |
| type | TEXT | NOT NULL | Ferry type (Standard, Express, Luxury) |
| capacity | INTEGER | NOT NULL, CHECK > 0 | Passenger capacity |
| amenities | TEXT | | JSON array of amenities |
| status | TEXT | DEFAULT 'operational', CHECK IN (...) | Status (operational, maintenance, retired) |
| created_at | TEXT | DEFAULT CURRENT_TIMESTAMP | Creation timestamp |
| updated_at | TEXT | DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

#### `ferry_routes`
Many-to-many relationship between ferries and routes.

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| ferry_id | TEXT | PRIMARY KEY, FK | Reference to ferries.id |
| route_id | TEXT | PRIMARY KEY, FK | Reference to routes.id |

**Indexes**:
- `idx_ferry_routes_ferry_id` on (ferry_id)
- `idx_ferry_routes_route_id` on (route_id)

#### `route_schedules`
Time slots and seat availability for routes.

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| id | TEXT | PRIMARY KEY | Unique schedule identifier (UUID) |
| route_id | TEXT | NOT NULL, FK | Reference to routes.id |
| time | TEXT | NOT NULL | Departure time (e.g., "06:00 AM") |
| available_seats | INTEGER | NOT NULL, CHECK >= 0 | Number of available seats |
| created_at | TEXT | DEFAULT CURRENT_TIMESTAMP | Creation timestamp |

**Constraints**:
- UNIQUE(route_id, time) - Ensures one schedule per time slot per route

**Indexes**:
- `idx_route_schedules_route_id` on (route_id)

#### `payments`
Payment records for bookings.

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| id | TEXT | PRIMARY KEY | Unique payment identifier (UUID) |
| booking_reference | TEXT | NOT NULL, UNIQUE | Booking reference |
| customer_name | TEXT | NOT NULL | Customer name |
| route_id | TEXT | NOT NULL, FK | Reference to routes.id |
| amount | REAL | NOT NULL, CHECK > 0 | Payment amount |
| method | TEXT | NOT NULL, CHECK IN (...) | Payment method (card, upi, cash) |
| card_last4 | TEXT | | Last 4 digits of card (if card payment) |
| upi_id | TEXT | | UPI ID (if UPI payment) |
| status | TEXT | DEFAULT 'success', CHECK IN (...) | Payment status (success, pending, failed) |
| created_at | TEXT | DEFAULT CURRENT_TIMESTAMP | Payment timestamp |

**Indexes**:
- `idx_payments_route_id` on (route_id)
- `idx_payments_booking_reference` on (booking_reference)
- `idx_payments_created_at` on (created_at)

## Viewing the Database

### Using DB Browser for SQLite (GUI)

1. **Install DB Browser for SQLite**
   - Download from: https://sqlitebrowser.org/
   - Available for Windows, macOS, and Linux

2. **Open the Database**
   - Launch DB Browser
   - Click "File" → "Open Database"
   - Navigate to `./database/ferry.db` in your project folder
   - Click "Open"

3. **Browse Tables**
   - The left panel shows all tables
   - Click on a table to view its data in the right panel
   - Use the "Browse Data" tab to see records
   - Use the "Edit Pragmas" tab to see schema details

### Using Command Line (SQLite CLI)

1. **Install SQLite** (if not already installed)
   ```bash
   # macOS
   brew install sqlite3
   
   # Ubuntu/Debian
   sudo apt-get install sqlite3
   
   # Windows - download from https://www.sqlite.org/download.html
   ```

2. **Open Database**
   ```bash
   sqlite3 database/ferry.db
   ```

3. **Common Commands**
   ```sql
   -- List all tables
   .tables
   
   -- Show table schema
   .schema routes
   
   -- View data
   SELECT * FROM routes;
   SELECT * FROM ferries;
   SELECT * FROM payments;
   
   -- Count records
   SELECT COUNT(*) FROM routes;
   SELECT COUNT(*) FROM payments;
   
   -- Exit
   .exit
   ```

### Programmatic Access (Node.js)

```javascript
import db from './server/database/connection.js';

// Get all routes
const routes = db.prepare('SELECT * FROM routes').all();
console.log(routes);

// Get a specific route
const route = db.prepare('SELECT * FROM routes WHERE id = ?').get('route-id');
console.log(route);

// Execute a custom query
const result = db.prepare('SELECT COUNT(*) as count FROM payments').get();
console.log(`Total payments: ${result.count}`);
```

## Data Migration

### From Previous System

If you had existing data in files or Supabase:

1. **Previous file-based data** (`server/data/store.js`) has been migrated to SQLite
2. **Supabase references** have been removed from the codebase
3. **All API endpoints** now use the SQLite models

### Seed Data

Initial test data is automatically loaded on first run:

**Ferries**:
- MV Kerala Pride (Standard, 220 capacity)
- MV Backwater Express (Express, 180 capacity)
- MV Coconut Cruiser (Standard, 160 capacity)
- MV Arabian Queen (Luxury, 190 capacity)
- MV Vembanad Voyager (Express, 170 capacity)
- MV Malabar Star (Standard, 200 capacity)

**Routes**:
- Ernakulam to Vypeen (8 km, 25 min, ₹50)
- Fort Kochi to Mattancherry (5 km, 15 min, ₹30)
- Alappuzha to Kottayam (35 km, 90 min, ₹150)
- Kollam to Alappuzha (42 km, 110 min, ₹200)
- Munambam to Azhikkal (12 km, 35 min, ₹75)

## Backend Model Files

The backend uses SQLite models for all data operations:

- `server/models/route.model.js` - Route CRUD operations
- `server/models/boat.model.js` - Ferry/boat CRUD operations
- `server/models/payment.model.js` - Payment operations
- `server/models/search.model.js` - Route search functionality

### Model Functions

#### Route Model
```javascript
listRoutesDetailed()        // Get all routes with boats and schedules
getRouteDetailed(id)        // Get specific route
createRoute(data)           // Create new route
updateRoute(id, updates)    // Update route
updateRoutePrice(id, price) // Update route price
deleteRoute(id)             // Delete route
listLocations()             // Get all departure/arrival locations
```

#### Boat Model
```javascript
listBoatsDetailed()         // Get all ferries with routes
getBoatDetailed(id)         // Get specific ferry
createBoat(data)            // Create new ferry
updateBoat(id, updates)     // Update ferry
deleteBoat(id)              // Delete ferry
```

#### Payment Model
```javascript
recordPayment(payment)      // Record a payment
getPayment(id)              // Get payment details
listPayments()              // Get all payments
getPaymentsByRoute(routeId) // Get payments for a route
getPaymentByBookingReference(ref) // Get payment by booking ref
updatePaymentStatus(id, status)   // Update payment status
```

#### Search Model
```javascript
searchAvailability({from, to, date, passengers})  // Search routes
```

## Database Configuration

### Connection Settings

File: `server/database/connection.js`

```javascript
// Database path
dbPath = './database/ferry.db'

// Foreign keys enabled
PRAGMA foreign_keys = ON

// Write-Ahead Logging (WAL) mode for better concurrency
PRAGMA journal_mode = WAL
```

### Performance Tuning

The database includes indexes on frequently queried columns:

- **Routes**: Indexed on (departure, arrival) for location searches
- **Schedules**: Indexed on (route_id) for schedule lookups
- **Payments**: Indexed on (route_id, booking_reference, created_at)
- **Ferry-Routes**: Indexed on both (ferry_id, route_id) for relationship lookups

## API Endpoints

All endpoints now use SQLite:

### Routes
- `GET /api/routes` - List all routes
- `GET /api/routes/locations` - Get all locations
- `GET /api/routes/:id` - Get route details
- `POST /api/routes` - Create route
- `PATCH /api/routes/:id` - Update route
- `PATCH /api/routes/:id/price` - Update price
- `DELETE /api/routes/:id` - Delete route

### Ferries
- `GET /api/boats` - List all ferries
- `GET /api/boats/:id` - Get ferry details
- `POST /api/boats` - Create ferry
- `PATCH /api/boats/:id` - Update ferry
- `DELETE /api/boats/:id` - Delete ferry

### Search
- `POST /api/search` - Search available routes

### Payments
- `POST /api/payments` - Record payment

## Troubleshooting

### Database Lock Error
**Error**: "database is locked"
**Solution**: Ensure only one server instance is running. The WAL mode helps prevent this.

### Foreign Key Constraint Violation
**Error**: "FOREIGN KEY constraint failed"
**Solution**: Ensure referenced records exist before creating relationships.

### Schema Not Found
**Error**: "no such table"
**Solution**: Delete `database/ferry.db` and restart the server to reinitialize.

## Backup and Recovery

### Manual Backup
```bash
# Copy the database file
cp database/ferry.db database/ferry.db.backup
```

### Restore from Backup
```bash
# Replace with backup
cp database/ferry.db.backup database/ferry.db
```

### Data Export
```bash
# Export as CSV
sqlite3 database/ferry.db "SELECT * FROM routes;" > routes.csv
```

## Environment Variables

The database doesn't require any environment variables. All configuration is in:
- `server/database/connection.js` - Connection setup
- `server/database/schema.sql` - Table definitions
- `server/database/seed.js` - Initial data

## File Structure

```
project/
├── database/
│   └── ferry.db                 # SQLite database file
├── server/
│   ├── database/
│   │   ├── connection.js        # Database connection handler
│   │   ├── schema.sql           # Table definitions
│   │   ├── init.js              # Initialization script
│   │   └── seed.js              # Seed data
│   ├── models/
│   │   ├── route.model.js       # Route operations
│   │   ├── boat.model.js        # Ferry operations
│   │   ├── payment.model.js     # Payment operations
│   │   └── search.model.js      # Search functionality
│   ├── routes/
│   │   ├── routes.js            # Route endpoints
│   │   ├── boats.js             # Ferry endpoints
│   │   ├── payments.js          # Payment endpoints
│   │   └── search.js            # Search endpoints
│   ├── index.js                 # Server entry point
│   └── ...
├── src/
│   ├── pages/
│   ├── components/
│   └── ...
├── package.json
└── DATABASE_SETUP.md            # This file
```

## Next Steps

1. ✅ Database is automatically initialized on server start
2. ✅ All API endpoints use SQLite models
3. ✅ Seed data is loaded automatically
4. View the database using DB Browser for SQLite or SQLite CLI
5. Modify routes, ferries, and payments through API or DB Browser
6. Create backups regularly for data protection

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the schema in `server/database/schema.sql`
3. Examine model functions in `server/models/`
4. Check server logs for detailed error messages
