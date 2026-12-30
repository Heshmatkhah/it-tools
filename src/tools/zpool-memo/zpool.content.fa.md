سیستم **OpenZFS** مدیریت volume و سیستم فایل را یکی می‌کند. هر **pool** (با دستور `zpool`) از **vdev**ها ساخته می‌شود و vdevها از دیسک‌ها؛ **dataset**ها (با دستور `zfs`) همان سیستم‌های فایل و volumeهایی هستند که درون یک pool قرار دارند.

> ⚠️ افزونگی در سطح **vdev** است، نه در سطح pool. اگر یک vdev از دست برود، کل pool از دست می‌رود، هر قدر هم که بقیه سالم باشند.

## 📦 کارهای پایه با pool

```bash
# ساخت pool از یک دیسک (بدون افزونگی)
zpool create mypool /dev/disk/by-id/<disk>

# آینه دو دیسکی، هم‌تراز با 4K
zpool create -o ashift=12 mypool mirror /dev/disk/by-id/<disk1> /dev/disk/by-id/<disk2>

# ساخت raidz2 روی شش دیسک
zpool create -o ashift=12 tank raidz2 <disk1> <disk2> <disk3> <disk4> <disk5> <disk6>

# mount کردن pool در جایی غیر از /<poolname>
zpool create -m /srv/data mypool <disk>

# افزودن یک vdev دیگر (pool را بزرگ‌تر می‌کند، اما افزونگی اضافه نمی‌کند)
zpool add mypool mirror <disk3> <disk4>

# افزودن دیسک یدکی آماده، کش خواندن (L2ARC) و intent log جداگانه
zpool add mypool spare <disk>
zpool add mypool cache <ssd>
zpool add mypool log mirror <ssd1> <ssd2>

# نابود کردن pool؛ برگشت‌ناپذیر
zpool destroy mypool
```

## 🔍 بررسی وضعیت

```bash
# فهرست poolها، اندازه و سلامت آن‌ها
zpool list

# جزئیات به تفکیک vdev
zpool list -v

# ساختار، خطاها و هر scrub یا resilver در حال اجرا
zpool status mypool

# فقط poolهایی که به رسیدگی نیاز دارند
zpool status -x

# توان عملیاتی زنده، با تازه‌سازی هر 5 ثانیه
zpool iostat -v 5

# همه ویژگی‌های pool
zpool get all mypool

# همه کارهایی که تاکنون روی این pool انجام شده است
zpool history mypool
```

## 🛠 انواع vdev

| نوع vdev | توضیحات                          | معادل RAID          | حداقل دیسک | تحمل خرابی                        |
| -------- | -------------------------------- | ------------------- | ---------- | --------------------------------- |
| `stripe` | پخش داده روی دیسک‌ها، بدون توازن | RAID 0              | 1          | هیچ                               |
| `mirror` | یک نسخه کامل روی هر دیسک         | RAID 1              | 2          | همه دیسک‌ها جز یکی                |
| `raidz1` | توازن یگانه                      | RAID 5              | 3          | 1 دیسک                            |
| `raidz2` | توازن دوگانه                     | RAID 6              | 4          | 2 دیسک                            |
| `raidz3` | توازن سه‌گانه                    | — (بدون سطح متداول) | 5          | 3 دیسک                            |
| `dRAID`  | توازن توزیع‌شده با فضای یدکی     | —                   | 6+         | بسته به پیکربندی؛ بازسازی سریع‌تر |

انواع vdev کمکی: `cache` (کش خواندن L2ARC)، `log` (همان SLOG، برای نوشتن‌های همگام)، `special` (فراداده و بلوک‌های کوچک)، `spare` (دیسک یدکی آماده).

## 🩺 سلامت و نگهداری

```bash
# بررسی همه بلوک‌ها با چک‌سام آن‌ها
zpool scrub mypool

# پایان دادن یا توقف موقت scrub در حال اجرا
zpool scrub -s mypool
zpool scrub -p mypool

# پاک کردن خطاهایی که برطرف شده‌اند
zpool clear mypool

# جایگزینی دیسک رو به خرابی با دیسک نو
zpool replace mypool <old-disk> <new-disk>

# تبدیل یک دیسک تکی به آینه، یا جدا کردن آینه
zpool attach mypool <existing-disk> <new-disk>
zpool detach mypool <disk>

# خارج کردن یک دیسک از سرویس و بازگرداندن آن
zpool offline mypool <disk>
zpool online mypool <disk>

# به SSDها بگویید کدام بلوک‌ها آزاد هستند
zpool trim mypool

# فعال کردن قابلیت‌های on-disk در نسخه جدیدتر OpenZFS
zpool upgrade mypool
```

> 💡 روی دیسک‌های خانگی ماهی یک بار scrub اجرا کنید و اگر داده‌ها مهم هستند، هفته‌ای یک بار. دستور `zpool status` نتیجه آخرین scrub را نشان می‌دهد.

## 📤 وارد و خارج کردن (import و export)

