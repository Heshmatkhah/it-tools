پوسته پیش‌فرض بیشتر سیستم‌های Linux و زبان بیشتر اسکریپت‌هایی که ابزارها را به هم وصل می‌کنند **Bash** است. این راهنما میان‌برهای محیط تعاملی، نحوی که بین دو اسکریپت از یاد می‌رود، و گزینه‌های ایمنی را که خوب است بالای هر فایل باشند در بر می‌گیرد.

```bash
#!/usr/bin/env bash
set -euo pipefail
```

## ⌨️ میان‌برهای صفحه‌کلید

| کلیدها              | کارکرد                                             |
| ------------------- | -------------------------------------------------- |
| `Ctrl+A` / `Ctrl+E` | رفتن به ابتدا / انتهای خط                          |
| `Ctrl+B` / `Ctrl+F` | یک نویسه به عقب / جلو                              |
| `Alt+B` / `Alt+F`   | یک واژه به عقب / جلو                               |
| `Ctrl+U` / `Ctrl+K` | برش تا ابتدا / انتهای خط                           |
| `Ctrl+W`            | برش واژه پیش از مکان‌نما                           |
| `Alt+D`             | برش واژه پس از مکان‌نما                            |
| `Ctrl+Y`            | چسباندن آخرین متن بریده‌شده                        |
| `Ctrl+T` / `Alt+T`  | جابه‌جا کردن دو نویسه / واژه آخر                   |
| `Alt+.`             | درج آخرین آرگومان دستور قبلی                       |
| `Ctrl+L`            | پاک کردن صفحه                                      |
| `Ctrl+R`            | جستجو در تاریخچه رو به عقب                         |
| `Ctrl+G`            | لغو جستجوی تاریخچه                                 |
| `Ctrl+C`            | قطع دستور در حال اجرا                              |
| `Ctrl+D`            | پایان ورودی؛ در خط فرمان خالی از پوسته خارج می‌شود |
| `Ctrl+Z`            | تعلیق دستور در حال اجرا                            |
| `Ctrl+S` / `Ctrl+Q` | توقف / ادامه خروجی ترمینال                         |
| `Alt+U` / `Alt+L`   | تبدیل به حروف بزرگ / کوچک تا انتهای واژه           |

## 🕰 تاریخچه

```bash
# چند صد دستور آخر
history

# اجرای دستور شماره 42
!42

# اجرای دوباره آخرین دستور، یا آخرین دستوری که با 'ssh' شروع می‌شود
!!
!ssh

# آخرین آرگومان دستور قبلی؛ با Alt+. هم می‌شود
!$

# همه آرگومان‌های دستور قبلی
!*

# اجرای دوباره آخرین دستور با یک جایگزینی
^old^new

# فراموش کردن دستوری که نمی‌خواهید بماند
history -d 42

# دستورهایی که با فاصله شروع می‌شوند ثبت نشوند و موارد تکراری حذف شوند
export HISTCONTROL=ignoreboth
export HISTSIZE=10000 HISTFILESIZE=20000
```

## 📁 فایل‌ها و پوشه‌ها

```bash
# فهرست: کامل، با اندازه خوانا، فایل‌های پنهان، جدیدترین در آخر
ls -lhAtr

# نمایش درختی یک پوشه
tree -L 2

# کپی، جابه‌جایی، حذف
cp -r src/ dest/
mv old new
rm -rf directory

# ساخت پوشه‌های تودرتو در یک مرحله
mkdir -p project/{src,test,docs}

# پیوندهای نمادین و سخت
ln -s /path/to/target linkname
ln target hardlink

# یک فایل کجاست، و چیست؟
find . -name '*.log' -mtime -7
find . -type f -size +100M
locate nginx.conf
which python3
type -a ls
file archive.bin
stat report.pdf

# مصرف دیسک: این پوشه، و کل فایل‌سیستم
du -sh *
du -h --max-depth=1 | sort -h
df -h

# فایل‌های آرشیو
tar czf backup.tar.gz directory/
tar xzf backup.tar.gz
zip -r archive.zip directory/
unzip archive.zip
```

## 🔎 متن و جستجو

