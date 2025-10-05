# 🌍 Environment Configuration Guide

This guide explains how to set up environment variables for the ZidShip Courier Framework with its centralized Swagger documentation system.

> **📖 Main Documentation**: See [README.md](./README.md) for complete project documentation.

## 📁 Files

- **`env.example`** - Complete environment variables template
- **`.env`** - Your local environment file (create this)
- **Health Monitoring** - Comprehensive health check endpoints available

## 🚀 Quick Setup

### 1. Create Your Environment File

```bash
# Copy the example file
cp env.example .env

# Edit with your preferred editor
nano .env
# or
code .env
```

### 2. Essential Variables (Minimum Required)

```bash
# Application
NODE_ENV=development
PORT=3000
API_PREFIX=api/v1

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=zidship_courier
DB_SYNCHRONIZE=true
DB_DROP_SCHEMA=true
DB_LOGGING=true
DB_SSL=false

# RabbitMQ
RABBITMQ_HOST=localhost
RABBITMQ_PORT=5672
RABBITMQ_USERNAME=guest
RABBITMQ_PASSWORD=guest
RABBITMQ_VHOST=/
RABBITMQ_CONNECTION_TIMEOUT=30000
RABBITMQ_HEARTBEAT=60

# Courier APIs (Test Keys)
SMSA_API_KEY=your_smsa_api_key_here
SMSA_BASE_URL=https://track.smsaexpress.com/SECOM/SMSAwebService.asmx
SMSA_SANDBOX=true

ARAMEX_API_KEY=your_aramex_api_key_here
ARAMEX_BASE_URL=https://ws.dev.aramex.net/shippingapi.v2/shipping/service_1_0.svc
ARAMEX_SANDBOX=true

# Mock Mode (for testing)
MOCK_MODE=true
SMSA_MOCK_MODE=true
ARAMEX_MOCK_MODE=true
```

## 🔧 Configuration Sections

### 📱 Application Configuration
```bash
NODE_ENV=development          # development, production, test
PORT=3000                    # Application port
API_PREFIX=api/v1           # API route prefix
```

### 🗄️ Database Configuration (PostgreSQL)
```bash
DB_HOST=localhost            # Database host
DB_PORT=5432                # Database port
DB_USERNAME=postgres        # Database username
DB_PASSWORD=topsecret       # Database password
DB_NAME=zidship_courier     # Database name
DB_SYNCHRONIZE=true         # Auto-sync schema (dev only)
DB_DROP_SCHEMA=true         # Drop schema on startup (dev only)
DB_LOGGING=true             # Enable SQL logging
DB_SSL=false                # SSL connection (prod: true)
```

### 🐰 RabbitMQ Configuration
```bash
RABBITMQ_HOST=localhost      # RabbitMQ host
RABBITMQ_PORT=5672          # RabbitMQ port
RABBITMQ_USERNAME=guest     # RabbitMQ username
RABBITMQ_PASSWORD=guest     # RabbitMQ password
RABBITMQ_VHOST=/            # Virtual host
RABBITMQ_CONNECTION_TIMEOUT=30000  # Connection timeout (ms)
RABBITMQ_HEARTBEAT=60       # Heartbeat interval (s)
```

### 📦 Courier API Configurations

#### SMSA (Saudi Arabia) - SOAP API
```bash
SMSA_API_KEY=your_smsa_api_key_here
SMSA_BASE_URL=https://track.smsaexpress.com/SECOM/SMSAwebService.asmx
SMSA_WSDL_URL=https://track.smsaexpress.com/SECOM/SMSAwebService.asmx?WSDL
SMSA_SANDBOX=true
SMSA_TIMEOUT=30000
SMSA_CONNECTION_TIMEOUT=30000
SMSA_HEARTBEAT=60
# SMSA specific settings
SMSA_MAX_WEIGHT=30
SMSA_MAX_DIMENSION=120
SMSA_MAX_COD_AMOUNT=5000
SMSA_SUPPORTED_COUNTRIES=SA
```

