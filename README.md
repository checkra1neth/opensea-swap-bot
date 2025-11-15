# OpenSea Swap Bot 🚀

**Автоматический бот для фарминга OpenSea Rewards** через свопы стейблкоинов USDT ↔ USDC в сети Base.

## ✨ Основные возможности

- 💱 **Автоматические свопы** USDT ↔ USDC в обе стороны
- 🎁 **Фарминг OpenSea Rewards** - зарабатывай токены и NFT
- 🎯 **Умные условия остановки** - по уровню, points, количеству свапов
- 📊 **Отслеживание прогресса** - видишь свой путь к Treasure Chests
- ⚡ **Динамический gas** - автоматическая оптимизация комиссий
- 🛡️ **Безопасность** - проверка балансов, slippage protection
- 📈 **Детальная статистика** - полная информация о наградах

## 📋 Что нужно для начала

1. **Node.js** версии 16 или выше
2. **Wallet в Base сети** с:
   - ETH для оплаты gas (~0.01 ETH хватит надолго)
   - USDT или USDC для свопов (минимум 50 токенов)
3. **RPC endpoint** для Base (Alchemy или Infura)

---

## 🚀 Быстрый старт

### Шаг 1: Установка

```bash
# Склонируй репозиторий или скачай файлы
npm install
```

### Шаг 2: Настройка `.env` файла

Создай файл `.env` в корне проекта:

```env
# ═══════════════════════════════════════════════
# ОБЯЗАТЕЛЬНЫЕ ПАРАМЕТРЫ
# ═══════════════════════════════════════════════

# Приватный ключ твоего wallet (ОБЯЗАТЕЛЬНО с префиксом 0x)
PRIVATE_KEY=0x123456789abcdef...

# RPC endpoint для Base сети
RPC_URL=https://base-mainnet.g.alchemy.com/v2/YOUR_API_KEY

# Количество токенов для свопа (начни с малого!)
SWAP_AMOUNT=50

# Проскальзывание в процентах (0.1-1%)
SLIPPAGE=1

# Интервал между свопами в миллисекундах
SWAP_INTERVAL=6000

# ═══════════════════════════════════════════════
# REWARDS И ПРОГРЕСС (опционально)
# ═══════════════════════════════════════════════

# Интервал проверки наград (по умолчанию: 30 секунд)
CHECK_REWARDS_INTERVAL=30000

# Cookie для получения детального прогресса (опционально)
OPENSEA_COOKIE=

# ═══════════════════════════════════════════════
# УСЛОВИЯ ОСТАНОВКИ (опционально, оставь пустым для ∞)
# ═══════════════════════════════════════════════

# Остановиться при достижении сундука
TARGET_CHEST=Topaz

# Остановиться при накоплении points
TARGET_POINTS=

# Остановиться при достижении звезд в текущем сундуке (1/2/3)
TARGET_CHEST_TIER=

# Остановиться после N свапов
MAX_SWAPS=
```

### Шаг 3: Запуск

```bash
npm start
```

🎉 **Готово!** Бот начнет свопать токены и фармить rewards.

---

## 📖 Подробная настройка

### 🔑 Где взять PRIVATE_KEY

1. **MetaMask:**
   - Открой MetaMask
   - Нажми на три точки → Account details
   - Export Private Key
   - **⚠️ НИКОМУ НЕ ПОКАЗЫВАЙ ЭТОТ КЛЮЧ!**

2. **Формат:**
   ```
   PRIVATE_KEY=0x1234567890abcdef...
   ```
   - **Обязательно** с префиксом `0x`
   - Длина: 66 символов (0x + 64 hex символа)

### 🌐 Где взять RPC_URL

#### Вариант 1: Alchemy (рекомендуется)

1. Зайди на https://www.alchemy.com/
2. Создай бесплатный аккаунт
3. Create App:
   - Chain: **Base**
   - Network: **Base Mainnet**
