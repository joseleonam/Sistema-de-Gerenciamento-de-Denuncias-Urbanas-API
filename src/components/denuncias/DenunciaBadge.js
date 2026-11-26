import { StyleSheet, Text } from 'react-native';

export default function DenunciaBadge({
  backgroundColor,
  color,
  label,
  large = false,
}) {
  return (
    <Text
      style={[
        styles.badge,
        large && styles.largeBadge,
        { backgroundColor, color },
      ]}
    >
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    fontSize: 12,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  largeBadge: {
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
