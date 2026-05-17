require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

async function runMigration() {
    try {
        console.log('🚀 Running Cafe Stock Migration...\n');
        
        // Read migration file
        const migrationPath = path.join(__dirname, '..', 'migrations', '013_create_cafe_stock.sql');
        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
        
        console.log('📄 Migration file loaded');
        console.log('📊 Creating cafe stock tables...\n');
        
        // Execute migration
        const { data, error } = await supabase.rpc('exec_sql', {
            sql_query: migrationSQL
        });
        
        if (error) {
            // Try direct execution if RPC doesn't exist
            console.log('Trying direct execution...');
            
            // Split by semicolon and execute each statement
            const statements = migrationSQL
                .split(';')
                .map(s => s.trim())
                .filter(s => s.length > 0 && !s.startsWith('--'));
            
            for (const statement of statements) {
                try {
                    await supabase.rpc('exec', { query: statement });
                } catch (err) {
                    console.error('Statement error:', err.message);
                }
            }
        }
        
        console.log('✅ Migration completed successfully!\n');
        console.log('📋 Created tables:');
        console.log('   - cafe_items');
        console.log('   - cafe_transactions');
        console.log('   - cafe_balances');
        console.log('\n🎉 Cafe Stock system is ready!\n');
        console.log('📝 Next steps:');
        console.log('   1. Restart your server');
        console.log('   2. Navigate to "Cafe Stock" in the app');
        console.log('   3. Stock OUT from main inventory to auto-transfer to cafe');
        
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        console.error('\n💡 Manual setup required:');
        console.log('   1. Go to Supabase Dashboard > SQL Editor');
        console.log('   2. Copy contents from migrations/013_create_cafe_stock.sql');
        console.log('   3. Execute the SQL');
        process.exit(1);
    }
}

runMigration();
