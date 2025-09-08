#!/bin/bash

# Скрипт для подготовки пакета расширения для Chrome Web Store
# Автор: Time to Focus Team
# Версия: 1.0.0

set -e  # Остановить выполнение при ошибке

echo "🚀 Подготовка пакета для Chrome Web Store..."

# Создаем папку для пакета
PACKAGE_DIR="time-to-focus-chrome-store"
ZIP_FILE="time-to-focus-chrome-store.zip"

# Удаляем старые файлы если существуют
if [ -d "$PACKAGE_DIR" ]; then
    echo "🗑️  Удаляем старую папку пакета..."
    rm -rf "$PACKAGE_DIR"
fi

if [ -f "$ZIP_FILE" ]; then
    echo "🗑️  Удаляем старый .zip файл..."
    rm -f "$ZIP_FILE"
fi

# Создаем новую папку
echo "📁 Создаем папку пакета..."
mkdir -p "$PACKAGE_DIR"

# Копируем необходимые файлы
echo "📋 Копируем файлы расширения..."

# Основные файлы расширения
cp manifest.json "$PACKAGE_DIR/"
cp content.js "$PACKAGE_DIR/"
cp background.js "$PACKAGE_DIR/"
cp popup.html "$PACKAGE_DIR/"
cp popup.js "$PACKAGE_DIR/"
cp popup.css "$PACKAGE_DIR/"
cp styles.css "$PACKAGE_DIR/"

# Иконки
echo "🎨 Копируем иконки..."
cp -r icons/ "$PACKAGE_DIR/"

# Политика конфиденциальности
echo "🔒 Копируем политику конфиденциальности..."
cp PRIVACY_POLICY.md "$PACKAGE_DIR/"
cp PRIVACY_POLICY_EN.md "$PACKAGE_DIR/"

# Проверяем, что все файлы скопированы
echo "✅ Проверяем содержимое пакета..."
ls -la "$PACKAGE_DIR/"

# Создаем .zip файл
echo "📦 Создаем .zip файл..."
cd "$PACKAGE_DIR"
zip -r "../$ZIP_FILE" . -x "*.DS_Store" "*.git*"
cd ..

# Проверяем размер файла
echo "📊 Информация о пакете:"
echo "Размер .zip файла: $(du -h "$ZIP_FILE" | cut -f1)"
echo "Количество файлов: $(unzip -l "$ZIP_FILE" | tail -1 | awk '{print $2}')"

# Создаем чек-лист
echo "📋 Создаем чек-лист для публикации..."
cat > "chrome-store-checklist.md" << EOF
# Чек-лист для публикации в Chrome Web Store

## ✅ Подготовлено:
- [x] Пакет расширения создан: $ZIP_FILE
- [x] Manifest.json обновлен для Chrome Web Store
- [x] Политика конфиденциальности создана
- [x] Описание для магазина подготовлено
- [x] Иконки всех размеров готовы

## 📋 Что нужно сделать:

### 1. Скриншоты (5 штук, 1280x800 пикселей):
- [ ] Главная страница YouTube с заблокированными Shorts
- [ ] Интерфейс расширения (popup)
- [ ] Перенаправление с Shorts
- [ ] Статистика работы
- [ ] Настройки и управление

### 2. Регистрация:
- [ ] Зарегистрироваться как разработчик Chrome Web Store (\$5)
- [ ] Подтвердить личность

### 3. Публикация:
- [ ] Загрузить $ZIP_FILE в Developer Dashboard
- [ ] Заполнить информацию о расширении
- [ ] Загрузить скриншоты
- [ ] Указать URL политики конфиденциальности
- [ ] Отправить на проверку

### 4. После публикации:
- [ ] Обновить README.md с ссылкой на магазин
- [ ] Поделиться в социальных сетях
- [ ] Мониторить отзывы и статистику

## 📁 Файлы для загрузки:
- **Расширение**: $ZIP_FILE
- **Описание**: CHROME_STORE_DESCRIPTION.md
- **Политика конфиденциальности**: PRIVACY_POLICY.md
- **Руководство**: CHROME_STORE_PUBLISHING_GUIDE.md

## 🔗 Полезные ссылки:
- [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/)
- [Chrome Extension Developer Guide](https://developer.chrome.com/docs/extensions/)
- [Chrome Web Store Policies](https://developer.chrome.com/docs/webstore/program-policies/)

---
**Готово к публикации! 🚀**
EOF

echo ""
echo "🎉 Пакет успешно подготовлен!"
echo ""
echo "📁 Созданные файлы:"
echo "   - $ZIP_FILE (пакет для загрузки)"
echo "   - chrome-store-checklist.md (чек-лист)"
echo ""
echo "📋 Следующие шаги:"
echo "   1. Создайте скриншоты (см. STORE_ASSETS_GUIDE.md)"
echo "   2. Зарегистрируйтесь как разработчик Chrome Web Store"
echo "   3. Загрузите $ZIP_FILE в Developer Dashboard"
echo "   4. Следуйте инструкциям в CHROME_STORE_PUBLISHING_GUIDE.md"
echo ""
echo "🔗 Полезные файлы:"
echo "   - CHROME_STORE_DESCRIPTION.md (описание для магазина)"
echo "   - PRIVACY_POLICY.md (политика конфиденциальности)"
echo "   - STORE_ASSETS_GUIDE.md (руководство по ресурсам)"
echo "   - CHROME_STORE_PUBLISHING_GUIDE.md (руководство по публикации)"
echo ""
echo "Удачи с публикацией! 🚀"
