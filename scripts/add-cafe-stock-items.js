const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

const cafeStockItems = [
    // FREE BREAKFAST MENU
    { item_name: 'CORNED BEEF', unit: 'pack', category: 'FREE BREAKFAST MENU', reorder_level: 5 },
    { item_name: 'BANGUS', unit: 'pc', category: 'FREE BREAKFAST MENU', reorder_level: 5 },
    { item_name: 'LONGGANISA', unit: 'pc', category: 'FREE BREAKFAST MENU', reorder_level: 5 },
    { item_name: 'CHICKEN HOTDOG', unit: 'pc', category: 'FREE BREAKFAST MENU', reorder_level: 5 },
    { item_name: 'PORK SISIG', unit: 'serving', category: 'FREE BREAKFAST MENU', reorder_level: 5 },
    { item_name: 'LUNCHEON MEAT', unit: 'pack', category: 'FREE BREAKFAST MENU', reorder_level: 5 },
    
    // BREAKFAST
    { item_name: 'EGGS (30 PCS)', unit: 'tray', category: 'BREAKFAST', reorder_level: 2 },
    { item_name: 'BANGUS 1/2', unit: 'pc', category: 'BREAKFAST', reorder_level: 5 },
    { item_name: 'EGG', unit: 'pc', category: 'BREAKFAST', reorder_level: 30 },
    { item_name: 'RICE', unit: 'cup', category: 'BREAKFAST', reorder_level: 20 },
    { item_name: 'PLATTER RICE', unit: 'serving', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'GARLIC RICE', unit: 'serving', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'FRIED RICE', unit: 'serving', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'OMELETTE', unit: 'serving', category: 'BREAKFAST', reorder_level: 5 },
    { item_name: 'HAM', unit: 'pack', category: 'BREAKFAST', reorder_level: 5 },
    { item_name: 'PANCAKE', unit: 'serving', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'SAUSAGE', unit: 'pc', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'SLICED BREAD', unit: 'loaf', category: 'BREAKFAST', reorder_level: 5 },
    { item_name: 'CHICKEN LUNCHEON MEAT', unit: 'pack', category: 'BREAKFAST', reorder_level: 5 },
    { item_name: 'BACON 520g', unit: 'pack', category: 'BREAKFAST', reorder_level: 3 },
    { item_name: 'PORK SIOMAI', unit: 'pc', category: 'BREAKFAST', reorder_level: 20 },
    { item_name: 'CORNED BEEF', unit: 'can', category: 'BREAKFAST', reorder_level: 5 },
    { item_name: 'TOCINO', unit: 'pack', category: 'BREAKFAST', reorder_level: 5 },
    { item_name: 'PORK LONGGANISA (2PCS.)', unit: 'serving', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'CHICKEN LONGGANISA (2PCS.)', unit: 'serving', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'DEBONED BANGUS', unit: 'pc', category: 'BREAKFAST', reorder_level: 5 },
    { item_name: 'TORTANG TALONG', unit: 'serving', category: 'BREAKFAST', reorder_level: 5 },
    { item_name: 'CHICKEN HOTDOG', unit: 'pc', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'BREWED COFFEE', unit: 'cup', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'COFFEE LATTE', unit: 'cup', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'CAPPUCCINO', unit: 'cup', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'COFFEE STICK', unit: 'pc', category: 'BREAKFAST', reorder_level: 20 },
    { item_name: 'COFFEE MATE', unit: 'pack', category: 'BREAKFAST', reorder_level: 5 },
    { item_name: 'HOT CHOCO & MILO', unit: 'cup', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'GREEN TEA', unit: 'cup', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'FRENCH BREAD', unit: 'pc', category: 'BREAKFAST', reorder_level: 10 },
    { item_name: 'SUGAR SACHET', unit: 'pc', category: 'BREAKFAST', reorder_level: 50 },
    { item_name: 'SAUTEED BITTER GOURD', unit: 'serving', category: 'BREAKFAST', reorder_level: 5 },
    
    // CHICKEN
    { item_name: 'SPICY KOREAN CHICKEN', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: 'SWEET & SPICY', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: 'CHICKEN IN A BASKET', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: 'LEMON FIRE', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: 'CHICKEN BUFFALO', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: 'HONEY BBQ', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: 'GARLIC PARMESAN', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: 'CHICKEN TERIYAKI', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: 'CHICKEN KARAGE', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: 'CHICKEN ADOBO', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: '2PCS. CHICKEN', unit: 'serving', category: 'CHICKEN', reorder_level: 10 },
    { item_name: 'TINOLANG MANOK 250G', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: 'CHICKEN WITH FRIES', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: 'CHICKEN FILLET 250G', unit: 'serving', category: 'CHICKEN', reorder_level: 5 },
    { item_name: 'CHICKEN PANG-SAHOG 5G', unit: 'serving', category: 'CHICKEN', reorder_level: 10 },
    
    // PORK
    { item_name: 'PORK SISIG', unit: 'serving', category: 'PORK', reorder_level: 5 },
    { item_name: 'LECHON KAWALI', unit: 'serving', category: 'PORK', reorder_level: 5 },
    { item_name: 'CRISPY PATA', unit: 'serving', category: 'PORK', reorder_level: 3 },
    { item_name: 'SINIGANG NA BABOY', unit: 'serving', category: 'PORK', reorder_level: 5 },
    { item_name: 'PORK RIBS', unit: 'serving', category: 'PORK', reorder_level: 5 },
    { item_name: 'PORK ADOBO', unit: 'serving', category: 'PORK', reorder_level: 5 },
    { item_name: 'KATSUDON', unit: 'serving', category: 'PORK', reorder_level: 5 },
    { item_name: 'TONKATSO', unit: 'serving', category: 'PORK', reorder_level: 5 },
    { item_name: 'PORKRIBS HONEY', unit: 'serving', category: 'PORK', reorder_level: 5 },
    { item_name: 'PORK SIGANG', unit: 'serving', category: 'PORK', reorder_level: 5 },
    
    // BEEF
    { item_name: 'BEEF BULALO', unit: 'serving', category: 'BEEF', reorder_level: 5 },
    { item_name: 'CALDERETA', unit: 'serving', category: 'BEEF', reorder_level: 5 },
    { item_name: 'BEEF QUESADILLA', unit: 'serving', category: 'BEEF', reorder_level: 5 },
    { item_name: 'BEEF BURITOS', unit: 'serving', category: 'BEEF', reorder_level: 5 },
    { item_name: 'BEEF BURGER PATTY', unit: 'pc', category: 'BEEF', reorder_level: 10 },
    { item_name: 'GROUND BEEF', unit: 'kg', category: 'BEEF', reorder_level: 3 },
    
    // SEAFOODS
    { item_name: 'TUNA BELLY', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    { item_name: 'SHRIMP HALABOS 350G', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    { item_name: 'GAMBAS', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    { item_name: 'MALASUGI', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    { item_name: 'CALAMARES', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    { item_name: 'SPICY SQUID RINGS', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    { item_name: 'SINIGANG NA SHRIMP', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    { item_name: 'TIUNA KINILAW', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    { item_name: 'SQUID SAHOG 150G', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    { item_name: 'CREAM DORY', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    { item_name: 'TUNA PANGA', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    { item_name: 'SASHIMI', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    { item_name: 'SHRIMP GAMBAS', unit: 'serving', category: 'SEAFOODS', reorder_level: 5 },
    
    // VEGETABLES & NOODLES
    { item_name: 'PORK CHOPSUEY', unit: 'serving', category: 'VEGETABLES & NOODLES', reorder_level: 5 },
    { item_name: 'SINIGANG SAMPALOK', unit: 'serving', category: 'VEGETABLES & NOODLES', reorder_level: 5 },
    { item_name: 'BUTTERED VEGETABLES', unit: 'serving', category: 'VEGETABLES & NOODLES', reorder_level: 5 },
    { item_name: 'CHICKEN CHOPSUEY', unit: 'serving', category: 'VEGETABLES & NOODLES', reorder_level: 5 },
    { item_name: 'PANCIT CANTOON', unit: 'serving', category: 'VEGETABLES & NOODLES', reorder_level: 5 },
    { item_name: 'PANCIT GUISADO', unit: 'serving', category: 'VEGETABLES & NOODLES', reorder_level: 5 },
    { item_name: 'PINAKBET', unit: 'serving', category: 'VEGETABLES & NOODLES', reorder_level: 5 },
    { item_name: 'SOTANGHON', unit: 'serving', category: 'VEGETABLES & NOODLES', reorder_level: 5 },
    { item_name: 'BIHON', unit: 'serving', category: 'VEGETABLES & NOODLES', reorder_level: 5 },
    { item_name: 'BAM-E', unit: 'serving', category: 'VEGETABLES & NOODLES', reorder_level: 5 },
    
    // PIZZA
    { item_name: 'MARGHARITTA', unit: 'serving', category: 'PIZZA', reorder_level: 3 },
    { item_name: 'PEPPERONI', unit: 'serving', category: 'PIZZA', reorder_level: 3 },
    { item_name: 'PROTEIN OVERLOAD 100G', unit: 'serving', category: 'PIZZA', reorder_level: 3 },
    { item_name: 'MARINARA', unit: 'serving', category: 'PIZZA', reorder_level: 3 },
    { item_name: 'HAWAIIAN FIESTA', unit: 'serving', category: 'PIZZA', reorder_level: 3 },
    { item_name: '3 CHEESE PIZZA', unit: 'serving', category: 'PIZZA', reorder_level: 3 },
    
    // PASTA
    { item_name: 'SEAFOOD MARINARA', unit: 'serving', category: 'PASTA', reorder_level: 5 },
    { item_name: 'AGLIO OLIO', unit: 'serving', category: 'PASTA', reorder_level: 5 },
    { item_name: 'TOMATO MOZZARELLA', unit: 'serving', category: 'PASTA', reorder_level: 5 },
    { item_name: 'NAPOLITAN', unit: 'serving', category: 'PASTA', reorder_level: 5 },
    { item_name: 'CARBONARA', unit: 'serving', category: 'PASTA', reorder_level: 5 },
    
    // SALAD
    { item_name: 'GLEMORE', unit: 'serving', category: 'SALAD', reorder_level: 5 },
    { item_name: 'CEASAR', unit: 'serving', category: 'SALAD', reorder_level: 5 },
    
    // SNACKS
    { item_name: 'NACHOS', unit: 'serving', category: 'SNACKS', reorder_level: 10 },
    { item_name: 'FRENCH FRIES 200g', unit: 'serving', category: 'SNACKS', reorder_level: 10 },
    { item_name: 'FRIES OVERLOAD', unit: 'serving', category: 'SNACKS', reorder_level: 10 },
    { item_name: 'CHEESE QUISADILLA', unit: 'serving', category: 'SNACKS', reorder_level: 10 },
    { item_name: 'CHEESE STICKS', unit: 'serving', category: 'SNACKS', reorder_level: 10 },
    { item_name: 'BEEF BURGER', unit: 'serving', category: 'SNACKS', reorder_level: 10 },
    { item_name: 'CHICKEN BURGER', unit: 'serving', category: 'SNACKS', reorder_level: 10 },
    { item_name: 'EGG SANDWICH', unit: 'serving', category: 'SNACKS', reorder_level: 10 },
    
    // SMOOTHIE
    { item_name: 'MELON', unit: 'serving', category: 'SMOOTHIE', reorder_level: 5 },
    { item_name: 'MANGGO', unit: 'serving', category: 'SMOOTHIE', reorder_level: 5 },
    { item_name: 'AVOCADO', unit: 'serving', category: 'SMOOTHIE', reorder_level: 5 },
    { item_name: 'MIX BERRIES', unit: 'serving', category: 'SMOOTHIE', reorder_level: 5 },
    
    // BEERS
    { item_name: 'SMB PALE PILSEN', unit: 'bottle', category: 'BEERS', reorder_level: 12 },
    { item_name: 'SM APPLE FLAVORED', unit: 'bottle', category: 'BEERS', reorder_level: 12 },
    { item_name: 'STALLION RED HORSE', unit: 'bottle', category: 'BEERS', reorder_level: 12 },
    { item_name: 'SMIRRNOFF MULE', unit: 'bottle', category: 'BEERS', reorder_level: 12 },
    { item_name: 'SM LIGHT', unit: 'bottle', category: 'BEERS', reorder_level: 12 },
    { item_name: 'RENE BARBIER', unit: 'bottle', category: 'BEERS', reorder_level: 6 },
    { item_name: 'WOLF BLASS', unit: 'bottle', category: 'BEERS', reorder_level: 6 },
    { item_name: 'BLACK LABEL', unit: 'bottle', category: 'BEERS', reorder_level: 6 },
    
    // SOFTDRINKS
    { item_name: 'BOTTLED WATER', unit: 'bottle', category: 'SOFTDRINKS', reorder_level: 24 },
    { item_name: 'COKE 1.5 L', unit: 'bottle', category: 'SOFTDRINKS', reorder_level: 12 },
    { item_name: 'COKE REG CAN', unit: 'can', category: 'SOFTDRINKS', reorder_level: 24 },
    { item_name: 'COKE ZERO CAN', unit: 'can', category: 'SOFTDRINKS', reorder_level: 24 },
    { item_name: 'SPRITE CAN', unit: 'can', category: 'SOFTDRINKS', reorder_level: 24 },
    { item_name: 'SPRITE BOTTLE', unit: 'bottle', category: 'SOFTDRINKS', reorder_level: 12 },
    
    // JUICES
    { item_name: 'DM FOUR SEASON', unit: 'bottle', category: 'JUICES', reorder_level: 12 },
    { item_name: 'DM MANGO JUICE', unit: 'bottle', category: 'JUICES', reorder_level: 12 },
    { item_name: 'DM PINEAPPLE JUICE', unit: 'bottle', category: 'JUICES', reorder_level: 12 },
    { item_name: 'DM PINEAPPLE ORANGE', unit: 'bottle', category: 'JUICES', reorder_level: 12 },
    { item_name: 'NESTEA LEMONADE', unit: 'bottle', category: 'JUICES', reorder_level: 12 },
    { item_name: 'NESTEA CUCUMBER', unit: 'bottle', category: 'JUICES', reorder_level: 12 },
    { item_name: 'FRESH MILK', unit: 'L', category: 'JUICES', reorder_level: 5 },
    
    // PORTION CHICKEN
    { item_name: 'CHICKEN N BASKET', unit: 'serving', category: 'PORTION CHICKEN', reorder_level: 5 },
    { item_name: 'CHICKEN ADOBO', unit: 'serving', category: 'PORTION CHICKEN', reorder_level: 5 },
    { item_name: '2PC CHICKEN', unit: 'serving', category: 'PORTION CHICKEN', reorder_level: 5 },
    { item_name: 'BONELESS 250G', unit: 'serving', category: 'PORTION CHICKEN', reorder_level: 5 },
    { item_name: 'TINOLANG MANOK 250G', unit: 'serving', category: 'PORTION CHICKEN', reorder_level: 5 },
    { item_name: 'MANOK PANGSAHUG', unit: 'serving', category: 'PORTION CHICKEN', reorder_level: 5 },
    { item_name: 'GRILLED CHICKEN', unit: 'serving', category: 'PORTION CHICKEN', reorder_level: 5 },
    { item_name: 'CHOPSUEY CHICKEN', unit: 'serving', category: 'PORTION CHICKEN', reorder_level: 5 },
    
    // PORTION PORK
    { item_name: 'PORK BEELY', unit: 'serving', category: 'PORTION PORK', reorder_level: 5 },
    { item_name: 'PORK GINILING', unit: 'serving', category: 'PORTION PORK', reorder_level: 5 },
    { item_name: 'KAWALI', unit: 'serving', category: 'PORTION PORK', reorder_level: 5 },
    { item_name: 'PORK ADOBO SA PUTI', unit: 'serving', category: 'PORTION PORK', reorder_level: 5 },
    { item_name: 'PORK SISIG 200G', unit: 'serving', category: 'PORTION PORK', reorder_level: 5 },
    { item_name: 'PORK SAHUG 40G', unit: 'serving', category: 'PORTION PORK', reorder_level: 5 },
    { item_name: 'KATSUDON 100G', unit: 'serving', category: 'PORTION PORK', reorder_level: 5 },
    { item_name: 'CRISPY PATA', unit: 'serving', category: 'PORTION PORK', reorder_level: 3 },
    
    // PORTION SHRIMP/SQUID
    { item_name: 'HALABOS 250G', unit: 'serving', category: 'PORTION SHRIMP/SQUID', reorder_level: 5 },
    { item_name: 'SINIGANG SHRIMP', unit: 'serving', category: 'PORTION SHRIMP/SQUID', reorder_level: 5 },
    { item_name: 'GAMBAS', unit: 'serving', category: 'PORTION SHRIMP/SQUID', reorder_level: 5 },
    { item_name: 'CALAMARES 100G', unit: 'serving', category: 'PORTION SHRIMP/SQUID', reorder_level: 5 },
    { item_name: 'SALMON', unit: 'serving', category: 'PORTION SHRIMP/SQUID', reorder_level: 5 },
    { item_name: 'MALASUGI', unit: 'serving', category: 'PORTION SHRIMP/SQUID', reorder_level: 5 },
    { item_name: 'SHRIMP FOR PASTA SAHOG', unit: 'serving', category: 'PORTION SHRIMP/SQUID', reorder_level: 5 },
    
    // PORTION FISH
    { item_name: 'KINILAW', unit: 'serving', category: 'PORTION FISH', reorder_level: 5 },
    { item_name: 'PANGA', unit: 'serving', category: 'PORTION FISH', reorder_level: 5 },
    
    // OTHERS
    { item_name: 'FRENCH FRIES 100G', unit: 'serving', category: 'OTHERS', reorder_level: 10 },
    { item_name: 'FRENCH BREAD', unit: 'pc', category: 'OTHERS', reorder_level: 10 },
    { item_name: 'CHEDDAR CHEESE STICK', unit: 'pc', category: 'OTHERS', reorder_level: 10 },
    { item_name: 'CHEDDAR PIZZA', unit: 'pack', category: 'OTHERS', reorder_level: 5 },
    { item_name: 'MOZARELLA CHEESE', unit: 'pack', category: 'OTHERS', reorder_level: 5 },
    { item_name: 'SPICE HAM', unit: 'pack', category: 'OTHERS', reorder_level: 5 },
    { item_name: 'PROCHEESE FOR CHEESESTICK', unit: 'pack', category: 'OTHERS', reorder_level: 5 },
    { item_name: 'BACON', unit: 'pack', category: 'OTHERS', reorder_level: 5 },
    { item_name: 'PANCIT CANTON', unit: 'pack', category: 'OTHERS', reorder_level: 10 },
    { item_name: 'TOMATO PASTE', unit: 'can', category: 'OTHERS', reorder_level: 5 },
    { item_name: 'CRUSHED TOMATO', unit: 'can', category: 'OTHERS', reorder_level: 5 },
    { item_name: 'PEPERONI', unit: 'pack', category: 'OTHERS', reorder_level: 5 },
    { item_name: 'MANGO', unit: 'kg', category: 'OTHERS', reorder_level: 3 },
    { item_name: 'AVOCADO', unit: 'kg', category: 'OTHERS', reorder_level: 3 },
    { item_name: 'MARINARA', unit: 'bottle', category: 'OTHERS', reorder_level: 5 },
    { item_name: 'LUNCH BOX', unit: 'pc', category: 'OTHERS', reorder_level: 20 },
];

async function addCafeStockItems() {
    console.log('🚀 Starting to add cafe stock items...');
    console.log(`📦 Total items to add: ${cafeStockItems.length}`);
    
    try {
        // Insert all items
        const { data, error } = await supabase
            .from('cafe_items')
            .insert(cafeStockItems)
            .select();
        
        if (error) {
            console.error('❌ Error inserting items:', error);
            throw error;
        }
        
        console.log(`✅ Successfully added ${data.length} cafe stock items!`);
        console.log('\n📊 Items by category:');
        
        // Count items by category
        const categoryCounts = {};
        cafeStockItems.forEach(item => {
            categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
        });
        
        Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]).forEach(([category, count]) => {
            console.log(`   ${category}: ${count} items`);
        });
        
        console.log('\n🎉 All cafe stock items have been added successfully!');
        console.log('💡 You can now view them in the Cafe Stock page.');
        
    } catch (error) {
        console.error('❌ Failed to add cafe stock items:', error.message);
        process.exit(1);
    }
}

// Run the script
addCafeStockItems()
    .then(() => process.exit(0))
    .catch(error => {
        console.error('❌ Script failed:', error);
        process.exit(1);
    });