```bash
# دستور grep: بازگشتی، با شماره خط، بدون حساسیت به بزرگی و کوچکی حروف
grep -rni "pattern" .

# فقط بخش مطابق، یا فقط نام فایل‌ها
grep -o 'v[0-9.]*' file
grep -rl "TODO" src/

# وارونه، شمارش، خط‌های اطراف
grep -v "debug" app.log
grep -c "error" app.log
grep -B2 -A2 "exception" app.log

# ابتدا، انتها، دنبال کردن
head -20 file
tail -f /var/log/syslog

# ستون‌ها، مرتب‌سازی، شمارش
cut -d',' -f1,3 data.csv
sort -u names.txt
sort -k2 -n scores.txt
uniq -c sorted.txt
wc -l file

# نمونه معروف: ده IP پرتکرار این لاگ کدام‌اند؟
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head

# جایگزینی در چند فایل
sed -i 's/old/new/g' *.conf

# تبدیل یا حذف نویسه‌ها
tr 'a-z' 'A-Z' < file
tr -d '\r' < dos.txt > unix.txt

# دو شاخه کردن جریان: هم به فایل و هم به ادامه پایپ
command | tee output.log | grep error

# ساخت خط فرمان از روی ورودی
find . -name '*.py' | xargs wc -l
find . -name '*.tmp' -print0 | xargs -0 rm
```

## 🖧 سیستم و شبکه

```bash
# من که هستم و کجا هستم
whoami; hostname; uname -a; uptime

# پردازه‌ها
ps aux | grep nginx
pgrep -a node
top
htop

# حافظه و بار سیستم
free -h
vmstat 1 5

# چه چیزی در حال گوش دادن است، و این فایل را چه کسی باز کرده است
ss -tulpn
lsof -i :8080
lsof /var/log/app.log

# اتصال شبکه
ping -c 4 example.com
traceroute example.com
dig example.com +short
ip addr show
curl -I https://example.com

# انتقال فایل
scp file user@host:/path/
rsync -avz --progress src/ user@host:/dest/

# پوسته راه دور، همراه با تونل
ssh user@host
ssh -L 8080:localhost:80 user@host

# سرویس‌ها و لاگ‌ها (systemd)
systemctl status nginx
journalctl -u nginx -f --since "1 hour ago"
```

## 📦 متغیرها

```bash
# مقداردهی: دو طرف = فاصله نگذارید
name="value"

# فقط برای همین یک دستور
DEBUG=1 ./script.sh

# صادر کردن به پردازه‌های فرزند
export PATH="$HOME/bin:$PATH"

# خواندن ورودی از کاربر
read -p "Name: " name
read -rs -p "Password: " pass

# جایگزینی دستور با خروجی آن
today=$(date +%F)

# محاسبات
count=$(( count + 1 ))
let "n = 5 * 3"

# متغیرهای فقط‌خواندنی و عدد صحیح
declare -r VERSION=1.0
declare -i counter=0
```

| متغیر                            | محتوا                                    |
| -------------------------------- | ---------------------------------------- |
| `$0`                             | نام اسکریپت                              |
| `$1` … `$9`                      | آرگومان‌های جایگاهی                      |
| `$#`                             | تعداد آرگومان‌های داده‌شده               |
| `$@`                             | همه آرگومان‌ها، هر کدام جداگانه در گیومه |
| `$*`                             | همه آرگومان‌ها به شکل یک واژه            |
| `$?`                             | وضعیت خروج آخرین دستور                   |
| `$$`                             | شناسه پردازه (PID) پوسته فعلی            |
| `$!`                             | شناسه پردازه (PID) آخرین کار پس‌زمینه    |
| `$_`                             | آخرین آرگومان دستور قبلی                 |
| `$HOME` `$USER` `$PWD` `$OLDPWD` | متغیرهای محیطی معمول                     |
| `$RANDOM`                        | یک عدد صحیح تصادفی                       |
| `$LINENO`                        | شماره خط فعلی؛ در trap به کار می‌آید     |

## 🔤 بسط پارامتر

