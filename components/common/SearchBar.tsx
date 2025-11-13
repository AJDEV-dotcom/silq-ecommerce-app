import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { COLORS, FONTS, SIZES } from '../../constants/theme';

interface SearchBarProps {
  onSearchSubmit: (query: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearchSubmit }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    onSearchSubmit(searchQuery);
  };

  return (
    <View style={styles.searchWrapper}>
      <TextInput
        style={styles.input}
        placeholder="Browse products.."
        placeholderTextColor={COLORS.textMuted}
        value={searchQuery}
        onChangeText={setSearchQuery}
        onSubmitEditing={handleSearch}
        returnKeyType="search"
      />
      <TouchableOpacity style={styles.iconButton} onPress={handleSearch}>
        <Ionicons name="search-outline" size={SIZES.icon} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardLight,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    flex: 1,
    padding: SIZES.padding * 0.75,
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    color: COLORS.textPrimary,
  },
  iconButton: {
    padding: SIZES.padding * 0.75,
  },
});

export default SearchBar;