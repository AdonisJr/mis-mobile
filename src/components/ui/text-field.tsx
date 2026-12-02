import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppIcon, type AppIconName } from '@/components/ui/app-icon';
import { Fonts, PillButtonHeight, Radius, Spacing, TouchTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const SHOW_PASSWORD_LABEL = 'Show password';
const HIDE_PASSWORD_LABEL = 'Hide password';
const FIELD_ICON_SIZE = 20;

export type TextFieldProps = TextInputProps & {
  label: string;
  icon?: AppIconName;
  canTogglePassword?: boolean;
};

export function TextField({
  label,
  icon,
  canTogglePassword,
  secureTextEntry,
  style,
  ...inputProps
}: TextFieldProps) {
  const theme = useTheme();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <View style={styles.container}>
      <ThemedText type="small" themeColor="textSecondary">{label}</ThemedText>
      <View
        style={[
          styles.field,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        ]}>
        {icon ? <AppIcon name={icon} color="textSecondary" size={FIELD_ICON_SIZE} /> : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={theme.textSecondary}
          secureTextEntry={canTogglePassword ? !isPasswordVisible : secureTextEntry}
          style={[styles.input, { color: theme.text }, style]}
          {...inputProps}
        />
        {canTogglePassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? HIDE_PASSWORD_LABEL : SHOW_PASSWORD_LABEL}
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            style={styles.toggle}>
            <AppIcon name={isPasswordVisible ? 'hide' : 'show'} color="textSecondary" />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.one,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: PillButtonHeight,
    borderWidth: 1,
    borderRadius: Radius.field,
    paddingLeft: Spacing.three,
    gap: Spacing.two,
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.two,
    paddingRight: Spacing.three,
    fontSize: 16,
    fontFamily: Fonts.sans,
  },
  toggle: {
    width: TouchTarget,
    height: TouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
