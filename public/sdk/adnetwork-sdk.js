/**
 * Ad Network SDK
 * JavaScript SDK for publishers to integrate ads into their websites
 * Version: 1.0.0
 */

(function(window, document) {
  'use strict';

  // SDK Configuration
  const SDK_VERSION = '1.0.0';
  const DEFAULT_API_URL = 'http://localhost:3000/api';
  
  // Global AdNetwork object
  window.AdNetwork = window.AdNetwork || {};

  /**
   * Main AdNetwork class
   */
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

    /**
     * Initialize the SDK with configuration
     * @param {Object} options - Configuration options
     */
    async init(options = {}) {
      this.config = { ...this.config, ...options };
      
      if (!this.config.apiKey) {
        this.log('error', 'API key is required');
        return false;
      }

      // Load secure configuration
      try {
        await this.loadSecureConfig();
      } catch (error) {
        this.log('error', `Failed to load config: ${error.message}`);
        return false;
      }

      this.log('info', `AdNetwork SDK v${SDK_VERSION} initialized`);
      
      if (options.container) {
        this.loadAd(options.container, options);
      }

      return true;
    }

    async loadSecureConfig() {
      const response = await fetch(`${this.config.apiUrl}/publisher/secure-config?apiKey=${this.config.apiKey}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Config failed');
      }

      this.config = {
        ...this.config,
        ...data.config,
        apiUrl: (data.config.apiUrl || 'https://ad-network-new-web-app.vercel.app') + '/api'
      };
    }

    /**
     * Load an ad into a container
     * @param {string|HTMLElement} container - Container element or ID
     * @param {Object} options - Ad options
     */
    async loadAd(container, options = {}) {
      try {
        const element = this.getElement(container);
        if (!element) {
          this.log('error', `Container not found: ${container}`);
          return false;
        }

        // Get ad space configuration from element attributes or options
        const adConfig = this.getAdConfig(element, options);
        
        if (!adConfig.adSpaceId) {
          this.log('error', 'Ad space ID is required');
          return false;
        }

        // Show loading state
        this.showLoading(element);

        // Request ad from server
        const adData = await this.requestAd(adConfig);
        
        if (adData && adData.success && adData.ad) {
          // Render the ad
          this.renderAd(element, adData);
          
          // Store ad space for refresh functionality
          this.adSpaces.set(element.id || this.generateId(), {
            element,
            config: adConfig,
            data: adData,
          });

          // Set up auto-refresh if enabled
          if (this.config.autoRefresh) {
            this.setupAutoRefresh(element, adConfig);
          }

          this.log('info', `Ad loaded successfully for space: ${adConfig.adSpaceId}`);
          return true;
        } else {
          // Show fallback or empty state
          this.showFallback(element, adData);
          return false;
        }
      } catch (error) {
        this.log('error', `Failed to load ad: ${error.message}`);
        this.showError(element || document.getElementById(container));
        return false;
      }
    }

    /**
     * Request ad from server
     * @param {Object} adConfig - Ad configuration
     */
    async requestAd(adConfig) {
      const timestamp = Date.now();
      const requestPayload = {
        adSpaceId: adConfig.adSpaceId,
        format: adConfig.format,
        width: adConfig.width,
        height: adConfig.height
      };

      // Generate signature (requires API secret from server)
      const signature = await this.generateSignature(timestamp, requestPayload);

      const requestData = {
        adSpaceId: adConfig.adSpaceId,
        apiKey: this.config.apiKey,
        timestamp,
        signature,
        format: adConfig.format,
        width: adConfig.width,
        height: adConfig.height,
        position: adConfig.position,
        userAgent: navigator.userAgent,
        referrer: document.referrer,
      };

      const response = await fetch(`${this.config.apiUrl}/ads/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    }

    /**
     * Generate signature for API request
     * @param {number} timestamp - Request timestamp
     * @param {Object} requestData - Request payload
     */
    async generateSignature(timestamp, requestData) {
      if (!this.config.apiSecret) {
        // For now, return empty signature if no secret provided
        // In production, you'd fetch this securely from your server
        return '';
      }

      const payload = `${this.config.apiKey}:${timestamp}:${JSON.stringify(requestData)}`;
      
      // Use Web Crypto API for HMAC-SHA256
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(this.config.apiSecret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      );
      
      const signature = await crypto.subtle.sign(
        'HMAC',
        key,
        encoder.encode(payload)
      );
      
      return Array.from(new Uint8Array(signature))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    }

    /**
     * Render ad in container
     * @param {HTMLElement} element - Container element
     * @param {Object} adData - Ad data from server
     */
    renderAd(element, adData) {
      const { ad, tracking } = adData;
      
      // Create ad container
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

      // Create ad content based on format
      let adContent;
      
      if (ad.format === 'VIDEO' && ad.videoUrl) {
        adContent = this.createVideoAd(ad, tracking);
      } else if (ad.imageUrl) {
        adContent = this.createImageAd(ad, tracking);
      } else {
        adContent = this.createTextAd(ad, tracking);
      }

      adContainer.appendChild(adContent);
      
      // Clear container and add ad
      element.innerHTML = '';
      element.appendChild(adContainer);

      // Track impression
      this.trackImpression(tracking.impressionUrl);

      // Fire callback if provided
      if (this.config.onAdLoaded) {
        this.config.onAdLoaded(ad);
      }
    }

    /**
     * Create image-based ad
     * @param {Object} ad - Ad data
     * @param {Object} tracking - Tracking URLs
     */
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

      // Add click tracking
      link.addEventListener('click', (e) => {
        e.preventDefault();
        this.trackClick(tracking.clickUrl, ad.clickUrl);
      });

      link.appendChild(img);
      return link;
    }

    /**
     * Create video-based ad
     * @param {Object} ad - Ad data
     * @param {Object} tracking - Tracking URLs
     */
    createVideoAd(ad, tracking) {
      const video = document.createElement('video');
      video.src = ad.videoUrl;
      video.controls = true;
      video.style.cssText = `
        width: 100%;
        height: 100%;
        object-fit: cover;
      `;

      // Add click tracking
      video.addEventListener('click', () => {
        this.trackClick(tracking.clickUrl, ad.clickUrl);
      });

      return video;
    }

    /**
     * Create text-based ad
     * @param {Object} ad - Ad data
     * @param {Object} tracking - Tracking URLs
     */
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

      // Add click tracking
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

    /**
     * Track impression
     * @param {string} impressionUrl - Impression tracking URL
     */
    trackImpression(impressionUrl) {
      const img = new Image();
      img.src = impressionUrl;
      this.log('debug', `Impression tracked: ${impressionUrl}`);
    }

    /**
     * Track click and redirect
     * @param {string} clickUrl - Click tracking URL
     * @param {string} destinationUrl - Final destination URL
     */
    trackClick(clickUrl, destinationUrl) {
      // Track click
      fetch(clickUrl, { method: 'POST' }).catch(() => {
        // Fallback: use image pixel for tracking
        const img = new Image();
        img.src = clickUrl;
      });

      // Fire callback if provided
      if (this.config.onAdClicked) {
        this.config.onAdClicked({ clickUrl, destinationUrl });
      }

      // Redirect to destination
      setTimeout(() => {
        window.open(destinationUrl, '_blank');
      }, 100);

      this.log('debug', `Click tracked: ${clickUrl}`);
    }

    /**
     * Get ad configuration from element and options
     * @param {HTMLElement} element - Container element
     * @param {Object} options - Options object
     */
    getAdConfig(element, options) {
      return {
        adSpaceId: options.adSpaceId || element.dataset.adSpaceId,
        format: options.format || element.dataset.format || 'BANNER',
        width: parseInt(options.width || element.dataset.width || element.offsetWidth || 300),
        height: parseInt(options.height || element.dataset.height || element.offsetHeight || 250),
        position: options.position || element.dataset.position || 'unknown',
      };
    }

    /**
     * Get element by ID or return element if already an element
     * @param {string|HTMLElement} container - Container identifier
     */
    getElement(container) {
      if (typeof container === 'string') {
        return document.getElementById(container);
      }
      return container instanceof HTMLElement ? container : null;
    }

    /**
     * Show loading state
     * @param {HTMLElement} element - Container element
     */
    showLoading(element) {
      element.innerHTML = `
        <div style="
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          background: #f5f5f5;
          color: #666;
          font-family: Arial, sans-serif;
          font-size: 14px;
        ">
          Loading ad...
        </div>
      `;
    }

    /**
     * Show fallback content
     * @param {HTMLElement} element - Container element
     * @param {Object} adData - Response data
     */
    showFallback(element, adData) {
      if (adData && adData.fallback) {
        this.renderAd(element, { ad: adData.fallback, tracking: adData.fallback.tracking });
      } else {
        element.innerHTML = `
          <div style="
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100%;
            background: #f9f9f9;
            color: #999;
            font-family: Arial, sans-serif;
            font-size: 12px;
            border: 1px dashed #ddd;
          ">
            Advertisement
          </div>
        `;
      }
    }

    /**
     * Show error state
     * @param {HTMLElement} element - Container element
     */
    showError(element) {
      element.innerHTML = `
        <div style="
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          background: #fff5f5;
          color: #e53e3e;
          font-family: Arial, sans-serif;
          font-size: 12px;
          border: 1px solid #fed7d7;
        ">
          Failed to load ad
        </div>
      `;
    }

    /**
     * Set up auto-refresh for an ad space
     * @param {HTMLElement} element - Container element
     * @param {Object} adConfig - Ad configuration
     */
    setupAutoRefresh(element, adConfig) {
      const elementId = element.id || this.generateId();
      
      // Clear existing timer
      if (this.refreshTimers.has(elementId)) {
        clearInterval(this.refreshTimers.get(elementId));
      }

      // Set up new timer
      const timer = setInterval(() => {
        this.loadAd(element, adConfig);
      }, this.config.refreshInterval);

      this.refreshTimers.set(elementId, timer);
    }

    /**
     * Generate unique ID
     */
    generateId() {
      return 'adnetwork-' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Log messages based on debug level
     * @param {string} level - Log level
     * @param {string} message - Log message
     */
    log(level, message) {
      if (this.config.debug || level === 'error') {
        console[level](`[AdNetwork SDK] ${message}`);
      }
    }

    /**
     * Refresh all ad spaces
     */
    refreshAll() {
      this.adSpaces.forEach((adSpace, id) => {
        this.loadAd(adSpace.element, adSpace.config);
      });
    }

    /**
     * Destroy SDK and clean up
     */
    destroy() {
      // Clear all refresh timers
      this.refreshTimers.forEach(timer => clearInterval(timer));
      this.refreshTimers.clear();
      
      // Clear ad spaces
      this.adSpaces.clear();
      
      this.log('info', 'AdNetwork SDK destroyed');
    }
  }

  // Create global instance
  const sdk = new AdNetworkSDK();

  // Expose public API
  window.AdNetwork = {
    init: async (options) => await sdk.init(options),
    loadAd: (container, options) => sdk.loadAd(container, options),
    refreshAll: () => sdk.refreshAll(),
    destroy: () => sdk.destroy(),
    version: SDK_VERSION,
  };

  // Auto-initialize if data attributes are found
  document.addEventListener('DOMContentLoaded', () => {
    const autoInitElements = document.querySelectorAll('[data-adnetwork-auto]');
    if (autoInitElements.length > 0) {
      console.log('[AdNetwork SDK] Auto-initialization detected');
    }
  });

})(window, document);
