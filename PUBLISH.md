# Инструкции по публикации на npmjs

## Подготовка к публикации

1. **Обновите информацию в package.json:**
   - Измените `author` на ваше имя
   - Обновите `repository.url` и `homepage` на ваши GitHub репозитории
   - При необходимости измените `version`

2. **Убедитесь, что у вас есть аккаунт на npmjs:**
   ```bash
   npm whoami
   ```
   Если не авторизованы:
   ```bash
   npm login
   ```

3. **Проверьте, что пакет готов:**
   ```bash
   npm run build
   npm pack --dry-run
   ```

## Публикация

### Первая публикация
```bash
npm publish
```

### Обновление версии
```bash
# Обновите версию в package.json или используйте:
npm version patch  # для 1.0.1
npm version minor  # для 1.1.0
npm version major  # для 2.0.0

# Затем опубликуйте:
npm publish
```

## Тестирование после публикации

```bash
# Установите пакет глобально
npm install -g pexels-search-images-mcp

# Или протестируйте через npx
npx pexels-search-images-mcp
```

## Откат версии (если необходимо)

```bash
npm unpublish pexels-search-images-mcp@1.0.0
```

**Внимание:** Откат возможен только в течение 24 часов после публикации!
