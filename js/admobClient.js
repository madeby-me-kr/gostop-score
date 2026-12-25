/**
 * 고스톱 점수판 Google AdMob 하단 적응형 배너 클라이언트 (GoStopAdMob)
 * - Capacitor 6 네이티브 Android/iOS 환경에서만 @capacitor-community/admob 하단 배너를 표시합니다.
 * - 기본값: Google 공식 테스트 배너 ID (ca-app-pub-3940256099942544/6300978111, isTesting: true)
 * - 배너 표시 시 body에 admob-banner-active 클래스와 하단 안전 여백(--admob-banner-height)을 확보해
 *   앱 버튼·입력창을 가리지 않도록 보호합니다.
 * - 웹/PWA 브라우저 환경에서는 오류 없이 조용히 스킵합니다.
 */
(function (root) {
  'use strict';

  var TEST_ANDROID_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
  var TEST_BANNER_UNIT_ID = 'ca-app-pub-3940256099942544/6300978111';
  var DEFAULT_BANNER_HEIGHT_PX = 64;

  function createAdMobClient(options) {
    options = options || {};
    var getCapacitor = typeof options.getCapacitor === 'function'
      ? options.getCapacitor
      : function () { return options.capacitor || (root && root.Capacitor) || null; };
    var staticConfig = options.config || null;
    var initialized = false;
    var bannerShown = false;

    function getAdConfig() {
      var globalCfg = (root && root.GOSTOP_AD_CONFIG && typeof root.GOSTOP_AD_CONFIG === 'object')
        ? root.GOSTOP_AD_CONFIG
        : {};
      var overrideCfg = staticConfig || {};
      var appId = String(overrideCfg.admobAndroidAppId || globalCfg.admobAndroidAppId || TEST_ANDROID_APP_ID).trim() || TEST_ANDROID_APP_ID;
      var bannerUnitId = String(overrideCfg.admobBannerUnitId || globalCfg.admobBannerUnitId || TEST_BANNER_UNIT_ID).trim() || TEST_BANNER_UNIT_ID;
      var isTestUnit = bannerUnitId === TEST_BANNER_UNIT_ID || appId === TEST_ANDROID_APP_ID;
      var isTesting = typeof overrideCfg.isTesting === 'boolean'
        ? overrideCfg.isTesting
        : (typeof globalCfg.isTesting === 'boolean' ? (globalCfg.isTesting || isTestUnit) : isTestUnit);

      return {
        appId: appId,
        bannerUnitId: bannerUnitId,
        isTesting: isTesting
      };
    }

    function getNativePlugin() {
      var cap = getCapacitor();
      if (!cap || !cap.Plugins || !cap.Plugins.AdMob) return null;
      var isNative = typeof cap.isNativePlatform === 'function'
        ? Boolean(cap.isNativePlatform())
        : Boolean(cap.isNative);
      var platform = typeof cap.getPlatform === 'function' ? String(cap.getPlatform() || '').toLowerCase() : 'android';
      if (!isNative || (platform && platform !== 'android' && platform !== 'ios')) return null;
      return { plugin: cap.Plugins.AdMob, platform: platform || 'android' };
    }

    function isNativeAvailable() {
      return Boolean(getNativePlugin());
    }

    function applySafePadding(heightPx) {
      if (typeof document === 'undefined' || !document.body) return;
      var h = Math.max(DEFAULT_BANNER_HEIGHT_PX, Math.ceil(Number(heightPx) || DEFAULT_BANNER_HEIGHT_PX));
      document.documentElement.style.setProperty('--admob-banner-height', h + 'px');
      document.body.classList.add('admob-banner-active');
    }

    function clearSafePadding() {
      if (typeof document === 'undefined' || !document.body) return;
      document.documentElement.style.setProperty('--admob-banner-height', '0px');
      document.body.classList.remove('admob-banner-active');
    }

    async function initAndShowBottomBanner() {
      var nativeEnv = getNativePlugin();
      if (!nativeEnv) {
        return { ok: false, skipped: true, reason: 'WEB_ENVIRONMENT' };
      }

      var adMob = nativeEnv.plugin;
      var cfg = getAdConfig();

      try {
        if (!initialized && typeof adMob.initialize === 'function') {
          await adMob.initialize({
            initializeForTesting: Boolean(cfg.isTesting)
          });
          initialized = true;
        }

        if (typeof adMob.addListener === 'function') {
          try {
            await adMob.addListener('bannerAdSizeChanged', function (info) {
              if (info && Number(info.height) > 0) {
                applySafePadding(Number(info.height) + 8);
              }
            });
          } catch (_e) {}
        }

        if (bannerShown) {
          return { ok: true, alreadyShown: true, adId: cfg.bannerUnitId, isTesting: cfg.isTesting };
        }

        applySafePadding(DEFAULT_BANNER_HEIGHT_PX);

        if (typeof adMob.showBanner === 'function') {
          await adMob.showBanner({
            adId: cfg.bannerUnitId,
            adSize: 'ADAPTIVE_BANNER',
            position: 'BOTTOM_CENTER',
            margin: 0,
            isTesting: Boolean(cfg.isTesting)
          });
          bannerShown = true;
        }

        return { ok: true, shown: true, adId: cfg.bannerUnitId, isTesting: cfg.isTesting };
      } catch (err) {
        clearSafePadding();
        return {
          ok: false,
          skipped: false,
          reason: 'ADMOB_ERROR',
          detail: err && err.message ? err.message : String(err || '')
        };
      }
    }

    async function hideBanner() {
      var nativeEnv = getNativePlugin();
      clearSafePadding();
      bannerShown = false;
      if (!nativeEnv || typeof nativeEnv.plugin.hideBanner !== 'function') {
        return { ok: true, skipped: true };
      }
      try {
        await nativeEnv.plugin.hideBanner();
        return { ok: true };
      } catch (_e) {
        return { ok: false };
      }
    }

    return {
      TEST_ANDROID_APP_ID: TEST_ANDROID_APP_ID,
      TEST_BANNER_UNIT_ID: TEST_BANNER_UNIT_ID,
      getAdConfig: getAdConfig,
      isNativeAvailable: isNativeAvailable,
      initAndShowBottomBanner: initAndShowBottomBanner,
      hideBanner: hideBanner
    };
  }

  var defaultClient = createAdMobClient();
  defaultClient.createAdMobClient = createAdMobClient;

  if (root && typeof root === 'object') root.GoStopAdMob = defaultClient;
  if (typeof module !== 'undefined' && module.exports) module.exports = defaultClient;
})(typeof window !== 'undefined' ? window : globalThis);
