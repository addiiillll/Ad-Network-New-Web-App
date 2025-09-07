/**
 * Ad Network SDK
 * JavaScript SDK for publishers to integrate ads into their websites
 * Version: 1.0.0
 */

(function(window, document) {
  'use strict';

  const SDK_VERSION = '1.0.0';
  const DEFAULT_API_URL = 'https://ad-network-new-web-app.vercel.app/api';
  
  window.AdNetwork = window.AdNetwork || {};

  class AdNetworkSDK {
    constructor() {
      this.config = {
        apiUrl: DEFAULT_API_URL,
        apiKey: null,
        autoRefresh: false,
        refreshInterval: 30000,
        debug: false,
      };
      this.adSpaces = new Map();
      this.refreshTimers = new Map();
    }

    async init(options = {}) {
      this.config = { ...this.config, ...options };
      
      if (!this.config.apiKey) {
        this.log('error', 'API key is required');
        return false;
      }

      this.log('info', `AdNetwork SDK v${SDK_VERSION} initialized`);
      
      if (options.container) {
        this.loadAd(options.container, options);
      }

      return true;
    }

    async loadAd(container, options = {}) {
      try {
        this.log('info', `Starting ad load for container: ${container}`);
        
        const element = this.getElement(container);
        if (!element) {
          this.log('error', `Container not found: ${container}`);
          return false;
        }

        const adConfig = this.getAdConfig(element, options);
        this.log('info', `Ad config: ${JSON.stringify(adConfig)}`);
        
        if (!adConfig.adSpaceId) {
          this.log('error', 'Ad space ID is required');
          return false;
        }

        this.showLoading(element);
        this.log('info', 'Requesting ad from server...');

        const adData = await this.requestAd(adConfig);
        this.log('info', `Ad response: ${JSON.stringify(adData)}`);
        
        if (adData && adData.success && adData.ad) {
          this.log('info', 'Rendering ad...');
          this.renderAd(element, adData);
          
          this.adSpaces.set(element.id || this.generateId(), {
            element,
            config: adConfig,
            data: adData,
          });

          if (this.config.autoRefresh) {
            this.setupAutoRefresh(element, adConfig);
          }

          this.log('info', `Ad loaded successfully for space: ${adConfig.adSpaceId}`);
          return true;
        } else {
          this.log('warn', `No ad available: ${adData?.error || 'Unknown reason'}`);
          this.showFallback(element, adData);
          return false;
        }
      } catch (error) {
        this.log('error', `Failed to load ad: ${error.message}`);
        this.log('error', `Error stack: ${error.stack}`);
        const errorElement = this.getElement(container);
        if (errorElement) {
          this.showError(errorElement);
        }
        return false;
      }
    }

    async requestAd(adConfig) {
      const requestData = {
        adSpaceId: adConfig.adSpaceId,
        apiKey: this.config.apiKey,
        format: adConfig.format,
        width: adConfig.width,
        height: adConfig.height,
        position: adConfig.position,
        userAgent: navigator.userAgent,
        referrer: document.referrer,
      };

      this.log('info', `Request URL: ${this.config.apiUrl}/ads/request`);
      this.log('info', `Request data: ${JSON.stringify(requestData)}`);

      const response = await fetch(`${this.config.apiUrl}/ads/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      this.log('info', `Response status: ${response.status} ${response.statusText}`);

      if (!response.ok) {
        const errorText = await response.text();
        this.log('error', `Response error: ${errorText}`);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const responseData = await response.json();
      this.log('info', `Response data: ${JSON.stringify(responseData)}`);
      return responseData;
    }

    renderAd(element, adData) {
      const { ad, tracking } = adData;
      
      const adContainer = document.createElement('div');
      adContainer.className = 'adnetwork-ad';
      adContainer.style.cssText = `
        width: ${ad.width}px;
        height: ${ad.height}px;
        position: relative;
        overflow: hidden;
        border: 1px solid #e0e0e0;
        border-radius: 4px;
      `;

      let adContent;
      
      if (ad.format === 'VIDEO' && ad.videoUrl) {
        adContent = this.createVideoAd(ad, tracking);
      } else if (ad.imageUrl) {
        adContent = this.createImageAd(ad, tracking);
      } else {
        adContent = this.createTextAd(ad, tracking);
      }

      // Add close button
      const closeButton = document.createElement('button');
      closeButton.innerHTML = '×';
      closeButton.style.cssText = `
        position: absolute;
        top: 2px;
        right: 2px;
        width: 20px;
        height: 20px;
        background: rgba(0,0,0,0.7);
        color: white;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        font-size: 14px;
        line-height: 1;
        z-index: 1000;
      `;
      
      closeButton.addEventListener('click', (e) => {
        e.stopPropagation();
        element.style.display = 'none';
      });

      adContainer.appendChild(adContent);
      adContainer.appendChild(closeButton);
      
      element.innerHTML = '';
      element.appendChild(adContainer);

      this.trackImpression(tracking.impressionUrl);

      if (this.config.onAdLoaded) {
        this.config.onAdLoaded(ad);
      }
    }

    createImageAd(ad, tracking) {
      const link = document.createElement('a');
      link.href = '#';
      link.style.cssText = 'display: block; text-decoration: none; color: inherit;';
      
      const img = document.createElement('img');
      img.src = ad.imageUrl;
      img.alt = ad.title;
      img.style.cssText = `
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      `;

      link.addEventListener('click', (e) => {
        e.preventDefault();
        this.trackClick(tracking.clickUrl, ad.clickUrl);
      });

      link.appendChild(img);
      return link;
    }

    createVideoAd(ad, tracking) {
      const video = document.createElement('video');
      video.src = ad.videoUrl;
      video.controls = true;
      video.style.cssText = `
        width: 100%;
        height: 100%;
        object-fit: cover;
      `;

      video.addEventListener('click', () => {
        this.trackClick(tracking.clickUrl, ad.clickUrl);
      });

      return video;
    }

    createTextAd(ad, tracking) {
      const link = document.createElement('a');
      link.href = '#';
      link.style.cssText = `
        display: block;
        padding: 16px;
        text-decoration: none;
        color: #333;
        background: #f9f9f9;
        height: 100%;
        box-sizing: border-box;
      `;

      const title = document.createElement('h3');
      title.textContent = ad.title;
      title.style.cssText = 'margin: 0 0 8px 0; font-size: 16px; font-weight: bold;';

      const description = document.createElement('p');
      description.textContent = ad.description || '';
      description.style.cssText = 'margin: 0; font-size: 14px; color: #666;';

      link.addEventListener('click', (e) => {
        e.preventDefault();
        this.trackClick(tracking.clickUrl, ad.clickUrl);
      });

      link.appendChild(title);
      if (ad.description) {
        link.appendChild(description);
      }

      return link;
    }

    trackImpression(impressionUrl) {
      const img = new Image();
      img.src = impressionUrl;
      this.log('debug', `Impression tracked: ${impressionUrl}`);
    }

    trackClick(clickUrl, destinationUrl) {
      fetch(clickUrl, { method: 'POST' }).catch(() => {
        const img = new Image();
        img.src = clickUrl;
      });

      if (this.config.onAdClicked) {
        this.config.onAdClicked({ clickUrl, destinationUrl });
      }

      setTimeout(() => {
        window.open(destinationUrl, '_blank');
      }, 100);

      this.log('debug', `Click tracked: ${clickUrl}`);
    }

    getAdConfig(element, options) {
      return {
        adSpaceId: options.adSpaceId || element.dataset.adSpaceId,
        format: options.format || element.dataset.format || 'BANNER',
        width: parseInt(options.width || element.dataset.width || element.offsetWidth || 300),
        height: parseInt(options.height || element.dataset.height || element.offsetHeight || 250),
        position: options.position || element.dataset.position || 'content',
      };
    }

    getElement(container) {
      if (typeof container === 'string') {
        return document.getElementById(container);
      }
      return container;
    }

    showLoading(element) {
      element.innerHTML = `
        <div style="
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          min-height: 100px;
          background: #f5f5f5;
          border: 1px solid #e0e0e0;
          border-radius: 4px;
          color: #666;
          font-family: Arial, sans-serif;
        ">
          Loading ad...
        </div>
      `;
    }

    showFallback(element, adData) {
      element.innerHTML = `
        <div style="
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          min-height: 100px;
          background: #f9f9f9;
          border: 1px solid #e0e0e0;
          border-radius: 4px;
          color: #999;
          font-family: Arial, sans-serif;
        ">
          No ads available
        </div>
      `;
    }

    showError(element) {
      if (!element) return;
      element.innerHTML = `
        <div style="
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          min-height: 100px;
          background: #fff5f5;
          border: 1px solid #fed7d7;
          border-radius: 4px;
          color: #c53030;
          font-family: Arial, sans-serif;
        ">
          Ad loading failed
        </div>
      `;
    }

    generateId() {
      return 'ad_' + Math.random().toString(36).substr(2, 9);
    }

    setupAutoRefresh(element, adConfig) {
      const id = element.id || this.generateId();
      
      if (this.refreshTimers.has(id)) {
        clearInterval(this.refreshTimers.get(id));
      }

      const timer = setInterval(() => {
        this.loadAd(element, adConfig);
      }, this.config.refreshInterval);

      this.refreshTimers.set(id, timer);
    }

    log(level, message) {
      if (this.config.debug || level === 'error') {
        const timestamp = new Date().toLocaleTimeString();
        console[level](`[${timestamp}] [AdNetwork SDK] ${message}`);
      }
    }
  }

  // Create global instance
  const globalSDK = new AdNetworkSDK();
  
  // Expose both class and instance methods
  window.AdNetwork = {
    SDK: AdNetworkSDK,
    init: (options) => globalSDK.init(options),
    loadAd: (container, options) => globalSDK.loadAd(container, options),
    instance: globalSDK
  };

  if (window.AdNetworkConfig) {
    globalSDK.init(window.AdNetworkConfig);
  }

})(window, document);