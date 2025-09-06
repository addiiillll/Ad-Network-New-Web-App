'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Copy, Code, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'

interface IntegrationGuideProps {
  adSpaces: Array<{
    id: string
    name: string
    format: string
    width: number
    height: number
    position: string
    sizeType?: string
  }>
  apiKey: string
}

export default function IntegrationGuide({ adSpaces, apiKey }: IntegrationGuideProps) {
  const [activeTab, setActiveTab] = useState('html')
  const [selectedAdSpace, setSelectedAdSpace] = useState(adSpaces[0] || null)

  if (!selectedAdSpace) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">No ad spaces available. Create an ad space first.</p>
        </CardContent>
      </Card>
    )
  }

  const adSpace = selectedAdSpace

  const htmlCode = `<!-- ${adSpace.name} Integration (Secure) -->
<div id="adspace-${adSpace.id}" style="width: ${adSpace.width}px; height: ${adSpace.height}px; border: 1px solid #ddd; display: flex; align-items: center; justify-content: center; background: #f9f9f9;">
  Loading ad...
</div>

<script>
// Load Ad Network SDK with Security
(function() {
  var script = document.createElement('script');
  script.src = 'https://ad-network-new-web-app.vercel.app/sdk/adnetwork-sdk.js';
  script.onload = function() {
    // Initialize SDK with secure configuration
    AdNetwork.init({
      apiKey: '${apiKey}',
      debug: false,
      fraudDetection: true,
      signatureRequired: true
    }).then(function(success) {
      if (success) {
        // Load ad with IAB standard size
        AdNetwork.loadAd('adspace-${adSpace.id}', {
          adSpaceId: '${adSpace.id}',
          format: '${adSpace.format}',
          width: ${adSpace.width},
          height: ${adSpace.height},
          position: '${adSpace.position}'
        });
      } else {
        console.error('AdNetwork SDK initialization failed');
        document.getElementById('adspace-${adSpace.id}').innerHTML = 
          '<div style="color: #666; font-size: 12px; text-align: center;">Ad loading failed</div>';
      }
    }).catch(function(error) {
      console.error('AdNetwork SDK error:', error);
    });
  };
  script.onerror = function() {
    console.error('Failed to load AdNetwork SDK');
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
            Integration Guide
          </div>
          <Badge variant="outline">
            {adSpaces.length} Ad Space{adSpaces.length !== 1 ? 's' : ''}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Ad Space Selector */}
        <div className="mb-6">
          <Label className="text-sm font-medium mb-2 block">Select Ad Space:</Label>
          <Select
            value={selectedAdSpace.id}
            onValueChange={(value) => {
              const adSpace = adSpaces.find(space => space.id === value)
              if (adSpace) setSelectedAdSpace(adSpace)
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {adSpaces.map((space) => (
                <SelectItem key={space.id} value={space.id}>
                  <div className="flex items-center justify-between w-full">
                    <span>{space.name}</span>
                    <div className="flex items-center gap-2 ml-4">
                      <Badge variant="outline" className="text-xs">
                        {space.format}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {space.width}×{space.height}
                      </span>
                      {space.sizeType && (
                        <Badge variant="secondary" className="text-xs">
                          {space.sizeType.replace('_', ' ')}
                        </Badge>
                      )}
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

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

        <div className="mt-4 space-y-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded-md">
            <h5 className="font-medium mb-2 text-green-800">🔒 Security Features Enabled:</h5>
            <ul className="text-sm space-y-1 list-disc list-inside text-green-700">
              <li><strong>Signature Verification:</strong> All requests are cryptographically signed</li>
              <li><strong>Fraud Detection:</strong> Advanced bot and click fraud prevention</li>
              <li><strong>Rate Limiting:</strong> Prevents abuse and ensures fair usage</li>
              <li><strong>Domain Verification:</strong> Ads only serve on verified domains</li>
            </ul>
          </div>
          
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
            <h5 className="font-medium mb-2 text-blue-800">📋 Integration Steps:</h5>
            <ol className="text-sm space-y-1 list-decimal list-inside text-blue-700">
              <li>Copy the secure integration code for your platform above</li>
              <li>Paste it into your website where you want the ad to appear</li>
              <li>The SDK will automatically handle security and fraud prevention</li>
              <li>Ads load with IAB standard sizes for maximum compatibility</li>
              <li>Monitor performance and security metrics in your dashboard</li>
              <li><strong>WordPress users:</strong> Use the plugin for easier management</li>
            </ol>
          </div>
          
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <h5 className="font-medium mb-2 text-yellow-800">⚠️ Important Notes:</h5>
            <ul className="text-sm space-y-1 list-disc list-inside text-yellow-700">
              <li>Keep your API key secure and never expose it in client-side code</li>
              <li>The SDK automatically handles signature generation for security</li>
              <li>Fraudulent clicks are automatically detected and blocked</li>
              <li>Ad sizes follow IAB standards for better fill rates and revenue</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}