#### Aramex (MENA Region) - SOAP API
```bash
ARAMEX_API_KEY=your_aramex_api_key_here
ARAMEX_PASSWORD=your_aramex_password_here
ARAMEX_ACCOUNT_NUMBER=20016
ARAMEX_ACCOUNT_PIN=331421
ARAMEX_ACCOUNT_ENTITY=AMM
ARAMEX_ACCOUNT_COUNTRY_CODE=JO
ARAMEX_BASE_URL=https://ws.dev.aramex.net/shippingapi.v2/shipping/service_1_0.svc
ARAMEX_WSDL_URL=https://ws.dev.aramex.net/shippingapi.v2/shipping/service_1_0.svc?wsdl
ARAMEX_SANDBOX=true
ARAMEX_TIMEOUT=30000
ARAMEX_CONNECTION_TIMEOUT=30000
ARAMEX_HEARTBEAT=60
# Aramex specific settings
ARAMEX_MAX_WEIGHT=50
ARAMEX_MAX_DIMENSION=150
ARAMEX_MAX_COD_AMOUNT=10000
ARAMEX_SUPPORTED_COUNTRIES=SA,AE,EG,JO,LB,KW,QA,BH,OM,IQ,SY,YE
```

### 🎭 Mock Mode Configuration
```bash
MOCK_MODE=true                       # Enable mock mode for testing
SMSA_MOCK_MODE=true                  # SMSA mock mode
ARAMEX_MOCK_MODE=true                # Aramex mock mode
```

### 🧪 B2B Testing Configuration
```bash
B2B_API_BASE_URL=http://localhost:3000/api/v1
B2B_MOCK_MODE=true
B2B_SMSA_API_KEY=mock-smsa-key
B2B_ARAMEX_API_KEY=mock-aramex-key
```

### 🌐 HTTP Client Configuration
```bash
HTTP_TIMEOUT=30000                    # Request timeout (ms)
HTTP_RETRY_MAX_ATTEMPTS=3            # Max retry attempts
HTTP_RETRY_BASE_DELAY=1000           # Base delay (ms)
HTTP_RETRY_MAX_DELAY=10000           # Max delay (ms)
HTTP_RETRY_BACKOFF_MULTIPLIER=2      # Backoff multiplier
```

### 🔌 SOAP Client Configuration (SMSA)
```bash
SOAP_TIMEOUT=30000                   # SOAP request timeout (ms)
SOAP_CONNECTION_TIMEOUT=30000        # SOAP connection timeout (ms)
SOAP_REJECT_UNAUTHORIZED=false       # Reject unauthorized certificates
SOAP_DEBUG=false                     # Enable SOAP debug logging
SOAP_KEEP_ALIVE=true                 # Keep connection alive
```

### 📊 Queue Configuration
```bash
TRACKING_QUEUE_CONCURRENCY=5         # Tracking queue workers
LABEL_QUEUE_CONCURRENCY=3            # Label queue workers
NOTIFICATION_QUEUE_CONCURRENCY=10    # Notification queue workers
```

### 🗄️ Caching Configuration (Redis)
```bash
REDIS_HOST=localhost                  # Redis host
REDIS_PORT=6379                      # Redis port
REDIS_PASSWORD=                       # Redis password (optional)
REDIS_DB=0                           # Redis database number
REDIS_TTL=3600                       # Cache TTL in seconds
REDIS_MAX_RETRIES_PER_REQUEST=3      # Max retry attempts
REDIS_RETRY_DELAY_ON_FAILOVER=100    # Retry delay (ms)
REDIS_ENABLE_READY_CHECK=true        # Enable ready check
REDIS_LAZY_CONNECT=true              # Lazy connection
```

### 📝 Logging Configuration
```bash
LOG_LEVEL=debug                      # Log level (debug, info, warn, error)
LOG_FORMAT=json                      # Log format (json, simple)
LOG_FILE=logs/app.log                # Log file path
```

### 🔐 Security Configuration
```bash
JWT_SECRET=your_jwt_secret_key_here  # JWT secret key
JWT_EXPIRES_IN=24h                   # JWT expiration time
API_RATE_LIMIT=100                   # API rate limit per window
API_RATE_WINDOW=900000              # Rate limit window (ms)
```

### 🌐 CORS Configuration
```bash
CORS_ORIGIN=http://localhost:3000    # Allowed origins
CORS_METHODS=GET,POST,PUT,DELETE,OPTIONS  # Allowed methods
CORS_HEADERS=Content-Type,Authorization  # Allowed headers
```

### 📁 File Upload Configuration
```bash
MAX_FILE_SIZE=10485760               # Max file size (bytes)
UPLOAD_PATH=uploads/                 # Upload directory
ALLOWED_FILE_TYPES=pdf,jpg,jpeg,png  # Allowed file types
```

### 📧 Email Configuration (Optional)
```bash
SMTP_HOST=smtp.gmail.com             # SMTP host
SMTP_PORT=587                       # SMTP port
SMTP_USER=your_email@gmail.com       # SMTP username
SMTP_PASS=your_app_password          # SMTP password
SMTP_FROM=noreply@zidship.com        # From email address
```