4. Скопируй HTTPS endpoint:
   ```
   RPC_URL=https://base-mainnet.g.alchemy.com/v2/YOUR_API_KEY
   ```

#### Вариант 2: Infura

1. Зайди на https://www.infura.io/
2. Создай проект для Base network
3. Скопируй endpoint URL

#### Вариант 3: Публичный RPC (не рекомендуется)

```env
RPC_URL=https://mainnet.base.org
```
⚠️ Публичные RPC могут быть медленными и нестабильными.

### 💰 Где взять USDT/USDC в Base

1. **Bridge из Ethereum:**
   - https://bridge.base.org/
   - Переведи USDT или USDC из Ethereum в Base

2. **Купить на бирже:**
   - Coinbase → вывод на Base
   - Binance → вывод на Base (выбери сеть Base)

3. **Swap на Base:**
   - Uniswap: https://app.uniswap.org/
   - Выбери сеть Base и своп ETH → USDT/USDC

### 🍪 Как получить OPENSEA_COOKIE (опционально)

Нужно для отображения **детального прогресса** по Treasure Chests.

1. Открой https://opensea.io/rewards в браузере
2. Подключи свой wallet
3. Открой DevTools (F12 или Cmd+Option+I)
4. Вкладка **Application** → **Cookies** → https://opensea.io
5. Найди и скопируй следующие cookies:
   - `access_token`
   - `connected-account-server-hint`
   - `__cf_bm`
   - `cf_clearance`

6. Собери в одну строку через точку с запятой:
   ```env
   OPENSEA_COOKIE=access_token=eyJr...; connected-account-server-hint=0x...; __cf_bm=oVf6...; cf_clearance=pF6o...
   ```

⚠️ **Важно:** Cookie истекает через некоторое время (обычно 24-48 часов), придется обновлять.

**Без cookie** бот работает нормально, но не показывает детальный прогресс по сундукам.

---

## ⚙️ Конфигурация параметров

### 💱 Параметры свопа

| Параметр | Описание | Рекомендуемое | Диапазон |
|----------|----------|---------------|----------|
| `SWAP_AMOUNT` | Количество токенов | `50-100` | `10-1000`* |
| `SLIPPAGE` | Проскальзывание (%) | `1` | `0.1-5` |
| `SWAP_INTERVAL` | Задержка между свопами (мс) | `6000` | `3000-60000` |

*При больших суммах может не хватить ликвидности в OpenSea

#### Примеры настроек:

**Быстрый фарм:**
```env
SWAP_AMOUNT=100
SLIPPAGE=1
SWAP_INTERVAL=3000    # Каждые 3 секунды
```

**Экономный режим:**
```env
SWAP_AMOUNT=50
SLIPPAGE=0.5
SWAP_INTERVAL=30000   # Каждые 30 секунд
```

**Ночной фарм:**
```env
SWAP_AMOUNT=100
SLIPPAGE=1
SWAP_INTERVAL=10000   # Каждые 10 секунд
```

### 🎯 Условия остановки

Оставь **все пустыми** для бесконечной работы (♾️), или установи одно/несколько условий:

#### 1️⃣ По сундуку (Chest)

```env
TARGET_CHEST=Topaz
```

**Доступные сундуки:**
- `Wood` → `Iron` → `Steel` → `Titanium` → `Chromium` → `Cobalt`
- `Amethyst` → **`Topaz`** → `Sapphire` → `Ruby` → `Ember` → `Solar` → `Diamond`

Бот остановится когда достигнет указанного сундука.

#### 2️⃣ По звездам (Chest Tier)

```env
TARGET_CHEST_TIER=3
```

- `1` - первая звезда ⭐
- `2` - вторая звезда ⭐⭐
- `3` - третья звезда ⭐⭐⭐ (завершение сундука)

Бот остановится когда заработает указанное количество звезд в **текущем** сундуке.

#### 3️⃣ По очкам (Points)

```env
TARGET_POINTS=7665000
```

Бот остановится при накоплении указанного количества points.

