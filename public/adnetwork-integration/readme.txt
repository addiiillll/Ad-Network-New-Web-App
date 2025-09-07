=== Ad Network Integration ===
Contributors: adilqureshi
Tags: ads, advertising, monetization, ad network, revenue
Requires at least: 5.0
Tested up to: 6.8
Stable tag: 1.0.0
Requires PHP: 7.4
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Easily integrate Ad Network ads into your WordPress site with a simple shortcode. Monetize your content with targeted advertising.

== Description ==

The Ad Network Integration plugin allows publishers to easily integrate ads from Ad Network into their WordPress websites. Simply enter your API key and start displaying ads using shortcodes.

**Features:**
* Simple shortcode integration: `[adnetwork id="space-id"]`
* Customizable ad dimensions
* Multiple ad formats support (Banner, Video, Native)
* Secure API key management
* Clean, lightweight code
* No external dependencies

**How it works:**
1. Install and activate the plugin
2. Get your API key from your Ad Network publisher dashboard
3. Enter the API key in the plugin settings
4. Use the shortcode to display ads anywhere on your site

== Installation ==

1. Upload the plugin files to the `/wp-content/plugins/ad-network-integration/` directory, or install the plugin through the WordPress plugins screen directly.
2. Activate the plugin through the 'Plugins' screen in WordPress.
3. Go to **Ad Network** in the admin sidebar.
4. Enter your API key from your Ad Network publisher dashboard.
5. Use the shortcode `[adnetwork id="YOUR_AD_SPACE_ID"]` in posts, pages, or widgets.

== Frequently Asked Questions ==

= How do I get an API key? =

You need to sign up as a publisher on the Ad Network platform and create ad spaces. Your API key will be available in your publisher dashboard.

= What ad formats are supported? =

The plugin supports Banner, Video, Native, and Popup ad formats. You can specify the format using the shortcode attributes.

= Can I customize the ad dimensions? =

Yes, you can specify custom width and height using shortcode attributes:
`[adnetwork id="space-id" width="728" height="90"]`

= Is the plugin free? =

Yes, the plugin is completely free. You only need a publisher account with Ad Network to start earning revenue.

= Does this plugin slow down my website? =

No, the plugin is lightweight and loads ads asynchronously to ensure optimal page performance.

== Screenshots ==

1. Plugin settings page where you enter your API key
2. Example of ad displayed using shortcode
3. Shortcode usage in post editor

== Changelog ==

= 1.0.0 =
* Initial release
* SDK integration with async loading
* Enhanced error handling and debugging
* CORS compatibility
* Retry mechanism for SDK loading
* Basic shortcode functionality
* Admin settings page
* API key management
* Support for multiple ad formats

== Upgrade Notice ==

= 1.0.0 =
Initial release of Ad Network Integration plugin.