import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import storage from '../utils/storage';
import { API_BASE_URL } from '../utils/constants';

export const NutriContext = createContext();

export const NutriProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [userProfile, setUserProfile] = useState({
    age: '24',
    sex: 'female',
    weight: '55',
    budget: '2000',
  });

  const [selectedFoods, setSelectedFoods] = useState([]);
  const [assessmentResults, setAssessmentResults] = useState(null);
  const [swapResults, setSwapResults] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load session on mount
  useEffect(() => {
    const loadSession = async () => {
      const storedToken = await storage.getItem('userToken');
      const storedUser = await storage.getItem('userData');
      if (storedToken && storedUser) {
        setToken(storedToken);
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setUserProfile({
          age: String(parsedUser.age || '25'),
          sex: parsedUser.sex || 'female',
          weight: String(parsedUser.weight || '60'),
          budget: String(parsedUser.budget || '2000'),
        });
        loadHistory(storedToken);
      }
    };
    loadSession();
  }, []);

  const loadHistory = async (authToken) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/user/history`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      setHistory(res.data);
    } catch (e) {
      console.error("History Error:", e);
    }
  };

  const register = async (email, password, profileData) => {
    setLoading(true);
    // Only migrate guest assessments — never migrate if a prior user was logged in
    // (token === null means the current session is truly a guest session)
    const guestAssessment = token === null ? assessmentResults : null;
    try {
      const payload = {
        email,
        full_name: profileData.full_name,
        password,
        age: parseInt(profileData.age) || null,
        sex: profileData.sex || 'female',
        weight: parseFloat(profileData.weight) || null,
        budget: parseFloat(profileData.budget) || null,
        migration_results: guestAssessment
      };

      const res = await axios.post(`${API_BASE_URL}/auth/register`, payload);
      const { access_token, user: newUser } = res.data;
      
      if (!access_token || !newUser) throw new Error("Server returned an incomplete response.");

      // Sanitize user object for storage (avoid cycles/excess data)
      const sanitizedUser = JSON.parse(JSON.stringify(newUser));

      await storage.setItem('userToken', access_token);
      await storage.setItem('userData', JSON.stringify(sanitizedUser));
      
      setToken(access_token);
      setUser(newUser);
      
      setUserProfile({
        age: String(newUser.age || '25'),
        sex: newUser.sex || 'female',
        weight: String(newUser.weight || '60'),
        budget: String(newUser.budget || '2000'),
      });

      loadHistory(access_token);
      return { success: true };
    } catch (e) {
      const errorMsg = e.response?.data?.detail || e.message;
      console.error("Register Error:", errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    // Only migrate guest assessments — never if a prior account was active
    const guestAssessment = token === null ? assessmentResults : null;
    try {
      const res = await axios.post(`${API_BASE_URL}/auth/login`, { 
        email, 
        password,
        migration_results: guestAssessment
      });
      
      const { access_token, user: loggedUser } = res.data;
      
      if (!access_token || !loggedUser) {
        throw new Error("Invalid response structure from server.");
      }

      // Sanitize for storage
      const sanitizedUser = JSON.parse(JSON.stringify(loggedUser));

      await storage.setItem('userToken', access_token);
      await storage.setItem('userData', JSON.stringify(sanitizedUser));
      
      setToken(access_token);
      setUser(loggedUser);
      loadHistory(access_token);
      return { success: true };
    } catch (e) {
      const errorMsg = e.response?.data?.detail || e.message;
      console.error("Login Error:", errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const forgotPassword = async (email) => {
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/auth/forgot-password`, { email });
      return true;
    } catch (e) {
      console.error("Forgot Password Error:", e.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email, code, newPassword) => {
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/auth/reset-password`, { 
        email, 
        code, 
        password: newPassword 
      });
      return true;
    } catch (e) {
      console.error("Reset Password Error:", e.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await storage.removeItem('userToken');
    await storage.removeItem('userData');
    // Clear ALL session state to fully isolate accounts
    setToken(null);
    setUser(null);
    setHistory([]);
    setAssessmentResults(null);
    setSwapResults(null);
    setSelectedFoods([]);
    setUserProfile({ age: '25', sex: 'female', weight: '60', budget: '2000' });
  };

  const addFood = (food) => {
    if (!selectedFoods.some(f => f.id === food.id)) {
      setSelectedFoods((prev) => [...prev, { ...food, frequency: 'Daily', portion: 'Medium' }]);
    }
  };

  const removeFood = (foodId) => {
    setSelectedFoods((prev) => prev.filter((f) => f.id !== foodId));
  };

  const updateFoodDetails = (foodId, frequency, portion) => {
    setSelectedFoods(prev => prev.map(f => f.id === foodId ? { ...f, frequency, portion } : f));
  };

  const analyzeData = async () => {
    setLoading(true);
    try {
      const payload = {
        age: parseInt(userProfile.age) || 25,
        sex: userProfile.sex.toLowerCase(),
        weight: parseFloat(userProfile.weight) || 60,
        monthly_budget: parseFloat(userProfile.budget) || 2000,
        food_log: selectedFoods.map(f => ({
          food: f.id,
          frequency: f.frequency,
          portion: f.portion
        }))
      };

      const response = await axios.post(`${API_BASE_URL}/assess-risk`, payload);
      setAssessmentResults(response.data);

      const deficiencies = [];
      Object.entries(response.data.deficiencies).forEach(([nut, data]) => {
        if (data.risk === 'Moderate' || data.risk === 'High') {
          deficiencies.push(nut);
        }
      });

      if (deficiencies.length > 0) {
        const swapPayload = {
          deficiencies,
          monthly_budget: parseFloat(userProfile.budget) || 2000,
        };
        const swapRes = await axios.post(`${API_BASE_URL}/food-swaps`, swapPayload);
        setSwapResults(swapRes.data);
      } else {
        setSwapResults(null);
      }

      // Automatically save to database and update history for logged in users
      if (user && token) {
        try {
          await axios.post(`${API_BASE_URL}/user/save-assessment`, response.data, {
            headers: { Authorization: `Bearer ${token}` }
          });
          await loadHistory(token);
        } catch (saveError) {
          console.error("Failed to save assessment to history", saveError);
        }
      }

      return true;
    } catch (error) {
      console.error("API Analysis Error Details:", {
        message: error.message,
        response: error.response?.data,
        config: error.config?.url
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getAlternatives = async (foodId) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/alternative-swap`, {
        target_food_id: foodId,
        limit: 3
      });
      return response.data.alternatives;
    } catch (error) {
      console.error("Alternative API Error:", error);
      return [];
    }
  };

  return (
    <NutriContext.Provider
      value={{
        user,
        token,
        userProfile,
        setUserProfile,
        selectedFoods,
        addFood,
        removeFood,
        updateFoodDetails,
        assessmentResults,
        swapResults,
        history,
        loading,
        analyzeData,
        getAlternatives,
        login,
        register,
        logout,
        forgotPassword,
        resetPassword
      }}
    >
      {children}
    </NutriContext.Provider>
  );
};
