**حالت Docker Swarm** راهکار بومی Docker برای کلاسترینگ و ارکستریشن است. این حالت گروهی از میزبان‌های Docker را به یک سیستم مجازی واحد با دسترس‌پذیری بالا، متعادل‌سازی بار و مدل استقرار اعلانی (declarative) تبدیل می‌کند؛ آن هم با همان CLI که از قبل می‌شناسید.

- ارکستریشن داخلی با مدل سرویس اعلانی
- به‌روزرسانی تدریجی (rolling) و بازگشت به نسخه قبل با یک فرمان
- خودترمیمی: رپلیکاهای ازکارافتاده به‌طور خودکار دوباره زمان‌بندی می‌شوند
- ارتباط امن بین نودها با TLS دوطرفه و تعویض خودکار گواهی‌ها
- توزیع secretها و configها مستقیماً از مخزن داده کلاستر

> ℹ️ در Swarm مقیاس‌دهی خودکار بر اساس بار وجود **ندارد**. تعداد رپلیکاها دستی و با `--replicas` یا `docker service scale` تعیین می‌شود.

## 🧱 مفاهیم

| اصطلاح              | توضیحات                                                                               |
| ------------------- | ------------------------------------------------------------------------------------- |
| **نود (Node)**      | یک Docker engine که به swarm پیوسته است: یا _manager_ یا _worker_                     |
| **مدیر (Manager)**  | وضعیت کلاستر را با Raft نگه می‌دارد، تسک‌ها را زمان‌بندی می‌کند و API را ارائه می‌دهد |
| **کارگر (Worker)**  | فقط تسک‌ها را اجرا می‌کند و وضعیت کلاستر را نمی‌بیند                                  |
| **سرویس (Service)** | تعریف آنچه باید اجرا شود (ایمیج، رپلیکاها، پورت‌ها، …)                                |
| **تسک (Task)**      | جای یک کانتینر از سرویس که روی یک نود زمان‌بندی می‌شود                                |
| **استک (Stack)**    | گروهی از سرویس‌ها که با هم از یک فایل Compose مستقر می‌شوند                           |

## 📌 راه‌اندازی Swarm

```bash
# راه‌اندازی swarm؛ این نود اولین manager می‌شود
docker swarm init

# انتخاب نشانی اعلام‌شده به بقیه، در میزبان‌هایی با چند رابط شبکه
docker swarm init --advertise-addr <manager-ip>

# بازه نشانی‌ها برای شبکه‌های overlay
docker swarm init --default-addr-pool 10.20.0.0/16

# نمایش فرمانی که worker برای پیوستن لازم دارد
docker swarm join-token worker

# نمایش فرمانی که manager برای پیوستن لازم دارد
docker swarm join-token manager

# روی نودی اجرا شود که می‌خواهد بپیوندد
docker swarm join --token <token> <manager-ip>:2377

# تعویض توکن و بی‌اعتبار کردن توکن قبلی
docker swarm join-token --rotate worker

# ترک swarm (روی worker)
docker swarm leave

# ترک swarm روی manager یا آخرین نود
docker swarm leave --force

# نگه‌داشتن تسک‌های پایان‌یافته کمتر برای هر سرویس
docker swarm update --task-history-limit 5

# مدت اعتبار گواهی نودها
docker swarm update --cert-expiry 720h

# تعویض مرجع صدور گواهی (CA) در swarm
docker swarm ca --rotate
```

### 🔌 پورت‌هایی که باید بین نودها باز باشند

| پورت                       | پروتکل    | کاربرد                                 |
| -------------------------- | --------- | -------------------------------------- |
| `2377`                     | TCP       | مدیریت کلاستر (فقط managerها)          |
| `7946`                     | TCP + UDP | کشف نودها و gossip                     |
| `4789`                     | UDP       | انتقال داده شبکه overlay (VXLAN)       |
| پروتکل IP شماره `50` (ESP) | —         | فقط برای شبکه‌های overlay رمزنگاری‌شده |

## 👥 مدیریت نودها