| بسط                     | نتیجه                                                                |
| ----------------------- | -------------------------------------------------------------------- |
| `${var:-default}`       | مقدار `default` وقتی `var` تعریف نشده یا خالی است                    |
| `${var:=default}`       | مانند بالا، و آن را در متغیر هم می‌گذارد                             |
| `${var:?message}`       | توقف با پیام `message` اگر تعریف نشده باشد؛ مناسب آرگومان‌های اجباری |
| `${var:+value}`         | مقدار `value` فقط وقتی `var` تعریف **شده** باشد                      |
| `${#var}`               | طول مقدار                                                            |
| `${var:offset:length}`  | یک زیررشته                                                           |
| `${var#pattern}`        | حذف کوتاه‌ترین تطابق از ابتدا                                        |
| `${var##pattern}`       | حذف بلندترین تطابق از ابتدا؛ `${path##*/}` همان basename است         |
| `${var%pattern}`        | حذف کوتاه‌ترین تطابق از انتها؛ `${file%.txt}` پسوند را برمی‌دارد     |
| `${var%%pattern}`       | حذف بلندترین تطابق از انتها                                          |
| `${var/old/new}`        | جایگزینی اولین تطابق                                                 |
| `${var//old/new}`       | جایگزینی همه تطابق‌ها                                                |
| `${var^^}` / `${var,,}` | تبدیل کل مقدار به حروف بزرگ / کوچک                                   |

```bash
path="/var/log/app.log"
echo "${path##*/}"    # app.log
echo "${path%/*}"     # /var/log
echo "${path%.log}"   # /var/log/app
```

## 📚 آرایه‌ها

```bash
# آرایه‌های اندیس‌دار
fruits=(apple banana cherry)
fruits[3]="date"

echo "${fruits[1]}"       # banana
echo "${fruits[@]}"       # همه عناصر
echo "${#fruits[@]}"      # تعداد عناصر
echo "${!fruits[@]}"      # اندیس‌ها
echo "${fruits[@]:1:2}"   # یک برش

for fruit in "${fruits[@]}"; do
  echo "$fruit"
done

# آرایه‌های انجمنی (bash 4+)
declare -A color
color[apple]="red"
color[banana]="yellow"

echo "${color[apple]}"
for key in "${!color[@]}"; do
  echo "$key is ${color[$key]}"
done
```

## 🧪 آزمون‌ها و شرط‌ها

در bash از `[[ ... ]]` استفاده کنید؛ با متغیرهای خالی و الگوها بسیار بهتر از `[ ... ]` قدیمی کار می‌کند.

| فایل‌ها        | درست است وقتی                                       |
| -------------- | --------------------------------------------------- |
| `-e file`      | وجود داشته باشد                                     |
| `-f file`      | وجود داشته باشد و فایل معمولی باشد                  |
| `-d file`      | وجود داشته باشد و پوشه باشد                         |
| `-L file`      | پیوند نمادین باشد                                   |
| `-s file`      | وجود داشته باشد و خالی نباشد                        |
| `-r` `-w` `-x` | بتوانید آن را بخوانید / بنویسید / اجرا کنید         |
| `-O file`      | مالک آن باشید                                       |
| `f1 -nt f2`    | فایل `f1` از `f2` جدیدتر باشد (`-ot` برای قدیمی‌تر) |

| رشته‌ها        | درست است وقتی                                                    |
| -------------- | ---------------------------------------------------------------- |
| `-z "$s"`      | رشته خالی باشد                                                   |
| `-n "$s"`      | رشته خالی نباشد                                                  |
| `"$a" == "$b"` | برابر باشند (`=` هم کار می‌کند)                                  |
| `"$a" != "$b"` | متفاوت باشند                                                     |
| `"$a" < "$b"`  | در locale فعلی، در ترتیب جلوتر باشد                              |
| `"$s" == pre*` | تطبیق با الگوی glob؛ سمت راست بدون گیومه                         |
| `"$s" =~ ^re$` | تطبیق با عبارت باقاعده؛ گروه‌ها در `$BASH_REMATCH` قرار می‌گیرند |

| اعداد | معنی             |
| ----- | ---------------- |
| `-eq` | برابر            |
| `-ne` | نابرابر          |
| `-lt` | کوچک‌تر از       |
| `-le` | کوچک‌تر یا برابر |
| `-gt` | بزرگ‌تر از       |
| `-ge` | بزرگ‌تر یا برابر |

```bash
if [[ -f "$config" && -r "$config" ]]; then
  echo "readable"
elif [[ -d "$config" ]]; then
  echo "that is a directory"
else
  echo "missing"
fi

# مقایسه عددی درون (( )) طبیعی‌تر خوانده می‌شود
if (( count > 10 )); then echo "plenty"; fi
```

