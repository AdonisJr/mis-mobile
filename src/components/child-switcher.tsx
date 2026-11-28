import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Avatar } from '@/components/ui/avatar';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing, TouchTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { MobileChild } from '@/types/children';

const CHIP_AVATAR_SIZE = 32;

export type ChildSwitcherProps = {
  linkedChildren: MobileChild[];
  selectedId: number | null;
  onSelect: (childId: number) => void;
};

export function ChildSwitcher({ linkedChildren, selectedId, onSelect }: ChildSwitcherProps) {
  const theme = useTheme();

  return (
    <ScrollView
      horizontal
      accessibilityRole="radiogroup"
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}>
      {linkedChildren.map((child) => {
        const isChecked = child.id === selectedId;
        return (
          <Pressable
            key={child.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: isChecked }}
            accessibilityLabel={`${child.first_name} ${child.last_name}`}
            onPress={() => onSelect(child.id)}
            style={[
              styles.chip,
              {
                backgroundColor: isChecked ? theme.backgroundSelected : theme.backgroundElement,
                borderColor: isChecked ? theme.graphic : theme.border,
              },
            ]}>
            <Avatar firstName={child.first_name} lastName={child.last_name} size={CHIP_AVATAR_SIZE} />
            <ThemedText type="smallBold">{child.first_name}</ThemedText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
  },
  content: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
  chip: {
    minHeight: TouchTarget,
    borderRadius: Radius.pill,
    borderWidth: 2,
    paddingHorizontal: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
});