### 📊 Monitoring & Analytics (Optional)
```bash
SENTRY_DSN=your_sentry_dsn_here      # Sentry DSN for error tracking
GOOGLE_ANALYTICS_ID=your_ga_id_here  # Google Analytics ID
NEW_RELIC_LICENSE_KEY=your_newrelic_key_here  # New Relic license key
```

### 🌐 External Service URLs
```bash
WEBHOOK_BASE_URL=https://your-domain.com/webhooks
API_DOCS_URL=https://your-domain.com/api/docs
FRONTEND_URL=https://your-domain.com
```

### 🏢 SMSA Business Configuration
```bash
SMSA_BUSINESS_NAME=Your Company Name
SMSA_BUSINESS_ADDRESS=Your Business Address
SMSA_BUSINESS_CITY=Riyadh
SMSA_BUSINESS_POSTAL_CODE=12345
SMSA_BUSINESS_PHONE=+966501234567
SMSA_BUSINESS_EMAIL=your-email@company.com
SMSA_DEFAULT_SHIP_TYPE=DLV
SMSA_DEFAULT_CURRENCY=SAR
```

### 🏢 Aramex Business Configuration
```bash
ARAMEX_BUSINESS_NAME=Your Company Name
ARAMEX_BUSINESS_ADDRESS=Your Business Address
ARAMEX_BUSINESS_CITY=Amman
ARAMEX_BUSINESS_POSTAL_CODE=11183
ARAMEX_BUSINESS_PHONE=+96261234567
ARAMEX_BUSINESS_EMAIL=your-email@company.com
ARAMEX_DEFAULT_PRODUCT_GROUP=EXP
ARAMEX_DEFAULT_PRODUCT_TYPE=OND
ARAMEX_DEFAULT_CURRENCY=USD
```

### 🛠️ Development/Testing Configuration
```bash
DEBUG=true                          # Enable debug mode
ENABLE_REQUEST_LOGGING=true         # Enable request logging
ENABLE_RESPONSE_LOGGING=false       # Enable response logging
ENABLE_SQL_LOGGING=true            # Enable SQL query logging
ENABLE_SOAP_DEBUG=false            # Enable SOAP debug logging
```

### 🧪 Test Configuration
```bash
JEST_TIMEOUT=30000                  # Jest test timeout
B2B_TEST_TIMEOUT=60000             # B2B test timeout
TEST_DB_NAME=zidship_courier_test   # Test database name
TEST_DB_SYNCHRONIZE=false          # Test database sync
```

## 🐳 Docker Configuration

When running with Docker Compose, update these variables:

```bash
# Database (Docker)
DB_HOST=postgres
DB_PORT=5432

# RabbitMQ (Docker)
RABBITMQ_HOST=rabbitmq
RABBITMQ_PORT=5672

# Redis (Docker)
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
REDIS_TTL=3600
```

## 🚀 Production Configuration

For production deployment:

```bash
# Application
NODE_ENV=production
PORT=3000

# Database
DB_SYNCHRONIZE=false        # Disable auto-sync
DB_DROP_SCHEMA=false        # Disable schema dropping
DB_SSL=true                 # Enable SSL
DB_LOGGING=false            # Disable SQL logging

# Security
JWT_SECRET=your_strong_jwt_secret_here
API_RATE_LIMIT=1000
API_RATE_WINDOW=900000

# Monitoring
DEBUG=false
ENABLE_REQUEST_LOGGING=false
ENABLE_RESPONSE_LOGGING=false
ENABLE_SQL_LOGGING=false
ENABLE_SOAP_DEBUG=false

# Courier APIs (Production)
SMSA_SANDBOX=false
ARAMEX_SANDBOX=false
MOCK_MODE=false
B2B_MOCK_MODE=false

# External Services
WEBHOOK_BASE_URL=https://your-domain.com/webhooks
API_DOCS_URL=https://your-domain.com/api/docs
FRONTEND_URL=https://your-domain.com

# Logging
LOG_LEVEL=info
LOG_FORMAT=json
```

## 🔐 Security Best Practices

### 1. **Never Commit `.env` Files**
```bash
# Add to .gitignore
echo ".env" >> .gitignore
echo ".env.local" >> .gitignore
echo ".env.production" >> .gitignore
```

### 2. **Use Strong Secrets**
```bash
# Generate strong JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Generate strong API keys
openssl rand -hex 32
```

### 3. **Environment-Specific Files**
```bash
.env.development    # Development settings
.env.test          # Test settings
.env.production    # Production settings
.env.local         # Local overrides (gitignored)
```

## 🧪 Testing Configuration

