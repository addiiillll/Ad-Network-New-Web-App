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
        } else if (adData.fallback) {
          this.renderAd(container, {
            ad: adData.fallback,
            tracking: this.normalizeTracking(adData.fallback.tracking || adData.tracking || {})
          });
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
        countryId: '',
        stateId: '',
        cityId: '',
        pincode: ''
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
      const { ad } = adData;
      const tracking = this.normalizeTracking(adData.tracking || {});
      const width = this.safeNumber(ad.width, 300);
      const height = this.safeNumber(ad.height, 250);
      const clickHref = this.buildTrackedClickUrl(tracking.clickUrl, ad.clickUrl);

      this.clearContainer(container);

      if (ad.format === 'BANNER' && ad.imageUrl) {
        const wrapper = this.createElement('div', {
          ...this.adBoxStyles(width, height),
          position: 'relative',
          overflow: 'hidden'
        });
        const link = this.createAdLink(clickHref);
        const image = this.createElement('img', {
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          border: 'none',
          display: 'block'
        });
        image.alt = ad.title || ad.altText || 'Advertisement';
        this.setSafeUrl(image, 'src', ad.imageUrl);
        link.appendChild(image);
        wrapper.appendChild(link);
        container.appendChild(wrapper);
      } else if (ad.format === 'NATIVE') {
        const wrapper = this.createElement('div', {
          border: '1px solid #e0e0e0',
          padding: '15px',
          borderRadius: '8px',
          background: '#fff'
        });
        const row = this.createElement('div', {
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        });

        if (ad.imageUrl) {
          const image = this.createElement('img', {
            width: '60px',
            height: '60px',
            borderRadius: '4px',
            objectFit: 'cover'
          });
          image.alt = ad.title || ad.altText || 'Advertisement';
          this.setSafeUrl(image, 'src', ad.imageUrl);
          row.appendChild(image);
        }

        const content = this.createElement('div', { flex: '1' });
        const title = this.createElement('h4', {
          margin: '0 0 5px 0',
          fontSize: '16px',
          color: '#333'
        });
        title.textContent = ad.title || 'Advertisement';
        content.appendChild(title);

        if (ad.description) {
          const description = this.createElement('p', {
            margin: '0',
            fontSize: '14px',
            color: '#666'
          });
          description.textContent = ad.description;
          content.appendChild(description);
        }

        const link = this.createAdLink(clickHref, {
          color: '#007cba',
          textDecoration: 'none',
          fontSize: '14px'
        });
        link.textContent = 'Learn More';
        content.appendChild(link);
        row.appendChild(content);
        wrapper.appendChild(row);
        container.appendChild(wrapper);
      } else {
        const wrapper = this.createElement('div', {
          ...this.adBoxStyles(width, height),
          boxSizing: 'border-box',
          border: '1px solid #ddd',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f9f9f9'
        });
        const link = this.createAdLink(clickHref, {
          textDecoration: 'none',
          color: '#333'
        });
        const content = this.createElement('div', {
          textAlign: 'center',
          padding: '10px'
        });
        const title = this.createElement('div', {
          fontWeight: 'bold',
          marginBottom: '5px'
        });
        title.textContent = ad.title || 'Advertisement';
        content.appendChild(title);

        if (ad.description) {
          const description = this.createElement('div', { fontSize: '12px' });
          description.textContent = ad.description;
          content.appendChild(description);
        }

        link.appendChild(content);
        wrapper.appendChild(link);
        container.appendChild(wrapper);
      }

      // Track impression
      this.trackImpression(tracking.impressionUrl);

      this.log('Ad rendered successfully');
    }

    /**
     * Render fallback content
     */
    renderFallback(container, message) {
      this.clearContainer(container);
      const wrapper = this.createElement('div', {
        width: '100%',
        height: '100%',
        border: '1px solid #ddd',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f9f9f9',
        color: '#666',
        fontSize: '11px',
        padding: '5px',
        textAlign: 'center'
      });
      wrapper.appendChild(this.createTextRow('Status: ', message));
      if (this.debug) {
        wrapper.appendChild(this.createTextRow('API Key: ', this.apiKey ? this.apiKey.substring(0, 10) + '...' : 'Missing'));
        wrapper.appendChild(this.createTextRow('Initialized: ', String(this.initialized)));
      }
      container.appendChild(wrapper);
      this.log('Fallback rendered:', message);
    }

    /**
     * Render error content
     */
    renderError(container, error) {
      this.clearContainer(container);
      const wrapper = this.createElement('div', {
        width: '100%',
        height: '100%',
        border: '1px solid #ff0000',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#ffe6e6',
        color: '#cc0000',
        fontSize: '11px',
        padding: '5px',
        textAlign: 'center'
      });
      wrapper.appendChild(this.createTextRow('Error: ', error));
      wrapper.appendChild(this.createTextRow('API Key: ', this.apiKey ? this.apiKey.substring(0, 10) + '...' : 'Missing'));
      wrapper.appendChild(this.createTextRow('Initialized: ', String(this.initialized)));
      container.appendChild(wrapper);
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
        if (navigator.sendBeacon) {
          navigator.sendBeacon(clickUrl);
        } else {
          fetch(clickUrl, { method: 'POST', keepalive: true }).catch(() => { });
        }
        this.log('Click tracked:', clickUrl);
      }
    }

    normalizeTracking(tracking) {
      return {
        impressionUrl: tracking.impressionUrl || tracking.impression || '',
        clickUrl: tracking.clickUrl || tracking.click || '',
        conversionUrl: tracking.conversionUrl || tracking.conversion || ''
      };
    }

    buildTrackedClickUrl(trackingUrl, destinationUrl) {
      const safeDestination = this.safeUrl(destinationUrl);
      if (!trackingUrl) {
        return safeDestination || '#';
      }

      try {
        const url = new URL(trackingUrl, API_BASE_URL);
        return url.toString();
      } catch (error) {
        return safeDestination || '#';
      }
    }

    /**
     * Full ad size where it fits, scaled down in the same shape where it does not
     */
    adBoxStyles(width, height) {
      return {
        width: `${width}px`,
        maxWidth: '100%',
        aspectRatio: `${width} / ${height}`
      };
    }

    createAdLink(href, styles = {}) {
      const link = this.createElement('a', styles);
      link.href = href || '#';
      link.target = '_blank';
      link.rel = 'noopener noreferrer sponsored';
      return link;
    }

    createElement(tagName, styles = {}) {
      const element = document.createElement(tagName);
      Object.assign(element.style, styles);
      return element;
    }

    createTextRow(label, value) {
      const row = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = label;
      row.appendChild(strong);
      row.appendChild(document.createTextNode(value || ''));
      return row;
    }

    clearContainer(container) {
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
    }

    safeNumber(value, fallback) {
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
    }

    safeUrl(value) {
      if (!value || typeof value !== 'string') return '';
      try {
        const url = new URL(value, API_BASE_URL);
        if (url.protocol === 'http:' || url.protocol === 'https:') {
          return url.toString();
        }
      } catch (error) {
        return '';
      }
      return '';
    }

    setSafeUrl(element, attribute, value) {
      const safeValue = this.safeUrl(value);
      if (safeValue) {
        element.setAttribute(attribute, safeValue);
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
