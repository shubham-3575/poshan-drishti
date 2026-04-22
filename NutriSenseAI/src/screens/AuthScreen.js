import React, { useState, useContext } from 'react';
import { View, Text, TextInput, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { NutriContext } from '../context/NutriContext';
import { Button } from '../components/Button';
import { colors, spacing, typography } from '../utils/theme';
import { Ionicons } from '@expo/vector-icons';

export const AuthScreen = ({ navigation, route }) => {
  const { login, register, loading, forgotPassword, resetPassword } = useContext(NutriContext);
  const initialIsLogin = route.params?.initialIsLogin ?? true;
  const [isLogin, setIsLogin] = useState(initialIsLogin);
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [isResetStep, setIsResetStep] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Demographic state for Sign Up
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState('female');
  const [weight, setWeight] = useState('');
  const [budget, setBudget] = useState('');

  const handleAuth = async () => {
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      Alert.alert('Invalid Email', 'Please enter a valid email address (e.g. name@example.com).');
      return;
    }

    // Password validation
    if (!isForgotMode && password.length < 4) {
      Alert.alert('Weak Password', 'Password must be at least 4 characters long.');
      return;
    }

    // Sign up — require full name and demographics
    if (!isLogin && !isForgotMode) {
      if (!fullName.trim()) {
        Alert.alert('Name Required', 'Please enter your full name.');
        return;
      }
      if (!age || !weight || !budget) {
        Alert.alert('Incomplete Profile', 'Please fill in all required fields to proceed.');
        return;
      }
    }

    const profileData = !isLogin ? { full_name: fullName, age, sex, weight, budget } : null;
    const result = isLogin
      ? await login(email.trim(), password)
      : await register(email.trim(), password, profileData);

    if (result.success) {
      if (!isLogin) {
        Alert.alert('Success!', 'Your NutriSense account has been created.');
      }
      navigation.navigate('Dashboard');
    } else {
      Alert.alert('Error', result.error || (isLogin ? 'Invalid credentials' : 'Registration failed.'));
    }
  };

  const handleForgotRequest = async () => {
    if (!email) {
      Alert.alert("Error", "Please enter your email address.");
      return;
    }
    const success = await forgotPassword(email);
    if (success) {
      Alert.alert("Code Sent", "Check your terminal (Mock Email) for the 6-digit code.");
      setIsResetStep(true);
    } else {
      Alert.alert("Error", "Could not send reset code. Please check your network.");
    }
  };

  const handleResetPassword = async () => {
    if (!resetCode || !newPassword) {
      Alert.alert("Error", "Please enter the code and your new password.");
      return;
    }
    const success = await resetPassword(email, resetCode, newPassword);
    if (success) {
      Alert.alert("Success", "Password updated! You can now log in.");
      setIsForgotMode(false);
      setIsResetStep(false);
      setIsLogin(true);
    } else {
      Alert.alert("Error", "Invalid code or reset failed.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>
            {isForgotMode ? 'Reset Password' : (isLogin ? 'Welcome Back' : 'Join NutriSense')}
          </Text>
          <Text style={styles.subtitle}>
            {isForgotMode 
              ? 'Recover access to your nutritional data.' 
              : (isLogin ? 'Log in to sync your nutritional progress.' : 'Enter your details to generate your personalized risk baseline.')}
          </Text>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Email Address"
              placeholderTextColor={colors.textLight}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              editable={!isResetStep}
            />
            
            {!isForgotMode ? (
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  placeholder="Password"
                  placeholderTextColor={colors.textLight}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity 
                  style={styles.eyeBtn} 
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons 
                    name={showPassword ? "eye-off-outline" : "eye-outline"} 
                    size={20} 
                    color={colors.textLight} 
                  />
                </TouchableOpacity>
              </View>
            ) : null}

            {isForgotMode && isResetStep && (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="6-Digit Code"
                  placeholderTextColor={colors.textLight}
                  value={resetCode}
                  onChangeText={setResetCode}
                  keyboardType="numeric"
                  maxLength={6}
                />
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[styles.input, { flex: 1, marginBottom: 0 }]}
                    placeholder="New Password"
                    placeholderTextColor={colors.textLight}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity 
                    style={styles.eyeBtn} 
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Ionicons 
                      name={showPassword ? "eye-off-outline" : "eye-outline"} 
                      size={20} 
                      color={colors.textLight} 
                    />
                  </TouchableOpacity>
                </View>
              </>
            )}

            {!isLogin && !isForgotMode && (
              <View style={styles.demoSection}>
                <Text style={styles.sectionTitle}>Tell us about yourself</Text>
                
                <TextInput
                  style={styles.input}
                  placeholder="Full Name (e.g. Alex Carter)"
                  placeholderTextColor={colors.textLight}
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                />

                <View style={styles.row}>
                  <TextInput
                    style={[styles.input, { flex: 1, marginRight: spacing.s }]}
                    placeholder="Age"
                    placeholderTextColor={colors.textLight}
                    value={age}
                    onChangeText={setAge}
                    keyboardType="numeric"
                  />
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Weight (kg)"
                    placeholderTextColor={colors.textLight}
                    value={weight}
                    onChangeText={setWeight}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.radioContainer}>
                  <Text style={styles.radioLabel}>Sex:</Text>
                  <TouchableOpacity 
                    style={styles.radioOption} 
                    onPress={() => setSex('male')}
                  >
                    <View style={[styles.radioButton, sex === 'male' && styles.radioActive]} />
                    <Text style={styles.radioText}>Male</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.radioOption} 
                    onPress={() => setSex('female')}
                  >
                    <View style={[styles.radioButton, sex === 'female' && styles.radioActive]} />
                    <Text style={styles.radioText}>Female</Text>
                  </TouchableOpacity>
                </View>

                <TextInput
                  style={styles.input}
                  placeholder="Monthly Food Budget (₹)"
                  placeholderTextColor={colors.textLight}
                  value={budget}
                  onChangeText={setBudget}
                  keyboardType="numeric"
                />
              </View>
            )}

            {loading ? (
              <ActivityIndicator size="large" color={colors.primary} />
            ) : (
              <Button
                title={isForgotMode ? (isResetStep ? 'Update Password' : 'Send Reset Code') : (isLogin ? 'Log In' : 'Create Account')}
                onPress={isForgotMode ? (isResetStep ? handleResetPassword : handleForgotRequest) : handleAuth}
                variant="primary"
              />
            )}
          </View>

          {isLogin && !isForgotMode && (
            <TouchableOpacity 
              style={styles.forgotBtn} 
              onPress={() => setIsForgotMode(true)}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity 
            style={styles.switchBtn} 
            onPress={() => {
              if (isForgotMode) {
                setIsForgotMode(false);
                setIsResetStep(false);
              } else {
                setIsLogin(!isLogin);
              }
            }}
          >
            <Text style={styles.switchText}>
              {isForgotMode 
                ? "Back to Login" 
                : (isLogin ? "Don't have an account? Sign Up" : "Already have an account? Log In")}
            </Text>
          </TouchableOpacity>

          {!isForgotMode && (
            <TouchableOpacity 
              style={styles.guestBtn} 
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.guestText}>Continue as Guest</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: spacing.xl,
    paddingTop: spacing.xxl,
  },
  title: {
    ...typography.h1,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textLight,
    marginBottom: spacing.xl,
  },
  form: {
    marginBottom: spacing.l,
  },
  demoSection: {
    marginTop: spacing.m,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.l,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.secondary,
    marginBottom: spacing.m,
  },
  row: {
    flexDirection: 'row',
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.m,
    color: colors.text,
    fontSize: 16,
    marginBottom: spacing.m,
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.l,
    gap: spacing.m,
  },
  radioLabel: {
    ...typography.bodySmall,
    color: colors.textLight,
    marginRight: spacing.s,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
  },
  radioActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  radioText: {
    ...typography.body,
    color: colors.text,
  },
  switchBtn: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  switchText: {
    color: colors.secondary,
    ...typography.bodySmall,
    fontWeight: 'bold',
  },
  guestBtn: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  guestText: {
    color: colors.textLight,
    ...typography.bodySmall,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  eyeBtn: {
    position: 'absolute',
    right: spacing.m,
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: spacing.s,
  },
  forgotBtn: {
    alignItems: 'center',
    marginTop: -spacing.m,
    marginBottom: spacing.l,
  },
  forgotText: {
    color: colors.primary,
    ...typography.bodySmall,
    fontWeight: '600',
  }
});
