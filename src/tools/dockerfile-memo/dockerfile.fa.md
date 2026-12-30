هر **Dockerfile** دستور پخت یک ایمیج است: دستورها به ترتیب اجرا می‌شوند و بیشترشان یک لایه اضافه می‌کنند. لایه‌ها کش می‌شوند؛ پس ترتیب نوشتن آن‌ها تعیین می‌کند ساخت‌های بعدی چقدر سریع باشند.

```dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["node", "server.js"]
```

> 💡 فایل را با `# syntax=docker/dockerfile:1` شروع کنید تا frontend فعلی BuildKit را داشته باشید؛ همین خط heredoc، cache mount و secretهای زمان ساخت را فعال می‌کند.

## 📋 مرجع دستورها

| دستور         | کاربرد                                                          |
| ------------- | --------------------------------------------------------------- |
| `FROM`        | ایمیج پایه و شروع یک مرحله ساخت                                 |
| `ARG`         | متغیر زمان ساخت (`--build-arg`)                                 |
| `ENV`         | متغیر محیطی که در ایمیج نهایی می‌ماند                           |
| `WORKDIR`     | پوشه کاری برای دستورهای بعدی                                    |
| `COPY`        | کپی فایل‌ها از context (یا مرحله‌ای دیگر) به ایمیج              |
| `ADD`         | مثل `COPY`، اما از URL هم دریافت می‌کند و آرشیوها را باز می‌کند |
| `RUN`         | اجرای فرمان هنگام ساخت و ثبت نتیجه آن                           |
| `CMD`         | فرمان پیش‌فرض که در `docker run` به‌راحتی جایگزین می‌شود        |
| `ENTRYPOINT`  | فایل اجرایی که کانتینر همیشه اجرا می‌کند                        |
| `EXPOSE`      | مستند کردن پورتی که برنامه به آن گوش می‌دهد                     |
| `USER`        | کاربری که دستورهای بعدی و کانتینر با آن اجرا می‌شوند            |
| `VOLUME`      | اعلام مسیری که باید نقطه اتصال (mount point) باشد               |
| `HEALTHCHECK` | روش تشخیص سالم بودن کانتینر برای Docker                         |
| `LABEL`       | فراداده ایمیج                                                   |
| `SHELL`       | تغییر shell مورد استفاده در شکل shell دستورهای `RUN`/`CMD`      |
| `STOPSIGNAL`  | سیگنالی که برای توقف کانتینر فرستاده می‌شود                     |
| `ONBUILD`     | دستوری که وقتی این ایمیج پایه ایمیج دیگری شود اجرا می‌شود       |

## 🏗 ایمیج پایه و فراداده

```dockerfile
# نسخه ایمیج پایه را ثابت کنید؛ با 'latest' ساخت‌ها تکرارپذیر نیستند
FROM node:22-alpine

# نام‌گذاری مرحله تا مراحل بعدی بتوانند از آن کپی کنند
FROM golang:1.23 AS build

# با ARG پیش از اولین FROM می‌توان خود ایمیج پایه را پارامتری کرد
ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-alpine

# فراداده؛ کلیدهای OCI متداول‌ترین‌اند
LABEL org.opencontainers.image.source="https://github.com/acme/app"
LABEL org.opencontainers.image.description="Acme API"
```

## 📂 فایل‌ها و پوشه کاری

```dockerfile
# همیشه یک پوشه کاری با مسیر مطلق تعیین کنید
WORKDIR /app

# کپی از build context
COPY package*.json ./
COPY . .

# کپی و تعیین مالک در یک مرحله، بدون لایه اضافه برای chown
COPY --chown=node:node . .

# کپی با مجوزهای صریح
COPY --chmod=755 entrypoint.sh /usr/local/bin/

# کپی از مرحله‌ای دیگر، یا مستقیماً از ایمیجی دیگر
COPY --from=build /src/app /usr/local/bin/app
COPY --from=nginx:alpine /etc/nginx/nginx.conf /etc/nginx/nginx.conf

# دستور ADD آرشیوها را باز و URLها را دریافت می‌کند؛ اگر به این‌ها نیاز ندارید از COPY استفاده کنید
ADD archive.tar.gz /opt/
ADD https://example.com/file.tar.gz /tmp/

# اعلام نقطه اتصال برای داده‌هایی که نباید در ایمیج باشند
VOLUME ["/data"]
```

## ⚙️ مراحل ساخت

```dockerfile
# شکل shell: از طریق /bin/sh -c اجرا می‌شود
RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

# شکل exec: بدون shell، پس بدون globbing و جایگزینی متغیرها
RUN ["npm", "ci", "--omit=dev"]

# اسکریپت چندخطی خوانا با heredoc (BuildKit)
RUN <<EOF
set -eux
apk add --no-cache curl
adduser -D appuser
EOF

# نوع cache mount: نگه‌داشتن کش بسته‌ها بین ساخت‌ها
RUN --mount=type=cache,target=/root/.npm npm ci

# نوع secret mount: استفاده از اطلاعات ورود بدون ماندن آن در لایه‌ها
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci

# نوع bind mount: خواندن از context بدون کپی کردن در ایمیج
RUN --mount=type=bind,source=package.json,target=package.json npm ci
```

## 🚀 پیکربندی زمان اجرا

```dockerfile
# متغیرهای محیطی برای کانتینر در حال اجرا قابل مشاهده‌اند
ENV NODE_ENV=production
ENV PATH="/app/bin:$PATH"

# مستند کردن پورت؛ این دستور پورت را منتشر نمی‌کند، -p این کار را می‌کند
EXPOSE 3000

# هرچه زودتر از کاربر root خارج شوید
RUN adduser -D appuser
USER appuser

# به Docker بگویید چطور زنده بودن برنامه را بررسی کند
HEALTHCHECK --interval=30s --timeout=3s --start-period=20s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

# سیگنالی که پردازش را به‌درستی متوقف می‌کند
STOPSIGNAL SIGTERM

# فرمانی که کانتینر اجرا می‌کند
CMD ["node", "server.js"]
```

