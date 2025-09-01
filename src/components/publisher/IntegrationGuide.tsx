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
  script.src = '${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/sdk/adnetwork-sdk.js';
  script.onload = function() {
    // Fetch secure config from your server
    fetch('/api/publisher/secure-config', {
      credentials: 'include' // Include session cookies
    })
    .then(response => response.json())
    .then(config => {
      AdNetwork.init({
        apiKey: config.apiKey,
        apiSecret: config.apiSecret, // Used for signature generation
        debug: false // Set to true for testing
      });
      
      AdNetwork.loadAd('adspace-${adSpace.id}', {
        adSpaceId: '${adSpace.id}',
        format: '${adSpace.format}',
        width: ${adSpace.width},
        height: ${adSpace.height},
        position: '${adSpace.position}'
      });
    })
    .catch(error => {
      console.error('Failed to load ad config:', error);
    });
  };
  document.head.appendChild(script);
})();
</script>`

  const reactCode = `import { useEffect } from 'react';

function ${adSpace.name.replace(/\s+/g, '')}AdSpace() {
  useEffect(() => {
    // Load the Ad Network SDK
    const script = document.createElement('script');
    script.src = '${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/sdk/adnetwork-sdk.js';
    script.onload = () => {
      // Fetch secure config
      fetch('/api/publisher/secure-config', {
        credentials: 'include'
      })
      .then(response => response.json())
      .then(config => {
        // Initialize SDK with secure credentials
        window.AdNetwork.init({
          apiKey: config.apiKey,
          apiSecret: config.apiSecret,
          debug: false
        });

        // Load ad for this space
        window.AdNetwork.loadAd('adspace-${adSpace.id}', {
          adSpaceId: '${adSpace.id}',
          format: '${adSpace.format}',
          width: ${adSpace.width},
          height: ${adSpace.height},
          position: '${adSpace.position}'
        });
      })
      .catch(error => {
        console.error('Failed to load ad config:', error);
      });
    };
    document.head.appendChild(script);

    return () => {
      // Cleanup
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

function add_adnetwork_sdk() {
    ?>
    <script src="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/sdk/adnetwork-sdk.js"></script>
    <script>
    document.addEventListener('DOMContentLoaded', function() {
        AdNetwork.init({
            apiKey: '${apiKey}',
            debug: false
        });
    });
    </script>
    <?php
}
add_action('wp_head', 'add_adnetwork_sdk');

// Shortcode for ${adSpace.name}
function ${adSpace.name.toLowerCase().replace(/\s+/g, '_')}_shortcode() {
    return '<div id="adspace-${adSpace.id}" style="width: ${adSpace.width}px; height: ${adSpace.height}px; border: 1px solid #ddd; display: flex; align-items: center; justify-content: center; background: #f9f9f9;">Loading ad...</div>
    <script>
    AdNetwork.loadAd("adspace-${adSpace.id}", {
        adSpaceId: "${adSpace.id}",
        format: "${adSpace.format}",
        width: ${adSpace.width},
        height: ${adSpace.height},
        position: "${adSpace.position}"
    });
    </script>';
}
add_shortcode('${adSpace.name.toLowerCase().replace(/\s+/g, '_')}_ad', '${adSpace.name.toLowerCase().replace(/\s+/g, '_')}_shortcode');

// Usage in posts/pages: [${adSpace.name.toLowerCase().replace(/\s+/g, '_')}_ad]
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
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="html">HTML</TabsTrigger>
            <TabsTrigger value="react">React</TabsTrigger>
            <TabsTrigger value="wordpress">WordPress</TabsTrigger>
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
                <h4 className="font-medium">WordPress Integration</h4>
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
        </Tabs>

        <div className="mt-4 p-4 bg-blue-50 rounded-md">
          <h5 className="font-medium mb-2">📋 Integration Steps:</h5>
          <ol className="text-sm space-y-1 list-decimal list-inside">
            <li>Copy the code for your platform above</li>
            <li>Paste it into your website where you want the ad to appear</li>
            <li>The ad will automatically load when visitors view the page</li>
            <li>Monitor performance in your dashboard</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  )
}