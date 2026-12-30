**ابزار Docker** برنامه و هر چیزی را که لازم دارد در یک _کانتینر_ بسته‌بندی می‌کند: پردازشی سبک و ایزوله که روی هر میزبانی یکسان اجرا می‌شود. ایمیج‌ها نقشه‌های تغییرناپذیرند و کانتینرها نمونه‌های در حال اجرای آن‌ها.

- **ایمیج (Image)**: قالب آماده فقط‌خواندنی که از یک `Dockerfile` ساخته می‌شود
- **کانتینر (Container)**: نمونه در حال اجرا (یا متوقف‌شده) یک ایمیج
- **فضای ذخیره‌سازی (Volume)**: داده‌هایی که پس از حذف کانتینر هم باقی می‌مانند
- **شبکه (Network)**: شبکه‌ای مجازی که کانتینرها در آن با نام به هم دسترسی دارند
- **رجیستری (Registry)**: جایی که ایمیج‌ها به آن push و از آن pull می‌شوند (Docker Hub، GHCR، ECR، …)

> 💡 هر زیرفرمان راهنمای خودش را دارد: `docker run --help`، `docker compose up --help`.

## ⚡ پرکاربردترین فرمان‌ها

| فرمان                            | کاری که انجام می‌دهد                           |
| -------------------------------- | ---------------------------------------------- |
| `docker ps -a`                   | فهرست همه کانتینرها، چه در حال اجرا و چه متوقف |
| `docker images`                  | فهرست ایمیج‌های محلی                           |
| `docker run -it --rm <image> sh` | شل یک‌بارمصرف در یک کانتینر تازه               |
| `docker exec -it <container> sh` | شل درون یک کانتینر _در حال اجرا_               |
| `docker logs -f <container>`     | دنبال کردن خروجی کانتینر                       |
| `docker build -t <name>:<tag> .` | ساخت ایمیج از `Dockerfile` محلی                |
| `docker compose up -d --build`   | ساخت دوباره و راه‌اندازی کل استک               |
| `docker system df`               | نمایش آنچه دیسک را پر کرده است                 |

## 🧭 عمومی

```bash
# راه‌اندازی Docker daemon (معمولاً کار مدیر سرویس سیستم است)
dockerd

# راهنمای اصلی؛ برای همه زیرفرمان‌ها هم کار می‌کند
docker --help

# اطلاعات کل سیستم: درایور ذخیره‌سازی، منابع، هشدارها
docker info

# نسخه کلاینت و سرور
docker version

# فهرست contextها (سوکت محلی، میزبان‌های راه دور، ...)
docker context ls

# اجرای همین فرمان‌ها روی یک daemon دیگر
docker context use <ctx>

# جریان زنده رویدادهای daemon
docker events
```

## 📦 ایمیج‌ها

هر ایمیج پشته‌ای از لایه‌های فقط‌خواندنی است: کد، محیط اجرا، کتابخانه‌ها و تنظیمات در کنار هم.

```bash
# ساخت از Dockerfile همین پوشه
docker build -t <image> .

# ساخت و تگ زدن، مثلاً myapp:1.2
docker build -t <image>:<tag> .

# ساخت دوباره همه لایه‌ها از صفر
docker build -t <image> . --no-cache

# استفاده از Dockerfile در مسیری دیگر
docker build -f <path>/Dockerfile -t <image> .

# ارسال آرگومان ساخت
docker build --build-arg KEY=value -t <image> .

# توقف در یک مرحله از ساخت چندمرحله‌ای
docker build --target <stage> -t <image> .

# ساخت برای معماری دیگر
docker build --platform linux/amd64 -t <image> .

# فهرست ایمیج‌های محلی
docker images

# همراه با لایه‌های میانی
docker images -a

# افزودن نام برای یک رجیستری
docker tag <image> <user>/<image>:<tag>

# فراداده کامل به‌صورت JSON
docker inspect <image>

# لایه‌ها، اندازه‌ها و فرمان‌های سازنده آن‌ها
docker history <image>

# حذف ایمیج
docker rmi <image>

# حذف اجباری ایمیجی که کانتینرها هنوز به آن ارجاع دارند
docker rmi -f <image>

# حذف ایمیج‌های بی‌نام (dangling)
docker image prune

# حذف همه ایمیج‌هایی که هیچ کانتینری از آن‌ها استفاده نمی‌کند
docker image prune -a

# خروجی گرفتن از ایمیج در یک فایل tar
docker save -o <file>.tar <image>

# وارد کردن ایمیج از یک فایل tar
docker load -i <file>.tar
```