## ⚔️ مقایسه CMD و ENTRYPOINT

|                                | `CMD`                                    | `ENTRYPOINT`                                          |
| ------------------------------ | ---------------------------------------- | ----------------------------------------------------- |
| هدف                            | آرگومان‌های پیش‌فرض، یا کل فرمان پیش‌فرض | فایل اجرایی که ایمیج حول آن ساخته شده است             |
| `docker run <image> other-cmd` | کاملاً جایگزین می‌شود                    | همچنان اجرا می‌شود؛ آرگومان به انتهای آن اضافه می‌شود |
| گزینه جایگزینی                 | —                                        | `--entrypoint`                                        |
| کاربرد معمول                   | `CMD ["node", "server.js"]`              | `ENTRYPOINT ["python", "app.py"]`                     |

```dockerfile
# ترکیب هر دو: ENTRYPOINT فایل اجرایی است و CMD آرگومان‌های پیش‌فرض را نگه می‌دارد
ENTRYPOINT ["python", "app.py"]
CMD ["--port", "8000"]

# docker run image                 → python app.py --port 8000
# docker run image --port 9000     → python app.py --port 9000
```

> ⚠️ بهتر است از **شکل exec** (`["cmd", "arg"]`) استفاده کنید. شکل shell پردازش شما را در `/bin/sh -c` می‌پیچد؛ در نتیجه `SIGTERM` به برنامه نمی‌رسد و توقف آرام به kill شدن پس از ده ثانیه تبدیل می‌شود.

## 🧱 ساخت چندمرحله‌ای

چند دستور `FROM` در یک فایل: ساخت با یک مجموعه ابزار سنگین و تحویل فقط خروجی نهایی.

```dockerfile
# مرحله 1: ساخت
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# مرحله 2: ایمیجی که واقعاً تحویل داده می‌شود
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```dockerfile
# فایل دودویی کامپایل‌شده روی یک ایمیج پایه تقریباً خالی
FROM golang:1.23 AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /out/app ./cmd/app

FROM gcr.io/distroless/static-debian12
COPY --from=build /out/app /app
USER nonroot:nonroot
ENTRYPOINT ["/app"]
```

```bash
# ساخت فقط تا یک مرحله نام‌دار؛ مناسب برای مرحله test یا lint
docker build --target build -t app:build .
```

## 📁 فایل .dockerignore

همه محتوای build context به daemon فرستاده می‌شود و کش را بی‌اعتبار می‌کند. آنچه را برای ساخت لازم نیست کنار بگذارید:

```plaintext
.git
node_modules
dist
*.log
.env
Dockerfile
.dockerignore
```

## 🧠 بهترین روش‌ها

- **ترتیب بر اساس میزان تغییر**: اول ایمیج پایه، بعد فایل‌های وابستگی، سپس `npm ci`/`pip install` و در آخر کد منبع. ویرایش کد منبع نباید باعث نصب دوباره وابستگی‌ها شود.
- **نسخه‌ها را ثابت کنید**: `node:22.11-alpine`، نه `node:latest`.
- **برای هر گام منطقی یک `RUN`** بنویسید و نصب و پاک‌سازی را در همان لایه پشت سر هم بیاورید (`rm -rf /var/lib/apt/lists/*`)؛ وگرنه فایل‌های حذف‌شده همچنان به حجم ایمیج اضافه می‌کنند.
- **هرگز اطلاعات محرمانه را در ایمیج نگذارید.** فایل حذف‌شده در لایه زیرین باقی می‌ماند؛ از `--mount=type=secret` یا آرگومان‌های ساختی استفاده کنید که هیچ‌وقت به مرحله نهایی نمی‌رسند.
- **با کاربری غیر از root اجرا کنید** و مرحله نهایی را تا حد امکان کوچک نگه دارید (`alpine`، `distroless`، `scratch`).
- **از `COPY` استفاده کنید، نه `ADD`،** مگر اینکه مشخصاً دریافت از URL یا باز کردن آرشیو را بخواهید.
- **با `--platform` ترکیب کنید** تا ایمیج چندمعماری بسازید: `docker buildx build --platform linux/amd64,linux/arm64`.

## 🛠 ساخت و اجرا

```bash
# ساخت از Dockerfile همین پوشه
docker build -t my-app .

# ساخت بدون کش
docker build --no-cache -t my-app .

# استفاده از Dockerfile در جایی دیگر
docker build -f docker/Dockerfile.prod -t my-app .

# ارسال آرگومان ساخت
docker build --build-arg NODE_VERSION=20 -t my-app .

# ارسال secret (هرگز به لایه تبدیل نمی‌شود)
docker build --secret id=npmrc,src=$HOME/.npmrc -t my-app .

# ساخت برای معماری دیگر
docker buildx build --platform linux/arm64 -t my-app .

# بررسی لایه‌های نتیجه
docker history my-app

# اجرای آن
docker run -p 3000:3000 my-app
```

## 📄 مثال کامل

```dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine
LABEL org.opencontainers.image.source="https://github.com/acme/app"
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "dist/server.js"]
```

## 📚 منابع

- [مرجع Dockerfile](https://docs.docker.com/reference/dockerfile/)
- [بهترین روش‌های ساخت](https://docs.docker.com/build/building/best-practices/)
- [انواع mount در BuildKit (cache، secret، bind)](https://docs.docker.com/build/cache/optimize/)
- [ساخت چندمرحله‌ای](https://docs.docker.com/build/building/multi-stage/)
