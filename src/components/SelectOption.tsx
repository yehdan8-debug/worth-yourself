import { TouchableOpacity, Text, StyleSheet } from 'react-native';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function SelectOption({ label, selected, onPress }: Props) {
  return (
    <TouchableOpacity
      style={[styles.option, selected && styles.selected]}
      onPress={onPress}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  option: {
    borderWidth: 1,
    borderColor: '#ffffff15',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 18,
    backgroundColor: '#ffffff06',
  },
  selected: { borderColor: '#6C47FF', backgroundColor: '#6C47FF18' },
  label: { color: '#8B8FA8', fontSize: 15 },
  labelSelected: { color: '#fff', fontWeight: '600' },
});
