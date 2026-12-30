سامانه **Git** یک سیستم کنترل نسخه توزیع‌شده است: هر کلون یک مخزن کامل با تاریخچه، شاخه‌ها و تگ‌های خودش است. این صفحه مرجع سریع دستورهایی است که هر روز به کار می‌آیند — جای مقدارهایی که باید خودتان بنویسید با `<file>`، `<branch>`، `<commit>` و `<url>` مشخص شده است.

> 💡 همه دستورهای زیر راهنمای خودشان را دارند (`git rebase --help`) و دستورهای مخرب (`clean`، `push`، `rm`، `mv`) گزینه `-n` / `--dry-run` را می‌پذیرند تا پیش از اجرا ببینید چه اتفاقی می‌افتد.

## ⚙️ پیکربندی

```bash
# هویتی که در همه کامیت‌ها ثبت می‌شود
git config --global user.name "<name>"
git config --global user.email "<email>"

# نام شاخه‌ای که git init می‌سازد
git config --global init.defaultBranch main

# ویرایشگر برای پیام‌ها، ریبیس‌ها و ...
git config --global core.editor "code --wait"

# ریبیس به جای ادغام هنگام pull
git config --global pull.rebase true

# کار کردن 'git push' ساده روی شاخه‌های جدید
git config --global push.autoSetupRemote true

# همه تنظیمات و فایلی که هر کدام از آن آمده است
git config --list --show-origin

# بازنویسی تنظیم فقط برای این مخزن
git config --local user.email "<work-email>"
```

نام‌های مستعار (alias) کاربردی:

```bash
git config --global alias.st status

git config --global alias.co checkout

git config --global alias.lg "log --oneline --graph --decorate --all"

git config --global alias.last "log -1 --stat"
```

## 🚀 شروع کار

```bash
# ساخت مخزن در پوشه جاری
git init

# کلون کردن یک مخزن راه دور
git clone <url>

# کلون کردن در یک پوشه مشخص
git clone <url> <directory>

# کلون کردن و رفتن به یک شاخه مشخص
git clone --branch <branch> <url>

# کلون سطحی، فقط آخرین کامیت
git clone --depth 1 <url>

# کلون کردن همراه با زیرماژول‌ها
git clone --recurse-submodules <url>

# چه چیزی استیج شده، تغییر کرده یا ردیابی نمی‌شود
git status

# همان خروجی، در قالب کوتاه
git status -sb
```

## ➕ استیج کردن

```bash
# استیج کردن یک فایل مشخص
git add <file>

# استیج کردن همه چیز در پوشه جاری
git add .

# استیج کردن همه چیز در مخزن، از جمله حذف‌ها
git add -A

# استیج کردن تعاملی تک‌تک بخش‌های تغییر (hunk)
git add -p <file>

# استیج کردن تغییرها و حذف‌ها، بدون فایل‌های جدید
git add -u

# خارج کردن از استیج، با حفظ تغییرات در درخت کاری
git restore --staged <file>

# توقف ردیابی یک فایل، با حفظ آن روی دیسک
git rm --cached <file>

# تغییر نام و استیج در یک مرحله
git mv <old> <new>

# کدام قاعده .gitignore این فایل را پنهان کرده است؟
git check-ignore -v <file>
```

## ✅ کامیت

```bash
# کامیت کردن تغییرات استیج‌شده
git commit -m "<message>"

# استیج کردن تغییرات فایل‌های ردیابی‌شده و کامیت
git commit -am "<message>"

# بازنویسی آخرین کامیت (پیام + محتوا)
git commit --amend

# اصلاح کامیت بدون تغییر پیام
git commit --amend --no-edit

# کامیت fixup که بعداً با --autosquash یکی می‌شود
git commit --fixup <commit>

# افزودن خط Signed-off-by به انتهای پیام
git commit -s -m "<message>"

# کامیت خالی، مثلاً برای راه انداختن CI
git commit --allow-empty -m "<message>"
```

> ⚠️ گزینه `--amend` تاریخچه را بازنویسی می‌کند. فقط کامیت‌هایی را اصلاح کنید که هنوز به یک شاخه مشترک پوش نشده‌اند.

## 🌿 شاخه‌ها

