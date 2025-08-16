import { TextInput, StyleSheet, useColorScheme } from 'react-native'
import React from 'react'
import { Colors as colors } from '../constants/colours.js'

const TheamedInput = ({ style, ...props }) => {
  const colorScheme = useColorScheme()
  const theme = colors[colorScheme || 'light']

  return (
    <TextInput
      style={[
        styles.input,
        {
            backgroundColor: theme.uiBackground,
            color: theme.text,
            borderColor: theme.sectionDivider,
        },
        style,
      ]}
      {...props}
    />
  )
}

export default TheamedInput

const styles = StyleSheet.create({
  input: {
    padding: 10,
    fontSize: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginVertical: 8,
  },
})