```bash
# فهرست نودهای swarm
docker node ls

# فیلتر بر اساس role، id، name، label و membership
docker node ls --filter role=manager

# خلاصه خوانای یک نود
docker node inspect <node> --pretty

# فقط یک فیلد، با قالب آماده Go
docker node inspect -f '{{.Status.State}}' <node>

# تبدیل worker به manager
docker node promote <node>

# تبدیل manager به worker
docker node demote <node>

# تخلیه تسک‌ها و توقف زمان‌بندی تسک‌های جدید
docker node update --availability drain <node>

# ادامه تسک‌های در حال اجرا، بدون زمان‌بندی تسک جدید
docker node update --availability pause <node>

# بازگرداندن نود تخلیه‌شده یا متوقف به مدار
docker node update --availability active <node>

# برچسب زدن به نود برای شرط‌های جایابی
docker node update --label-add env=production <node>

# حذف همان برچسب
docker node update --label-rm env <node>

# تسک‌های در حال اجرا روی یک نود
docker node ps <node>

# حذف نودی که قبلاً swarm را ترک کرده است
docker node rm <node>

# حذف نودی که در دسترس نیست
docker node rm --force <node>
```

> 💡 پیش از تعمیر و نگهداری، نود را تخلیه کنید (`--availability drain`) و بعد آن را به `active` برگردانید. خود Swarm تسک‌ها را دوباره زمان‌بندی می‌کند.

## 🧠 نودهای manager و Raft

نودهای manager تسک‌ها را هماهنگ می‌کنند، وضعیت کلاستر را با اجماع Raft نگه می‌دارند و API را ارائه می‌دهند. داشتن چند manager دسترس‌پذیری بالا می‌دهد، اما در هر لحظه فقط یکی از آن‌ها **رهبر (leader)** است.

> ⚠️ **تعداد managerها را فرد بگیرید** (3، 5 یا 7). الگوریتم Raft تا `(N-1)/2` خرابی را تحمل می‌کند: 3 manager با از دست رفتن 1 نود و 5 manager با از دست رفتن 2 نود سر پا می‌مانند. از 7 به بالا، سربار اجماع بیشتر از فایده آن است.

```bash
# وضعیت swarm و Raft در نود محلی
docker info

# جزئیات نود فعلی، از جمله وضعیت manager
docker node inspect self --pretty

# رمزنگاری لاگ‌های Raft روی دیسک
docker swarm update --autolock=true

# باز کردن قفل manager پس از راه‌اندازی مجدد
docker swarm unlock

# نمایش کلید فعلی باز کردن قفل
docker swarm unlock-key

# تعویض همان کلید
docker swarm unlock-key --rotate
```

## 📦 مدیریت سرویس‌ها

```bash
# ساخت سرویس
docker service create --name <service> <image>

# ساخت سرویس با تعداد رپلیکای ثابت
docker service create --name <service> --replicas <n> <image>

# ساخت سرویس سراسری (global): یک تسک روی هر نود
docker service create --name <service> --mode global <image>

# فهرست سرویس‌ها
docker service ls

# فیلتر کردن فهرست
docker service ls --filter name=<service>

# تعریف خوانای سرویس
docker service inspect <service> --pretty

# تسک‌ها و نودهایی که روی آن‌ها اجرا می‌شوند
docker service ps <service>

# تغییر تعداد رپلیکاها
docker service scale <service>=<n>

# تغییر مقیاس چند سرویس با هم
docker service scale <svc-a>=3 <svc-b>=5

# انتشار ایمیج جدید
docker service update --image <new-image> <service>

# توزیع دوباره تسک‌ها بدون هیچ تغییری
docker service update --force <service>

# بازگشت به تعریف قبلی
docker service rollback <service>

# دنبال کردن لاگ همه تسک‌ها
docker service logs -f <service>

# فقط خروجی‌های اخیر
docker service logs --tail 100 --since 10m <service>

# حذف سرویس
docker service rm <service>
```

### تغییر سرویس در حال اجرا