```bash
# فهرست شاخه‌های محلی
git branch

# شاخه‌های محلی و شاخه‌های ردیاب ریموت
git branch -a

# آخرین کامیت و upstream هر شاخه
git branch -vv

# رفتن به یک شاخه موجود
git switch <branch>

# ساخت شاخه و رفتن به آن
git switch -c <branch>

# بازگشت به شاخه قبلی
git switch -

# معادل قدیمی‌تر switch -c
git checkout -b <branch>

# ساخت شاخه از یک کامیت یا تگ مشخص
git switch -c <branch> <commit>

# تغییر نام شاخه
git branch -m <old> <new>

# حذف یک شاخه ادغام‌شده
git branch -d <branch>

# حذف اجباری یک شاخه ادغام‌نشده
git branch -D <branch>

# شاخه‌هایی که در HEAD ادغام شده‌اند (حذفشان بی‌خطر است)
git branch --merged
```

## 🔀 ادغام و ریبیس

```bash
# ادغام یک شاخه در شاخه جاری
git merge <branch>

# ساخت کامیت ادغام در هر حالت
git merge --no-ff <branch>

# آوردن تغییرات به‌صورت یک مجموعه استیج‌شده
git merge --squash <branch>

# انصراف از ادغامی که به تداخل خورده است
git merge --abort

# بازاجرای کامیت‌های شاخه جاری روی یک شاخه دیگر
git rebase <branch>

# یکی کردن، تغییر پیام، حذف و جابه‌جایی کامیت‌ها به‌صورت تعاملی
git rebase -i HEAD~5

# اعمال خودکار کامیت‌های --fixup
git rebase -i --autosquash <base>

# ادامه پس از رفع تداخل‌ها
git rebase --continue

# کنار گذاشتن کامیت دارای تداخل و ادامه
git rebase --skip

# بازگشت به وضعیت پیش از ریبیس
git rebase --abort

# رفع تداخل‌ها با ابزار ادغام پیکربندی‌شده
git mergetool
```

رفع یک تداخل:

```bash
# 1. ببینید کدام فایل‌ها تداخل دارند
git status

# 2. فایل‌ها را ویرایش و نشانه‌های <<<<<<< ======= >>>>>>> را حذف کنید

# 3. هر فایل رفع‌شده را علامت بزنید
git add <file>

# 4. ادامه دهید (هنگام ادغام: git merge --continue)
git rebase --continue
```

> ⚠️ ریبیس کامیت‌ها را بازنویسی می‌کند. هرگز شاخه‌ای را که دیگران روی آن کار می‌کنند ریبیس نکنید.

## 🌍 ریموت‌ها و همگام‌سازی

```bash
# فهرست ریموت‌ها و URL آن‌ها
git remote -v

# افزودن ریموت
git remote add origin <url>

# تغییر نشانی یک ریموت
git remote set-url origin <url>

# تغییر نام ریموت
git remote rename <old> <new>

# حذف یک ریموت از فهرست
git remote remove <name>

# دانلود اشیا و refها، بدون هیچ تغییری
git fetch origin

# دریافت همه چیز و کنار گذاشتن شاخه‌های حذف‌شده ریموت
git fetch --all --prune

# دریافت + ادغام (یا ریبیس) شاخه upstream
git pull

# بازاجرای کامیت‌های محلی روی upstream
git pull --rebase

# پوش کردن شاخه جاری
git push

# پوش کردن و تعیین شاخه upstream
git push -u origin <branch>

# پوش اجباری، بدون از بین بردن کامیت‌های جدید دیگران
git push --force-with-lease

# حذف یک شاخه ریموت
git push origin --delete <branch>

# پوش کردن همه تگ‌ها
git push origin --tags
```

> ⚠️ گزینه `--force-with-lease` را به `--force` ترجیح دهید: اگر در این فاصله شخص دیگری پوش کرده باشد، متوقف می‌شود.

## 📦 استش کردن