```bash
# آزاد کردن pool برای انتقال به یک دستگاه دیگر
zpool export mypool

# فهرست poolهایی که می‌توان وارد کرد
zpool import

# وارد کردن با نام، با اولویت نام‌های پایدار دستگاه‌ها
zpool import -d /dev/disk/by-id mypool

# وارد کردن همه poolهایی که پیدا می‌شوند
zpool import -a

# وارد کردن یک pool که درست export نشده است
zpool import -f mypool

# وارد کردن با یک نام دیگر، یا زیر یک ریشه دیگر
zpool import mypool newname
zpool import -R /mnt mypool
```

## ⚙️ ویژگی‌های pool

```bash
# اجرای خودکار trim هنگام آزاد شدن بلوک‌ها
zpool set autotrim=on mypool

# بزرگ شدن pool هنگام بزرگ شدن دیسک‌های زیرین
zpool set autoexpand=on mypool

# جایگزینی خودکار دیسک خراب با دیسک یدکی
zpool set autoreplace=on mypool

# رفتار هنگام از کار افتادن pool: wait | continue | panic
zpool set failmode=continue mypool

# خواندن ویژگی‌های مشخص
zpool get health,capacity,fragmentation mypool
```

## 📁 کار با datasetها و سیستم‌های فایل

```bash
# ساخت یک dataset
zfs create mypool/data

# ساخت dataset تودرتو، همراه با والدهای لازم
zfs create -p mypool/data/projects/web

# ساخت دستگاه بلوکی (zvol) برای VM یا مقصد iSCSI
zfs create -V 50G mypool/vm-disk

# فهرست datasetها، اسنپ‌شات‌ها و volumeها
zfs list
zfs list -t all -r mypool

# ویژگی‌های متداول
zfs set compression=lz4 mypool/data
zfs set quota=100G mypool/data
zfs set reservation=10G mypool/data
zfs set atime=off mypool/data
zfs set recordsize=1M mypool/media

# خواندن ویژگی‌ها، همراه با محل به ارث رسیدن آن‌ها
zfs get -r compression mypool
zfs get all mypool/data

# mount، unmount و نابود کردن
zfs mount mypool/data
zfs unmount mypool/data
zfs destroy -r mypool/data
```

## 📸 اسنپ‌شات و تکثیر

```bash
# گرفتن اسنپ‌شات (آنی، و بدون مصرف فضا تا وقتی داده تغییر کند)
zfs snapshot mypool/data@2026-08-22

# اسنپ‌شات از یک dataset و همه زیرمجموعه‌های آن
zfs snapshot -r mypool/data@nightly

# فهرست اسنپ‌شات‌ها و فضای مصرفی آن‌ها
zfs list -t snapshot -o name,used,refer

# بازگشت به گذشته؛ هر چه پس از آن نوشته شده دور ریخته می‌شود
zfs rollback mypool/data@2026-08-22

# یا فقط خواندن یک فایل از داخل اسنپ‌شات
ls /mypool/data/.zfs/snapshot/2026-08-22/

# نسخه قابل نوشتن از یک اسنپ‌شات
zfs clone mypool/data@2026-08-22 mypool/data-copy

# فرستادن اسنپ‌شات کامل به یک دستگاه دیگر
zfs send mypool/data@snap1 | ssh user@host zfs receive backup/data

# فرستادن فقط تغییرهای پس از اسنپ‌شات قبلی
zfs send -i mypool/data@snap1 mypool/data@snap2 | ssh user@host zfs receive backup/data

# حذف یک اسنپ‌شات
zfs destroy mypool/data@snap1
```

## 🧠 نکته‌ها و بهترین روش‌ها

- دیسک‌ها را با `/dev/disk/by-id/...` مشخص کنید، نه با `/dev/sdX`؛ نام‌های هسته با هر بار راه‌اندازی ممکن است عوض شوند.
- برای هر دیسک امروزی هنگام ساخت `ashift=12` را تنظیم کنید؛ بعداً نمی‌توان آن را تغییر داد.
- دیسک کامل به ZFS بدهید، نه پارتیشن، تا خودش بتواند کش نوشتن را مدیریت کند.
- میزان پر بودن pool را زیر حدود 80% نگه دارید؛ بالاتر از آن کارایی به‌شدت افت می‌کند و تکه‌تکه شدن دائمی است.
- تا جای ممکن از حافظه ECC استفاده کنید: ZFS به محتوای حافظه اعتماد می‌کند.
- نوع یا عرض (تعداد دیسک) vdevها را در یک pool مخلوط نکنید؛ هر pool فقط به خوبی ضعیف‌ترین vdev خود است.
- اسنپ‌شات نسخه پشتیبان نیست؛ آن را با `zfs send` در جای دیگری هم تکثیر کنید.

## 📚 منابع

- [مستندات OpenZFS](https://openzfs.github.io/openzfs-docs/)
- [صفحه راهنمای `zpool`](https://openzfs.github.io/openzfs-docs/man/master/8/zpool.8.html)
- [صفحه راهنمای `zfs`](https://openzfs.github.io/openzfs-docs/man/master/8/zfs.8.html)
- [راهنمای تنظیم برای بارهای کاری](https://openzfs.github.io/openzfs-docs/Performance%20and%20Tuning/Workload%20Tuning.html)
