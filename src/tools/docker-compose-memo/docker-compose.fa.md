**ابزار Docker Compose** یک برنامه چندکانتینری را در یک فایل YAML توصیف و با یک فرمان اجرا می‌کند. در این فایل _سرویس‌ها_ (کانتینرها) و همچنین _شبکه‌ها_ و _volumeها_ و _secretها_ و _configهای_ مورد استفاده آن‌ها تعریف می‌شوند.

> ℹ️ کلید `version:` در ابتدای فایل منسوخ شده است و Compose Spec آن را نادیده می‌گیرد. فایل را با `services:` شروع کنید.

## 📁 نام فایل‌ها و اولویت آن‌ها

| فایل                    | نقش                                                               |
| ----------------------- | ----------------------------------------------------------------- |
| `compose.yaml`          | نام ترجیحی (`compose.yml` هم کار می‌کند)                          |
| `docker-compose.yaml`   | نام قدیمی که هنوز پشتیبانی می‌شود                                 |
| `compose.override.yaml` | به‌طور خودکار روی فایل پایه ادغام می‌شود                          |
| `-f a.yaml -f b.yaml`   | فهرست صریح؛ فایل‌های بعدی، قبلی‌ها را بازنویسی می‌کنند            |
| `.env`                  | متغیرهای جایگزینی (interpolation) که از پوشه پروژه خوانده می‌شوند |

```bash
# بررسی نتیجه نهایی Compose پس از ادغام و جایگزینی متغیرها
docker compose config

# استفاده از مجموعه‌ای مشخص از فایل‌ها
docker compose -f compose.yaml -f compose.prod.yaml up -d
```

### قواعد دردسرساز YAML

- برای هر سطح تورفتگی دو فاصله، و هرگز tab
- کلیدها و مقدارها به حروف بزرگ و کوچک حساس‌اند
- فهرست‌ها با `-` نوشته می‌شوند؛ هر رشته‌ای را که `:`، `#`، `{`، `}` یا یک `*` در ابتدا دارد، داخل کوتیشن بگذارید
- مقدارهای `yes`/`no`/`on`/`off` بولی‌اند؛ اگر منظورتان خود کلمه است، آن را داخل کوتیشن بگذارید

## 🧱 ساختار حداقلی

```yaml
services:
  web:
    image: nginx:1.27
    ports:
      - '8080:80'
    depends_on:
      - api

  api:
    build: .
    environment:
      DATABASE_URL: postgres://db:5432/app
    networks:
      - backend

networks:
  backend:

volumes:
  db-data:
```

## ⚙️ گزینه‌های سرویس

```yaml
services:
  app:
    # ایمیج از کجا می‌آید
    image: myapp:1.2
    build: .
    pull_policy: always

    # هویت و چرخه عمر
    container_name: myapp
    hostname: app
    restart: unless-stopped
    init: true
    stop_grace_period: 30s

    # چه چیزی اجرا می‌شود
    entrypoint: ['/entrypoint.sh']
    command: ['node', 'server.js']
    working_dir: /app
    user: '1000:1000'

    # پیکربندی
    environment:
      NODE_ENV: production
      API_KEY: ${API_KEY}
    env_file:
      - .env
      - .env.production

    # ارتباطات شبکه
    ports:
      - '8080:80'
    expose:
      - '9000'
    networks:
      - frontend
    extra_hosts:
      - 'host.docker.internal:host-gateway'
    dns:
      - 1.1.1.1

    # فضای ذخیره‌سازی
    volumes:
      - db-data:/var/lib/data
      - ./src:/app/src:ro
    tmpfs:
      - /tmp

    # ترتیب اجرا و سلامت
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ['CMD', 'curl', '-f', 'http://localhost/health']
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 20s

    # دسترسی به میزبان و محدودیت‌ها
    cap_add:
      - SYS_PTRACE
    devices:
      - /dev/dri:/dev/dri
    ulimits:
      nofile: 65535
    deploy:
      resources:
        limits:
          cpus: '1.5'
          memory: 512M

    # اطلاعات جانبی
    labels:
      com.example.team: platform
    logging:
      driver: json-file
      options:
        max-size: '10m'
        max-file: '3'
```

## 🏗 گزینه‌های ساخت

```yaml
services:
  app:
    build:
      context: .
      dockerfile: docker/Dockerfile
      target: production
      args:
        NODE_VERSION: '22'
      cache_from:
        - myapp:cache
      secrets:
        - npmrc
      platforms:
        - linux/amd64
        - linux/arm64
    image: myapp:1.2 # نامی که به ایمیج ساخته‌شده داده می‌شود
```

## 📦 فضای ذخیره‌سازی (Volumes)

