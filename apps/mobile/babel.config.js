const path = require('path');

module.exports = function(api) {
  api.cache(true);
  return {
    presets: [
      [
        'babel-preset-expo',
        {
          jsxImportSource: 'nativewind',
          // Disable auto-injection of react-native-reanimated/plugin
          // because reanimated v4 uses react-native-worklets/plugin instead
          reanimated: false,
        },
      ],
      'nativewind/babel',
    ],
    plugins: [
      // Reanimated v4 worklets plugin (replaces the old reanimated plugin)
      [
        require(path.join(
          path.resolve(__dirname, '../../node_modules'),
          'react-native-worklets/plugin'
        )),
      ],
    ],
  };
};
