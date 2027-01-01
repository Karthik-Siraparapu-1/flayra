import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Text, Platform } from 'react-native';
import { MotiView } from 'moti';
import Icon from 'react-native-vector-icons/Ionicons';
import { SPACING, ANIMATION } from '../../theme/designSystem';
import { useAppTheme } from '../../store/themeStore';

export default function PremiumInput({
  label,
  icon,
  rightElement,
  compact = false,
  style,
  multiline,
  onFocus,
  onBlur,
  ...props
}) {
  const [isFocused, setIsFocused] = useState(false);
  const { colors, isDark } = useAppTheme();
  const focusAccent = colors.primary || '#8B5CF6';

  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      {label && (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
      )}
      
      <MotiView 
        animate={{
          borderColor: isFocused
            ? focusAccent
            : (isDark ? 'rgba(255,255,255,0.14)' : 'rgba(17,17,21,0.14)'),
          backgroundColor: isFocused
            ? (isDark ? 'rgba(139,92,246,0.10)' : 'rgba(139,92,246,0.06)')
            : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.92)'),
        }}
        transition={ANIMATION.timing.fast}
        style={[
          styles.inputWrapper,
          compact && styles.inputWrapperCompact,
          multiline && styles.inputWrapperMultiline,
        ]}
      >
        {icon && (
          <Icon 
            name={icon} 
            size={18} 
            color={isFocused ? focusAccent : colors.textMuted} 
            style={[styles.icon, multiline && { marginTop: 14 }]} 
          />
        )}
        
        <TextInput
          placeholderTextColor={isDark ? '#7C7A8A' : '#9CA3AF'}
          onFocus={(e) => {
            setIsFocused(true);
            if (onFocus) onFocus(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            if (onBlur) onBlur(e);
          }}
          selectionColor={focusAccent}
          underlineColorAndroid="transparent"
          multiline={multiline}
          numberOfLines={multiline ? undefined : 1}
          {...props}
          style={[
            styles.input,
            multiline && styles.inputMultiline,
            { color: colors.textPrimary },
            style,
          ]}
        />

        {rightElement ? <View style={styles.rightElement}>{rightElement}</View> : null}
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
    width: '100%',
  },
  containerCompact: {
    marginBottom: 9,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 6,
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
  inputWrapperCompact: {
    height: 46,
    borderRadius: 13,
    paddingHorizontal: 12,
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
  rightElement: {
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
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
