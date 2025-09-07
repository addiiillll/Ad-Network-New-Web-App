<?php
/**
 * Plugin Name: Ad Network Integration
 * Plugin URI: https://github.com/adilqureshi/adnetwork-integration
 * Description: Easily integrate Ad Network ads into your WordPress site with a simple shortcode. Monetize your content with targeted advertising.
 * Version: 1.0.0
 * Author: Mohd Adil Haroon Qureshi
 * Author URI: https://adil-qureshi.vercel.app/
 * License: GPL v2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: adnetwork-integration
 * Requires at least: 5.0
 * Tested up to: 6.8
 * Requires PHP: 7.4
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

// Define plugin constants
define('ADNETWORK_VERSION', '1.0.0');
define('ADNETWORK_PLUGIN_URL', plugin_dir_url(__FILE__));
define('ADNETWORK_PLUGIN_PATH', plugin_dir_path(__FILE__));

class AdNetworkPlugin {
    
    public function __construct() {
        add_action('wp_enqueue_scripts', array($this, 'enqueue_scripts'));
        add_action('admin_menu', array($this, 'admin_menu'));
        add_shortcode('adnetwork', array($this, 'shortcode_handler'));
    }
    
    public function enqueue_scripts() {
        $api_key = get_option('adnetwork_api_key');
        if (!$api_key) return;
        
        wp_enqueue_script(
            'adnetwork-sdk',
            'https://ad-network-new-web-app.vercel.app/sdk/adnetwork-sdk.js',
            array(),
            ADNETWORK_VERSION,
            true
        );
        
        wp_add_inline_script('adnetwork-sdk', '
            document.addEventListener("DOMContentLoaded", function() {
                if (window.AdNetwork && window.AdNetwork.init) {
                    window.AdNetwork.init({
                        apiKey: "' . esc_js($api_key) . '",
                        debug: false
                    }).then(function(success) {
                        if (success) {
                            console.log("[AdNetwork] WordPress plugin initialized successfully");
                        } else {
                            console.error("[AdNetwork] WordPress plugin initialization failed");
                        }
                    }).catch(function(error) {
                        console.error("[AdNetwork] WordPress plugin error:", error);
                    });
                } else {
                    console.error("[AdNetwork] SDK not loaded properly");
                }
            });
        ');
    }
    
    public function admin_menu() {
        add_menu_page(
            'Ad Network',
            'Ad Network',
            'manage_options',
            'adnetwork',
            array($this, 'admin_page'),
            'dashicons-money-alt'
        );
    }
    
    public function admin_page() {
        if (isset($_POST['submit']) && isset($_POST['adnetwork_nonce']) && wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['adnetwork_nonce'])), 'adnetwork_save_settings')) {
            if (isset($_POST['api_key'])) {
                update_option('adnetwork_api_key', sanitize_text_field(wp_unslash($_POST['api_key'])));
                echo '<div class="notice notice-success"><p>' . esc_html__('Settings saved!', 'adnetwork-integration') . '</p></div>';
            }
        }
        
        $api_key = get_option('adnetwork_api_key', '');
        ?>
        <div class="wrap">
            <h1><?php echo esc_html__('Ad Network Settings', 'adnetwork-integration'); ?></h1>
            <form method="post">
                <?php wp_nonce_field('adnetwork_save_settings', 'adnetwork_nonce'); ?>
                <table class="form-table">
                    <tr>
                        <th scope="row"><?php echo esc_html__('API Key', 'adnetwork-integration'); ?></th>
                        <td>
                            <input type="text" name="api_key" value="<?php echo esc_attr($api_key); ?>" class="regular-text" />
                            <p class="description"><?php echo esc_html__('Enter your Ad Network API key from your publisher dashboard.', 'adnetwork-integration'); ?></p>
                        </td>
                    </tr>
                </table>
                <?php submit_button(); ?>
            </form>
            
            <?php if ($api_key): ?>
            <h2><?php echo esc_html__('Usage', 'adnetwork-integration'); ?></h2>
            <p><?php echo esc_html__('Use the shortcode:', 'adnetwork-integration'); ?> <code>[adnetwork id="YOUR_AD_SPACE_ID" width="300" height="250"]</code></p>
            <p><?php echo esc_html__('Available attributes:', 'adnetwork-integration'); ?></p>
            <ul>
                <li><code>id</code> - <?php echo esc_html__('Ad Space ID (required)', 'adnetwork-integration'); ?></li>
                <li><code>width</code> - <?php echo esc_html__('Ad width in pixels (default: 300)', 'adnetwork-integration'); ?></li>
                <li><code>height</code> - <?php echo esc_html__('Ad height in pixels (default: 250)', 'adnetwork-integration'); ?></li>
                <li><code>format</code> - <?php echo esc_html__('Ad format: BANNER, VIDEO, NATIVE (default: BANNER)', 'adnetwork-integration'); ?></li>
            </ul>
            <?php endif; ?>
        </div>
        <?php
    }
    
    public function shortcode_handler($atts) {
        $atts = shortcode_atts(array(
            'id' => '',
            'width' => '300',
            'height' => '250',
            'format' => 'BANNER',
            'position' => 'content'
        ), $atts);
        
        if (empty($atts['id'])) {
            return '<p>' . esc_html__('Error: Ad Space ID is required', 'adnetwork-integration') . '</p>';
        }
        
        $unique_id = 'adspace-' . sanitize_key($atts['id']) . '-' . wp_rand(1000, 9999);
        
        ob_start();
        ?>
        <div id="<?php echo esc_attr($unique_id); ?>" 
             class="adnetwork-container"
             style="width: <?php echo intval($atts['width']); ?>px; height: <?php echo intval($atts['height']); ?>px; border: 1px solid #ddd; display: flex; align-items: center; justify-content: center; background: #f9f9f9;">
            <?php echo esc_html__('Loading ad...', 'adnetwork-integration'); ?>
        </div>
        <script>
        document.addEventListener('DOMContentLoaded', function() {
            // Wait for SDK to be ready
            function loadAd() {
                if (window.AdNetwork && window.AdNetwork.loadAd) {
                    window.AdNetwork.loadAd("<?php echo esc_js($unique_id); ?>", {
                        adSpaceId: "<?php echo esc_js($atts['id']); ?>",
                        format: "<?php echo esc_js($atts['format']); ?>",
                        width: <?php echo intval($atts['width']); ?>,
                        height: <?php echo intval($atts['height']); ?>,
                        position: "<?php echo esc_js($atts['position']); ?>"
                    }).then(function(success) {
                        if (!success) {
                            console.warn("[AdNetwork] Failed to load ad for space: <?php echo esc_js($atts['id']); ?>");
                        }
                    }).catch(function(error) {
                        console.error("[AdNetwork] Ad loading error:", error);
                    });
                } else {
                    // Retry after 500ms if SDK not ready
                    setTimeout(loadAd, 500);
                }
            }
            loadAd();
        });
        </script>
        <?php
        return ob_get_clean();
    }
}

new AdNetworkPlugin();