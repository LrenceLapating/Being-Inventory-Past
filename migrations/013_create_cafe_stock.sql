-- Migration: Create Cafe Stock System
-- Description: Two-tier inventory system - Main Inventory -> Cafe Stock

-- Create cafe_items table (similar to items but for cafe)
CREATE TABLE IF NOT EXISTS cafe_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_name VARCHAR(255) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    category VARCHAR(100),
    reorder_level INTEGER DEFAULT 10,
    status VARCHAR(20) DEFAULT 'Active',
    source_item_id UUID REFERENCES items(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create cafe_transactions table
CREATE TABLE IF NOT EXISTS cafe_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cafe_item_id UUID REFERENCES cafe_items(id) ON DELETE CASCADE,
    transaction_type VARCHAR(10) NOT NULL CHECK (transaction_type IN ('IN', 'OUT', 'ADJUSTMENT')),
    quantity DECIMAL(10, 2) NOT NULL,
    transaction_date DATE NOT NULL,
    source_destination VARCHAR(255),
    remarks TEXT,
    user_id UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create cafe_balances table
CREATE TABLE IF NOT EXISTS cafe_balances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cafe_item_id UUID REFERENCES cafe_items(id) ON DELETE CASCADE UNIQUE,
    current_balance DECIMAL(10, 2) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create trigger to update cafe_balances automatically
CREATE OR REPLACE FUNCTION update_cafe_balance()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Insert or update balance
        INSERT INTO cafe_balances (cafe_item_id, current_balance, updated_at)
        VALUES (
            NEW.cafe_item_id,
            CASE 
                WHEN NEW.transaction_type = 'IN' THEN NEW.quantity
                WHEN NEW.transaction_type = 'OUT' THEN -NEW.quantity
                WHEN NEW.transaction_type = 'ADJUSTMENT' THEN NEW.quantity
            END,
            CURRENT_TIMESTAMP
        )
        ON CONFLICT (cafe_item_id) 
        DO UPDATE SET 
            current_balance = cafe_balances.current_balance + 
                CASE 
                    WHEN NEW.transaction_type = 'IN' THEN NEW.quantity
                    WHEN NEW.transaction_type = 'OUT' THEN -NEW.quantity
                    WHEN NEW.transaction_type = 'ADJUSTMENT' THEN NEW.quantity
                END,
            updated_at = CURRENT_TIMESTAMP;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS cafe_transaction_balance_trigger ON cafe_transactions;
CREATE TRIGGER cafe_transaction_balance_trigger
    AFTER INSERT ON cafe_transactions
    FOR EACH ROW
    EXECUTE FUNCTION update_cafe_balance();

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_cafe_items_status ON cafe_items(status);
CREATE INDEX IF NOT EXISTS idx_cafe_items_category ON cafe_items(category);
CREATE INDEX IF NOT EXISTS idx_cafe_transactions_item ON cafe_transactions(cafe_item_id);
CREATE INDEX IF NOT EXISTS idx_cafe_transactions_date ON cafe_transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_cafe_balances_item ON cafe_balances(cafe_item_id);

COMMENT ON TABLE cafe_items IS 'Cafe/Kitchen inventory items (second-tier inventory)';
COMMENT ON TABLE cafe_transactions IS 'Cafe stock transactions (IN/OUT/ADJUSTMENT)';
COMMENT ON TABLE cafe_balances IS 'Current balance for cafe items';