## 🔀 کنترل جریان

```bash
# حلقه for روی یک فهرست، یک الگوی glob، یا یک بازه
for name in alice bob; do echo "$name"; done
for f in *.log; do gzip "$f"; done
for i in {1..10}; do echo "$i"; done
for (( i = 0; i < 10; i++ )); do echo "$i"; done

# حلقه‌های while و until
while read -r line; do echo "$line"; done < input.txt
until ping -c1 host &>/dev/null; do sleep 5; done

# دستور case
case "$1" in
  start)   echo "starting" ;;
  stop)    echo "stopping" ;;
  restart) echo "restarting" ;;
  *)       echo "usage: $0 {start|stop|restart}"; exit 1 ;;
esac

# دستور select یک منوی شماره‌دار می‌سازد
select choice in build test deploy; do
  echo "you picked $choice"
  break
done

# کنترل حلقه
continue   # رفتن به تکرار بعدی
break      # خروج از حلقه
```

## 🧰 توابع

```bash
greet() {
  local name="${1:?name required}"
  local greeting="${2:-Hello}"
  echo "$greeting, $name!"
  return 0
}

greet "World"
greet "World" "Good morning"

# گرفتن خروجی، و بررسی وضعیت
message=$(greet "World")
if ! greet; then echo "greet failed"; fi

# در دسترس گذاشتن یک تابع برای زیرپوسته‌ها
export -f greet
```

## ➡️ تغییر مسیر ورودی و خروجی

| نحو                | کارکرد                                             |
| ------------------ | -------------------------------------------------- |
| `> file`           | فرستادن stdout به فایل، با جایگزینی محتوای آن      |
| `>> file`          | افزودن stdout به انتهای فایل                       |
| `2> file`          | فرستادن stderr به فایل                             |
| `2>&1`             | فرستادن stderr به همان جایی که stdout می‌رود       |
| `&> file`          | فرستادن هر دو به فایل (bash)                       |
| `> file 2>&1`      | شکل قابل‌حمل همان دستور                            |
| `< file`           | خواندن stdin از فایل                               |
| `<<EOF … EOF`      | متن چندخطی (here-document)                         |
| `<<-EOF … EOF`     | متن چندخطی (here-document) با حذف تب‌های ابتدای خط |
| `<<< "string"`     | رشته به‌عنوان ورودی (here-string)                  |
| `\|`               | فرستادن stdout به دستور بعدی با پایپ               |
| `\|&`              | فرستادن stdout **و** stderr با پایپ                |
| `> /dev/null 2>&1` | دور ریختن همه چیز                                  |
| `<(command)`       | جایگزینی پردازه؛ خروجی یک دستور به شکل فایل        |
| `tee file`         | نوشتن در فایل و عبور دادن جریان                    |

```bash
# متن heredoc، با جایگزینی متغیرها
cat <<EOF > config.ini
host=$HOSTNAME
port=8080
EOF

# متن heredoc، بدون تغییر (جداکننده در گیومه)
cat <<'EOF' > script.sh
echo "$HOME is not expanded here"
EOF

# مقایسه خروجی دو دستور بدون فایل موقت
diff <(sort a.txt) <(sort b.txt)
```

## ⚙️ کارها و پردازه‌ها

```bash
# اجرا در پس‌زمینه، و فهرست کارها
long_task &
jobs

# برگرداندن به پیش‌زمینه، یا ادامه در پس‌زمینه
fg %1
bg %1

# کلیدهای Ctrl+Z کار پیش‌زمینه را معلق می‌کنند

# ادامه یافتن پس از خروج کاربر
nohup ./script.sh > out.log 2>&1 &
disown -h %1

# منتظر ماندن برای کارهای پس‌زمینه
wait
wait $!

# سیگنال‌ها
kill 1234
kill -9 1234
kill -TERM %1
pkill -f "node server.js"

# تعیین مهلت برای یک دستور
timeout 30s ./slow_task.sh

# پاک‌سازی هنگام خروج، هر اتفاقی که بیفتد
trap 'rm -f "$tmpfile"' EXIT
trap 'echo interrupted; exit 130' INT TERM
```

## 🛡 اسکریپت‌نویسی ایمن

