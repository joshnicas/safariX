import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_URL from './services/api';

const { width } = Dimensions.get('window');

function SocialBtn({ label, onPress }) {
  return (
    <TouchableOpacity style={styles.socialBtn} activeOpacity={0.7} onPress={onPress}>
      <Text style={styles.socialBtnText}>{label}</Text>
    </TouchableOpacity>
  );
}

function LabeledInput({
  label, placeholder, value, onChangeText,
  secureTextEntry, keyboardType = 'default',
  autoCapitalize = 'none', rightElement,
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.fieldBox, focused && styles.fieldBoxFocused]}>
        <TextInput
          style={styles.fieldInput}
          placeholder={placeholder}
          placeholderTextColor="#b0b8b4"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {rightElement && <View style={styles.fieldRight}>{rightElement}</View>}
      </View>
    </View>
  );
}

function EyeToggle({ visible, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
      <View style={styles.eyeOuter}>
        <View style={styles.eyeInner} />
        {!visible && <View style={styles.eyeSlash} />}
      </View>
    </TouchableOpacity>
  );
}

export default function AuthScreen({ navigation, route }) {
  const initialTab = route?.params?.tab === 'signup' ? 1 : 0;
  const [activeTab, setActiveTab] = useState(initialTab);

  const [loginEmail, setLoginEmail]       = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd]   = useState(false);

  const [signupName, setSignupName]         = useState('');
  const [signupEmail, setSignupEmail]       = useState('');
  const [signupPhone, setSignupPhone]       = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPwd, setShowSignupPwd]   = useState(false);
  const [loading, setLoading]               = useState(false);

  const indicatorX = useRef(new Animated.Value(initialTab === 0 ? 0 : (width - 56) / 2)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeIn, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, []);

  const switchTab = (idx) => {
    if (idx === activeTab) return;
    setActiveTab(idx);
    Animated.timing(indicatorX, {
      toValue: idx === 0 ? 0 : (width - 56) / 2,
      duration: 220,
      useNativeDriver: true,
    }).start();
  };


  //----------------------------------------LOGIN HANDLER----------------------------------------//

  const handleLogin = async () => {
  try {
    setLoading(true);

    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: loginEmail,
        password: loginPassword,
      }),
    });

    let data;
    try {
      data = await response.json();
    } catch (parseErr) {
      const text = await response.text().catch(() => null);
      console.log('Failed to parse login response as JSON', parseErr, 'text:', text);
      data = { message: text || 'Non-JSON response from server' };
    }

    console.log('Login response', { status: response.status, ok: response.ok, data });

    if (!response.ok) {
      alert(data.message || `Login failed (${response.status})`);
      return;
    }

    const token = data?.data?.access_token || data?.access_token;
    const user = data?.data?.user || data?.user;

    try {
      if (!token) console.log('No token found in login response', data);
      await AsyncStorage.setItem('token', token || '');
      await AsyncStorage.setItem('user', JSON.stringify(user || {}));
    } catch (storageErr) {
      console.log('AsyncStorage setItem error', storageErr);
      alert('Login succeeded but could not save session locally. Rebuild the app or install AsyncStorage native module.');
    }

    navigation.replace('HomeMain');

  } catch (error) {
    console.log(error);
    alert('Unable to connect to server');
  } finally {
    setLoading(false);
  }
};



//----------------------------------------SIGN UP HANDLER----------------------------------------//


