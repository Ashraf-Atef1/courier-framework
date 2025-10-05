-- Initialize ZidShip Courier Framework Database
-- This script sets up the initial database structure

-- Create database if it doesn't exist
-- (This is handled by the POSTGRES_DB environment variable)

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create custom types
DO $$ BEGIN
    CREATE TYPE courier_provider AS ENUM (
        'SMSA',
        'ARAMEX', 
        'SHIPBOX',
        'DHL',
        'FEDEX',
        'UPS'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE courier_status AS ENUM (
        'PENDING',
        'CREATED',
        'CONFIRMED',
        'PICKED_UP',
        'IN_TRANSIT',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
        'FAILED_DELIVERY',
        'RETURNED',
        'CANCELLED',
        'EXCEPTION',
        'LOST',
        'DAMAGED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE shipment_priority AS ENUM (
        'STANDARD',
        'EXPRESS',
        'SAME_DAY',
        'OVERNIGHT'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create shipments table
CREATE TABLE IF NOT EXISTS shipments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reference_number VARCHAR(50) UNIQUE NOT NULL,
    waybill_number VARCHAR(100),
    tracking_number VARCHAR(100),
    courier_provider courier_provider NOT NULL,
    status courier_status DEFAULT 'PENDING',
    priority shipment_priority DEFAULT 'STANDARD',
    sender JSONB NOT NULL,
    recipient JSONB NOT NULL,
    package JSONB NOT NULL,
    service_type VARCHAR(100),
    special_instructions TEXT,
    cod_amount DECIMAL(10,2),
    cod_currency VARCHAR(3),
    return_address JSONB,
    estimated_delivery_date TIMESTAMP,
    actual_delivery_date TIMESTAMP,
    cost DECIMAL(10,2),
    currency VARCHAR(3),
    label_url VARCHAR(500),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_status_update TIMESTAMP,
    last_status_description TEXT,
    last_error TEXT,
    last_error_at TIMESTAMP
);

-- Create tracking_events table
CREATE TABLE IF NOT EXISTS tracking_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    status courier_status NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(200),
    details TEXT,
    timestamp TIMESTAMP NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create courier_configs table
CREATE TABLE IF NOT EXISTS courier_configs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider courier_provider UNIQUE NOT NULL,
    config JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    description TEXT,
    supported_features JSONB,
    supported_countries JSONB,
    max_weight DECIMAL(10,2),
    max_length DECIMAL(10,2),
    max_width DECIMAL(10,2),
    max_height DECIMAL(10,2),
    max_cod_amount DECIMAL(10,2),
    max_cod_currency VARCHAR(3),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_shipments_reference_number ON shipments(reference_number);
CREATE INDEX IF NOT EXISTS idx_shipments_waybill_number ON shipments(waybill_number);
CREATE INDEX IF NOT EXISTS idx_shipments_tracking_number ON shipments(tracking_number);
CREATE INDEX IF NOT EXISTS idx_shipments_courier_provider ON shipments(courier_provider);
CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(status);
CREATE INDEX IF NOT EXISTS idx_shipments_created_at ON shipments(created_at);

CREATE INDEX IF NOT EXISTS idx_tracking_events_shipment_id ON tracking_events(shipment_id);
CREATE INDEX IF NOT EXISTS idx_tracking_events_timestamp ON tracking_events(timestamp);
CREATE INDEX IF NOT EXISTS idx_tracking_events_status ON tracking_events(status);

CREATE INDEX IF NOT EXISTS idx_courier_configs_provider ON courier_configs(provider);
CREATE INDEX IF NOT EXISTS idx_courier_configs_is_active ON courier_configs(is_active);

-- Create GIN indexes for JSONB columns
CREATE INDEX IF NOT EXISTS idx_shipments_sender_gin ON shipments USING GIN(sender);
CREATE INDEX IF NOT EXISTS idx_shipments_recipient_gin ON shipments USING GIN(recipient);
CREATE INDEX IF NOT EXISTS idx_shipments_package_gin ON shipments USING GIN(package);
CREATE INDEX IF NOT EXISTS idx_shipments_metadata_gin ON shipments USING GIN(metadata);

CREATE INDEX IF NOT EXISTS idx_tracking_events_metadata_gin ON tracking_events USING GIN(metadata);
CREATE INDEX IF NOT EXISTS idx_courier_configs_config_gin ON courier_configs USING GIN(config);
CREATE INDEX IF NOT EXISTS idx_courier_configs_metadata_gin ON courier_configs USING GIN(metadata);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_shipments_updated_at 
    BEFORE UPDATE ON shipments 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courier_configs_updated_at 
    BEFORE UPDATE ON courier_configs 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default courier configurations
INSERT INTO courier_configs (provider, config, description, supported_features, supported_countries, max_weight, max_length, max_width, max_height, max_cod_amount, max_cod_currency) VALUES
(
    'SMSA',
    '{"apiKey": "demo_key", "baseUrl": "https://api.smsa.com", "sandbox": true}',
    'SMSA Express - Saudi Arabia',
    '["cancellation", "cod", "insurance", "signature_required"]',
    '["SA"]',
    30.0,
    120.0,
    120.0,
    120.0,
    5000.0,
    'SAR'
),
(
    'ARAMEX',
    '{"apiKey": "demo_key", "baseUrl": "https://api.aramex.com", "sandbox": true}',
    'Aramex - Middle East and North Africa',
    '["cancellation", "cod", "insurance", "signature_required", "saturday_delivery"]',
    '["SA", "AE", "EG", "JO", "LB", "KW", "QA", "BH", "OM"]',
    50.0,
    150.0,
    150.0,
    150.0,
    10000.0,
    'USD'
),
(
    'SHIPBOX',
    '{"apiKey": "demo_key", "baseUrl": "https://api.shipbox.com", "sandbox": true}',
    'Shipbox - Global Shipping',
    '["cancellation", "cod", "insurance", "signature_required", "saturday_delivery", "sunday_delivery"]',
    '["US", "CA", "GB", "DE", "FR", "IT", "ES", "NL", "BE", "AU", "JP", "SG"]',
    70.0,
    200.0,
    200.0,
    200.0,
    50000.0,
    'USD'
)
ON CONFLICT (provider) DO NOTHING;

-- Create a view for shipment statistics
CREATE OR REPLACE VIEW shipment_stats AS
SELECT 
    courier_provider,
    status,
    COUNT(*) as count,
    AVG(EXTRACT(EPOCH FROM (updated_at - created_at))/3600) as avg_processing_hours,
    MIN(created_at) as first_shipment,
    MAX(created_at) as last_shipment
FROM shipments 
GROUP BY courier_provider, status;

-- Create a view for courier performance
CREATE OR REPLACE VIEW courier_performance AS
SELECT 
    s.courier_provider,
    COUNT(*) as total_shipments,
    COUNT(CASE WHEN s.status = 'DELIVERED' THEN 1 END) as delivered_shipments,
    COUNT(CASE WHEN s.status = 'FAILED_DELIVERY' THEN 1 END) as failed_shipments,
    COUNT(CASE WHEN s.status = 'CANCELLED' THEN 1 END) as cancelled_shipments,
    ROUND(
        COUNT(CASE WHEN s.status = 'DELIVERED' THEN 1 END) * 100.0 / COUNT(*), 
        2
    ) as delivery_success_rate,
    AVG(s.cost) as avg_cost,
    AVG(EXTRACT(EPOCH FROM (s.actual_delivery_date - s.created_at))/86400) as avg_delivery_days
FROM shipments s
WHERE s.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY s.courier_provider;

-- Grant permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO zidship_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO zidship_user;
-- GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO zidship_user;
