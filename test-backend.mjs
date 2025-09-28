#!/usr/bin/env node

// Test script for YouTubePlus backend API
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const API_BASE = process.env.API_BASE || 'http://localhost:3001/api';
const TEST_USER_ID = 'test_user_123';

async function testEndpoint(method, endpoint, body = null) {
  const url = `${API_BASE}${endpoint}`;
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  
  if (body) {
    options.body = JSON.stringify(body);
  }
  
  try {
    const response = await fetch(url, options);
    const data = await response.json();
    console.log(`✅ ${method} ${endpoint}:`, response.status, data);
    return { success: response.ok, data };
  } catch (error) {
    console.error(`❌ ${method} ${endpoint}:`, error.message);
    return { success: false, error: error.message };
  }
}

async function runTests() {
  console.log('🧪 Testing YouTubePlus Backend API\n');
  
  // Test health check
  await testEndpoint('GET', '/health');
  
  // Test license status (should return free tier for new user)
  await testEndpoint('GET', `/license/status?userId=${TEST_USER_ID}`);
  
  // Test checkout creation (will fail without Stripe keys)
  await testEndpoint('POST', '/checkout', {
    tier: 'plus',
    userId: TEST_USER_ID,
    email: 'test@example.com'
  });
  
  // Test token verification with invalid token
  await testEndpoint('POST', '/license/verify', {
    token: 'invalid_token'
  });
  
  console.log('\n📋 Test Summary:');
  console.log('- Health check should return 200');
  console.log('- License status should return free tier');
  console.log('- Checkout may fail without Stripe configuration');
  console.log('- Token verification should fail with invalid token');
  
  console.log('\n⚙️ Next steps:');
  console.log('1. Configure Stripe keys in .env');
  console.log('2. Set up webhook endpoint');
  console.log('3. Update extension API_BASE_URL');
  console.log('4. Deploy to production');
}

// Check if server is running
async function checkServer() {
  try {
    const response = await fetch(`${API_BASE}/health`);
    return response.ok;
  } catch {
    return false;
  }
}

async function main() {
  const serverRunning = await checkServer();
  
  if (!serverRunning) {
    console.log('🚀 Starting backend server...');
    try {
      exec('npm run dev', { cwd: './backend' });
      // Wait a bit for server to start
      await new Promise(resolve => setTimeout(resolve, 3000));
    } catch (error) {
      console.error('Failed to start server. Please run manually:');
      console.error('cd backend && npm run dev');
      return;
    }
  }
  
  await runTests();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { testEndpoint, runTests };