```bash
# کنار گذاشتن تغییرات ردیابی‌شده و تمیز کردن درخت کاری
git stash

# همراه با فایل‌های ردیابی‌نشده
git stash -u

# استش کردن مسیرهای مشخص با یک برچسب
git stash push -m "<message>" <file>

# فهرست همه استش‌ها
git stash list

# نمایش یک استش به‌صورت patch
git stash show -p stash@{0}

# اعمال دوباره جدیدترین استش و حذف آن
git stash pop

# اعمال دوباره یک استش مشخص، با حفظ آن در فهرست
git stash apply stash@{2}

# ساخت شاخه از یک استش و اعمال آن
git stash branch <branch>

# حذف یک استش
git stash drop stash@{0}

# حذف همه استش‌ها
git stash clear
```

## 🔍 بررسی

```bash
# کل تاریخچه به شکل یک گراف فشرده
git log --oneline --graph --decorate --all

# تاریخچه یک فایل، همراه با diffها
git log -p <file>

# تاریخچه یک فایل، با دنبال کردن تغییر نام‌ها
git log --follow <file>

# فیلتر بر اساس تاریخ و نویسنده
git log --since="2 weeks ago" --author=<name>

# جستجو در پیام کامیت‌ها
git log --grep="<pattern>"

# کامیت‌هایی که یک رشته را افزوده یا حذف کرده‌اند
git log -S"<string>"

# کامیت‌هایی که در b هستند ولی در a نیستند
git log <branch-a>..<branch-b>

# تعداد کامیت هر نویسنده
git shortlog -sn

# یک کامیت همراه با diff آن
git show <commit>

# درخت کاری در برابر ایندکس
git diff

# ایندکس در برابر آخرین کامیت
git diff --staged

# بین دو کامیت
git diff HEAD~1 HEAD

# تغییرات از زمان جدا شدن شاخه‌ها
git diff <branch-a>...<branch-b>

# خلاصه فایل‌های تغییریافته
git diff --stat

# آخرین کسی که به هر خط دست زده است
git blame <file>

# اجرای blame فقط برای بازه‌ای از خط‌ها
git blame -L 10,40 <file>

# جستجو در فایل‌های ردیابی‌شده
git grep "<pattern>"

# همه جاهایی که HEAD بوده است — تور نجات شما
git reflog
```

## 🍒 انتخاب کامیت (Cherry-pick)

```bash
# اعمال یک کامیت روی شاخه جاری
git cherry-pick <commit>

# اعمال بازه‌ای از کامیت‌ها
git cherry-pick <commit-a>^..<commit-b>

# اعمال بدون کامیت کردن
git cherry-pick -n <commit>

# پس از رفع تداخل‌ها
git cherry-pick --continue

# لغو کل cherry-pick
git cherry-pick --abort
```

## 🏷 تگ‌ها

```bash
# فهرست تگ‌ها
git tag

# فهرست تگ‌های منطبق با الگو
git tag -l "v1.*"

# تگ توضیح‌دار (annotated) روی HEAD
git tag -a v1.0.0 -m "Release v1.0.0"

# تگ زدن به یک کامیت قدیمی‌تر
git tag -a v1.0.0 <commit>

# نمایش یک تگ و کامیت آن
git show v1.0.0

# پوش کردن یک تگ
git push origin v1.0.0

# پوش کردن همه تگ‌ها
git push origin --tags

# حذف یک تگ محلی
git tag -d v1.0.0

# حذف یک تگ ریموت
git push origin --delete v1.0.0

# نزدیک‌ترین تگ به کامیت جاری
git describe --tags
```

## 🧯 اشتباه کرده‌ام

```bash
# اصلاح پیام آخرین کامیت
git commit --amend

# واگرد آخرین کامیت، با حفظ تغییرات به‌صورت استیج‌نشده
git reset HEAD~1

# واگرد n کامیت آخر، با حفظ تغییرات
git reset HEAD~<n>

# واگرد آخرین کامیت و دور ریختن تغییرات
git reset --hard HEAD~1

# دور ریختن تغییرات یک فایل
git restore <file>

# دور ریختن همه تغییرات کامیت‌نشده
git restore .

# بازگرداندن یک فایل به وضعیت آن در یک کامیت
git restore --source=<commit> <file>

# خنثی کردن یک کامیت با یک کامیت جدید (بی‌خطر برای شاخه مشترک)
git revert <commit>

# استیج کردن revert بدون کامیت کردن
git revert -n <commit>

# یکسان کردن شاخه محلی با ریموت (اول fetch کنید)
git reset --hard origin/<branch>

# پیدا کردن کامیت گم‌شده...
git reflog

# بازگرداندن کامیت گم‌شده در یک شاخه جدید
git switch -c <branch> <commit>
```