**Требования по points для сундуков:**
- Cobalt: 1,965,000
- Amethyst: 3,765,000
- **Topaz: 7,665,000** ← популярная цель
- Sapphire: 13,665,000
- Ruby: 28,665,000

#### 4️⃣ По количеству свапов

```env
MAX_SWAPS=100
```

Бот сделает ровно указанное количество свапов и остановится.

#### Комбинирование условий

```env
TARGET_CHEST=Topaz
TARGET_POINTS=7665000
MAX_SWAPS=500
```

Бот остановится при **первом выполненном** условии (логика ИЛИ).

---

## 🎁 OpenSea Rewards

### Что такое Treasure Chests?

Система наград OpenSea, где ты зарабатываешь **points** за активность:
- 💱 Свопы токенов
- 🛒 Покупка/продажа NFT
- 📈 Торговый объем

### Структура наград

```
📦 CHEST (Сундук)
   ├─ ⭐ Tier 1 (первая звезда)
   ├─ ⭐⭐ Tier 2 (вторая звезда)
   └─ ⭐⭐⭐ Tier 3 (третья звезда)
       └─ → Следующий Chest
```

### Награды включают:

- 💰 **Токены** (USDC, WETH, OP, и др.) с USD стоимостью
- 🖼️ **NFT** - уникальные цифровые предметы
- 🏆 **Badges** - достижения и значки

### Просмотр наград

Бот автоматически показывает твой прогресс:

```
═══════════════════════════════════════════════
  🔷 CURRENT PROGRESS
═══════════════════════════════════════════════

📦 Chest: Cobalt (Level 6)
⭐ Stars: 1/3
🎯 Points: 2,007,273
📅 Season Ends: 11/15/2025, 5:00:00 PM

═══════════════════════════════════════════════
  🟡 PROGRESS TO TOPAZ
═══════════════════════════════════════════════

🎯 Target: Topaz Chest (Level 8)
📊 Need: 7,665,000 points
✅ Have: 2,007,273 points
⏳ Remaining: 5,657,727 points
📈 Progress: 26.18%

➡️  Next: 💜 Amethyst (Level 7)
```

### Как клеймить награды

1. Зайди на https://opensea.io/rewards
2. Подключи свой wallet
3. Нажми "Claim" на доступных наградах

⚠️ Бот **НЕ клеймит** автоматически - только показывает прогресс.

---

## 📊 Что показывает бот

### При запуске:

```
🚀 OpenSea Swap Bot Starting...
✅ Connected to Base network

📊 Bot Configuration:
Wallet: 0xYourWalletAddress...
Swap Amount: 100 tokens
Slippage: 1%
Interval: 6000ms

🎯 Stop Conditions:
Target Chest: Topaz
Max Swaps: 500

ETH Balance: 0.1107 ETH

🎁 Checking OpenSea Rewards...
[Показывает текущий прогресс]

🔄 Starting swap cycles...
```

### Во время работы:

```
💱 Quote: 100 USDT → 99.82 USDC
Price Impact: 0.18%

⛽ Gas estimation: 0.000124 ETH
📝 Approval confirmed
✅ Swap completed! TX: 0xe084c61e...

Progress: 47/500 swaps

⏳ Waiting 6s until next swap...
```

### При достижении цели:

```
🎉 Target Chest "Topaz" reached! Current: Topaz Chest (Level 8)
🎯 Final Points: 7,682,451

🏁 Bot stopped. Target reached!
Total swaps completed: 347

✨ Session complete! ✨
```

---

## 📁 Структура проекта

```
opensea-swap-bot/
├── src/
│   ├── config/
│   │   └── constants.js          # Адреса токенов, Chain ID
│   ├── services/
│   │   ├── graphql.js            # OpenSea GraphQL API
│   │   ├── blockchain.js         # Web3 операции (approve, swap)
│   │   ├── swapper.js            # Логика свопов
│   │   └── rewards.js            # OpenSea Rewards отслеживание
│   └── index.js                  # Главный файл бота
│
├── check-rewards.js              # Утилита для проверки наград
├── package.json                  # Зависимости
├── .env                          # Конфигурация (НЕ коммитить!)
│
└── Документация/
    ├── README.md                 # Этот файл
    
```

