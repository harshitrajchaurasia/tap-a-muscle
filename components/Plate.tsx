import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

/** Competition weight plate colours, one per muscle group. */
export const PLATES: Record<string, { fill: string; icon: string }> = {
  arms: { fill: '#c8102e', icon: '#fff' }, // 25 kg
  chest: { fill: '#0b4ea2', icon: '#fff' }, // 20 kg
  back: { fill: '#ffc20e', icon: '#17191c' }, // 15 kg
  shoulders: { fill: '#00703c', icon: '#fff' }, // 10 kg
  core: { fill: '#ffffff', icon: '#17191c' }, // 5 kg
  legs: { fill: '#17191c', icon: '#fff' }, // 2.5 kg
};

/** A muscle group's icon in the middle of its weight plate. */
export function Plate({ id, icon, size }: { id: string; icon: string; size: number }) {
  const { fill, icon: color } = PLATES[id] ?? PLATES.legs;
  return (
    <View style={[styles.plate, { width: size, height: size, borderRadius: size / 2, backgroundColor: fill }]}>
      <View style={[styles.groove, { inset: size * 0.09, borderRadius: size / 2, borderColor: color }]} />
      <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={size * 0.5} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  plate: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(120, 126, 134, 0.6)' },
  groove: { position: 'absolute', borderWidth: 1, opacity: 0.45 },
});