حالت‌های `git reset` در یک نگاه:

| حالت      | جابه‌جایی `HEAD` | ایندکس (استیج) | درخت کاری    | کاربرد                                             |
| --------- | ---------------- | -------------- | ------------ | -------------------------------------------------- |
| `--soft`  | ✅               | دست‌نخورده     | دست‌نخورده   | کامیت دوباره به شکلی دیگر، با حفظ همه چیز در استیج |
| `--mixed` | ✅               | بازنشانی       | دست‌نخورده   | خارج کردن از استیج با حفظ ویرایش‌ها (پیش‌فرض)      |
| `--hard`  | ✅               | بازنشانی       | **بازنشانی** | دور ریختن کامل تغییرات ⚠️                          |

> 💡 هر چیزی که کامیت شده باشد تا حدود 90 روز واقعاً از بین نمی‌رود: `git reflog` همه کامیت‌هایی را که `HEAD` به آن‌ها اشاره کرده فهرست می‌کند، حتی در شاخه‌های حذف‌شده.

## 🧹 پاک‌سازی

```bash
# اجرای آزمایشی: چه چیزهایی حذف می‌شوند
git clean -n

# حذف فایل‌ها و پوشه‌های ردیابی‌نشده
git clean -fd

# حذف فایل‌های نادیده‌گرفته‌شده هم (خروجی build، node_modules)
git clean -fdx

# فشرده و مرتب کردن پایگاه داده اشیا
git gc

# حذف اشیای غیرقابل دسترس
git prune

# بررسی خرابی مخزن
git fsck
```

## 🐛 اشکال‌زدایی

```bash
# شروع جستجوی دودویی برای یافتن کامیت خراب
git bisect start

# کامیتی که خراب است (اغلب HEAD)
git bisect bad <commit>

# کامیتی که سالم بود
git bisect good <commit>

# سپردن تصمیم به یک اسکریپت آزمون به‌صورت خودکار
git bisect run <command>

# پایان جستجو و بازگشت به HEAD اولیه
git bisect reset

# دنبال کردن خط‌هایی که از فایل‌های دیگر آمده‌اند
git blame -C <file>
```

## 🧩 زیرماژول‌ها و Worktreeها

```bash
# افزودن یک زیرماژول
git submodule add <url> <path>

# دریافت همه زیرماژول‌ها
git submodule update --init --recursive

# به‌روزرسانی زیرماژول‌ها به آخرین کامیتشان
git submodule update --remote

# کامیتی که هر زیرماژول روی آن قرار دارد
git submodule status

# باز کردن یک شاخه دوم در کنار شاخه فعلی
git worktree add ../<dir> <branch>

# فهرست درخت‌های کاری متصل
git worktree list

# حذف یکی از آن‌ها
git worktree remove ../<dir>
```

## 🧠 موارد گوناگون

```bash
# تغییر نام شاخه پیش‌فرض محلی
git branch -m master main

# گراف کامیت‌های ادغام به‌تنهایی
git log --graph --merges

# گرفتن یک اسنپ‌شات بدون .git
git archive -o release.zip HEAD

# مشارکت هر نویسنده
git shortlog -sn --no-merges

# هش SHA کامل کامیت جاری
git rev-parse HEAD

# نام شاخه جاری
git rev-parse --abbrev-ref HEAD

# اندازه مخزن روی دیسک
git count-objects -vH

# فعال کردن بسته‌بندی دوباره در پس‌زمینه (Git 2.30+)
git maintenance start
```

به‌روزرسانی یک شاخه feature با آخرین تغییرات شاخه اصلی:

```bash
git switch <branch>
git fetch origin <main-branch>
git rebase origin/<main-branch>   # یا: git merge origin/<main-branch>
```

## 📚 منابع

- [مستندات رسمی](https://git-scm.com/docs)
- [کتاب Pro Git (رایگان)](https://git-scm.com/book)
- [آموزش تعاملی شاخه‌بندی](https://learngitbranching.js.org)
- [سایت Dangit, Git!?!](https://dangitgit.com) — جبران اشتباه‌های رایج