const handleSignup = async () => {
  try {
    setLoading(true);

    const names = signupName.trim().split(' ');

    const firstName = names[0];
    const lastName = names.slice(1).join(' ') || '';

    const response = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: signupEmail,
        password: signupPassword,
        firstName,
        lastName,
        phone: signupPhone,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || 'Registration failed');
      return;
    }

    alert('Account created successfully');

    setSignupName('');
    setSignupEmail('');
    setSignupPhone('');
    setSignupPassword('');

    switchTab(0);

  } catch (error) {
    console.log(error);
    alert('Unable to connect to server');
  } finally {
    setLoading(false);
  }
};

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.container, { opacity: fadeIn }]}>

            {/* Back */}
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
              <View style={styles.backArrow} />
            </TouchableOpacity>

            {/* Tabs */}
            <View style={styles.tabRow}>
              <TouchableOpacity style={styles.tabItem} onPress={() => switchTab(0)}>
                <Text style={[styles.tabLabel, activeTab === 0 && styles.tabLabelActive]}>Login</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tabItem} onPress={() => switchTab(1)}>
                <Text style={[styles.tabLabel, activeTab === 1 && styles.tabLabelActive]}>Sign Up</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.tabUnderlineTrack}>
              <Animated.View style={[styles.tabUnderline, { transform: [{ translateX: indicatorX }] }]} />
            </View>

            {/* ── LOGIN ── */}
            {activeTab === 0 && (
              <View style={styles.form}>
                <LabeledInput
                  label="Email or Phone"
                  placeholder="Enter email or phone"
                  value={loginEmail}
                  onChangeText={setLoginEmail}
                  keyboardType="email-address"
                />
                <LabeledInput
                  label="Password"
                  placeholder="Enter password"
                  value={loginPassword}
                  onChangeText={setLoginPassword}
                  secureTextEntry={!showLoginPwd}
                  rightElement={
                    <EyeToggle visible={showLoginPwd} onPress={() => setShowLoginPwd(v => !v)} />
                  }
                />
                <TouchableOpacity style={styles.forgotBtn}>
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.85} onPress={()=> navigation.navigate('HomeMain')}>
                 <Text style={styles.primaryBtnText}>
                    {loading ? 'Logging in...' : 'Login'}
                 </Text>
                </TouchableOpacity>

                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or continue with</Text>
                  <View style={styles.dividerLine} />
                </View>

                <View style={styles.socialRow}>
                  <SocialBtn label="G" />
                  <SocialBtn label="f" />
                  <SocialBtn label="" />
                </View>

                <View style={styles.switchRow}>
                  <Text style={styles.switchText}>Don't have an account? </Text>
                  <TouchableOpacity onPress={() => switchTab(1)}>
                    <Text style={styles.switchLink}>Sign Up</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* ── SIGN UP ── */}
            {activeTab === 1 && (
              <View style={styles.form}>
                <LabeledInput
                  label="Full Name"
                  placeholder="Enter your full name"
                  value={signupName}
                  onChangeText={setSignupName}
                  autoCapitalize="words"
                />
                <LabeledInput
                  label="Email or Phone"
                  placeholder="Enter email or phone"
                  value={signupEmail}
                  onChangeText={setSignupEmail}
                  keyboardType="email-address"
                />
                <LabeledInput
                  label="Phone Number"
                  placeholder="Enter phone number"
                  value={signupPhone}
                  onChangeText={setSignupPhone}
                  keyboardType="phone-pad"
                />
                <LabeledInput
                  label="Password"
                  placeholder="Create a password"
                  value={signupPassword}
                  onChangeText={setSignupPassword}
                  secureTextEntry={!showSignupPwd}
                  rightElement={
                    <EyeToggle visible={showSignupPwd} onPress={() => setShowSignupPwd(v => !v)} />
                  }
                />

                <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.85} onPress={handleSignup}>
                  <Text style={styles.primaryBtnText}>
                    {loading ? 'Creating Account...' : 'Sign Up'}
                  </Text>
                </TouchableOpacity>

                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or continue with</Text>
                  <View style={styles.dividerLine} />
                </View>

                <View style={styles.socialRow}>
                  <SocialBtn label="G" />
                  <SocialBtn label="f" />
                  <SocialBtn label="" />
                </View>

                <View style={styles.termsRow}>
                  <Text style={styles.termsText}>
                    By signing up you agree to our{' '}
                    <Text style={styles.termsLink}>Terms</Text>{' '}&{' '}
                    <Text style={styles.termsLink}>Privacy Policy</Text>
                  </Text>
                </View>

                <View style={styles.switchRow}>
                  <Text style={styles.switchText}>Already have an account? </Text>
                  <TouchableOpacity onPress={() => switchTab(0)}>
                    <Text style={styles.switchLink}>Login</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const TAB_W = (width - 56) / 2;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#ffffff' },
  scroll: { flexGrow: 1 },
  container: { flex: 1, backgroundColor: '#ffffff', paddingHorizontal: 28, paddingTop: 16, paddingBottom: 40 },

  backBtn: { width: 36, height: 36, justifyContent: 'center', marginBottom: 24 },
  backArrow: { width: 11, height: 11, borderLeftWidth: 2.5, borderBottomWidth: 2.5, borderColor: '#1a1a1a', transform: [{ rotate: '45deg' }, { translateX: 3 }] },

  tabRow: { flexDirection: 'row' },
  tabItem: { flex: 1, paddingBottom: 10, alignItems: 'flex-start', paddingLeft: 4 },
  tabLabel: { fontSize: 17, fontWeight: '600', color: '#b0b8b4' },
  tabLabelActive: { color: '#1a1a1a', fontWeight: '700' },

  tabUnderlineTrack: { height: 2.5, backgroundColor: '#ebebeb', borderRadius: 2, marginBottom: 28 },
  tabUnderline: { width: TAB_W, height: 2.5, backgroundColor: '#1d8c4e', borderRadius: 2 },

  form: { flex: 1 },

  fieldGroup: { marginBottom: 18 },
  fieldLabel: { fontSize: 13.5, fontWeight: '600', color: '#2d2d2d', marginBottom: 7 },
  fieldBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.2, borderColor: '#dde3df', borderRadius: 10, backgroundColor: '#fafafa', paddingHorizontal: 14, height: 50 },
  fieldBoxFocused: { borderColor: '#1d8c4e', backgroundColor: '#f4fbf7' },
  fieldInput: { flex: 1, fontSize: 15, color: '#1a1a1a', height: '100%', padding: 0 },
  fieldRight: { marginLeft: 8 },

  eyeOuter: { width: 22, height: 14, borderRadius: 7, borderWidth: 1.8, borderColor: '#9eada8', justifyContent: 'center', alignItems: 'center' },
  eyeInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#9eada8' },
  eyeSlash: { position: 'absolute', width: 26, height: 1.8, backgroundColor: '#9eada8', borderRadius: 1, transform: [{ rotate: '-35deg' }] },

  forgotBtn: { alignSelf: 'flex-end', marginBottom: 22, marginTop: -4 },
  forgotText: { color: '#1d8c4e', fontSize: 13.5, fontWeight: '600' },

  primaryBtn: { backgroundColor: '#1d8c4e', borderRadius: 10, height: 52, justifyContent: 'center', alignItems: 'center', marginBottom: 28, shadowColor: '#1d8c4e', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  primaryBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },

  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#e8ecea' },
  dividerText: { color: '#9eada8', fontSize: 12.5, fontWeight: '500' },

  socialRow: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginBottom: 24 },
  socialBtn: { width: 56, height: 56, borderRadius: 12, borderWidth: 1.2, borderColor: '#dde3df', backgroundColor: '#fafafa', justifyContent: 'center', alignItems: 'center' },
  socialBtnText: { fontSize: 20, fontWeight: '800', color: '#2d2d2d' },

  termsRow: { marginBottom: 16 },
  termsText: { textAlign: 'center', color: '#7a8c85', fontSize: 12, lineHeight: 18 },
  termsLink: { color: '#1d8c4e', fontWeight: '600' },

  switchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  switchText: { fontSize: 14, color: '#7a8c85' },
  switchLink: { fontSize: 14, color: '#1d8c4e', fontWeight: '700' },
});