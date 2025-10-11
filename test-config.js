/**
 * Quick test script to verify configuration setup
 */

const { config, validateConfig, getEnvironmentConfig } = require('./src/config/environment');
const { initializeDirectories } = require('./src/utils/fileSystem');

async function testConfiguration() {
  try {
    console.log('🧪 Testing configuration setup...\n');
    
    // Test 1: Environment configuration validation
    console.log('1. Testing environment configuration validation...');
    validateConfig();
    console.log('✅ Environment configuration is valid\n');
    
    // Test 2: Configuration loading
    console.log('2. Testing configuration loading...');
    console.log('Environment:', config.NODE_ENV);
    console.log('Server port:', config.server.port);
    console.log('Database URI:', config.database.uri.replace(/\/\/.*@/, '//***:***@'));
    console.log('Upload path:', config.upload.absolutePath);
    console.log('✅ Configuration loaded successfully\n');
    
    // Test 3: Directory initialization
    console.log('3. Testing directory initialization...');
    await initializeDirectories();
    console.log('✅ Directories initialized successfully\n');
    
    // Test 4: Environment-specific configuration
    console.log('4. Testing environment-specific configuration...');
    const devConfig = getEnvironmentConfig('development');
    const testConfig = getEnvironmentConfig('test');
    const prodConfig = getEnvironmentConfig('production');
    
    console.log('Development log level:', devConfig.logging.level);
    console.log('Test database URI:', testConfig.database.uri);
    console.log('Production file logging:', prodConfig.logging.enableFile);
    console.log('✅ Environment-specific configurations work correctly\n');
    
    console.log('🎉 All configuration tests passed!');
    
  } catch (error) {
    console.error('❌ Configuration test failed:', error.message);
    process.exit(1);
  }
}

// Run the test
testConfiguration();