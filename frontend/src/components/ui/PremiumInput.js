import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Text } from 'react-native';
import { MotiView } from 'moti';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, TYPOGRAPHY, SPACING, SIZES, ANIMATION } from '../../theme/designSystem';

export default function PremiumInput({ label, icon, ...props }) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <MotiView 
        animate={{
          borderColor: isFocused ? COLORS.primary : COLORS.glassBorder,
          backgroundColor: isFocused ? 'rgba(255,42,85,0.05)' : COLORS.glass,
        }}
        transition={ANIMATION.timing.fast}
        style={styles.inputWrapper}
      >
        {icon && (
          <Icon 
            name={icon} 
            size={20} 
            color={isFocused ? COLORS.primary : COLORS.textMuted} 
            style={styles.icon} 
          />
        )}
        
        <TextInput
          style={styles.input}
          placeholderTextColor={COLORS.textMuted}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          selectionColor={COLORS.primary}
          {...props}
        />
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
    width: '100%',
  },
  label: {
    ...TYPOGRAPHY.label,
    marginBottom: SPACING.sm,
    paddingLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: SIZES.radiusMedium,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    height: '100%',
  },
});

