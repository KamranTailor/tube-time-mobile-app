import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import TheamedText from './TheamedText';
import { Colors } from '../constants/colours';

const ListItem = ({ children, disableMargin = false, horizontal = false, style }) => {
    return (
        <View
            style={[
                styles.item,
                disableMargin && { margin: 0 },
                horizontal && { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
                style // merge in your own padding, margins, etc.
            ]}
        >
            {children}
        </View>
    );
};



const ListView = ({ title, children, style, titleStyle, itemStyle, disableItemMargin = false }) => {
    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme || 'light']
    
    const validChildren = React.Children.toArray(children);
    const lastIndexToApplyBorder = validChildren.length - 2;

    return (
        <View style={[styles.wrapper, style]}>
            {title && (<TheamedText style={[styles.title, titleStyle]}>{title}</TheamedText>)}
            <View style={styles.listContainer}>
                {validChildren.map((child, index) => (
                    <View key={index} style={[styles.itemWrapper, itemStyle, {backgroundColor: theme.uiBackground}]}>
                        {React.cloneElement(child, { disableMargin: disableItemMargin })}
                        {index <= lastIndexToApplyBorder && (
                            <View style={[styles.partialBorder, {backgroundColor: theme.sectionDivider}]} />
                        )}
                    </View>
                ))}
            </View>
        </View>
    );
};




export { ListView, ListItem };

const styles = StyleSheet.create({
    title: {
        fontWeight: '600',
        fontSize: 18,
        marginBottom: 5
    },
    listContainer: {
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
        elevation: 4,
    },
    itemWrapper: {
        backgroundColor: '#fef',
    },
    item: {
        margin: 16
    },
    partialBorder: {
        height: 1,
        width: '80%',           // 80% width
        alignSelf: 'center',    // center horizontally
    },
    itemText: {
        fontSize: 16,
        color: '#333',
    },
});
