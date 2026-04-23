import { Platform } from 'react-native';

// Dynamically select the correct API URL based on how you are running the app
const getApiUrl = () => {
  if (Platform.OS === 'web') {
    // Use the live Render backend for the Web App (QR Code version)
    return 'https://poshan-drishti-backend.onrender.com/api'; 
  }
  
  // For Android Emulators, 10.0.2.2 is the special alias to your laptop's localhost
  // If you are using a PHYSICAL PHONE, change this to your Wi-Fi/Hotspot IP (e.g., '192.168.137.1')
  const PHYSICAL_PHONE_IP = '192.168.137.1'; 
  
  // We can't automatically detect if it's an emulator vs physical phone, 
  // so set this boolean to TRUE if using a physical phone with Expo Go
  const IS_PHYSICAL_PHONE = false; 

  return IS_PHYSICAL_PHONE 
    ? `http://${PHYSICAL_PHONE_IP}:8000/api` 
    : 'http://10.0.2.2:8000/api';
};

export const API_BASE_URL = getApiUrl();

export const FOOD_DATABASE = [
  // 1. CEREALS / MILLETS / GRAINS
  { id: 'rice_cooked', name: 'Cooked Rice', category: 'Cereals & Grains' },
  { id: 'wheat_roti', name: 'Wheat Roti', category: 'Cereals & Grains' },
  { id: 'bajra_roti', name: 'Bajra Roti', category: 'Cereals & Grains' },
  { id: 'jowar_roti', name: 'Jowar Roti (Sorghum)', category: 'Cereals & Grains' },
  { id: 'poha', name: 'Poha (Flattened Rice)', category: 'Cereals & Grains' },
  { id: 'idli', name: 'Idli', category: 'Cereals & Grains' },
  { id: 'fortified_rice', name: 'Fortified Rice', category: 'Cereals & Grains' },

  // 2. PULSES & LEGUMES
  { id: 'toor_dal', name: 'Toor Dal', category: 'Pulses & Legumes' },
  { id: 'moong_dal', name: 'Moong Dal', category: 'Pulses & Legumes' },
  { id: 'chana_dal', name: 'Chana Dal', category: 'Pulses & Legumes' },
  { id: 'rajma', name: 'Rajma (Kidney Beans)', category: 'Pulses & Legumes' },
  { id: 'black_chana', name: 'Black Chana', category: 'Pulses & Legumes' },

  // 3. VEGETABLES
  { id: 'spinach', name: 'Spinach', category: 'Vegetables' },
  { id: 'methi_leaves', name: 'Methi Leaves', category: 'Vegetables' },
  { id: 'drumstick_leaves', name: 'Drumstick Leaves (Moringa)', category: 'Vegetables' },
  { id: 'carrot', name: 'Carrot', category: 'Vegetables' },
  { id: 'tomato', name: 'Tomato', category: 'Vegetables' },
  { id: 'potato', name: 'Potato', category: 'Vegetables' },
  { id: 'onion', name: 'Onion', category: 'Vegetables' },
  { id: 'bitter_gourd', name: 'Bitter Gourd (Karela)', category: 'Vegetables' },

  // 4. FRUITS
  { id: 'banana', name: 'Banana', category: 'Fruits' },
  { id: 'guava', name: 'Guava', category: 'Fruits' },
  { id: 'papaya', name: 'Papaya', category: 'Fruits' },
  { id: 'orange', name: 'Orange', category: 'Fruits' },
  { id: 'mango', name: 'Mango', category: 'Fruits' },
  { id: 'amla', name: 'Amla (Indian Gooseberry)', category: 'Fruits' },

  // 5. ANIMAL FOODS (PROTEIN)
  { id: 'egg_whole', name: 'Whole Egg', category: 'Animal Foods' },
  { id: 'chicken', name: 'Chicken', category: 'Animal Foods' },
  { id: 'fish_rohu', name: 'Rohu Fish', category: 'Animal Foods' },
  { id: 'mutton', name: 'Mutton', category: 'Animal Foods' },
  { id: 'milk_cow', name: 'Cow Milk', category: 'Animal Foods' },
  { id: 'curd', name: 'Curd / Yogurt', category: 'Animal Foods' },
  { id: 'paneer', name: 'Paneer', category: 'Animal Foods' },
  { id: 'buttermilk', name: 'Buttermilk (Chaas)', category: 'Animal Foods' },
  { id: 'fortified_milk', name: 'Fortified Milk', category: 'Animal Foods' },

  // 6. NUTS & OIL SEEDS
  { id: 'groundnuts', name: 'Groundnuts (Peanuts)', category: 'Nuts & Oil Seeds' },
  { id: 'sesame_seeds', name: 'Sesame Seeds (Til)', category: 'Nuts & Oil Seeds' },
  { id: 'almonds', name: 'Almonds', category: 'Nuts & Oil Seeds' },
  { id: 'walnuts', name: 'Walnuts', category: 'Nuts & Oil Seeds' },
];

// Ordered list of categories for display
export const FOOD_GROUPS = [
  { key: 'Cereals & Grains',  label: '🌾 Cereals, Millets & Grains' },
  { key: 'Pulses & Legumes',  label: '🫘 Pulses & Legumes' },
  { key: 'Vegetables',        label: '🥦 Vegetables' },
  { key: 'Fruits',            label: '🍊 Fruits' },
  { key: 'Animal Foods',      label: '🥚 Animal Foods & Dairy (Protein)' },
  { key: 'Nuts & Oil Seeds',  label: '🥜 Nuts & Oil Seeds' },
];



export const FREQUENCIES = [
  "Daily", "4-5x week", "2-3x week", "Once a week", "Rarely"
];

export const PORTIONS = [
  "Small", "Medium", "Large"
];
