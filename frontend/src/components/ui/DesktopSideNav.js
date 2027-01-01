import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Platform,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { getSafePhotoUri } from '../../config/profileOptions';
import { COLORS } from '../../theme/designSystem';
import ThemeToggle from './ThemeToggle';
import NotificationsModal from './NotificationsModal';
import api from '../../config/api';

const webClass = (cls) => (Platform.OS === 'web' ? { className: cls } : {});

/**
 * Sleek Obsidian & Gold left navigation rail for Desktop/Laptop Web (>= 860px).
 * Starts slim (76px) and smoothly expands on hover (236px) with a floating More menu
 * and a bottom-right Whispers dock pill.
 */
export default function DesktopSideNav({ activeRouteName, navigationRef }) {
  const { width } = useWindowDimensions();
  const { user, logout } = useAuthStore();
  const { colors, isDark } = useAppTheme();

  const [hovered, setHovered] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const hoverTimerRef = useRef(null);

  const isDesktop = Platform.OS === 'web' && width >= 860;

  const handleRailEnter = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setHovered(true);
  };

  const handleRailLeave = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setHovered(false);
    }, 120);
  };

  useEffect(() => () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
  }, []);

  useEffect(() => {
    if (!isDesktop) return;
    api
      .get('/notifications')
      .then((res) => setUnreadCount(res.data?.unreadCount || 0))
      .catch(() => {});
  }, [isDesktop, activeRouteName]);

  if (!isDesktop) return null;

  const expanded = hovered || moreOpen;
  const goldText = isDark ? '#C4B5FD' : '#6D28D9';
  const railBorder = isDark ? 'rgba(139, 92, 246, 0.22)' : 'rgba(109, 40, 217, 0.12)';
  const avatarUri = getSafePhotoUri(user?.profilePhotos);

  const navTo = (target, nested) => {
    setMoreOpen(false);
    if (!navigationRef?.isReady?.()) return;
    if (nested) {
      navigationRef.navigate('BottomTabs', { screen: nested });
    } else {
      navigationRef.navigate(target);
    }
  };

  const primaryItems = [
    { key: 'Discover', label: 'Pulse', icon: 'sparkles', iconOutline: 'sparkles-outline', onPress: () => navTo('BottomTabs', 'Discover') },
    { key: 'CampusWall', label: 'Echo Wall', icon: 'megaphone', iconOutline: 'megaphone-outline', onPress: () => navTo('CampusWall') },
    { key: 'Reels', label: 'Flicks', icon: 'play-circle', iconOutline: 'play-circle-outline', onPress: () => navTo('BottomTabs', 'Reels') },
    { key: 'Chats', label: 'Whispers', icon: 'chatbubbles', iconOutline: 'chatbubbles-outline', onPress: () => navTo('BottomTabs', 'Chats') },
    { key: 'Community', label: 'Circles', icon: 'people', iconOutline: 'people-outline', onPress: () => navTo('BottomTabs', 'Community') },
    { key: 'CampusCatalog', label: 'Catalog', icon: 'library', iconOutline: 'library-outline', onPress: () => navTo('CampusCatalog') },
    { key: 'Rankings', label: 'Hall of Fame', icon: 'trophy', iconOutline: 'trophy-outline', onPress: () => navTo('BottomTabs', 'Rankings') },
    { key: 'PostsFeed', label: 'Vibes', icon: 'images', iconOutline: 'images-outline', onPress: () => navTo('PostsFeed') },
    {
      key: 'Notifications',
      label: 'Alerts',
      icon: 'notifications',
      iconOutline: 'notifications-outline',
      badge: unreadCount,
      onPress: () => {
        setMoreOpen(false);
        setNotifOpen(true);
      },
    },
  ];

  const createItems = [
    { key: 'NewVibe', label: 'New Vibe', icon: 'add-circle-outline', onPress: () => navTo('PostsFeed') },
    { key: 'ReelsUpload', label: 'New Flick', icon: 'videocam-outline', onPress: () => navTo('ReelsUpload') },
  ];

  return (
    <>
      <View
        onMouseEnter={Platform.OS === 'web' ? handleRailEnter : undefined}
        onMouseLeave={Platform.OS === 'web' ? handleRailLeave : undefined}
        style={[
          styles.rail,
          {
            width: expanded ? 256 : 80,
            backgroundColor: 'transparent',
          },
          Platform.OS === 'web' && {
            transition: 'width 240ms cubic-bezier(0.22, 1, 0.36, 1)',
          },
        ]}
      >
        {/* Organic Curved Flowing Sidebar Backdrop & Glowing Violet-Rose Edge */}
        {Platform.OS === 'web' && (
          <View style={styles.svgBackdrop} pointerEvents="none">
            <svg
              viewBox="0 0 260 900"
              preserveAspectRatio="none"
              style={{ width: '100%', height: '100%', display: 'block' }}
            >
              <defs>
                <linearGradient id="flayraRailFill" x1="0" y1="0" x2="0.2" y2="1">
                  <stop offset="0%" stopColor={isDark ? '#120E1F' : '#FFFFFF'} stopOpacity="1" />
                  <stop offset="55%" stopColor={isDark ? '#160F29' : '#FAF7FF'} stopOpacity="1" />
                  <stop offset="100%" stopColor={isDark ? '#1F1130' : '#FDF2F8'} stopOpacity="1" />
                </linearGradient>
                <linearGradient id="flayraWaveGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity={isDark ? '0.68' : '0.48'} />
                  <stop offset="50%" stopColor="#EC4899" stopOpacity={isDark ? '0.78' : '0.52'} />
                  <stop offset="100%" stopColor="#F43F5E" stopOpacity={isDark ? '0.92' : '0.62'} />
                </linearGradient>
                <radialGradient id="flayraBottomAura" cx="0.28" cy="0.88" r="0.65">
                  <stop offset="0%" stopColor="#F43F5E" stopOpacity={isDark ? '0.38' : '0.18'} />
                  <stop offset="50%" stopColor="#8B5CF6" stopOpacity={isDark ? '0.24' : '0.12'} />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                </radialGradient>
              </defs>
              {/* Main flowing S-curved panel body */}
              <path
                d="M0,0 L234,0 C258,150 228,310 246,470 C260,620 228,760 250,900 L0,900 Z"
                fill="url(#flayraRailFill)"
              />
              {/* Bottom aurora glow inside the curved panel */}
              <path
                d="M0,520 C95,565 165,665 232,765 C254,805 252,860 250,900 L0,900 Z"
                fill="url(#flayraBottomAura)"
              />
              {/* Luminous curved ribbon edge stroke */}
              <path
                d="M234,0 C258,150 228,310 246,470 C260,620 228,760 250,900"
                fill="none"
                stroke="url(#flayraWaveGlow)"
                strokeWidth="3.5"
              />
              <path
                d="M227,0 C251,150 221,310 239,470 C253,620 221,760 243,900"
                fill="none"
                stroke="url(#flayraWaveGlow)"
                strokeWidth="1"
                opacity="0.45"
              />
            </svg>
          </View>
        )}

        {/* Brand Mark */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navTo('BottomTabs', 'Discover')}
          style={[styles.brandRow, !expanded && styles.centeredItem]}
        >
          <LinearGradient colors={['#8B5CF6', '#F43F5E']} style={styles.brandBadge}>
            <Icon name="flame" size={20} color="#FFFFFF" />
          </LinearGradient>
          {expanded && (
            <View style={{ marginLeft: 12 }}>
              <Text style={[styles.brandTitle, { color: colors.textPrimary }]}>FLAYRA</Text>
              <Text style={[styles.brandSub, { color: goldText }]}>CAMPUS SOCIETY</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Primary Links */}
        <View style={styles.navList}>
          {primaryItems.map((item) => {
            const isActive = activeRouteName === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={item.onPress}
                style={({ hovered, pressed }) => [
                  styles.navItem,
                  !expanded && styles.centeredItem,
                  isActive
                    ? null
                    : hovered
                      ? {
                          backgroundColor: isDark
                            ? 'rgba(139, 92, 246, 0.16)'
                            : 'rgba(139, 92, 246, 0.10)',
                        }
                      : null,
                  pressed && { opacity: 0.88 },
                  { overflow: 'hidden' },
                  Platform.OS === 'web' && {
                    transition: 'background-color 140ms ease',
                    cursor: 'pointer',
                  },
                ]}
              >
                {isActive && (
                  <LinearGradient
                    colors={['#8B5CF6', '#F43F5E']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                  />
                )}
                <View style={styles.iconSlot}>
                  <Icon
                    name={isActive ? item.icon : item.iconOutline}
                    size={22}
                    color={isActive ? '#FFFFFF' : colors.textSecondary}
                  />
                  {item.badge > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{item.badge > 9 ? '9+' : item.badge}</Text>
                    </View>
                  )}
                </View>
                {expanded && (
                  <Text
                    style={[
                      styles.navLabel,
                      {
                        color: isActive ? '#FFFFFF' : colors.textSecondary,
                        fontWeight: isActive ? '800' : '600',
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                )}
              </Pressable>
            );
          })}

          {/* Profile Row */}
          <Pressable
            onPress={() => navTo('Profile')}
            style={({ hovered: rowHovered, pressed }) => [
              styles.navItem,
              !expanded && styles.centeredItem,
              activeRouteName !== 'Profile' && rowHovered
                ? {
                    backgroundColor: isDark
                      ? 'rgba(139, 92, 246, 0.16)'
                      : 'rgba(139, 92, 246, 0.10)',
                  }
                : null,
              pressed && { opacity: 0.88 },
              { overflow: 'hidden' },
              Platform.OS === 'web' && {
                transition: 'background-color 140ms ease',
                cursor: 'pointer',
              },
            ]}
          >
            {activeRouteName === 'Profile' && (
              <LinearGradient
                colors={['#8B5CF6', '#F43F5E']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            )}
            <View style={styles.iconSlot}>
              {avatarUri ? (
                <Image
                  source={{ uri: avatarUri }}
                  style={[
                    styles.avatar,
                    { borderColor: activeRouteName === 'Profile' ? '#FFFFFF' : colors.goldBorder },
                  ]}
                />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Text style={styles.avatarInitial}>
                    {(user?.firstName?.charAt(0) || 'F').toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
            {expanded && (
              <Text
                style={[
                  styles.navLabel,
                  {
                    color: activeRouteName === 'Profile' ? '#FFFFFF' : colors.textSecondary,
                    fontWeight: activeRouteName === 'Profile' ? '800' : '600',
                  },
                ]}
                numberOfLines={1}
              >
                Profile
              </Text>
            )}
          </Pressable>

          {/* Divider + Create */}
          <View style={[styles.divider, { backgroundColor: railBorder }]} />
          {expanded && (
            <Text style={[styles.sectionEyebrow, { color: colors.textMuted }]}>CREATE</Text>
          )}
          {createItems.map((item) => (
            <TouchableOpacity
              key={item.key}
              activeOpacity={0.8}
              onPress={item.onPress}
              {...webClass('flayra-nav-item')}
              style={[styles.navItem, !expanded && styles.centeredItem]}
            >
              <View style={styles.iconSlot}>
                <Icon name={item.icon} size={21} color={goldText} />
              </View>
              {expanded && (
                <Text style={[styles.navLabel, { color: colors.textPrimary, fontWeight: '700' }]}>
                  {item.label}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Bottom More Trigger */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setMoreOpen((o) => !o)}
          {...webClass('flayra-nav-item')}
          style={[
            styles.navItem,
            styles.moreBtn,
            !expanded && styles.centeredItem,
            moreOpen && {
              backgroundColor: isDark ? 'rgba(139, 92, 246, 0.22)' : 'rgba(139, 92, 246, 0.14)',
            },
          ]}
        >
          <View style={styles.iconSlot}>
            <Icon name="menu-outline" size={23} color={colors.textPrimary} />
          </View>
          {expanded && (
            <Text style={[styles.navLabel, { color: colors.textPrimary, fontWeight: '700' }]}>
              More
            </Text>
          )}
        </TouchableOpacity>

        {/* Floating More Popover */}
        {moreOpen && (
          <View
            {...webClass('flayra-fade-in')}
            style={[
              styles.morePopover,
              {
                backgroundColor: isDark ? '#16151B' : '#FFFFFF',
                borderColor: colors.goldBorder,
              },
            ]}
          >
            <Text style={[styles.popoverEyebrow, { color: goldText }]}>EXPLORE MODES</Text>
            {[
              { label: 'Orbit Map', icon: 'compass-outline', action: () => navTo('Map') },
              { label: 'Veil Date', icon: 'heart-outline', action: () => navTo('BlindDateMatch') },
              { label: 'Spark Live', icon: 'videocam-outline', action: () => navTo('RandomCall') },
              { label: 'Crownboard', icon: 'ribbon-outline', action: () => navTo('CrushhLeaderboard') },
            ].map((m) => (
              <TouchableOpacity
                key={m.label}
                activeOpacity={0.75}
                onPress={m.action}
                {...webClass('flayra-nav-item')}
                style={styles.popoverItem}
              >
                <Icon name={m.icon} size={18} color={goldText} />
                <Text style={[styles.popoverText, { color: colors.textPrimary }]}>{m.label}</Text>
              </TouchableOpacity>
            ))}

            <View style={[styles.divider, { backgroundColor: railBorder, marginVertical: 8 }]} />
            <Text style={[styles.popoverEyebrow, { color: colors.textMuted, marginBottom: 6 }]}>
              APPEARANCE
            </Text>
            <ThemeToggle compact />

            <View style={[styles.divider, { backgroundColor: railBorder, marginVertical: 8 }]} />
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => {
                setMoreOpen(false);
                logout();
              }}
              {...webClass('flayra-nav-item')}
              style={styles.popoverItem}
            >
              <Icon name="log-out-outline" size={18} color="#F43F5E" />
              <Text style={[styles.popoverText, { color: '#F43F5E', fontWeight: '700' }]}>
                Log out
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Bottom-Right Floating Whispers Dock Pill (like modern web apps) */}
      {activeRouteName !== 'Chats' && activeRouteName !== 'Chat' && (
        <Pressable
          onPress={() => navTo('BottomTabs', 'Chats')}
          style={({ hovered, pressed }) => [
            styles.messagesDock,
            {
              backgroundColor: hovered
                ? isDark
                  ? '#24222D'
                  : '#FDF8E7'
                : isDark
                  ? '#19181F'
                  : '#FFFFFF',
              borderColor: hovered ? COLORS.gold : colors.goldBorder,
              transform: [{ scale: pressed ? 0.96 : hovered ? 1.04 : 1 }],
            },
            Platform.OS === 'web' && { transition: 'all 180ms cubic-bezier(0.22, 1, 0.36, 1)', cursor: 'pointer' },
          ]}
        >
          <View style={styles.dockIconWrap}>
            <Icon name="chatbubble-ellipses" size={18} color={goldText} />
          </View>
          <Text style={[styles.dockLabel, { color: colors.textPrimary }]}>Whispers</Text>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.dockMiniAvatar} />
          ) : (
            <View style={[styles.dockMiniAvatar, styles.avatarFallback]}>
              <Text style={{ color: '#09090B', fontSize: 10, fontWeight: '900' }}>
                {(user?.firstName?.charAt(0) || 'F').toUpperCase()}
              </Text>
            </View>
          )}
        </Pressable>
      )}

      <NotificationsModal
        visible={notifOpen}
        onClose={() => setNotifOpen(false)}
        onUnreadChange={setUnreadCount}
      />
    </>
  );
}

const styles = StyleSheet.create({
  rail: {
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingRight: 30,
    paddingVertical: 18,
    zIndex: 90,
    justifyContent: 'space-between',
    overflow: 'visible',
  },
  svgBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: -18,
    bottom: 0,
    zIndex: -1,
  },
  railExpandedShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 10, height: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 28,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginBottom: 20,
    minHeight: 42,
  },
  brandBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2.2,
  },
  brandSub: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 1,
  },
  navList: {
    flex: 1,
    gap: 4,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    minHeight: 44,
  },
  centeredItem: {
    justifyContent: 'center',
    paddingHorizontal: 0,
  },
  iconSlot: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  navLabel: {
    marginLeft: 14,
    fontSize: 14,
    letterSpacing: 0.1,
    flexShrink: 1,
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -5,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.rose,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
  },
  avatarFallback: {
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: '#09090B',
    fontSize: 11,
    fontWeight: '900',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 10,
    marginHorizontal: 6,
  },
  sectionEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  moreBtn: {
    marginTop: 8,
  },
  morePopover: {
    position: 'fixed',
    left: 14,
    bottom: 70,
    width: 248,
    borderRadius: 20,
    borderWidth: 1,
    padding: 12,
    zIndex: 120,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.28,
    shadowRadius: 30,
  },
  popoverEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  popoverItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 12,
  },
  popoverText: {
    fontSize: 13,
    fontWeight: '600',
  },
  messagesDock: {
    position: 'fixed',
    right: 22,
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    zIndex: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
  },
  dockIconWrap: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dockLabel: {
    fontSize: 14,
    fontWeight: '800',
  },
  dockMiniAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
});
