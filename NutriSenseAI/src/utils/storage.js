/**
 * A resilient storage utility that uses In-Memory fallback 
 * if AsyncStorage is missing or fails (Native module is null).
 */
let AsyncStorage;
try {
  // Use require for optional loading (resilient)
  AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch (e) {
  console.warn("Storage Utility: Native AsyncStorage module not found, using In-Memory fallback.");
}

// In-memory fallback if native is unavailable
const memoryCache = {};

const storage = {
  setItem: async (key, value) => {
    try {
      if (AsyncStorage) {
        await AsyncStorage.setItem(key, value);
      } else {
        memoryCache[key] = value;
      }
    } catch (e) {
      console.warn(`Storage.setItem Fallback: ${e.message}`);
      memoryCache[key] = value;
    }
  },

  getItem: async (key) => {
    try {
      if (AsyncStorage) {
        return await AsyncStorage.getItem(key);
      }
      return memoryCache[key] || null;
    } catch (e) {
      console.warn(`Storage.getItem Fallback: ${e.message}`);
      return memoryCache[key] || null;
    }
  },

  removeItem: async (key) => {
    try {
      if (AsyncStorage) {
        await AsyncStorage.removeItem(key);
      }
      delete memoryCache[key];
    } catch (e) {
      console.warn(`Storage.removeItem Fallback: ${e.message}`);
      delete memoryCache[key];
    }
  }
};

export default storage;