```bash
# افزودن یا جایگزینی متغیر محیطی
docker service update --env-add KEY=value <service>

# حذف متغیر محیطی
docker service update --env-rm KEY <service>

# انتشار یک پورت دیگر
docker service update --publish-add 8080:80 <service>

# لغو انتشار پورت
docker service update --publish-rm 8080 <service>

# اتصال volume
docker service update --mount-add type=volume,src=data,dst=/data <service>

# جدا کردن آن با مسیر مقصد
docker service update --mount-rm /data <service>

# افزودن شرط جایابی
docker service update --constraint-add 'node.labels.env==prod' <service>

# حداکثر یک تسک روی هر نود
docker service update --replicas-max-per-node 1 <service>

# تغییر محدودیت منابع
docker service update --limit-memory 512m --reserve-memory 256m <service>
```

## 🔁 رپلیکاها و حالت‌ها

رپلیکاها مشخص می‌کنند چند نمونه از یک سرویس در swarm اجرا شود. این نمونه‌ها بین نودهای موجود پخش می‌شوند و اگر تسک یا نودی از کار بیفتد، Swarm دوباره آن‌ها را زمان‌بندی می‌کند.

| حالت                          | گزینه                         | رفتار                                            |
| ----------------------------- | ----------------------------- | ------------------------------------------------ |
| تکثیرشده (Replicated)         | `--mode replicated` (پیش‌فرض) | اجرای دقیقاً `--replicas` تسک، هر جا که جا بشوند |
| سراسری (Global)               | `--mode global`               | دقیقاً یک تسک روی هر نود واجد شرایط              |
| کار تکثیرشده (Replicated job) | `--mode replicated-job`       | اجرای `--replicas` تسک **تا پایان کار**          |
| کار سراسری (Global job)       | `--mode global-job`           | اجرای یک تسک تا پایان کار روی هر نود             |

```bash
# پنج تسک
docker service create --replicas 5 --name myapp myimage

# افزایش مقیاس همان سرویس به ده تسک
docker service scale myapp=10

# یکی روی هر نود
docker service create --mode global --name agent myimage

# کار دسته‌ای: در مجموع 20 تسک، هر بار 4 تا هم‌زمان
docker service create --mode replicated-job --replicas 20 \
  --max-concurrent 4 --name migrate myimage
```

## 🐝 تسک‌ها و کانتینرها

هر **تسک** جای یک کانتینر است که Swarm آن را مدیریت می‌کند؛ به یک کانتینر روی یک نود متناظر است و هیچ‌وقت جابه‌جا نمی‌شود: تسک ناموفق با یک تسک جدید جایگزین می‌شود.

```bash
# تسک‌های یک سرویس، همراه با نودشان
docker service ps <service>

# متن کامل خطاها؛ عیب‌یابی را از اینجا شروع کنید
docker service ps --no-trunc <service>

# پنهان کردن تسک‌های پایان‌یافته
docker service ps -f "desired-state=running" <service>

# تسک‌های یک نود
docker node ps <node>

# کانتینرهای نود فعلی
docker container ls

# جزئیات سطح پایین یک کانتینر
docker container inspect <container-id>
```

| وضعیت تسک                | معنی                                                     |
| ------------------------ | -------------------------------------------------------- |
| `NEW` / `PENDING`        | پذیرفته شده و منتظر نودی است که شرط‌ها را برآورده کند    |
| `ASSIGNED` / `PREPARING` | به یک نود سپرده شده و ایمیج در حال دریافت است            |
| `STARTING` / `RUNNING`   | کانتینر در حال شروع یا در حال اجراست                     |
| `COMPLETE`               | تسک یک job با موفقیت تمام شده است                        |
| `FAILED`                 | کانتینر با خطا خارج شده است                              |
| `SHUTDOWN`               | عمداً متوقف شده است (به‌روزرسانی، تخلیه نود، کاهش مقیاس) |
| `REJECTED`               | نود تسک را نپذیرفته است (نبود ایمیج، mount نادرست)       |
| `ORPHANED`               | نود مدت زیادی در دسترس نبوده است                         |

## 🎯 جایابی (Placement)

