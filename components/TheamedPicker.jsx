import React from 'react'
import { StyleSheet, View, useColorScheme } from 'react-native'
import { Colors as colors } from '../constants/colours.js'
import { Picker } from '@react-native-picker/picker'

const TheamedPicker = ({ selectedValue, onValueChange, style, children }) => {
  const colorScheme = useColorScheme()
  const theme = colors[colorScheme || 'light']

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.uiBackground,
          borderColor: theme.sectionDivider,
        },
        style,
      ]}
    >
      <Picker
        selectedValue={selectedValue}
        onValueChange={onValueChange}
        style={[styles.picker, { color: theme.text }]}
        dropdownIconColor={theme.text} // optional, for Android
      >
        {children}
      </Picker>
    </View>
  )
}

export default TheamedPicker

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 8,
    borderWidth: 1,
    marginVertical: 8,
    overflow: 'hidden',
    height: 44, // ensures wrapper doesn't stretch
    justifyContent: 'center', // aligns Picker vertically
  },
  picker: {
    height: 44,
    fontSize: 16,
    paddingHorizontal: 10,
  },
})

