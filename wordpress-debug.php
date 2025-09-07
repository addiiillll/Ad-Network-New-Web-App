<?php
// WordPress Debug Script - Add this to your functions.php temporarily
function adnetwork_debug_info() {
    if (!current_user_can('manage_options')) return;
    
    echo '<div style="background: #fff; padding: 20px; margin: 20px; border: 1px solid #ccc;">';
    echo '<h2>Ad Network Debug Info</h2>';
    
    // Test API endpoint
    $api_key = 'ak_ff72cbbcc00934f920380863a5181bb7f732e8aa8238af943ece939e10b01138';
    $ad_space_id = '68bd1a6a21ae512c0bd6fcee';
    
    $response = wp_remote_post('https://ad-network-new-web-app.vercel.app/api/ads/request', array(
        'headers' => array('Content-Type' => 'application/json'),
        'body' => json_encode(array(
            'apiKey' => $api_key,
            'adSpaceId' => $ad_space_id,
            'format' => 'BANNER',
            'width' => 728,
            'height' => 90,
            'position' => 'test'
        ))
    ));
    
    if (is_wp_error($response)) {
        echo '<p style="color: red;">Error: ' . $response->get_error_message() . '</p>';
    } else {
        $body = wp_remote_retrieve_body($response);
        $data = json_decode($body, true);
        echo '<pre>' . print_r($data, true) . '</pre>';
    }
    
    echo '</div>';
}
add_action('wp_footer', 'adnetwork_debug_info');