For testing, use these minimal settings:

```bash
# Test Database
DB_NAME=zidship_courier_test
DB_SYNCHRONIZE=true
DB_DROP_SCHEMA=true
DB_LOGGING=false

# Test APIs
SMSA_SANDBOX=true
ARAMEX_SANDBOX=true
MOCK_MODE=true
SMSA_MOCK_MODE=true
ARAMEX_MOCK_MODE=true

# B2B Testing
B2B_MOCK_MODE=true
B2B_SMSA_API_KEY=mock-smsa-key
B2B_ARAMEX_API_KEY=mock-aramex-key

# Test Queues
TRACKING_QUEUE_CONCURRENCY=1
LABEL_QUEUE_CONCURRENCY=1
NOTIFICATION_QUEUE_CONCURRENCY=1

# Test Timeouts
JEST_TIMEOUT=30000
B2B_TEST_TIMEOUT=60000

# Test Logging
DEBUG=true
ENABLE_REQUEST_LOGGING=true
ENABLE_SQL_LOGGING=true
```

## 🔍 Troubleshooting

### Common Issues:

#### 1. **Database Connection Failed**
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Check connection
psql -h localhost -U postgres -d zidship_courier
```

#### 2. **RabbitMQ Connection Failed**
```bash
# Check if RabbitMQ is running
sudo systemctl status rabbitmq-server

# Check management interface
curl http://localhost:15672
```

#### 3. **Environment Variables Not Loading**
```bash
# Check if .env file exists
ls -la .env

# Check if variables are loaded
node -e "console.log(process.env.DB_HOST)"
```

#### 4. **Port Already in Use**
```bash
# Check what's using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>
```

## 📋 Environment Checklist

### ✅ Development Setup
- [ ] `.env` file created
- [ ] Database credentials configured
- [ ] RabbitMQ credentials configured
- [ ] Redis credentials configured
- [ ] Courier API keys set (test keys OK)
- [ ] Application starts without errors
- [ ] Database connection successful
- [ ] RabbitMQ connection successful
- [ ] Redis connection successful

### ✅ Production Setup
- [ ] Strong secrets generated
- [ ] SSL enabled for database
- [ ] Rate limiting configured
- [ ] Monitoring enabled
- [ ] Logging configured
- [ ] Security headers set
- [ ] Environment variables secured

## 🎯 Quick Start Commands

```bash
# 1. Copy environment template
cp env.example .env

# 2. Edit with your values
nano .env

# 3. Install dependencies
npm install

# 4. Start the application
npm run start:dev

# 5. Test the API
node test-api.js
```

## 📋 Integration Notes

### 🚚 SMSA Integration Notes
1. Get your SMSA API key from SMSA Express support
2. SMSA only supports shipments within Saudi Arabia
3. Maximum weight: 30kg, Maximum dimension: 120cm
4. Maximum COD amount: 5000 SAR
5. Labels are only available during shipment creation (addShipPDF)
6. Test with SMSA_SANDBOX=true first
7. Contact SMSA for production API access

### 🚚 Aramex Integration Notes
1. Register at http://www.aramex.com to get API credentials
2. Aramex supports MENA region (Middle East and North Africa)
3. Maximum weight: 50kg, Maximum dimension: 150cm
4. Maximum COD amount: 10000 USD
5. Uses SOAP API with WSDL endpoint
6. Test with ARAMEX_SANDBOX=true first
7. Contact Aramex for production API access
8. Product Groups: EXP (Express), DOM (Domestic)
9. Product Types: OND (Overnight Document), PPX (Priority Parcel Express), etc.
10. Requires company name for sender or recipient

### 🧪 Testing & Development Notes
1. All tests are now in TypeScript (removed JS test files)
2. Unit tests: npm test
3. B2B tests: npm run test:b2b
4. Integration tests: npm run test:b2b:integration
5. Performance tests: npm run test:b2b:performance
6. Mock mode is enabled by default for testing
7. Use Postman collections for API testing
8. Database is auto-created on startup if it doesn't exist

## 📚 Additional Resources

- **PostgreSQL Documentation**: https://www.postgresql.org/docs/
- **RabbitMQ Documentation**: https://www.rabbitmq.com/documentation.html
- **NestJS Configuration**: https://docs.nestjs.com/techniques/configuration
- **Docker Environment**: https://docs.docker.com/compose/environment-variables/
- **SMSA Express**: https://www.smsaexpress.com/
- **Aramex Developer Portal**: https://www.aramex.com/

---

**Happy Coding! 🚀**

For any issues or questions, check the application logs or contact the development team.

