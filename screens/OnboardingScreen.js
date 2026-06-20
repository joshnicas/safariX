import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

// Dot indicator component
function Dots({ active }) {
  return (
    <View style={styles.dotsRow}>
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={[styles.dot, i === active && styles.dotActive]}
        />
      ))}
    </View>
  );
}

export default function OnboardingScreen({ navigation }) {
  const fadeHero = useRef(new Animated.Value(0)).current;
  const fadeText = useRef(new Animated.Value(0)).current;
  const slideY   = useRef(new Animated.Value(40)).current;
  const fadeCTA  = useRef(new Animated.Value(0)).current;
  const ctaScale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.sequence([
      // 1. Hero image fades in
      Animated.timing(fadeHero, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      // 2. Text slides up + fades
      Animated.parallel([
        Animated.timing(fadeText, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideY, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      // 3. CTA pops in
      Animated.parallel([
        Animated.timing(fadeCTA, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(ctaScale, {
          toValue: 1,
          friction: 6,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  return (
    <View style={styles.root}>
      {/* Background: Dar es Salaam skyline photo */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fadeHero }]}>
        <ImageBackground
          source={require('../assets/dar.jpg')}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      </Animated.View>

      {/* Dark overlay gradient — heavier at bottom so text is readable */}
      <LinearGradient
        colors={[
          'rgba(6,25,18,0.45)',   // top — let skyline breathe
          'rgba(6,25,18,0.55)',   // mid
          'rgba(5,18,12,0.88)',   // lower
          'rgba(4,15,10,0.98)',   // bottom — solid so CTA is crisp
        ]}
        locations={[0, 0.35, 0.62, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* ── TOP BADGE ────────────────────────────────────── */}
      <Animated.View style={[styles.topBar, { opacity: fadeText }]}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>🌍  EAST AFRICA</Text>
        </View>
      </Animated.View>

      {/* ── CITY LABEL over image ────────────────────────── */}
      <Animated.View style={[styles.cityLabel, { opacity: fadeHero }]}>
        <Text style={styles.cityText}>Dar es Salaam</Text>
        <View style={styles.cityLine} />
      </Animated.View>

      {/* ── MAIN CONTENT ─────────────────────────────────── */}
      <Animated.View
        style={[
          styles.contentBlock,
          { opacity: fadeText, transform: [{ translateY: slideY }] },
        ]}
      >
        <Text style={styles.welcomeLabel}>Welcome to</Text>
        <Text style={styles.brand}>SAFARI X</Text>
        <Text style={styles.tagline}>
          Your smart companion for exploring{'\n'}East Africa.
        </Text>
        <Text style={styles.sub}>
          Book buses, ferries & shared rides — fast, safe, and on your terms.
        </Text>

        {/* Feature pills */}
        <View style={styles.pillsRow}>
          {[
            { icon: '⚡', label: 'Instant Booking' },
            { icon: '🗺️', label: 'Live Tracking' },
            { icon: '💳', label: 'M-Pesa Pay' },
          ].map((p) => (
            <View key={p.label} style={styles.pill}>
              <Text style={styles.pillIcon}>{p.icon}</Text>
              <Text style={styles.pillText}>{p.label}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      {/* ── BOTTOM SECTION ───────────────────────────────── */}
      <Animated.View
        style={[
          styles.bottomBlock,
          { opacity: fadeCTA, transform: [{ scale: ctaScale }] },
        ]}
      >
        <Dots active={0} />

        <TouchableOpacity
          style={styles.btnPrimary}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.btnPrimaryText}>Get Started</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnSecondary}
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.btnSecondaryText}>
            Already have an account?{' '}
            <Text style={styles.btnSecondaryHighlight}>Log In</Text>
          </Text>
        </TouchableOpacity>

        

        <Text style={styles.footer}>SAFARI X · Move Smarter. Travel Better.</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#04100a', // fallback while image loads
  },

  // ── TOP BAR
  topBar: {
    position: 'absolute',
    top: 56,
    left: 28,
    right: 28,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#A7C4B5',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },

  // ── CITY LABEL (sits over the skyline photo)
  cityLabel: {
    position: 'absolute',
    top: height * 0.28,
    left: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cityText: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  cityLine: {
    width: 36,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },

  // ── MAIN CONTENT BLOCK
  contentBlock: {
    position: 'absolute',
    bottom: 228,
    left: 28,
    right: 28,
  },
  welcomeLabel: {
    color: '#7ab89a',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 4,
  },
  brand: {
    fontSize: 50,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -2,
    lineHeight: 54,
    marginBottom: 12,
  },
  tagline: {
    fontSize: 16,
    color: '#c8e0d4',
    lineHeight: 24,
    marginBottom: 10,
  },
  sub: {
    fontSize: 13,
    color: '#7a9e8c',
    lineHeight: 21,
    marginBottom: 20,
    maxWidth: width * 0.8,
  },

  // Feature pills
  pillsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46,204,122,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(46,204,122,0.25)',
    borderRadius: 30,
    paddingHorizontal: 11,
    paddingVertical: 6,
    gap: 5,
  },
  pillIcon: { fontSize: 12 },
  pillText: {
    color: '#9ddbb8',
    fontSize: 11,
    fontWeight: '600',
  },

  // ── BOTTOM BLOCK
  bottomBlock: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 28,
    paddingBottom: 40,
    gap: 12,
  },

  // Dots
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  dotActive: {
    width: 22,
    backgroundColor: '#2ecc7a',
  },

  // CTA
  btnPrimary: {
    backgroundColor: '#2ecc7a',
    borderRadius: 16,
    paddingVertical: 17,
    alignItems: 'center',
    shadowColor: '#2ecc7a',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 10,
  },
  btnPrimaryText: {
    color: '#04150c',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  btnSecondary: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  btnSecondaryText: {
    color: '#5e8a74',
    fontSize: 13.5,
  },
  btnSecondaryHighlight: {
    color: '#2ecc7a',
    fontWeight: '700',
  },

  // Footer
  footer: {
    textAlign: 'center',
    color: '#2e5c45',
    fontSize: 10,
    letterSpacing: 1.2,
    marginTop: 2,
  },
});