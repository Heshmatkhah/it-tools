برنامه **nginx** یک وب‌سرور، پراکسی معکوس و متعادل‌کننده بار است. پیکربندی آن درختی از چند _context_ است: `main` → `events` / `http` → `server` → `location`، و هر directive فقط در contextهایی معتبر است که برای آن‌ها تعریف شده باشد.

## 🛠 سرویس و خط فرمان

```bash
# پیش از خراب کردن محیط عملیاتی، پیکربندی را بررسی کنید
sudo nginx -t

# چاپ کل پیکربندی نهایی، همراه با همه includeها
sudo nginx -T

# بارگذاری دوباره بدون قطع اتصال‌ها
sudo nginx -s reload
sudo systemctl reload nginx

# شروع، توقف، راه‌اندازی دوباره، وضعیت
sudo systemctl start nginx
sudo systemctl stop nginx
sudo systemctl restart nginx
sudo systemctl status nginx

# نسخه و ماژول‌هایی که با آن‌ها ساخته شده است
nginx -V

# فعال کردن یک سایت (ساختار Debian/Ubuntu)
sudo ln -s /etc/nginx/sites-available/example.com /etc/nginx/sites-enabled/

# تماشای درخواست‌ها هنگام رسیدن
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

> 💡 اول `nginx -t` و بعد `nginx -s reload`؛ تا جای ممکن روی سرور در حال کار `restart` نکنید. بارگذاری دوباره اتصال‌های موجود را زنده نگه می‌دارد، اما راه‌اندازی دوباره آن‌ها را قطع می‌کند.

## 📁 جای فایل‌ها

| مسیر                          | محتوا                                             |
| ----------------------------- | ------------------------------------------------- |
| `/etc/nginx/nginx.conf`       | فایل اصلی: تنظیمات worker و بلوک `http`           |
| `/etc/nginx/conf.d/*.conf`    | در نصب‌های سبک RHEL به‌طور پیش‌فرض include می‌شود |
| `/etc/nginx/sites-available/` | پیکربندی سایت‌ها در Debian/Ubuntu                 |
| `/etc/nginx/sites-enabled/`   | پیوندهای نمادین به سایت‌هایی که واقعاً فعال هستند |
| `/var/log/nginx/access.log`   | همه درخواست‌ها                                    |
| `/var/log/nginx/error.log`    | خطاها و هر چیزی که workerها از آن شکایت دارند     |
| `/var/www/html`               | ریشه متداول سندها (document root)                 |

## 🧱 اسکلت پیکربندی

```nginx
user www-data;
worker_processes auto;

events {
  worker_connections 1024;
}

http {
  include       /etc/nginx/mime.types;
  default_type  application/octet-stream;
  sendfile      on;
  keepalive_timeout 65;

  server {
    listen 80;
    server_name example.com;

    location / {
      root /var/www/html;
      index index.html;
    }
  }
}
```

## 🎧 دستورهای listen و server_name

```nginx
server {
  # پروتکل HTTP ساده
  listen 80;

  # پروتکل HTTPS همراه با HTTP/2
  listen 443 ssl;
  http2 on;

  # افزودن IPv6، یا فقط IPv6
  listen [::]:80;
  listen [::]:80 ipv6only=on;

  # سرور پیش‌فرض برای درخواست‌هایی که با هیچ server_name دیگری تطبیق ندارند
  listen 80 default_server;

  # یک نام، چند نام، wildcard یا عبارت باقاعده
  server_name example.com;
  server_name example.com www.example.com;
  server_name *.example.com;
  server_name ~^(?<sub>.+)\.example\.com$;

  # درخواست‌هایی که بدون سرآیند Host می‌رسند
  server_name "";
}
```

## 📄 ارائه فایل‌ها

```nginx
server {
  listen 80;
  server_name example.com;
  root /var/www/example.com;
  index index.html index.htm;

  # اول فایل، بعد پوشه و در پایان فایل جایگزین؛ الگوی رایج SPA
  location / {
    try_files $uri $uri/ /index.html;
  }

  # کش طولانی‌مدت برای فایل‌هایی که اثر انگشت در نام دارند
  location ~* \.(js|css|png|jpe?g|gif|svg|woff2?)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    access_log off;
  }

  # فهرست محتوای پوشه، وقتی واقعاً آن را می‌خواهید
  location /downloads/ {
    autoindex on;
  }

  # یک فایل تکی
  location = /robots.txt {
    root /var/www/example.com;
    log_not_found off;
  }
}
```

> ⚠️ **تفاوت `root` و `alias`**: `root` کل URI را به انتهای مسیر اضافه می‌کند، اما `alias` پیشوند تطبیق‌یافته را جایگزین می‌کند. با `location /static/ { root /var/www; }` درخواست `/static/a.png` فایل `/var/www/static/a.png` را می‌خواند و با `alias /var/www/assets/;` فایل `/var/www/assets/a.png` را. مسیر `alias` را همیشه با `/` تمام کنید.

## 📍 تطبیق location

انتخاب location در nginx از بالا به پایین نیست، بلکه بر پایه modifier و به این ترتیب است:

| Modifier | مثال                     | معنی                                                                             | اولویت                    |
| -------- | ------------------------ | -------------------------------------------------------------------------------- | ------------------------- |
| `=`      | `location = /health`     | تطابق دقیق                                                                       | 1 — بی‌درنگ انتخاب می‌شود |
| `^~`     | `location ^~ /static/`   | تطابق پیشوند که جلوی بررسی عبارت‌های باقاعده را می‌گیرد                          | 2                         |
| `~`      | `location ~ \.php$`      | عبارت باقاعده حساس به حروف بزرگ و کوچک؛ اولین تطابق به ترتیب فایل                | 3                         |
| `~*`     | `location ~* \.(jpe?g)$` | عبارت باقاعده بدون حساسیت به حروف بزرگ و کوچک                                    | 3                         |
| _(هیچ)_  | `location /images/`      | تطابق پیشوند؛ اگر هیچ عبارت باقاعده‌ای تطبیق نکند، بلندترین پیشوند انتخاب می‌شود | 4                         |

```nginx
location = /health { return 200 "ok\n"; }   # اول از همه بررسی می‌شود؛ کم‌هزینه‌ترین حالت
location ^~ /assets/ { root /var/www; }     # هرگز به عبارت باقاعده پایین نمی‌رسد
location ~* \.(png|jpg)$ { expires 30d; }
location / { try_files $uri $uri/ =404; }   # همه درخواست‌های باقی‌مانده
```

## 🔀 تغییر مسیر و بازنویسی

```nginx
# تغییر مسیر دائمی به میزبان اصلی
server {
  listen 80;
  server_name www.example.com;
  return 301 https://example.com$request_uri;
}

# اجبار به HTTPS
server {
  listen 80;
  server_name example.com;
  return 301 https://$host$request_uri;
}

# تغییر مسیر موقت برای یک نشانی
location /old-page {
  return 302 /new-page;
}

# بازنویسی با بخش گرفته‌شده از مسیر
location /blog/ {
  rewrite ^/blog/(.*)$ /articles/$1 permanent;
}

# نمایش صفحه تعمیرات به همه، جز IP خودتان
location / {
  if ($remote_addr != 203.0.113.7) {
    return 503;
  }
}
```

> 💡 به‌جای `rewrite` از `return` استفاده کنید که سریع‌تر و روشن‌تر است. فقط وقتی سراغ `rewrite` بروید که باید خود مسیر را تغییر دهید.

## 🔁 پراکسی معکوس

```nginx
server {
  listen 80;
  server_name app.example.com;

  location / {
    proxy_pass http://127.0.0.1:3000;

    # فرستادن مشخصات کلاینت به برنامه
    proxy_set_header Host              $host;
    proxy_set_header X-Real-IP         $remote_addr;
    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    # مهلت‌ها: برای backendهای کند بیشترشان کنید
    proxy_connect_timeout 60s;
    proxy_send_timeout    60s;
    proxy_read_timeout    60s;

    # برای پاسخ‌های جریانی (SSE، لاگ‌ها) بافر را خاموش کنید
    proxy_buffering on;
  }

  # اتصال WebSocket به سرآیندهای Upgrade نیاز دارد
  location /ws/ {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade    $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 3600s;
  }
}
```

> ⚠️ اسلش پایانی در `proxy_pass` همه چیز را عوض می‌کند. `proxy_pass http://backend;` نشانی `/api/users` را به همان شکل `/api/users` می‌فرستد، اما `proxy_pass http://backend/;` ابتدا پیشوند تطبیق‌یافته location را حذف می‌کند.

## ⚖️ متعادل‌سازی بار

```nginx
upstream backend {
  # least_conn;              # ارسال به سروری که کمترین اتصال را دارد
  # ip_hash;                 # نشست چسبان بر پایه IP کلاینت
  # hash $request_uri;       # چسبان بر پایه URI

  server 10.0.0.1:3000 weight=3;
  server 10.0.0.2:3000;
  server 10.0.0.3:3000 max_fails=3 fail_timeout=30s;
  server 10.0.0.4:3000 backup;

  keepalive 32;              # استفاده دوباره از اتصال‌های upstream
}

server {
  listen 80;
  location / {
    proxy_pass http://backend;
    proxy_http_version 1.1;
    proxy_set_header Connection "";   # لازم برای کار کردن keepalive
  }
}
```

| روش                     | رفتار                                               |
| ----------------------- | --------------------------------------------------- |
| _(پیش‌فرض)_             | نوبت گردشی (round robin) با رعایت `weight`          |
| `least_conn`            | سروری که کمترین اتصال فعال را دارد انتخاب می‌شود    |
| `ip_hash`               | درخواست‌های یک IP همیشه به همان سرور می‌رسند        |
| `hash <key>`            | توزیع بر پایه هر متغیر دلخواه، مثلاً `$request_uri` |
| `random two least_conn` | انتخاب تصادفی دو سرور و سپس سرور خلوت‌تر            |

## 🔐 HTTPS

```nginx
server {
  listen 443 ssl;
  http2 on;
  server_name example.com;

  ssl_certificate     /etc/letsencrypt/live/example.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;

  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_prefer_server_ciphers off;
  ssl_session_cache shared:SSL:10m;
  ssl_session_timeout 1d;
  ssl_stapling on;
  ssl_stapling_verify on;

  # به مرورگر بگویید روی HTTPS بماند
  add_header Strict-Transport-Security "max-age=63072000" always;
}
```

```bash
# دریافت و تمدید خودکار گواهی‌ها
sudo certbot --nginx -d example.com -d www.example.com
sudo certbot renew --dry-run
```

## 🚦 محدودیت‌ها و کنترل دسترسی

```nginx
http {
  # فضای 10 MB ≈ 160k نشانی؛ 10 درخواست در ثانیه برای هر IP
  limit_req_zone $binary_remote_addr zone=req_limit:10m rate=10r/s;
  limit_conn_zone $binary_remote_addr zone=conn_limit:10m;

  server {
    # جهش‌های کوتاه مجازند؛ بقیه بدون معطل کردن کاربران واقعی در صف می‌مانند
    location /api/ {
      limit_req zone=req_limit burst=20 nodelay;
      limit_conn conn_limit 10;
    }

    # بزرگ‌ترین اندازه بارگذاری که می‌پذیرید
    client_max_body_size 25m;

    # احراز هویت پایه HTTP (htpasswd -c /etc/nginx/.htpasswd user)
    location /admin/ {
      auth_basic "Restricted";
      auth_basic_user_file /etc/nginx/.htpasswd;
    }

    # یک زیرشبکه مجاز و بقیه غیرمجاز
    location /internal/ {
      allow 10.0.0.0/8;
      deny  all;
    }

    # فایل‌های نقطه‌دار ارائه نشوند
    location ~ /\.(?!well-known) {
      deny all;
    }
  }
}
```

## 🗜 کارایی

```nginx
http {
  # فشرده‌سازی پاسخ‌های متنی
  gzip on;
  gzip_vary on;
  gzip_min_length 1024;
  gzip_types text/plain text/css application/json application/javascript
             text/xml application/xml image/svg+xml;

  # ارسال فایل در سطح هسته سیستم‌عامل
  sendfile on;
  tcp_nopush on;
  tcp_nodelay on;

  # نگه داشتن اتصال‌ها برای استفاده دوباره
  keepalive_timeout 65;
  keepalive_requests 1000;

  # کش کردن handle فایل‌های باز
  open_file_cache max=10000 inactive=30s;
  open_file_cache_valid 60s;

  # کش پراکسی برای پاسخ‌های upstream
  proxy_cache_path /var/cache/nginx keys_zone=app_cache:10m max_size=1g inactive=60m;

  server {
    location / {
      proxy_cache app_cache;
      proxy_cache_valid 200 10m;
      add_header X-Cache-Status $upstream_cache_status;
    }
  }
}
```

## 🧪 متغیرهای کاربردی

| متغیر                        | مقدار                                           |
| ---------------------------- | ----------------------------------------------- |
| `$host`                      | سرآیند Host، یا نام سروری که تطبیق داده شده است |
| `$uri`                       | مسیر نرمال‌شده، بدون query string               |
| `$request_uri`               | مسیر اصلی **همراه با** query string             |
| `$args` / `$arg_name`        | کل query string / یک پارامتر با نام مشخص        |
| `$scheme`                    | مقدار `http` یا `https`                         |
| `$remote_addr`               | نشانی IP کلاینت                                 |
| `$proxy_add_x_forwarded_for` | زنجیره موجود به‌اضافه `$remote_addr`            |
| `$http_<name>`               | هر سرآیند درخواست، مثلاً `$http_user_agent`     |
| `$request_method`            | روش درخواست: `GET`، `POST` و …                  |
| `$status`                    | وضعیت پاسخ                                      |
| `$upstream_addr`             | کدام backend واقعاً به درخواست پاسخ داد         |
| `$upstream_response_time`    | مدت زمان پاسخ backend                           |
| `$request_time`              | مدت زمان کار nginx، از آغاز تا پایان            |

## 🩺 عیب‌یابی

| نشانه                                   | علت معمول                                                                                   |
| --------------------------------------- | ------------------------------------------------------------------------------------------- |
| `502 Bad Gateway`                       | سرور backend خاموش است یا اتصال را رد کرده است؛ برنامه و `proxy_pass` را بررسی کنید         |
| `504 Gateway Timeout`                   | سرور backend بیش از حد کند است؛ `proxy_read_timeout` را زیاد کنید و بعد برنامه را درست کنید |
| `413 Request Entity Too Large`          | مقدار `client_max_body_size` را زیاد کنید                                                   |
| خطای `403 Forbidden` برای یک فایل ایستا | کاربر worker نمی‌تواند مسیر را بخواند، یا پوشه‌ای مجوز `x` ندارد                            |
| سایت اشتباهی نمایش داده می‌شود          | هیچ `server_name` تطبیق نکرده و `default_server` پاسخ داده است                              |
| تغییرها اثری ندارند                     | پیکربندی دوباره بارگذاری نشده، یا فایل در `sites-enabled` پیوند نمادین ندارد                |

```bash
# پیکربندی در حال اجرای nginx، همراه با همه includeها
sudo nginx -T | less

# کدام کاربر worker به دسترسی خواندن نیاز دارد
ps -o user= -C nginx | sort -u

# هنگام اشکال‌زدایی، جزئیات لاگ خطا را بیشتر کنید
# error_log /var/log/nginx/error.log debug;
```

## 📚 منابع

- [مستندات رسمی](https://nginx.org/en/docs/)
- [فهرست directiveها](https://nginx.org/en/docs/dirindex.html)
- [فهرست متغیرها](https://nginx.org/en/docs/varindex.html)
- [ابزار تولید پیکربندی SSL از Mozilla](https://ssl-config.mozilla.org/)
- [ابزار Certbot — Let's Encrypt](https://certbot.eff.org/)