---

## 🛠️ Дополнительные команды

### Проверка rewards без запуска бота

```bash
node check-rewards.js
```

Покажет текущий статус наград без выполнения свопов.

### Установка зависимостей

```bash
npm install
```

Установит все необходимые пакеты:
- `ethers` - для работы с blockchain
- `axios` - для HTTP запросов
- `dotenv` - для переменных окружения

---

## 🔧 Технические детали

### Адреса контрактов (Base Mainnet)

| Токен | Адрес | Decimals |
|-------|-------|----------|
| USDT | `0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2` | 6 |
| USDC | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | 6 |

### OpenSea API

- **Endpoint:** `https://gql.opensea.io/graphql`
- **Метод:** POST
- **Headers:** 
  - `x-app-id: os2-web`
  - `Content-Type: application/json`

### Как работает своп

1. **Получить Quote** - GraphQL запрос на OpenSea
2. **Approve токен** - разрешить контракту тратить токены
3. **Получить Gas параметры** - динамически из сети Base
4. **Выполнить своп** - отправить транзакцию
5. **Дождаться подтверждения** - отследить tx в blockchain

### Gas оптимизация

Бот автоматически:
- Получает текущую base fee из сети
- Рассчитывает оптимальные `maxFeePerGas` и `maxPriorityFeePerGas`
- Использует умножители для надежности (1.5x base fee)

---

## 🐛 Troubleshooting

### ❌ Ошибка: "Insufficient liquidity"

**Причина:** На OpenSea недостаточно ликвидности для такой суммы свопа.

**Решение:**
```env
SWAP_AMOUNT=50    # Уменьши сумму
```

Начни с 50 токенов, постепенно увеличивай если работает стабильно.

---

### ❌ Ошибка: "Insufficient balance"

**Причина:** Недостаточно USDT или USDC на wallet.

**Решение:**
1. Проверь баланс: https://basescan.org/address/ТВОЙ_АДРЕС
2. Пополни USDT или USDC через bridge/биржу

---

### ❌ Ошибка: "Insufficient gas"

**Причина:** Недостаточно ETH для оплаты комиссий.

**Решение:**
Переведи ETH в Base сеть (~0.01 ETH хватит на много свопов):
- https://bridge.base.org/
- Или купи ETH на Coinbase и выведи на Base

---

### ❌ Ошибка: "Wrong network"

**Причина:** RPC_URL указывает на другую сеть (не Base).

**Решение:**
```env
RPC_URL=https://base-mainnet.g.alchemy.com/v2/YOUR_KEY
```

Убедись что это **Base Mainnet** (Chain ID: 8453).

---

### ⚠️ Rewards не отображаются детально

**Причина:** Нет `OPENSEA_COOKIE` в `.env`.

**Это нормально!** Бот работает, просто не показывает полную статистику.

**Решение (опционально):** Добавь cookie из браузера (см. раздел "Как получить OPENSEA_COOKIE").

---

### ⏱️ Бот медленно работает

**Причина:** Публичный RPC или перегруженный endpoint.

**Решение:** Используй Alchemy или Infura (бесплатно, но быстрее).

---

### 🔄 Своп застрял (pending)

**Причина:** Слишком низкий gas или перегрузка сети.

**Что делать:**
1. Дождись подтверждения (может занять 1-5 минут)
2. Проверь транзакцию: https://basescan.org/tx/TX_HASH
3. Если висит долго - можешь ускорить через MetaMask

---

## 🛡️ Безопасность

### ⚠️ КРИТИЧЕСКИ ВАЖНО

1. **НИКОГДА не делись PRIVATE_KEY**
   - Это полный доступ к твоим средствам
   - Не показывай в скриншотах, логах, чатах