## 🐳 رجیستری‌ها و Docker Hub

رجیستری عمومی پیش‌فرض [Docker Hub](https://hub.docker.com) است؛ همین فرمان‌ها با هر رجیستری دیگری هم کار می‌کنند.

```bash
# ورود به Docker Hub
docker login -u <username>

# ورود به رجیستری خصوصی (GHCR، ECR، ...)
docker login <registry-url>

# حذف اطلاعات ورود ذخیره‌شده
docker logout

# جستجوی Docker Hub از ترمینال
docker search <term>

# دریافت تگ :latest
docker pull <image>

# دریافت یک تگ مشخص
docker pull <image>:<tag>

# دریافت برای معماری دیگر
docker pull --platform linux/arm64 <image>

# انتشار ایمیج
docker push <user>/<image>:<tag>

# معماری‌های موجود برای یک تگ
docker manifest inspect <image>:<tag>
```

## 🚢 اجرای کانتینرها

```bash
# ساخت و شروع کانتینر
docker run <image>

# تعیین نام ثابت برای آن
docker run --name <container> <image>

# حالت جداشده (detached): اجرا در پس‌زمینه
docker run -d <image>

# شل تعاملی (در ایمیج‌های کوچک sh)
docker run -it <image> bash

# حذف کانتینر به محض خروج
docker run --rm <image>

# انتشار یک پورت، مثلاً -p 8080:80
docker run -p <host>:<container> <image>

# انتشار همه پورت‌های معرفی‌شده با EXPOSE روی پورت‌های تصادفی
docker run -P <image>

# تعیین متغیر محیطی
docker run -e KEY=value <image>

# خواندن متغیرهای محیطی از فایل
docker run --env-file ./.env <image>

# اتصال یک volume نام‌دار
docker run -v <volume>:/data <image>

# اتصال پوشه فعلی (bind mount)
docker run -v $(pwd):/app <image>

# اتصال پوشه فعلی به‌صورت فقط‌خواندنی
docker run -v $(pwd):/app:ro <image>

# تعیین پوشه کاری
docker run -w /app <image> <command>

# اجرا با UID/GID خودتان، نه root
docker run -u $(id -u):$(id -g) <image>

# اتصال به شبکه تعریف‌شده کاربر
docker run --network <network> <image>

# سیاست راه‌اندازی مجدد؛ جدول گزینه‌ها در پایین را ببینید
docker run --restart unless-stopped <image>

# محدود کردن منابع قابل استفاده
docker run --memory 512m --cpus 1.5 <image>

# جایگزینی entrypoint ایمیج
docker run --entrypoint <cmd> <image>

# ساخت بدون شروع
docker create --name <container> <image>
```

## 🎛 مدیریت کانتینرها

```bash
# کانتینرهای در حال اجرا
docker ps

# همه کانتینرها، در حال اجرا یا خارج‌شده
docker ps -a

# فقط شناسه‌ها؛ مناسب برای اسکریپت‌نویسی
docker ps -q

# فیلتر بر اساس status، name، label، ancestor و ...
docker ps --filter "status=exited"

# شروع کانتینر متوقف‌شده
docker start <container>

# توقف آرام (اول SIGTERM، بعد SIGKILL)
docker stop <container>

# توقف و شروع دوباره
docker restart <container>

# ارسال فوری SIGKILL
docker kill <container>

# متوقف کردن موقت همه پردازش‌های کانتینر
docker pause <container>

# ادامه دادن آن‌ها
docker unpause <container>

# حذف کانتینر متوقف‌شده
docker rm <container>

# توقف و حذف در یک مرحله
docker rm -f <container>

# تغییر نام کانتینر
docker rename <old> <new>

# تغییر محدودیت منابع یا سیاست راه‌اندازی مجدد، بدون توقف
docker update --restart=always <container>

# حذف همه کانتینرهای متوقف‌شده
docker container prune

# انتظار تا خروج کانتینر و سپس نمایش کد خروج
docker wait <container>
```

## 🔍 بررسی و اشکال‌زدایی

```bash
# شل درون کانتینر در حال اجرا
docker exec -it <container> bash

# برای ایمیج‌هایی از نوع alpine/distroless
docker exec -it <container> sh

# ورود با کاربر root برای نصب ابزارهای اشکال‌زدایی
docker exec -it -u root <container> sh

# اجرای یک فرمان تکی
docker exec <container> <command>

# نمایش خروجی کانتینر
docker logs <container>

# دنبال کردن خروجی، مثل tail -f
docker logs -f <container>

# صد خط آخر، همراه با مهر زمانی
docker logs --tail 100 -t <container>

# فقط 10 دقیقه اخیر
docker logs --since 10m <container>

# جزئیات سطح پایین به‌صورت JSON
docker inspect <container>

# فقط یک فیلد، با قالب آماده Go
docker inspect -f '{{.State.Status}}' <container>

# نشانی IP کانتینر در bridge پیش‌فرض
docker inspect -f '{{.NetworkSettings.IPAddress}}' <container>

# مصرف زنده CPU/memory/IO همه کانتینرها
docker stats

# پردازش‌های در حال اجرا درون کانتینر
docker top <container>

# نگاشت پورت‌های منتشرشده
docker port <container>

# تغییرات سیستم فایل از زمان شروع
docker diff <container>

# کپی فایل از کانتینر به بیرون
docker cp <container>:/path/file ./

# کپی فایل به درون کانتینر
docker cp ./file <container>:/path/

# ذخیره اسنپ‌شات کانتینر به‌صورت ایمیج جدید
docker commit <container> <image>:<tag>

# اتصال به پردازش اصلی (جدا شدن با Ctrl-P Ctrl-Q)
docker attach <container>
```

## 💾 فضای ذخیره‌سازی (Volumes)

داده‌ها در volume بیرون از لایه نوشتنی کانتینر نگه‌داری می‌شوند؛ پس با `docker rm` و ارتقای ایمیج از بین نمی‌روند.

```bash
# ساخت volume نام‌دار
docker volume create <volume>

# فهرست volumeها
docker volume ls

# درایور، نقطه اتصال، برچسب‌ها
docker volume inspect <volume>

# حذف volume (همراه با داده‌هایش)
docker volume rm <volume>

# حذف همه volumeهای بی‌استفاده
docker volume prune

# استفاده از volume نام‌دار با مدیریت Docker
docker run -v <volume>:/data <image>

# اتصال پوشه‌ای از میزبان (bind mount)
docker run -v $(pwd):/app <image>

# نحو صریح bind mount
docker run --mount type=bind,src=$(pwd),dst=/app <image>

# همان volume نام‌دار، با نحو کامل --mount
docker run --mount type=volume,src=<volume>,dst=/data <image>

# فضای موقت درون حافظه
docker run --tmpfs /tmp <image>
```

> 💡 پشتیبان‌گیری از volume: `docker run --rm -v <volume>:/data -v $(pwd):/backup alpine tar czf /backup/backup.tar.gz -C /data .`

## 🌐 شبکه‌ها

کانتینرهایی که در یک شبکه تعریف‌شده کاربر باشند، یکدیگر را با نام کانتینر پیدا می‌کنند.

```bash
# فهرست شبکه‌ها
docker network ls

# ساخت شبکه bridge
docker network create <network>

# ساخت شبکه با زیرشبکه ثابت
docker network create --driver bridge --subnet 172.30.0.0/16 <network>

# زیرشبکه و کانتینرهای متصل
docker network inspect <network>

# اتصال یک کانتینر در حال اجرا
docker network connect <network> <container>

# جدا کردن آن
docker network disconnect <network> <container>

# حذف شبکه
docker network rm <network>

# حذف همه شبکه‌های بی‌استفاده
docker network prune

# استفاده مشترک از پشته شبکه میزبان (Linux)
docker run --network host <image>

# بدون هیچ شبکه‌ای
docker run --network none <image>
```

## 🧩 ابزار Docker Compose

با Compose یک برنامه چندکانتینری در یک فایل `compose.yaml` (یا `docker-compose.yml`) توصیف می‌شود.

```bash
# شروع همه سرویس‌ها در پیش‌زمینه
docker compose up

# شروع در پس‌زمینه
docker compose up -d

# ابتدا ساخت دوباره ایمیج‌ها
docker compose up -d --build

# شروع یک سرویس و وابستگی‌هایش
docker compose up -d <service>

# توقف و حذف کانتینرها و شبکه‌ها
docker compose down

# توقف و حذف، همراه با volumeهای نام‌دار
docker compose down -v

# وضعیت سرویس‌های پروژه
docker compose ps

# دنبال کردن لاگ همه سرویس‌ها
docker compose logs -f

# دنبال کردن لاگ یک سرویس
docker compose logs -f <service>

# ساخت (دوباره) ایمیج سرویس‌ها
docker compose build

# دریافت ایمیج سرویس‌ها
docker compose pull

# شل درون سرویس در حال اجرا
docker compose exec <service> sh

# فرمان تکی در یک کانتینر جدید
docker compose run --rm <service> <cmd>

# راه‌اندازی مجدد یک سرویس
docker compose restart <service>

# توقف کانتینرها بدون حذف آن‌ها
docker compose stop

# شروع دوباره آن‌ها
docker compose start

# اعتبارسنجی و نمایش پیکربندی نهایی
docker compose config

# پردازش‌های در حال اجرا در هر سرویس
docker compose top

# استفاده از یک فایل compose مشخص
docker compose -f <file> up -d

# همراه با سرویس‌های یک پروفایل
docker compose --profile <name> up -d

# ساخت دوباره/همگام‌سازی خودکار با تغییر فایل‌ها
docker compose watch
```

## 🧹 سیستم و پاک‌سازی

فضای دیسک خیلی زود پر می‌شود؛ این فرمان‌ها آن را پس می‌گیرند.

```bash
# فضای مصرفی ایمیج‌ها، کانتینرها، volumeها و کش
docker system df

# همان، با ریز جزئیات
docker system df -v

# کانتینرهای متوقف‌شده، ایمیج‌های بی‌نام، شبکه‌های بی‌استفاده
docker system prune

# همان، به‌علاوه همه ایمیج‌هایی که هیچ کانتینری از آن‌ها استفاده نمی‌کند
docker system prune -a

# همان، به‌علاوه volumeهای بی‌استفاده ⚠️ مخرب
docker system prune -a --volumes

# پاک کردن کش ساخت
docker builder prune

# ایمیج‌هایی که بیش از یک هفته استفاده نشده‌اند
docker image prune -a --filter "until=168h"
```

> ⚠️ گزینه `--volumes` داده‌هایی را حذف می‌کند که هیچ کانتینر در حال اجرایی از آن‌ها استفاده نمی‌کند. اول `docker volume ls` را بررسی کنید.

## 💡 فرمان‌های یک‌خطی کاربردی

```bash
# توقف همه کانتینرهای در حال اجرا
docker stop $(docker ps -q)

# حذف همه کانتینرها
docker rm -f $(docker ps -aq)

# حذف ایمیج‌های بی‌نام (dangling)
docker rmi $(docker images -qf dangling=true)

# ورود به شل تازه‌ترین کانتینر
docker exec -it $(docker ps -ql) sh

# محیط توسعه یک‌بارمصرف
docker run --rm -it -v $(pwd):/app -w /app node:22 sh

# دنبال کردن لاگ با بخشی از نام
docker logs -f $(docker ps -qf name=<partial>)

# فهرست همه mountهای یک کانتینر
docker inspect \
  -f '{{range .Mounts}}{{.Source}} -> {{.Destination}}{{println}}{{end}}' <container>
```

## 🛠 مرجع گزینه‌های پرکاربرد

| گزینه                         | معنی                                                         |
| ----------------------------- | ------------------------------------------------------------ |
| `-d`, `--detach`              | اجرا در پس‌زمینه                                             |
| `-it`                         | نشست تعاملی با TTY (برای شل)                                 |
| `--rm`                        | حذف کانتینر هنگام خروج                                       |
| `-p <host>:<container>`       | انتشار پورت روی میزبان                                       |
| `-v <src>:<dst>[:ro]`         | اتصال volume نام‌دار یا bind mount، در صورت نیاز فقط‌خواندنی |
| `-e KEY=value` / `--env-file` | متغیرهای محیطی                                               |
| `--name`                      | تعیین نام ثابت برای کانتینر                                  |
| `--network`                   | اتصال به شبکه                                                |
| `--restart`                   | `no`, `on-failure`, `always`, `unless-stopped`               |
| `-u <uid>:<gid>`              | اجرا با یک کاربر مشخص                                        |
| `-w <dir>`                    | پوشه کاری درون کانتینر                                       |
| `--memory` / `--cpus`         | محدودیت منابع                                                |
| `--platform`                  | معماری مقصد، مثلاً `linux/arm64`                             |

## 📚 منابع

- [مستندات رسمی](https://docs.docker.com)
- [برنامه Docker Desktop (Mac، Linux، Windows)](https://docs.docker.com/desktop)
- [مرجع CLI](https://docs.docker.com/reference/cli/docker/)
- [مرجع Dockerfile](https://docs.docker.com/reference/dockerfile/)
- [مرجع فایل Compose](https://docs.docker.com/reference/compose-file/)
- [پروژه‌های نمونه Awesome Compose](https://github.com/docker/awesome-compose)
