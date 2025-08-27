export default function DemoPublisherWebsite() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Demo News Site</h1>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="#" className="text-gray-500 hover:text-gray-900">Home</a>
              <a href="#" className="text-gray-500 hover:text-gray-900">News</a>
              <a href="#" className="text-gray-500 hover:text-gray-900">Sports</a>
              <a href="#" className="text-gray-500 hover:text-gray-900">Tech</a>
              <a href="#" className="text-gray-500 hover:text-gray-900">Contact</a>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <main className="lg:col-span-3">
            <article className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Breaking: Major Technology Breakthrough Announced
              </h2>
              <div className="text-sm text-gray-500 mb-4">
                Published on December 15, 2024 by John Doe
              </div>
              <img 
                src="https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop" 
                alt="Technology" 
                className="w-full h-64 object-cover rounded-lg mb-6"
              />
              <div className="prose max-w-none">
                <p className="text-gray-700 mb-4">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor 
                  incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis 
                  nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                </p>
                <p className="text-gray-700 mb-4">
                  Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore 
                  eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt 
                  in culpa qui officia deserunt mollit anim id est laborum.
                </p>
                
                {/* This is where an in-content ad would go */}
                <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center my-6">
                  <div className="text-gray-500">
                    <div className="text-sm font-medium">AD SPACE</div>
                    <div className="text-xs">728 x 90 Banner</div>
                    <div className="text-xs mt-1">In-Content Placement</div>
                  </div>
                </div>

                <p className="text-gray-700 mb-4">
                  Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium 
                  doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore 
                  veritatis et quasi architecto beatae vitae dicta sunt explicabo.
                </p>
                <p className="text-gray-700 mb-4">
                  Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, 
                  sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.
                </p>
              </div>
            </article>

            {/* More Articles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <article className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Sports Update: Championship Finals
                </h3>
                <p className="text-gray-600 text-sm mb-3">December 14, 2024</p>
                <p className="text-gray-700">
                  The championship finals are approaching with exciting matchups...
                </p>
              </article>
              
              <article className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Market Analysis: Tech Stocks Rise
                </h3>
                <p className="text-gray-600 text-sm mb-3">December 14, 2024</p>
                <p className="text-gray-700">
                  Technology stocks showed significant gains in today's trading...
                </p>
              </article>
            </div>
          </main>

          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="space-y-6">
              {/* Sidebar Ad Space */}
              <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <div className="text-gray-500">
                  <div className="text-sm font-medium">AD SPACE</div>
                  <div className="text-xs">300 x 250 Rectangle</div>
                  <div className="text-xs mt-1">Sidebar Placement</div>
                </div>
              </div>

              {/* Popular Articles */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Popular Articles</h3>
                <div className="space-y-3">
                  <div className="border-b border-gray-200 pb-3">
                    <h4 className="text-sm font-medium text-gray-900">
                      AI Revolution in Healthcare
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">1,234 views</p>
                  </div>
                  <div className="border-b border-gray-200 pb-3">
                    <h4 className="text-sm font-medium text-gray-900">
                      Climate Change Solutions
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">987 views</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">
                      Space Exploration Updates
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">756 views</p>
                  </div>
                </div>
              </div>

              {/* Another Sidebar Ad */}
              <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
                <div className="text-gray-500">
                  <div className="text-sm font-medium">AD SPACE</div>
                  <div className="text-xs">160 x 600 Skyscraper</div>
                  <div className="text-xs mt-1">Sidebar Placement</div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Footer Ad Space */}
          <div className="bg-gray-700 border-2 border-dashed border-gray-600 rounded-lg p-6 text-center mb-8">
            <div className="text-gray-400">
              <div className="text-sm font-medium">AD SPACE</div>
              <div className="text-xs">728 x 90 Banner</div>
              <div className="text-xs mt-1">Footer Placement</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-bold mb-4">Demo News Site</h3>
              <p className="text-gray-400 text-sm">
                Your trusted source for breaking news and analysis.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-3">Categories</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">World News</a></li>
                <li><a href="#" className="hover:text-white">Technology</a></li>
                <li><a href="#" className="hover:text-white">Sports</a></li>
                <li><a href="#" className="hover:text-white">Business</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">About Us</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-3">Follow Us</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">Twitter</a></li>
                <li><a href="#" className="hover:text-white">Facebook</a></li>
                <li><a href="#" className="hover:text-white">LinkedIn</a></li>
                <li><a href="#" className="hover:text-white">Instagram</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 Demo News Site. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
