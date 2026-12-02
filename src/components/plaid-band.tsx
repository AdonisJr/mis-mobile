import { useState } from 'react';
import { View, type LayoutChangeEvent, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type PlaidColor = 'plaidGold' | 'plaidShadow' | 'plaidThread';
type PlaidLayerSpec = {
  axis: 'vertical' | 'horizontal';
  thickness: number;
  period: number;
  color: PlaidColor;
};

const PLAID_LAYERS: PlaidLayerSpec[] = [
  { axis: 'vertical', thickness: 1, period: 44, color: 'plaidGold' },
  { axis: 'horizontal', thickness: 1, period: 44, color: 'plaidGold' },
  { axis: 'vertical', thickness: 9, period: 44, color: 'plaidShadow' },
  { axis: 'horizontal', thickness: 9, period: 44, color: 'plaidShadow' },
  { axis: 'vertical', thickness: 2, period: 22, color: 'plaidThread' },
  { axis: 'horizontal', thickness: 2, period: 22, color: 'plaidThread' },
];

function buildStripeOffsets(length: number, period: number): number[] {
  if (length <= 0) return [];
  return Array.from({ length: Math.ceil(length / period) }, (_, index) => index * period);
}

function buildStripeStyle(layer: PlaidLayerSpec, offset: number): ViewStyle {
  if (layer.axis === 'vertical') {
    return { position: 'absolute', left: offset, top: 0, bottom: 0, width: layer.thickness };
  }
  return { position: 'absolute', top: offset, left: 0, right: 0, height: layer.thickness };
}

type PlaidLayerProps = { layer: PlaidLayerSpec; length: number };

function PlaidLayer({ layer, length }: PlaidLayerProps) {
  const theme = useTheme();

  return (
    <>
      {buildStripeOffsets(length, layer.period).map((offset) => (
        <View
          key={offset}
          style={[buildStripeStyle(layer, offset), { backgroundColor: theme[layer.color] }]}
        />
      ))}
    </>
  );
}

export function PlaidBand({ height }: { height: number }) {
  const theme = useTheme();
  const [bandWidth, setBandWidth] = useState(0);

  function readBandWidth(event: LayoutChangeEvent) {
    setBandWidth(event.nativeEvent.layout.width);
  }

  return (
    <View
      onLayout={readBandWidth}
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ height, backgroundColor: theme.plaidBase, overflow: 'hidden' }}>
      {PLAID_LAYERS.map((layer) => (
        <PlaidLayer
          key={`${layer.axis}-${layer.color}`}
          layer={layer}
          length={layer.axis === 'vertical' ? bandWidth : height}
        />
      ))}
    </View>
  );
}