2. **Не коммить `.env` в git**
   - `.env` уже в `.gitignore`
   - Проверь перед push: `git status`

3. **Используй отдельный wallet для бота**
   - Не держи там большие суммы
   - Только необходимый минимум для работы

4. **Начинай с малых сумм**
   - Протестируй на 50-100 токенов
   - Убедись что все работает
   - Потом увеличивай если нужно

### ✅ Рекомендации

- Мониторь баланс ETH (для gas)
- Следи за ценами gas в Base
- Периодически проверяй transactions: https://basescan.org
- Храни PRIVATE_KEY в надежном месте (password manager)

---

## 📈 Оптимизация фарминга

### Максимальный фарм points

```env
SWAP_AMOUNT=100           # Больше сумма = больше points
SLIPPAGE=1
SWAP_INTERVAL=5000        # Часто свопать (каждые 5 сек)
CHECK_REWARDS_INTERVAL=30000
TARGET_CHEST=Diamond      # До максимального сундука
```

⚠️ **Требуется:** Много USDT/USDC и ETH для gas.

### Экономный режим

```env
SWAP_AMOUNT=50
SLIPPAGE=0.5
SWAP_INTERVAL=60000       # Раз в минуту
CHECK_REWARDS_INTERVAL=3600000
TARGET_CHEST=Topaz        # Разумная цель
```

✅ **Подходит для:** Длительного фарма с малыми затратами.

### Тестирование

```env
SWAP_AMOUNT=50
SLIPPAGE=1
SWAP_INTERVAL=10000
MAX_SWAPS=10              # Всего 10 свопов
```

✅ **Подходит для:** Проверки работы бота.

---

## 📚 Дополнительная документация

- **[OPENSEA_GRAPHQL_STRUCTURE.md](./OPENSEA_GRAPHQL_STRUCTURE.md)** - структура API запросов
- **[REWARDS_FEATURE.md](./REWARDS_FEATURE.md)** - подробно о системе наград
- **[CHEST_PROGRESSION.md](./CHEST_PROGRESSION.md)** - все сундуки и требования
- **[STOP_CONDITIONS.md](./STOP_CONDITIONS.md)** - настройка условий остановки
- **[USAGE.md](./USAGE.md)** - примеры использования

---

## 🔗 Полезные ссылки

- **OpenSea Rewards:** https://opensea.io/rewards
- **OpenSea Swap:** https://opensea.io/swap
- **Base Block Explorer:** https://basescan.org
- **Base Bridge:** https://bridge.base.org
- **Alchemy (RPC):** https://www.alchemy.com
- **Infura (RPC):** https://www.infura.io

---

## 📝 Changelog

### v1.0.0 (Current)
- ✅ Автоматические USDT ↔ USDC свопы
- ✅ OpenSea Rewards интеграция
- ✅ Treasure Chests отслеживание
- ✅ Умные условия остановки
- ✅ Динамический gas
- ✅ Детальная статистика

---

## 📄 Лицензия

MIT License - используй свободно!

---

## 🤝 Поддержка

Возникли проблемы? 
- Проверь раздел **Troubleshooting**
- Прочитай **дополнительную документацию**
- Проверь логи бота для деталей ошибок

---

## ⚡ Quick Reference

```bash
# Установка
npm install

# Запуск бота
npm start

# Только проверка наград
node check-rewards.js
```

**Минимальная конфигурация `.env`:**
```env
PRIVATE_KEY=0x...
RPC_URL=https://base-mainnet.g.alchemy.com/v2/...
SWAP_AMOUNT=50
SLIPPAGE=1
SWAP_INTERVAL=6000
```

🎉 **Happy farming!**

---

**Создано с использованием:**
- [ethers.js](https://docs.ethers.org/) v6 - Web3 библиотека
- [axios](https://axios-http.com/) - HTTP клиент
- OpenSea GraphQL API - Swap & Rewards
- Base Network - Layer 2 Ethereum
