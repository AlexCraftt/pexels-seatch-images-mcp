#!/usr/bin/env node

// Простой тест для проверки работы MCP сервера
const { spawn } = require('child_process');
const path = require('path');

console.log('Testing Pexels Search Images MCP Server...\n');

// Проверяем наличие API ключа
if (!process.env.PEXELS_API_KEY) {
  console.error('❌ PEXELS_API_KEY environment variable is not set');
  console.log('Please set your Pexels API key:');
  console.log('export PEXELS_API_KEY="your_api_key_here"');
  process.exit(1);
}

console.log('✅ PEXELS_API_KEY is set');

// Запускаем сервер
const serverPath = path.join(__dirname, '..', 'src', 'index.ts');
const server = spawn('npx', ['tsx', serverPath], {
  stdio: ['pipe', 'pipe', 'pipe'],
  env: { ...process.env }
});

let output = '';
let errorOutput = '';

server.stdout.on('data', (data) => {
  output += data.toString();
});

server.stderr.on('data', (data) => {
  errorOutput += data.toString();
});

server.on('close', (code) => {
  if (code === 0) {
    console.log('✅ Server started successfully');
    console.log('Server output:', output);
  } else {
    console.error('❌ Server failed to start');
    console.error('Error:', errorOutput);
  }
});

// Отправляем тестовый запрос через 2 секунды
setTimeout(() => {
  const testRequest = {
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/list',
    params: {}
  };

  console.log('\n📤 Sending test request...');
  server.stdin.write(JSON.stringify(testRequest) + '\n');

  // Закрываем сервер через 5 секунд
  setTimeout(() => {
    console.log('\n🛑 Stopping server...');
    server.kill();
    process.exit(0);
  }, 5000);
}, 2000);

// Обработка ошибок
server.on('error', (error) => {
  console.error('❌ Failed to start server:', error.message);
  process.exit(1);
});
