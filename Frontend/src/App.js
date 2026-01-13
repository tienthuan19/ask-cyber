import React, { useState, useEffect } from 'react';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState(null);
  const [isVulnerable, setIsVulnerable] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [rawResponse, setRawResponse] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState(null);

  const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  // Load all products when logged in
  useEffect(() => {
    if (isLoggedIn && searchResults.length === 0) {
      loadAllProducts();
    }
  }, [isLoggedIn]);

  const loadAllProducts = async () => {
    try {
      const apiUrl = `${baseUrl}/api/search?q=&mode=secure`;
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const data = await response.json();
      console.log('📦 All Products Loaded:', data);
      
      setSearchResults(data.data || []);
      setRawResponse(data);
      setHasSearched(false);
    } catch (error) {
      console.error('❌ Error loading products:', error);
    }
  };

  // LOGIN - Classic SQL Injection Demo
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError(null);

    const mode = isVulnerable ? 'vulnerable' : 'secure';
    
    try {
      const response = await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginUsername,
          password: loginPassword,
          mode: mode
        })
      });

      const data = await response.json();
      console.log('🔐 Login Response:', data);

      if (data.success) {
        setIsLoggedIn(true);
        setLoginError(null);
      } else {
        setLoginError(data);
        // Show error popup for Error-Based SQL Injection demo
        if (data.error) {
          alert(`❌ Login Failed!\n\nError: ${data.error}\n\nMode: ${mode}`);
        }
      }

    } catch (error) {
      console.error('❌ Backend error:', error);
      setLoginError({ error: 'Cannot connect to backend. Make sure it is running at http://localhost:5000' });
      alert('❌ Backend Error:\n\nCannot connect to server. Please start the backend first.');
    }
  };

  // SEARCH - Union-Based SQL Injection Demo
  const handleSearch = async (e) => {
    e.preventDefault();
    setHasSearched(true);
    setSearchError(null);
    
    const mode = isVulnerable ? 'vulnerable' : 'secure';
    const query = searchQuery.trim();
    
    try {
      const apiUrl = `${baseUrl}/api/search?q=${encodeURIComponent(query)}&mode=${mode}`;
      
      console.log('🔍 Request:', apiUrl);
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const data = await response.json();
      console.log('📦 Response:', data);
      
      setSearchResults(data.data || []);
      setRawResponse(data);

      // Show error popup for Error-Based SQL Injection demo
      if (!data.success && data.error) {
        alert(`❌ Search Failed!\n\nError: ${data.error}\n\nMode: ${mode}\n\nQuery: ${query}`);
        setSearchError(data.error);
      }
      
    } catch (error) {
      console.error('❌ Backend error:', error);
      const errorData = {
        success: false,
        error: 'Cannot connect to backend',
        mode: mode,
        query: query
      };
      setRawResponse(errorData);
      setSearchResults([]);
      alert('❌ Backend Error:\n\nCannot connect to server. Please start the backend first.');
    }
  };

  const handleModeToggle = () => {
    setIsVulnerable(!isVulnerable);
    setSearchResults([]);
    setRawResponse(null);
    setSearchQuery('');
    setHasSearched(false);
    setSearchError(null);
  };

  // LOGIN SCREEN
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-blue-600 mb-2">🛒 CyberShop</h1>
              <p className="text-gray-600">SQL Injection Demo - Educational Purpose</p>
            </div>

            {/* Security Mode Toggle */}
            <div className="mb-6 p-4 bg-gray-100 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-800">Security Mode</p>
                  <p className="text-sm text-gray-600">
                    {isVulnerable ? '🔴 Vulnerable - SQL Injection Enabled' : '🟢 Secure - Protected'}
                  </p>
                </div>
                <button
                  onClick={handleModeToggle}
                  className={`px-4 py-2 rounded-lg font-bold transition-all ${
                    isVulnerable ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'
                  }`}
                >
                  {isVulnerable ? '🔴 VULNERABLE' : '🟢 SECURE'}
                </button>
              </div>
            </div>
            
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Username</label>
                <input
                  type="text"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Enter username"
                  required
                />
              </div>
              
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Password</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Enter password"
                  required
                />
              </div>
              
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors shadow-lg">
                Login to Shop
              </button>
            </form>

            {loginError && (
              <div className="mt-4 p-4 bg-red-50 border-2 border-red-500 rounded-lg">
                <p className="text-red-700 font-semibold">❌ {loginError.message || 'Login failed'}</p>
                {loginError.error && (
                  <pre className="mt-2 text-xs text-red-600 bg-red-100 p-2 rounded overflow-x-auto">
                    {loginError.error}
                  </pre>
                )}
              </div>
            )}

            {/* Attack Hints */}
            <div className="mt-6 p-4 bg-yellow-50 border-2 border-yellow-400 rounded-lg">
              <p className="text-sm font-bold text-yellow-800 mb-2">💡 Attack Hints:</p>
              <p className="text-xs text-yellow-700 mb-1">
                <strong>Classic SQL Injection:</strong>
              </p>
              <code className="text-xs bg-yellow-100 px-2 py-1 rounded block mb-2">
                Username: ' OR 1=1 --
              </code>
              <p className="text-xs text-yellow-700 mb-1">
                <strong>Error-Based SQL Injection:</strong>
              </p>
              <code className="text-xs bg-yellow-100 px-2 py-1 rounded block">
                Username: '
              </code>
            </div>
            
            <p className="text-gray-500 text-center mt-6 text-sm">🔒 Educational Demo - Cyber Security Project</p>
          </div>
        </div>
      </div>
    );
  }

  // MAIN SHOP SCREEN
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-blue-600">🛒 CyberShop</h1>
            <div className="flex items-center gap-4">
              <span className="text-gray-600">Welcome, {loginUsername}</span>
              <button onClick={() => setIsLoggedIn(false)} className="text-red-600 hover:text-red-700 font-semibold">
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Search Box */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6 pb-6 border-b">
            <div>
              <h2 className="text-lg font-bold text-gray-800">Security Mode</h2>
              <p className="text-sm text-gray-600">
                {isVulnerable ? '🔴 Vulnerable - SQL Injection Enabled' : '🟢 Secure - Protected'}
              </p>
            </div>
            <button
              onClick={handleModeToggle}
              className={`px-6 py-3 rounded-lg font-bold transition-all shadow-md ${
                isVulnerable ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {isVulnerable ? '🔴 VULNERABLE' : '🟢 SECURE'}
            </button>
          </div>

          <form onSubmit={handleSearch}>
            <div className="flex gap-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="flex-1 border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors"
              />
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg transition-colors shadow-md">
                🔍 Search
              </button>
            </div>
          </form>

          {/* Attack Hints */}
          {isVulnerable && (
            <div className="mt-4 p-4 bg-yellow-50 border-2 border-yellow-400 rounded-lg">
              <p className="text-sm font-bold text-yellow-800 mb-2">💡 Union-Based SQL Injection Hint:</p>
              <code className="text-xs bg-yellow-100 px-2 py-1 rounded block mb-2">
                ' UNION SELECT username, password FROM users --
              </code>
              <p className="text-xs text-yellow-700 mb-1">
                <strong>Error-Based SQL Injection:</strong>
              </p>
              <code className="text-xs bg-yellow-100 px-2 py-1 rounded block">
                '
              </code>
            </div>
          )}
        </div>

        {/* Search Results */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            {hasSearched && searchQuery ? `Search Results (${searchResults.length} items)` : 'Products'}
          </h2>
            
          {searchResults.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
              {searchResults.map((item, index) => (
                <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="w-full h-48 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                    <span className="text-white text-4xl">📦</span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-gray-800 text-lg mb-2">{item.name}</h3>
                    <div className="flex items-center justify-between">
                      <span className={`text-2xl font-bold ${
                        typeof item.price === 'string' && isNaN(item.price) ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {typeof item.price === 'number' ? `$${item.price}` : item.price}
                      </span>
                      <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : hasSearched ? (
            <div className="bg-gray-100 rounded-lg p-8 text-center">
              <p className="text-gray-600 text-lg">No results found</p>
            </div>
          ) : null}
        </div>

        {/* DEBUG CONSOLE */}
        {rawResponse && (
          <div className="bg-gray-900 rounded-lg p-6 shadow-xl">
            <h2 className="text-xl font-bold text-yellow-400 mb-4 font-mono">[ DEBUG CONSOLE - Server Response ]</h2>
            
            <div className="bg-blue-900 rounded-lg p-3 mb-4">
              <p className="text-blue-200 text-sm font-mono">
                🔤 REQUEST: <span className="text-white">GET {baseUrl}/api/search?q={rawResponse.query || searchQuery}&mode={isVulnerable ? 'vulnerable' : 'secure'}</span>
              </p>
            </div>
            
            <div className="bg-black rounded-lg p-4 overflow-x-auto">
              <pre className="text-green-400 text-sm font-mono">{JSON.stringify(rawResponse, null, 2)}</pre>
            </div>
            
            {rawResponse.error && (
              <div className="mt-4 p-3 bg-red-900 rounded-lg">
                <p className="text-red-200 font-mono text-sm">⚠️ ERROR: {rawResponse.error}</p>
                <p className="text-red-300 font-mono text-xs mt-1">Mode: {rawResponse.mode}</p>
              </div>
            )}

            {rawResponse.data && rawResponse.data.some(item => typeof item.price === 'string' && isNaN(item.price)) && (
              <div className="mt-4 p-3 bg-red-900 rounded-lg">
                <p className="text-red-200 font-mono text-sm">🚨 WARNING: Suspicious data detected in results</p>
                <p className="text-red-300 font-mono text-xs mt-1">Some "price" values are strings (possible user credentials leak)</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;