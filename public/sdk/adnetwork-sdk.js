/**
 * AdNetwork SDK - Secure Ad Loading Library
 * Version: 1.0.0
 */

(function (window) {
  'use strict';

  const SDK_VERSION = '1.0.0';

  // Auto-detect API base URL from the script source, fallback to production URL
  const scriptEl = document.currentScript || document.querySelector('script[src*="adnetwork-sdk.js"]');
  const API_BASE_URL = scriptEl && scriptEl.src ? new URL(scriptEl.src).origin : 'https://ad-network-new-web-app.vercel.app';

  class AdNetworkSDK {
    constructor() {
      this.apiKey = null;
      this.debug = false;
      this.initialized = false;
      this.fraudDetection = true;
      this.signatureRequired = false;
    }

    /**
     * Initialize the SDK
     */
    async init(config = {}) {
      try {
        this.apiKey = config.apiKey;
        this.debug = config.debug || false;
        this.fraudDetection = config.fraudDetection !== false;
        this.signatureRequired = config.signatureRequired || false;

        if (!this.apiKey) {
          throw new Error('API key is required');
        }

        this.log('AdNetwork SDK initialized', { version: SDK_VERSION, config });
        this.initialized = true;
        return true;
      } catch (error) {
        this.log('SDK initialization failed:', error);
        return false;
      }
    }

    /**
     * Load an ad into a container
     */
    async loadAd(containerId, adConfig) {
      try {
        if (!this.initialized) {
          throw new Error('SDK not initialized. Call AdNetwork.init() first.');
        }

        const container = document.getElementById(containerId);
        if (!container) {
          throw new Error(`Container with ID '${containerId}' not found`);
        }

        this.log('Loading ad for container:', containerId, adConfig);

        // Request ad from server
        const adData = await this.requestAd(adConfig);

        this.log('Ad request response:', adData);

        if (adData.success && adData.ad) {
          this.renderAd(container, adData);
        } else {
          const errorMsg = adData.error || 'No ads available';
          this.log('No ad to display:', errorMsg, adData);
          this.renderFallback(container, errorMsg);
        }

      } catch (error) {
        this.log('Failed to load ad:', error);
        const container = document.getElementById(containerId);
        if (container) {
          this.renderError(container, error.message);
        }
      }
    }

    /**
     * Request ad from server
     */
    async requestAd(adConfig) {
      const requestData = {
        apiKey: this.apiKey,
        adSpaceId: adConfig.adSpaceId,
        format: adConfig.format,
        width: adConfig.width,
        height: adConfig.height,
        position: adConfig.position,
        userAgent: navigator.userAgent,
        referrer: document.referrer,
        countryId: '68da2ff82028d8548e8dda8e',
        stateId: '68da2ff82028d8548e8dda92',
        cityId: '68da32df2ff84b57f2d99aca',
        pincode: '400050'
      };

      this.log('Requesting ad with data:', requestData);

      const response = await fetch(`${API_BASE_URL}/api/ads/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        this.log('Response error:', errorData);
        throw new Error(`HTTP ${response.status}: ${errorData.error || 'Unknown error'}`);
      }

      return await response.json();
    }

    /**
     * Render ad in container
     */
    renderAd(container, adData) {
      const { ad, tracking } = adData;

      // Create ad HTML
      let adHtml = '';

      if (ad.format === 'BANNER' && ad.imageUrl) {
        adHtml = `
          <div style="width: ${ad.width}px; height: ${ad.height}px; position: relative; overflow: hidden;">
            <a href="${ad.clickUrl}" target="_blank" rel="noopener" onclick="AdNetwork.trackClick('${tracking.clickUrl}')">
              <img src="${ad.imageUrl}" 
                   alt="${ad.title || 'Advertisement'}" 
                   style="width: 100%; height: 100%; object-fit: cover; border: none; display: block;" />
            </a>
          </div>
        `;
      } else if (ad.format === 'NATIVE') {
        adHtml = `
          <div style="border: 1px solid #e0e0e0; padding: 15px; border-radius: 8px; background: #fff;">
            <div style="display: flex; align-items: center; gap: 10px;">
              ${ad.imageUrl ? `<img src="${ad.imageUrl}" style="width: 60px; height: 60px; border-radius: 4px; object-fit: cover;" />` : ''}
              <div style="flex: 1;">
                <h4 style="margin: 0 0 5px 0; font-size: 16px; color: #333;">${ad.title}</h4>
                ${ad.description ? `<p style="margin: 0; font-size: 14px; color: #666;">${ad.description}</p>` : ''}
                <a href="${ad.clickUrl}" target="_blank" rel="noopener" 
                   onclick="AdNetwork.trackClick('${tracking.clickUrl}')"
                   style="color: #007cba; text-decoration: none; font-size: 14px;">Learn More</a>
              </div>
            </div>
          </div>
        `;
      } else {
        // Fallback for other formats
        adHtml = `
          <div style="width: ${ad.width}px; height: ${ad.height}px; border: 1px solid #ddd; display: flex; align-items: center; justify-content: center; background: #f9f9f9;">
            <a href="${ad.clickUrl}" target="_blank" rel="noopener" onclick="AdNetwork.trackClick('${tracking.clickUrl}')" style="text-decoration: none; color: #333;">
              <div style="text-align: center; padding: 10px;">
                <div style="font-weight: bold; margin-bottom: 5px;">${ad.title}</div>
                ${ad.description ? `<div style="font-size: 12px;">${ad.description}</div>` : ''}
              </div>
            </a>
          </div>
        `;
      }

      container.innerHTML = adHtml;

      // Track impression
      this.trackImpression(tracking.impressionUrl);

      this.log('Ad rendered successfully');
    }

    /**
     * Render fallback content
     */
    renderFallback(container, message) {
      // Show debug info in fallback too
      container.innerHTML = `
        <div style="width: 100%; height: 100%; border: 1px solid #ddd; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #f9f9f9; color: #666; font-size: 11px; padding: 5px; text-align: center;">
          <div><strong>Status:</strong> ${message}</div>
          ${this.debug ? `<div><strong>API Key:</strong> ${this.apiKey ? this.apiKey.substring(0, 10) + '...' : 'Missing'}</div>` : ''}
          ${this.debug ? `<div><strong>Initialized:</strong> ${this.initialized}</div>` : ''}
        </div>
      `;
      this.log('Fallback rendered:', message);
    }

    /**
     * Render error content
     */
    renderError(container, error) {
      // Always show debug info for troubleshooting
      container.innerHTML = `
        <div style="width: 100%; height: 100%; border: 1px solid #ff0000; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #ffe6e6; color: #cc0000; font-size: 11px; padding: 5px; text-align: center;">
          <div><strong>Error:</strong> ${error}</div>
          <div><strong>API Key:</strong> ${this.apiKey ? this.apiKey.substring(0, 10) + '...' : 'Missing'}</div>
          <div><strong>Initialized:</strong> ${this.initialized}</div>
        </div>
      `;
      this.log('Error rendered:', error);
      // Also alert for WordPress debugging
      if (typeof window.wp !== 'undefined') {
        console.error('[AdNetwork WordPress Debug]', error, {
          apiKey: this.apiKey,
          initialized: this.initialized,
          url: window.location.href
        });
      }
    }

    /**
     * Track impression
     */
    trackImpression(impressionUrl) {
      if (impressionUrl) {
        const img = new Image();
        img.src = impressionUrl;
        this.log('Impression tracked:', impressionUrl);
      }
    }

    /**
     * Track click
     */
    trackClick(clickUrl) {
      if (clickUrl) {
        fetch(clickUrl, { method: 'POST' }).catch(() => { });
        this.log('Click tracked:', clickUrl);
      }
    }

    /**
     * Debug logging
     */
    log(...args) {
      if (this.debug) {
        const timestamp = new Date().toLocaleTimeString();
        console.log(`[${timestamp}] [AdNetwork SDK]`, ...args);
      }
    }

    /**
     * Get SDK version
     */
    getVersion() {
      return SDK_VERSION;
    }
  }

  // Create global instance
  window.AdNetwork = new AdNetworkSDK();

  // Auto-initialize if config is provided
  function tryAutoInit() {
    if (window.AdNetworkConfig && !window.AdNetwork.initialized) {
      window.AdNetwork.init(window.AdNetworkConfig);
    }
  }

  // Try immediate init
  tryAutoInit();

  // Try on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryAutoInit);
  } else {
    setTimeout(tryAutoInit, 100);
  }

  // Add ready check function
  window.AdNetwork.whenReady = function (callback) {
    if (this.initialized) {
      callback();
    } else {
      setTimeout(() => this.whenReady(callback), 100);
    }
  };

  // WordPress compatibility - ensure SDK is ready
  window.AdNetwork.loadAdWhenReady = function (containerId, adConfig) {
    const attemptLoad = () => {
      // Try to auto-init if config exists but not initialized
      if (!this.initialized && window.AdNetworkConfig) {
        this.init(window.AdNetworkConfig);
      }

      if (this.initialized) {
        this.loadAd(containerId, adConfig);
      } else {
        console.log('[AdNetwork] Waiting for initialization...', {
          initialized: this.initialized,
          hasConfig: !!window.AdNetworkConfig,
          apiKey: this.apiKey
        });
        setTimeout(attemptLoad, 200);
      }
    };
    attemptLoad();
  };

  // Prevent multiple initializations
  let initPromise = null;
  const originalInit = window.AdNetwork.init;
  window.AdNetwork.init = function (config) {
    if (initPromise) return initPromise;
    if (this.initialized) return Promise.resolve(true);

    initPromise = originalInit.call(this, config);
    return initPromise;
  };

  // Add test function for debugging
  window.AdNetwork.testAd = function () {
    if (!this.initialized) {
      console.log('SDK not initialized');
      return;
    }

    // Create test container
    const testContainer = document.createElement('div');
    testContainer.id = 'test-ad-container';
    testContainer.style.cssText = 'width: 728px; height: 90px; border: 2px solid red; margin: 20px; background: yellow;';
    testContainer.innerHTML = 'Testing ad load...';
    document.body.appendChild(testContainer);

    // Load test ad
    this.loadAd('test-ad-container', {
      adSpaceId: '68d8d8f552b33f4f7cea42d8',
      format: 'BANNER',
      width: 728,
      height: 90,
      position: 'test'
    });
  };

})(window);