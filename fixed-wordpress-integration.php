<?php
// FIXED WordPress Integration Code
// Replace your current functions.php code with this:

// Enqueue AdNetwork SDK with proper error handling
function adnetwork_enqueue_scripts() {
    wp_enqueue_script(
        'adnetwork-sdk',
        'https://ad-network-new-web-app.vercel.app/sdk/adnetwork-sdk.js',
        array(),
        '1.0.0',
        true
    );

    // Add initialization with better error handling
    wp_add_inline_script('adnetwork-sdk', '
        document.addEventListener("DOMContentLoaded", function() {
            console.log("[AdNetwork] Initializing SDK...");
            
            if (typeof AdNetwork === "undefined") {
                console.error("[AdNetwork] SDK not loaded!");
                return;
            }
            
            AdNetwork.init({
                apiKey: "' . esc_js('ak_ff72cbbcc00934f920380863a5181bb7f732e8aa8238af943ece939e10b01138') . '",
                debug: true // Enable debug mode to see what\'s happening
            }).then(function(success) {
                if (success) {
                    console.log("[AdNetwork] SDK initialized successfully");
                } else {
                    console.error("[AdNetwork] SDK initialization failed");
                }
            }).catch(function(error) {
                console.error("[AdNetwork] SDK error:", error);
            });
        });
    ');
}
add_action('wp_enqueue_scripts', 'adnetwork_enqueue_scripts');

// FIXED Shortcode for Leaderboard Banner
function leaderboard_banner_shortcode($atts) {
    $atts = shortcode_atts(array(
        'class' => 'adnetwork-container'
    ), $atts);

    $unique_id = 'adspace-68bd1a6a21ae512c0bd6fcee-' . uniqid();

    ob_start();
    ?>
    <div id="<?php echo esc_attr($unique_id); ?>" 
         class="<?php echo esc_attr($atts['class']); ?>"
         style="width: 728px; height: 90px; border: 1px solid #ddd; display: flex; align-items: center; justify-content: center; background: #f9f9f9;">
        Loading ad...
    </div>
    <script>
    document.addEventListener('DOMContentLoaded', function() {
        console.log("[AdNetwork] Attempting to load ad for container: <?php echo esc_js($unique_id); ?>");
        
        function tryLoadAd() {
            if (window.AdNetwork && window.AdNetwork.loadAd) {
                console.log("[AdNetwork] SDK ready, loading ad...");
                
                window.AdNetwork.loadAd("<?php echo esc_js($unique_id); ?>", {
                    adSpaceId: "68bd1a6a21ae512c0bd6fcee",
                    format: "BANNER",
                    width: 728,
                    height: 90,
                    position: "Inside the Hero section"
                }).then(function(success) {
                    if (success) {
                        console.log("[AdNetwork] Ad loaded successfully");
                    } else {
                        console.warn("[AdNetwork] No ad available or loading failed");
                        // Show fallback content
                        document.getElementById("<?php echo esc_js($unique_id); ?>").innerHTML = 
                            "<div style=\"padding: 20px; text-align: center; color: #666;\">No ads available</div>";
                    }
                }).catch(function(error) {
                    console.error("[AdNetwork] Ad loading error:", error);
                    document.getElementById("<?php echo esc_js($unique_id); ?>").innerHTML = 
                        "<div style=\"padding: 20px; text-align: center; color: #c53030;\">Ad loading failed</div>";
                });
            } else {
                console.log("[AdNetwork] SDK not ready yet, retrying in 500ms...");
                setTimeout(tryLoadAd, 500);
            }
        }
        
        // Start trying to load the ad
        tryLoadAd();
    });
    </script>
    <?php
    return ob_get_clean();
}
add_shortcode('leaderboard_banner_ad', 'leaderboard_banner_shortcode');

// Test function to check if everything is working
function adnetwork_test_connection() {
    if (!current_user_can('manage_options')) return;
    
    if (isset($_GET['adnetwork_test'])) {
        echo '<div style="background: #fff; padding: 20px; margin: 20px; border: 1px solid #ccc; position: fixed; top: 32px; right: 20px; z-index: 9999; max-width: 400px;">';
        echo '<h3>AdNetwork Test</h3>';
        
        // Test the API
        $response = wp_remote_post('https://ad-network-new-web-app.vercel.app/api/ads/request', array(
            'headers' => array('Content-Type' => 'application/json'),
            'body' => json_encode(array(
                'apiKey' => 'ak_ff72cbbcc00934f920380863a5181bb7f732e8aa8238af943ece939e10b01138',
                'adSpaceId' => '68bd1a6a21ae512c0bd6fcee',
                'format' => 'BANNER',
                'width' => 728,
                'height' => 90,
                'position' => 'test'
            ))
        ));
        
        if (is_wp_error($response)) {
            echo '<p style="color: red;">❌ API Error: ' . $response->get_error_message() . '</p>';
        } else {
            $body = wp_remote_retrieve_body($response);
            $data = json_decode($body, true);
            
            if ($data && isset($data['success'])) {
                if ($data['success']) {
                    echo '<p style="color: green;">✅ API Working! Ad available.</p>';
                } else {
                    echo '<p style="color: orange;">⚠️ API Working but no ads: ' . ($data['error'] ?? 'Unknown reason') . '</p>';
                }
            } else {
                echo '<p style="color: red;">❌ Invalid API response</p>';
            }
            
            echo '<details><summary>Full Response</summary><pre style="font-size: 10px; max-height: 200px; overflow: auto;">' . print_r($data, true) . '</pre></details>';
        }
        
        echo '<p><a href="' . remove_query_arg('adnetwork_test') . '">Close</a></p>';
        echo '</div>';
    }
}
add_action('admin_notices', 'adnetwork_test_connection');
add_action('wp_footer', 'adnetwork_test_connection');

// Add admin menu for testing
function adnetwork_admin_menu() {
    add_menu_page(
        'AdNetwork Test',
        'AdNetwork Test', 
        'manage_options',
        'adnetwork-test',
        'adnetwork_test_page'
    );
}
add_action('admin_menu', 'adnetwork_admin_menu');

function adnetwork_test_page() {
    echo '<div class="wrap">';
    echo '<h1>AdNetwork Integration Test</h1>';
    echo '<p><a href="' . add_query_arg('adnetwork_test', '1', home_url()) . '" target="_blank" class="button button-primary">Test API Connection</a></p>';
    echo '<p>Use shortcode: <code>[leaderboard_banner_ad]</code></p>';
    echo '<p>Check browser console for debug messages.</p>';
    echo '</div>';
}
?>