```bash
docker service create --constraint 'node.role==worker' --name web nginx

docker service create --constraint 'node.labels.env==production' --name api myimage

docker service create --placement-pref 'spread=node.labels.zone' --name web nginx

docker service create --replicas-max-per-node 1 --name web nginx
```

| عبارت                                     | مطابقت با                                                   |
| ----------------------------------------- | ----------------------------------------------------------- |
| `node.role`                               | `manager` یا `worker`                                       |
| `node.hostname`                           | نام میزبان نود                                              |
| `node.id`                                 | شناسه نود                                                   |
| `node.labels.<key>`                       | برچسبی که با `docker node update --label-add` تعیین شده است |
| `engine.labels.<key>`                     | برچسبی که در `daemon.json` مربوط به engine تعیین شده است    |
| `node.platform.os` / `node.platform.arch` | `linux`, `windows` / `amd64`, `arm64`                       |

## 🌐 شبکه

یک **شبکه overlay** شبکه‌ای مجازی است که چند میزبان Docker را در بر می‌گیرد. کانتینرهای نودهای مختلف طوری با هم ارتباط دارند که انگار در یک سگمنت L2 هستند و کشف سرویس مبتنی بر DNS هم در آن تعبیه شده است.

```bash
# ساخت شبکه overlay
docker network create --driver overlay <network>

# رمزنگاری داده‌های در حال انتقال
docker network create --driver overlay --opt encrypted <network>

# اجازه پیوستن کانتینرهای مستقل
docker network create --driver overlay --attachable <network>

# فهرست شبکه‌ها
docker network ls

# سرویس‌ها و کانتینرهای متصل
docker network inspect <network>

# اتصال هنگام ساخت سرویس
docker service create --name <service> --network <network> <image>

# اتصال یک سرویس موجود
docker service update --network-add <network> <service>

# جدا کردن آن
docker service update --network-rm <network> <service>
```

### انتشار پورت‌ها

```bash
# از طریق routing mesh (ingress)
docker service create --publish 8080:80 --name web nginx

# پورت میزبان، بدون mesh
docker service create --publish mode=host,target=80,published=8080 --name web nginx
```

| حالت                | رفتار                                                                                |
| ------------------- | ------------------------------------------------------------------------------------ |
| `ingress` (پیش‌فرض) | همه نودها پورت را می‌پذیرند و بار را بین تسک‌ها پخش می‌کنند                          |
| `host`              | پورت فقط روی نودهایی منتشر می‌شود که تسک را اجرا می‌کنند؛ بدون mesh و بدون گام اضافه |

## 🔄 به‌روزرسانی تدریجی و بازگشت

```bash
docker service create \
  --name web \
  --replicas 5 \
  --update-parallelism 2 \
  --update-delay 10s \
  --update-failure-action rollback \
  --update-monitor 30s \
  nginx:1.25

# شروع به‌روزرسانی تدریجی
docker service update --image nginx:1.26 web

# بازگشت به تعریف قبلی
docker service rollback web
```

| گزینه                     | توضیحات                                                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `--update-parallelism`    | تعداد تسک‌هایی که هم‌زمان به‌روز می‌شوند (`0` = همه)                                                                       |
| `--update-delay`          | مکث بین دسته‌ها                                                                                                            |
| `--update-failure-action` | `pause` (پیش‌فرض)، `continue` یا `rollback`                                                                                |
| `--update-monitor`        | مدتی که تسک زیر نظر است تا سالم به حساب بیاید                                                                              |
| `--update-order`          | `stop-first` (پیش‌فرض) یا `start-first`                                                                                    |
| `--rollback-parallelism`  | همین تنظیم‌ها برای مسیر بازگشت (`--rollback-delay`، `--rollback-monitor`، `--rollback-failure-action`، `--rollback-order`) |

## 🩺 بررسی سلامت

به محض شکست بررسی سلامت یک تسک، Swarm آن را دوباره زمان‌بندی می‌کند؛ بنابراین به‌روزرسانی هیچ‌وقت ایمیج خراب را سالم به حساب نمی‌آورد.

