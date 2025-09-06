<?php
/**
 * Uninstall script for Ad Network Integration plugin
 * 
 * This file is called when the plugin is deleted from WordPress admin.
 * It cleans up all plugin data from the database.
 *
 * @package AdNetworkIntegration
 */

// If uninstall not called from WordPress, exit
if (!defined('WP_UNINSTALL_PLUGIN')) {
    exit;
}

// Delete plugin options
delete_option('adnetwork_api_key');

// Clean up any transients
delete_transient('adnetwork_config_cache');

// If you have custom tables, drop them here
// global $wpdb;
// $wpdb->query("DROP TABLE IF EXISTS {$wpdb->prefix}adnetwork_stats");