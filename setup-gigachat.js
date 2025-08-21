#!/usr/bin/env node

// Утилита для проверки и настройки GigaChat credentials

const crypto = require('crypto');

console.log('=== GigaChat API Setup Helper ===\n');

// Текущие переменные окружения
const credentials = process.env.GIGACHAT_CREDENTIALS;
const scope = process.env.GIGACHAT_SCOPE;

console.log('Текущие настройки:');
console.log('GIGACHAT_CREDENTIALS:', credentials ? `${credentials.substring(0, 20)}...` : 'НЕ ЗАДАН');
console.log('GIGACHAT_SCOPE:', scope || 'НЕ ЗАДАН');
console.log();

if (credentials) {
  console.log('Проверяем формат credentials...');
  try {
    const decoded = Buffer.from(credentials, 'base64').toString('utf-8');
    console.log('Декодированные credentials:', decoded.substring(0, 20) + '...');
    
    const parts = decoded.split(':');
    if (parts.length === 2) {
      console.log('✅ Формат правильный: CLIENT_ID:CLIENT_SECRET');
      console.log('CLIENT_ID длина:', parts[0].length);
      console.log('CLIENT_SECRET длина:', parts[1].length);
    } else {
      console.log('❌ Неправильный формат! Должно быть CLIENT_ID:CLIENT_SECRET');
    }
  } catch (error) {
    console.log('❌ Ошибка декодирования base64:', error.message);
  }
}

console.log('\n=== Инструкции по настройке ===');
console.log('1. Зарегистрируйтесь на https://developers.sber.ru/');
console.log('2. Создайте приложение в разделе GigaChat API');
console.log('3. Получите CLIENT_ID и CLIENT_SECRET');
console.log('4. Закодируйте их в base64:');
console.log('   echo -n "YOUR_CLIENT_ID:YOUR_CLIENT_SECRET" | base64');
console.log('5. Добавьте в Secrets:');
console.log('   GIGACHAT_CREDENTIALS=<base64_строка>');
console.log('   GIGACHAT_SCOPE=GIGACHAT_API_PERS');

if (process.argv[2] && process.argv[3]) {
  const clientId = process.argv[2];
  const clientSecret = process.argv[3];
  const encoded = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  
  console.log('\n=== Сгенерированный ключ ===');
  console.log('GIGACHAT_CREDENTIALS=' + encoded);
}