```bash
docker service create \
  --name api \
  --health-cmd 'curl -f http://localhost:8080/health || exit 1' \
  --health-interval 10s \
  --health-timeout 3s \
  --health-retries 3 \
  --health-start-period 30s \
  myimage
```

## 🔐 داده‌های محرمانه (Secrets)

اطلاعات secretها در لاگ Raft رمزنگاری می‌شوند و به‌صورت فایل‌های درون حافظه، زیر `/run/secrets/` در کانتینر mount می‌شوند.

```bash
# ساخت از یک فایل
docker secret create db_password ./db_password.txt

# ساخت از stdin
echo "s3cr3t" | docker secret create db_password -

# فهرست secretها
docker secret ls

# فقط فراداده؛ مقدار هرگز نمایش داده نمی‌شود
docker secret inspect db_password

# اتصال secret؛ در /run/secrets/db_password ظاهر می‌شود
docker service create --name db --secret db_password postgres:16

# ...یا mount کردن آن در مسیر دلخواه با مجوز ثابت
docker service create --name db \
  --secret source=db_password,target=/run/secrets/pg_pw,mode=0400 postgres:16

# فقط وقتی ممکن است که هیچ سرویسی از آن استفاده نکند
docker secret rm db_password
```

برای تعویض یک secret، نسخه جدید را بسازید، جایگزین کنید و بعد قبلی را حذف کنید:

```bash
echo "n3w-s3cr3t" | docker secret create db_password_v2 -

docker service update \
  --secret-rm db_password \
  --secret-add source=db_password_v2,target=db_password \
  db

docker secret rm db_password
```

## 🔑 پیکربندی‌ها (Configs)

رفتار configها مثل secretهاست، اما **روی دیسک رمزنگاری نمی‌شوند**؛ آن‌ها را برای فایل‌های غیرحساس مثل `nginx.conf` به کار ببرید.

```bash
# ساخت config
docker config create my_nginx_conf ./nginx.conf

# فهرست configها
docker config ls

# فراداده و محتوای ذخیره‌شده
docker config inspect my_nginx_conf

# اتصال config در یک مسیر مشخص
docker service create \
  --name web \
  --config source=my_nginx_conf,target=/etc/nginx/nginx.conf \
  nginx

# جایگزینی با نسخه جدید config
docker service update \
  --config-rm my_nginx_conf \
  --config-add source=my_nginx_conf_v2,target=/etc/nginx/nginx.conf \
  web

# فقط وقتی هیچ سرویسی از آن استفاده نمی‌کند
docker config rm my_nginx_conf
```

## 📚 استک‌ها

یک **استک** گروهی از سرویس‌های مرتبط است که با هم از یک فایل Compose مستقر می‌شوند؛ روش استاندارد کار با Swarm در محیط عملیاتی.

```bash
# استقرار یا به‌روزرسانی استک
docker stack deploy -c stack.yaml mystack

# ارسال اطلاعات ورود رجیستری به نودها
docker stack deploy -c stack.yaml --with-registry-auth mystack

# حذف سرویس‌هایی که دیگر در فایل نیستند
docker stack deploy -c stack.yaml --prune mystack

# فهرست استک‌ها
docker stack ls

# سرویس‌های یک استک
docker stack services mystack

# تسک‌های یک استک
docker stack ps mystack

# تسک‌های یک استک با متن کامل خطاها
docker stack ps --no-trunc mystack

# نمایش فایل نهایی پس از ادغام
docker stack config -c stack.yaml

# حذف کل استک
docker stack rm mystack
```

استک‌ها بخش `deploy:` فایل Compose را رعایت می‌کنند (رپلیکاها، جایابی، منابع، سیاست راه‌اندازی مجدد، تنظیمات به‌روزرسانی). `build:`، `restart:` در سطح سرویس و `depends_on:` نادیده گرفته می‌شوند.

## 🧯 عیب‌یابی

