import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Text, Platform } from 'react-native';
import { MotiView } from 'moti';
import Icon from 'react-native-vector-icons/Ionicons';
import { SPACING, ANIMATION } from '../../theme/designSystem';
import { useAppTheme } from '../../store/themeStore';

export default function PremiumInput({ label, icon, style, multiline, ...props }) {
  const [isFocused, setIsFocused] = useState(false);
  const { colors, isDark } = useAppTheme();

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
      )}
      
      <MotiView 
        animate={{
          borderColor: isFocused
            ? colors.gold
            : (isDark ? 'rgba(255,255,255,0.12)' : 'rgba(17,17,21,0.14)'),
          backgroundColor: isFocused
            ? (isDark ? 'rgba(212,175,55,0.06)' : 'rgba(212,175,55,0.08)')
            : (isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.9)'),
        }}
        transition={ANIMATION.timing.fast}
        style={[
          styles.inputWrapper,
          multiline && styles.inputWrapperMultiline,
        ]}
      >
        {icon && (
          <Icon 
            name={icon} 
            size={18} 
            color={isFocused ? colors.gold : colors.textMuted} 
            style={[styles.icon, multiline && { marginTop: 14 }]} 
          />
        )}
        
        <TextInput
          placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          selectionColor={colors.gold}
          underlineColorAndroid="transparent"
          multiline={multiline}
          {...props}
          style={[
            styles.input,
            multiline && styles.inputMultiline,
            { color: colors.textPrimary },
            style,
          ]}
        />
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
    width: '100%',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 8,
    paddingLeft: 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    borderWidth: 1,
    overflow: 'hidden',
  },
  inputWrapperMultiline: {
    height: 'auto',
    minHeight: 112,
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
    fontWeight: '500',
    height: '100%',
    ...Platform.select({
      web: {
        outlineStyle: 'none',
        outlineWidth: 0,
        boxShadow: 'none',
      },
    }),
  },
  inputMultiline: {
    minHeight: 92,
    height: 'auto',
    paddingTop: 4,
    paddingBottom: 4,
    lineHeight: 22,
    textAlignVertical: 'top',
  },
});
