'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Copy, Code, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'

interface IntegrationGuideProps {
  adSpace: {
    id: string
    name: string
    format: string
    width: number
    height: number
    position: string
  }
  apiKey: string
}

export default function IntegrationGuide({ adSpace, apiKey }: IntegrationGuideProps) {
  const [activeTab, setActiveTab] = useState('html')

  const htmlCode = `<!-- ${adSpace.name} Integration -->
<div id="adspace-${adSpace.id}" style="width: ${adSpace.width}px; height: ${adSpace.height}px; border: 1px solid #ddd; display: flex; align-items: center; justify-content: center; background: #f9f9f9;">
  Loading ad...
</div>

<script>
// Load Ad Network SDK
(function() {
  var script = document.createElement('script');
  script.src = 'https://ad-network-new-web-app.vercel.app/sdk/adnetwork-sdk.js';
  script.onload = function() {
    AdNetwork.init({
      apiKey: '${apiKey}',
      debug: false
    }).then(function(success) {
      if (success) {
        AdNetwork.loadAd('adspace-${adSpace.id}', {
          adSpaceId: '${adSpace.id}',
          format: '${adSpace.format}',
          width: ${adSpace.width},
          height: ${adSpace.height},
          position: '${adSpace.position}'
        });
      }
    });
  };
  document.head.appendChild(script);
})();
</script>`

  const reactCode = `import { useEffect } from 'react';

function ${adSpace.name.replace(/\s+/g, '')}AdSpace() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://ad-network-new-web-app.vercel.app/sdk/adnetwork-sdk.js';
    script.onload = async () => {
      const success = await window.AdNetwork.init({
        apiKey: '${apiKey}',
        debug: false
      });

      if (success) {
        window.AdNetwork.loadAd('adspace-${adSpace.id}', {
          adSpaceId: '${adSpace.id}',
          format: '${adSpace.format}',
          width: ${adSpace.width},
          height: ${adSpace.height},
          position: '${adSpace.position}'
        });
      }
    };
    document.head.appendChild(script);

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  return (
    <div 
      id="adspace-${adSpace.id}"
      style={{
        width: '${adSpace.width}px',
        height: '${adSpace.height}px',
        border: '1px solid #ddd',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f9f9f9'
      }}
    >
      Loading ad...
    </div>
  );
}

export default ${adSpace.name.replace(/\s+/g, '')}AdSpace;`

  const wordpressCode = `<?php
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
            AdNetwork.init({
                apiKey: "' . esc_js('${apiKey}') . '",
                debug: false
            });
        });
    ');
}
add_action('wp_enqueue_scripts', 'adnetwork_enqueue_scripts');

// Shortcode for ${adSpace.name}
function ${adSpace.name.toLowerCase().replace(/\s+/g, '_')}_shortcode($atts) {
    $atts = shortcode_atts(array(
        'class' => 'adnetwork-container'
    ), $atts);
    
    $unique_id = 'adspace-${adSpace.id}-' . uniqid();
    
    ob_start();
    ?>
    <div id="<?php echo esc_attr($unique_id); ?>" 
         class="<?php echo esc_attr($atts['class']); ?>"
         style="width: ${adSpace.width}px; height: ${adSpace.height}px; border: 1px solid #ddd; display: flex; align-items: center; justify-content: center; background: #f9f9f9;">
        Loading ad...
    </div>
    <script>
    document.addEventListener('DOMContentLoaded', function() {
        if (window.AdNetwork) {
            AdNetwork.loadAd("<?php echo esc_js($unique_id); ?>", {
                adSpaceId: "${adSpace.id}",
                format: "${adSpace.format}",
                width: ${adSpace.width},
                height: ${adSpace.height},
                position: "${adSpace.position}"
            });
        }
    });
    </script>
    <?php
    return ob_get_clean();
}
add_shortcode('${adSpace.name.toLowerCase().replace(/\s+/g, '_')}_ad', '${adSpace.name.toLowerCase().replace(/\s+/g, '_')}_shortcode');

// Widget for Gutenberg/Block Editor
function register_adnetwork_block() {
    wp_register_script(
        'adnetwork-block',
        plugins_url('adnetwork-block.js', __FILE__),
        array('wp-blocks', 'wp-element', 'wp-editor')
    );
    
    register_block_type('adnetwork/${adSpace.name.toLowerCase().replace(/\s+/g, '-')}', array(
        'editor_script' => 'adnetwork-block',
        'render_callback' => '${adSpace.name.toLowerCase().replace(/\s+/g, '_')}_shortcode'
    ));
}
add_action('init', 'register_adnetwork_block');

// Usage: [${adSpace.name.toLowerCase().replace(/\s+/g, '_')}_ad] or [${adSpace.name.toLowerCase().replace(/\s+/g, '_')}_ad class="my-custom-class"]
?>`

  const copyCode = async (code: string, type: string) => {
    try {
      await navigator.clipboard.writeText(code)
      toast.success(`${type} code copied to clipboard!`)
    } catch (error) {
      toast.error('Failed to copy code')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code className="h-5 w-5" />
            Integration Guide: {adSpace.name}
          </div>
          <Badge variant="outline">
            {adSpace.format} • {adSpace.width}×{adSpace.height}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="html">HTML</TabsTrigger>
            <TabsTrigger value="react">React</TabsTrigger>
            <TabsTrigger value="wordpress">WordPress</TabsTrigger>
            <TabsTrigger value="plugin">WP Plugin</TabsTrigger>
          </TabsList>
          
          <TabsContent value="html" className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">HTML Integration</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyCode(htmlCode, 'HTML')}
                >
                  <Copy className="h-3 w-3 mr-1" />
                  Copy
                </Button>
              </div>
              <pre className="bg-muted p-4 rounded-md text-sm overflow-x-auto">
                <code>{htmlCode}</code>
              </pre>
            </div>
          </TabsContent>
          
          <TabsContent value="react" className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">React Component</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyCode(reactCode, 'React')}
                >
                  <Copy className="h-3 w-3 mr-1" />
                  Copy
                </Button>
              </div>
              <pre className="bg-muted p-4 rounded-md text-sm overflow-x-auto">
                <code>{reactCode}</code>
              </pre>
            </div>
          </TabsContent>
          
          <TabsContent value="wordpress" className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">WordPress Functions.php</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyCode(wordpressCode, 'WordPress')}
                >
                  <Copy className="h-3 w-3 mr-1" />
                  Copy
                </Button>
              </div>
              <pre className="bg-muted p-4 rounded-md text-sm overflow-x-auto">
                <code>{wordpressCode}</code>
              </pre>
            </div>
          </TabsContent>
          
          <TabsContent value="plugin" className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">WordPress Plugin (Recommended)</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open('/wordpress-plugin/adnetwork-plugin.php', '_blank')}
                >
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Download
                </Button>
              </div>
              <div className="bg-muted p-4 rounded-md">
                <h5 className="font-medium mb-2">Installation Steps:</h5>
                <ol className="text-sm space-y-1 list-decimal list-inside">
                  <li>Download the plugin file above</li>
                  <li>Upload to /wp-content/plugins/ directory</li>
                  <li>Activate in WordPress Admin &gt; Plugins</li>
                  <li>Go to Ad Network menu and enter your API key: <code className="dark:bg-white dark:text-black px-1 rounded">{apiKey}</code></li>
                  <li>Use shortcode: <code className="dark:bg-white dark:text-black px-1 rounded">[adnetwork id="{adSpace.id}" width="{adSpace.width}" height="{adSpace.height}"]</code></li>
                </ol>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-4 p-4 bg-background rounded-md">
          <h5 className="font-medium mb-2">📋 Integration Steps:</h5>
          <ol className="text-sm space-y-1 list-decimal list-inside">
            <li>Copy the code for your platform above</li>
            <li>Paste it into your website where you want the ad to appear</li>
            <li>The ad will automatically load when visitors view the page</li>
            <li>Monitor performance in your dashboard</li>
            <li><strong>WordPress users:</strong> Use the plugin for easier management</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  )
}