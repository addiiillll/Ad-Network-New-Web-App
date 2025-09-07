<?php
// Add this to your theme's functions.php file

// Enqueue AdNetwork SDK
function adnetwork_enqueue_scripts() {
    wp_enqueue_script(
        'adnetwork-sdk',
        'https://ad-network-new-web-app.vercel.app/sdk/adnetwork-sdk.js',
        array(),
        '1.0.0',
        true
    );
    
    wp_add_inline_script('adnetwork-sdk', '
        document.addEventListener("DOMContentLoaded", function() {
            if (window.AdNetwork) {
                AdNetwork.init({
                    apiKey: "' . esc_js('ak_ff72cbbcc00934f920380863a5181bb7f732e8aa8238af943ece939e10b01138') . '",
                    debug: true
                });
            }
        });
    ');
}
add_action('wp_enqueue_scripts', 'adnetwork_enqueue_scripts');

// Shortcode for Leaderboard Banner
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
        function tryLoadAd() {
            if (window.AdNetwork && window.AdNetwork.loadAd) {
                AdNetwork.loadAd("<?php echo esc_js($unique_id); ?>", {
                    adSpaceId: "68bd1a6a21ae512c0bd6fcee",
                    format: "BANNER",
                    width: 728,
                    height: 90,
                    position: "Inside the Hero section"
                });
            } else {
                setTimeout(tryLoadAd, 500);
            }
        }
        tryLoadAd();
    });
    </script>
    <?php
    return ob_get_clean();
}
add_shortcode('leaderboard_banner_ad', 'leaderboard_banner_shortcode');

// Widget for Gutenberg/Block Editor
function register_adnetwork_block() {
    wp_register_script(
        'adnetwork-block',
        plugins_url('adnetwork-block.js', __FILE__),
        array('wp-blocks', 'wp-element', 'wp-editor')
    );
    
    register_block_type('adnetwork/leaderboard-banner', array(
        'editor_script' => 'adnetwork-block',
        'render_callback' => 'leaderboard_banner_shortcode'
    ));
}
add_action('init', 'register_adnetwork_block');
?>