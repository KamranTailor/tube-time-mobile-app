import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, FlatList, useColorScheme } from 'react-native';
import { Colors } from '../constants/colours';
import ThemedText from './TheamedText';
import { Ionicons } from '@expo/vector-icons';

export default function TheamedDropdown({
  options,
  onSelect,
  selectedValue,
  style,
  buttonStyle,
  buttonText,
  iconSize = 20,
  iconName,
  iconColor = '#fff',
  pressableStyle,
  textStyle
}) {
  const [modalVisible, setModalVisible] = useState(false);
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme || 'light'];

  if (!options) return null;

  const selectedLabel = options.find(opt => opt.value === selectedValue)?.label;

  const handleSelect = (value) => {
    onSelect(value);
    setModalVisible(false);
  };

  return (
    <View style={[styles.container, style]}>
      {/* Button */}
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        style={[styles.button, pressableStyle]}
        activeOpacity={0.7}
      >
        <View style={styles.buttonContent}>
          {iconName && (
            <Ionicons
              name={iconName}
              size={iconSize}
              color={iconColor}
              style={styles.icon}
            />
          )}
          <Text style={[styles.buttonText, buttonStyle, textStyle]}>
            {buttonText || selectedLabel || 'Select an option'}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => setModalVisible(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: theme.uiBackground }]}>
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.option, { borderBottomColor: theme.sectionDivider }]}
                  onPress={() => handleSelect(item.value)}
                >
                  <ThemedText style={[styles.optionText, { color: theme.text }]}>
                    {item.label}
                  </ThemedText>
                  {item.value === selectedValue && (
                    <Ionicons
                      name="checkmark"
                      size={20}
                      color={theme.text}
                      style={styles.checkIcon}
                    />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  button: {
    borderRadius: 10,
    padding: 10,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  icon: {
    marginRight: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 8,
    paddingVertical: 20,
    maxHeight: '50%',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  optionText: {
    fontSize: 18,
  },
  checkIcon: {
    marginLeft: 10,
  },
});
