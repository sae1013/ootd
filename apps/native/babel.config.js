module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
    plugins: [
      // react-native-worklets 플러그인 — reanimated 동작을 위해 필수.
      // 반드시 plugins 배열의 마지막에 위치해야 함.
      'react-native-worklets/plugin',
    ],
  };
};
