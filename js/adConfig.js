/**
 * 고스톱 점수판 Google AdMob 설정
 * - 기본값: Google 공식 테스트 App ID 및 테스트 배너 Unit ID
 * - GitHub Actions 배포 시 scripts/patch-android-manifest.mjs --inject-web-config로 실제 ID 주입 가능
 */
(function (root) {
  'use strict';

  var config = {
    admobAndroidAppId: 'ca-app-pub-3940256099942544~3347511713',
    admobBannerUnitId: 'ca-app-pub-3940256099942544/6300978111',
    isTesting: true
  };

  if (root && typeof root === 'object') root.GOSTOP_AD_CONFIG = config;
  if (typeof module !== 'undefined' && module.exports) module.exports = config;
})(typeof window !== 'undefined' ? window : globalThis);