```bash
#!/usr/bin/env bash
# -e  خروج با شکست هر دستور
# -u  متغیر تعریف‌نشده خطا به حساب می‌آید
# -o pipefail  اگر هر مرحله‌ای شکست بخورد، کل پایپ‌لاین شکست می‌خورد
set -euo pipefail

# قابل پیش‌بینی کردن جدا شدن واژه‌ها
IFS=$'\n\t'

# متغیرها را همیشه در گیومه بگذارید
cp "$src" "$dest"

# بررسی نحو بدون اجرای چیزی
bash -n script.sh

# نمایش هر دستور هنگام اجرا
bash -x script.sh
set -x; risky_command; set +x

# پیشوندی گویاتر برای ردگیری
export PS4='+ ${BASH_SOURCE}:${LINENO}: '

# گزارش جایی که اسکریپت از کار افتاد
trap 'echo "failed at line $LINENO with status $?" >&2' ERR

# و پیش از رسیدن به دست دیگران، آن را lint کنید
shellcheck script.sh
```

> ⚠️ گزینه `set -e` رفتارهای غافلگیرکننده‌ای دارد: درون `if`، `&&`، `||` یا جایگزینی دستور در مقداردهی‌ها عمل نمی‌کند. این گزینه کمربند ایمنی است، نه خلبان خودکار؛ چیزهای مهم را همچنان صریح بررسی کنید.

## 🎨 رنگ‌ها

دنباله‌های گریز به شکل `\033[<style>;<colour>m` هستند و `\033[0m` همه چیز را بازنشانی می‌کند. نویسه‌های `\e` و `\x1B` همان `\033` هستند.

| رنگ       | پیش‌زمینه | روشن | پس‌زمینه |
| --------- | --------- | ---- | -------- |
| سیاه      | `30`      | `90` | `40`     |
| قرمز      | `31`      | `91` | `41`     |
| سبز       | `32`      | `92` | `42`     |
| زرد       | `33`      | `93` | `43`     |
| آبی       | `34`      | `94` | `44`     |
| سرخابی    | `35`      | `95` | `45`     |
| فیروزه‌ای | `36`      | `96` | `46`     |
| سفید      | `37`      | `97` | `47`     |

| سبک      | کد  | سبک       | کد  |
| -------- | --- | --------- | --- |
| بازنشانی | `0` | زیرخط‌دار | `4` |
| پررنگ    | `1` | چشمک‌زن   | `5` |
| کم‌رنگ   | `2` | وارونه    | `7` |

```bash
RED='\033[0;31m'
GREEN='\033[0;32m'
BOLD='\033[1m'
RESET='\033[0m'

echo -e "${GREEN}ok${RESET} — ${RED}${BOLD}failed${RESET}"

# فقط وقتی stdout ترمینال است رنگی شود
if [[ -t 1 ]]; then RED='\033[0;31m'; RESET='\033[0m'; else RED=''; RESET=''; fi
```

## 💡 نکته‌ها

```bash
# جای نام‌های مستعار و توابع در ~/.bashrc است
alias ll='ls -lhA'
alias gs='git status -sb'
mkcd() { mkdir -p "$1" && cd "$1"; }

# بارگذاری دوباره پیکربندی پس از ویرایش
source ~/.bashrc

# بسط آکولاد تایپ زیادی را کم می‌کند
cp config.yaml{,.bak}
mkdir -p src/{components,utils,tests}

# تکرار دستور قبلی با کاربر root
sudo !!

# بازگشت به پوشه قبلی
cd -

# اجرای چیزی مستقل از پوشه فعلی
(cd /tmp && ./task.sh)

# زمان گرفتن از یک دستور، و ثبت کل یک نشست
time ./build.sh
script session.log
```

## 📚 منابع

- [راهنمای GNU Bash](https://www.gnu.org/software/bash/manual/bash.html)
- [ابزار ShellCheck؛ اسکریپت‌های شما را lint می‌کند](https://www.shellcheck.net/)
- [دام‌های رایج Bash (Bash Pitfalls)](https://mywiki.wooledge.org/BashPitfalls)
- [راهنمای سبک Shell از Google](https://google.github.io/styleguide/shellguide.html)
- [سایت explainshell؛ هر خط فرمان را جزءبه‌جزء توضیح می‌دهد](https://explainshell.com/)