```yaml
services:
  db:
    volumes:
      # اتصال volume نام‌دار: مدیریت با Docker، با 'down' حذف نمی‌شود
      - db-data:/var/lib/postgresql/data
      # اتصال bind mount: مسیری روی میزبان، فقط‌خواندنی
      - ./config:/etc/app:ro
      # اتصال volume بی‌نام: node_modules را از bind mount بالا جدا نگه می‌دارد
      - /app/node_modules
      # نحو کامل
      - type: bind
        source: ./src
        target: /app/src
        read_only: true

volumes:
  db-data:
  shared:
    external: true # بیرون از Compose ساخته شده است
  nfs-data:
    driver_opts:
      type: nfs
      o: addr=10.0.0.10,rw
      device: ':/exports/data'
```

## 🌐 شبکه‌ها

```yaml
services:
  web:
    networks:
      - frontend
  api:
    networks:
      frontend:
        aliases:
          - api.internal
      backend:

networks:
  frontend:
    driver: bridge
  backend:
    internal: true # بدون دسترسی به بیرون
  existing:
    external: true
    name: some-other-network
```

> 💡 ابزار Compose برای هر پروژه یک شبکه پیش‌فرض می‌سازد و همه سرویس‌ها به آن می‌پیوندند؛ پس کانتینرها از همان ابتدا با نام سرویس به هم دسترسی دارند. فقط وقتی شبکه تعریف کنید که می‌خواهید چیزهایی را از هم _جدا_ کنید.

## 🔀 پورت‌ها

```yaml
services:
  web:
    ports:
      - '8080:80' # اول پورت میزبان، بعد پورت کانتینر
      - '127.0.0.1:8080:80' # فقط روی یک رابط شبکه
      - '8080-8090:80-90' # یک بازه
      - '80' # پورت تصادفی روی میزبان
      - target: 80 # نحو کامل
        published: '8080'
        protocol: tcp
        mode: host
```

## 🧬 متغیرهای محیطی

```yaml
services:
  app:
    environment:
      # شکل map (ترجیحی)
      LOG_LEVEL: debug
      # گرفتن مقدار از shell یا .env
      API_KEY: ${API_KEY}
      # با مقدار پیش‌فرض، و با الزام قطعی
      PORT: ${PORT:-3000}
      DB_URL: ${DB_URL:?DB_URL must be set}
    env_file:
      - path: .env.production
        required: false
```

```bash
# متغیرها به همین ترتیب اولویت خوانده می‌شوند: shell، .env و --env-file
API_KEY=abc docker compose up -d
docker compose --env-file .env.staging up -d
```

## 🩺 بررسی سلامت و ترتیب شروع

گزینه `depends_on` به‌تنهایی فقط منتظر _شروع_ کانتینر می‌ماند. به‌جای آن منتظر **سالم بودن** کانتینر بمانید:

```yaml
services:
  db:
    image: postgres:16
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U postgres']
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 30s

  api:
    image: myapi
    depends_on:
      db:
        condition: service_healthy # یا service_started، service_completed_successfully
```

## 🔄 سیاست‌های راه‌اندازی مجدد

| سیاست            | رفتار                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------- |
| `no`             | هرگز دوباره راه‌اندازی نمی‌شود (پیش‌فرض)                                                     |
| `on-failure`     | فقط با کد خروج غیرصفر دوباره راه‌اندازی می‌شود؛ `on-failure:5` تعداد تلاش‌ها را محدود می‌کند |
| `always`         | همیشه دوباره راه‌اندازی می‌شود، حتی پس از راه‌اندازی مجدد daemon                             |
| `unless-stopped` | مثل `always`، اما اگر خودتان متوقفش کرده باشید متوقف می‌ماند                                 |

## 🧩 پروفایل‌ها

پروفایل‌ها سرویس‌های اختیاری را کنار نگه می‌دارند تا وقتی که خودتان آن‌ها را بخواهید.

```yaml
services:
  web:
    image: nginx # بدون پروفایل: همیشه شروع می‌شود

  debug:
    image: busybox
    command: top
    profiles: [debug]

  seed:
    image: myapp
    command: npm run seed
    profiles: [tools]
```

```bash
# شروع سرویس‌های پیش‌فرض به‌علاوه یک پروفایل
docker compose --profile debug up -d

# چند پروفایل با هم
docker compose --profile debug --profile tools up -d

# متغیر COMPOSE_PROFILES هم کار می‌کند
COMPOSE_PROFILES=debug,tools docker compose up -d
```

## 👀 حالت Watch

فرمان `docker compose watch` هنگام ویرایش، فایل‌ها را خودکار همگام‌سازی یا ایمیج را دوباره می‌سازد؛ چرخه توسعه‌ای بدون دردسرهای bind mount.

```yaml
services:
  web:
    build: .
    develop:
      watch:
        - action: sync
          path: ./src
          target: /app/src
        - action: rebuild
          path: package.json
        - action: sync+restart
          path: ./config
          target: /etc/app
```

```bash
docker compose watch
```

## ♻️ استفاده دوباره: include، extends و anchorها

```yaml
# افزودن یک فایل compose دیگر، انگار همین‌جا نوشته شده باشد
include:
  - path: ./monitoring/compose.yaml

services:
  # ارث‌بری از تعریف یک سرویس دیگر
  worker:
    extends:
      file: common.yaml
      service: base-app
    command: ["node", "worker.js"]

# استفاده از anchorهای YAML برای بخش‌های تکراری
x-logging: &default-logging
  driver: json-file
  options:
    max-size: "10m"

services:
  api:
    logging: *default-logging
  web:
    logging: *default-logging
```