```bash
# ستون error می‌گوید تسک چرا از کار افتاده است
docker service ps --no-trunc <service>

# خروجی برنامه در همه تسک‌ها
docker service logs --tail 200 <service>

# آیا نودی Down یا Unreachable است؟
docker node ls

# آنچه واقعاً مستقر شده است
docker service inspect --pretty <service>

# جریان زنده رویدادهای ارکستریشن
docker events --filter type=service
```

| نشانه                                  | علت معمول                                                                            |
| -------------------------------------- | ------------------------------------------------------------------------------------ |
| تسک در `PENDING` مانده است             | هیچ نودی شرط‌ها، پورت‌ها یا منابع رزروشده را برآورده نمی‌کند                         |
| `no suitable node`                     | شرط جایابی یا `--replicas-max-per-node` قابل برآورده شدن نیست                        |
| تکرار مداوم تسک: `FAILED` → `STARTING` | کانتینر بلافاصله خارج می‌شود؛ `docker service logs` را بخوانید                       |
| وضعیت `REJECTED` با خطای ایمیج         | ایمیج روی آن نود نیست؛ برای رجیستری‌های خصوصی از `--with-registry-auth` استفاده کنید |
| سرویس از نودهای دیگر در دسترس نیست     | پورت‌های `7946`/`4789` بسته‌اند، یا سرویس‌ها در یک شبکه overlay مشترک نیستند         |

## 🛠 مرجع گزینه‌های پرکاربرد

### `docker service create` / `docker service update`

| گزینه                                | توضیحات                                                          |
| ------------------------------------ | ---------------------------------------------------------------- |
| `--replicas`                         | تعداد تسک‌های سرویس تکثیرشده                                     |
| `--mode`                             | `replicated` (پیش‌فرض)، `global`، `replicated-job`، `global-job` |
| `--publish`                          | نگاشت پورت (`<published>:<target>` یا `mode=host,...`)           |
| `--mount`                            | اتصال volume یا bind mount                                       |
| `--network`                          | اتصال به شبکه overlay                                            |
| `--constraint`                       | شرط جایابی، مثلاً `node.role==worker`                            |
| `--placement-pref`                   | پخش کردن تسک‌ها، مثلاً `spread=node.labels.zone`                 |
| `--replicas-max-per-node`            | سقف تعداد تسک‌های این سرویس روی هر نود                           |
| `--limit-cpu` / `--limit-memory`     | محدودیت قطعی منابع                                               |
| `--reserve-cpu` / `--reserve-memory` | منابع رزروشده برای زمان‌بندی                                     |
| `--secret` / `--config`              | اتصال secret یا config                                           |
| `--env` / `--env-file`               | متغیرهای محیطی                                                   |
| `--restart-condition`                | `none`، `on-failure` یا `any` (پیش‌فرض)                          |
| `--health-cmd` و گزینه‌های مشابه     | جایگزینی بررسی سلامت ایمیج                                       |
| `--with-registry-auth`               | فرستادن اطلاعات ورود رجیستری به نودها                            |

## 📄 مثال: وب‌سرویس به سبک محیط عملیاتی

```bash
docker service create \
  --name web \
  --replicas 3 \
  --publish 80:80 \
  --network webnet \
  --constraint 'node.role==worker' \
  --constraint 'node.labels.env==production' \
  --placement-pref 'spread=node.labels.zone' \
  --update-parallelism 1 \
  --update-delay 10s \
  --update-failure-action rollback \
  --update-order start-first \
  --limit-memory 512m \
  --reserve-memory 256m \
  --restart-condition any \
  nginx:1.25
```

## 📚 منابع

- [مرور کلی حالت Swarm](https://docs.docker.com/engine/swarm/)
- [سرویس‌های Swarm](https://docs.docker.com/engine/swarm/services/)
- [مدیریت secretها](https://docs.docker.com/engine/swarm/secrets/)
- [مدیریت configها](https://docs.docker.com/engine/swarm/configs/)
- [مرجع فایل استک (بخش `deploy:` در Compose Spec)](https://docs.docker.com/reference/compose-file/deploy/)
- [مرجع CLI برای `docker service create`](https://docs.docker.com/reference/cli/docker/service/create/)
