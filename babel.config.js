module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // 'expo-router/babel', // <--- This line is removed, as requested by the warning
      'react-native-reanimated/plugin',
    ],
  };
};