## 🔐 داده‌های محرمانه و پیکربندی‌ها (Secrets & Configs)

برای secretهای مبتنی بر فایل، Compose معمولی کافی است: هر کدام به‌صورت فقط‌خواندنی در `/run/secrets/<name>` mount می‌شود. secretها و configهای خارجی (external) به Swarm نیاز دارند.

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password
    configs:
      - source: pg_conf
        target: /etc/postgresql/postgresql.conf

secrets:
  db_password:
    file: ./db_password.txt
  api_token:
    external: true # فقط در Swarm

configs:
  pg_conf:
    file: ./postgresql.conf
```

## 🖥 دسترسی به GPU و دستگاه‌ها

```yaml
services:
  # کارت NVIDIA: به NVIDIA Container Toolkit روی میزبان نیاز دارد
  cuda-app:
    image: nvidia/cuda:12.4.1-base-ubuntu22.04
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: all # یا: device_ids: ["0"]
              capabilities: [gpu]

  # گرافیک مجتمع Intel: اجرای VAAPI/OpenCL از طریق دستگاه render
  igpu-app:
    image: intel/openvino
    devices:
      - /dev/dri:/dev/dri
    group_add:
      - video
```

## 🚀 فرمان‌های روزمره

```bash
# شروع همه چیز در پس‌زمینه
docker compose up -d

# ابتدا ساخت دوباره ایمیج‌ها
docker compose up -d --build

# شروع یک سرویس و وابستگی‌هایش
docker compose up -d <service>

# ساخت دوباره کانتینرها حتی اگر چیزی تغییر نکرده باشد
docker compose up -d --force-recreate

# توقف و حذف کانتینرها و شبکه‌ها
docker compose down

# همراه با حذف volumeهای نام‌دار و ایمیج‌های محلی
docker compose down -v --rmi local

# آنچه در حال اجراست، همراه با وضعیت سلامت
docker compose ps

# دنبال کردن لاگ‌ها
docker compose logs -f
docker compose logs -f --tail 100 <service>

# شل درون سرویس در حال اجرا
docker compose exec <service> sh

# کانتینر یک‌بارمصرف برای یک کار
docker compose run --rm <service> npm test

# ساخت دوباره، دریافت، راه‌اندازی مجدد
docker compose build --no-cache
docker compose pull
docker compose restart <service>

# تغییر مقیاس یک سرویس بدون حالت (stateless)
docker compose up -d --scale worker=3

# اعتبارسنجی و نمایش پیکربندی نهایی
docker compose config
docker compose config --services

# پردازش‌ها و مصرف منابع
docker compose top
docker compose stats
```

## ⚔️ مقایسه Compose و استک‌های Swarm

هر دو فایل Compose را می‌خوانند، اما `docker stack deploy` زیرمجموعه متفاوتی از آن را رعایت می‌کند.

| کلید                          | `docker compose`                | `docker stack deploy`                                        |
| ----------------------------- | ------------------------------- | ------------------------------------------------------------ |
| `build:`                      | ✅ ساخت محلی                    | ❌ نادیده گرفته می‌شود؛ اول ایمیج را به یک رجیستری push کنید |
| `restart:`                    | ✅                              | ❌ از `deploy.restart_policy` استفاده کنید                   |
| `depends_on:`                 | ✅                              | ❌ نادیده گرفته می‌شود؛ به بررسی سلامت و تلاش مجدد تکیه کنید |
| `profiles:`                   | ✅                              | ❌                                                           |
| `develop.watch:`              | ✅                              | ❌                                                           |
| `deploy.replicas/placement`   | ❌ نادیده گرفته می‌شود          | ✅ مقیاس‌دهی با همین انجام می‌شود                            |
| `configs:` / `secrets:` خارجی | ❌ نوع خارجی به Swarm نیاز دارد | ✅                                                           |
| `healthcheck:`                | ✅                              | ✅ زمان‌بندی دوباره را هم هدایت می‌کند                       |
| `volumes:` / `networks:`      | ✅                              | ✅ (شبکه‌های overlay در Swarm)                               |

> 🧭 فایل `compose.yaml` را برای توسعه محلی و یک `stack.yaml` جدا را برای Swarm نگه دارید، یا بخش‌های مخصوص Swarm را در یک فایل override بگذارید.

## 📚 منابع

- [مرجع فایل Compose](https://docs.docker.com/reference/compose-file/)
- [مرجع CLI برای `docker compose`](https://docs.docker.com/reference/cli/docker/compose/)
- [قابلیت Compose watch](https://docs.docker.com/compose/how-tos/file-watch/)
- [متغیرهای محیطی و جایگزینی آن‌ها (interpolation)](https://docs.docker.com/compose/how-tos/environment-variables/)
- [راهنمای نصب NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html)
