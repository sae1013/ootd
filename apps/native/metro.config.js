const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// 모노레포: shared-types 변경 감지 (Expo 기본값에 워크스페이스 루트만 추가)
config.watchFolders = [...(config.watchFolders ?? []), workspaceRoot];

module.exports = withNativeWind(config, { input: './global.css' });
