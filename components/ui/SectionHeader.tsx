import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { spacing } from '../../constants/theme';

interface SectionHeaderProps {
  title: string;
  rightElement?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  rightElement,
  style,
  textStyle,
}) => {
  return (
    <View style={[styles.header, style]}>
      <Text style={[styles.headerText, textStyle]}>{title}</Text>
      {rightElement}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // 6 has no spacing token (sits between xs and sm); kept as-is to preserve layout.
    marginRight: 6,
    marginLeft: 6,
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default SectionHeader;