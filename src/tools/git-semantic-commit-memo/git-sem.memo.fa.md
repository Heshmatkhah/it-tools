قرارداد **Conventional Commits** شیوه‌ای برای نوشتن پیام کامیت است که هم انسان و هم ابزارها می‌توانند آن را بخوانند: نوع (type) می‌گوید تغییر از چه جنسی است و ابزارهای انتشار آن را به‌طور خودکار به شماره نسخه و فهرست تغییرات (changelog) تبدیل می‌کنند.

```text
<type>[optional scope][!]: <description>

[optional body]

[optional footer(s)]
```

```text
feat(auth): add OAuth2 login
```

## 🏷 انواع

| نوع        | کاربرد                                                         | اثر بر انتشار |
| ---------- | -------------------------------------------------------------- | ------------- |
| `feat`     | قابلیت جدید برای کاربر                                         | Minor         |
| `fix`      | رفع اشکال برای کاربر                                           | Patch         |
| `docs`     | فقط مستندات                                                    | هیچ           |
| `style`    | قالب‌بندی، فاصله‌ها، نقطه‌ویرگول‌ها — بدون تغییر در منطق       | هیچ           |
| `refactor` | تغییری در کد که نه اشکالی را رفع می‌کند و نه قابلیتی می‌افزاید | هیچ           |
| `perf`     | تغییری که کارایی را بهتر می‌کند                                | Patch         |
| `test`     | افزودن یا اصلاح آزمون‌ها                                       | هیچ           |
| `build`    | سیستم build یا وابستگی‌ها                                      | هیچ           |
| `ci`       | پیکربندی و اسکریپت‌های CI                                      | هیچ           |
| `chore`    | کارهای نگهداری که به src یا آزمون‌ها دست نمی‌زنند              | هیچ           |
| `revert`   | برگرداندن یک کامیت قبلی                                        | بستگی دارد    |

> 💡 هر نوعی که `!` یا پانویس `BREAKING CHANGE:` داشته باشد، یک انتشار **major** ایجاد می‌کند، حتی `feat`.

## 🎯 دامنه (Scope)

دامنه یک اسم اختیاری در پرانتز است که بخش تغییریافته کد را مشخص می‌کند. فهرست دامنه‌ها را کوتاه و یکدست نگه دارید — نام بسته‌ها، ماژول‌ها یا لایه‌ها.

```text
feat(auth): add OAuth2 integration
fix(api): resolve timeout on slow upstreams
docs(readme): update the installation steps
refactor(parser)!: drop support for the legacy format
```

## ✍️ توضیح (Description)

| قاعده                             | ✅ خوب                      | ❌ پرهیز کنید                 |
| --------------------------------- | --------------------------- | ----------------------------- |
| وجه امری                          | `add user export`           | `added user export`           |
| حروف کوچک، بدون نقطه پایانی       | `fix flaky login test`      | `Fix flaky login test.`       |
| بگویید چه چیزی تغییر کرده، نه کجا | `fix off-by-one in paging`  | `fix bug in file`             |
| حدود 50 نویسه                     | `feat(api): add rate limit` | یک جمله کامل با چند جمله پیرو |

## 📝 بدنه و پانویس‌ها

بدنه **چرایی** تغییر را توضیح می‌دهد، نه چگونگی آن را — چگونگی از قبل در diff پیداست. آن را با یک خط خالی از توضیح جدا کنید و طول خط‌ها را حدود 72 نویسه نگه دارید.

پانویس‌ها در انتها می‌آیند، هر کدام در یک خط:

| پانویس                         | معنا                                           |
| ------------------------------ | ---------------------------------------------- |
| `BREAKING CHANGE: <what>`      | تغییر ناسازگار، انتشار major را الزامی می‌کند  |
| `Closes #123` / `Fixes #456`   | هنگام ادغام، issue را می‌بندد (GitHub، GitLab) |
| `Refs #789`                    | مرتبط است، ولی آن را نمی‌بندد                  |
| `Co-authored-by: Name <email>` | نویسنده دوم را ثبت می‌کند                      |
| `Reviewed-by: Name <email>`    | بازبین را ثبت می‌کند                           |

## 💥 تغییرات ناسازگار (Breaking Changes)

برای مشخص کردن آن دو راه هست — `!` در `git log --oneline` دیده می‌شود و پانویس روش مهاجرت را توضیح می‌دهد. از هر دو استفاده کنید.

```text
feat(api)!: require an email address when shipping

BREAKING CHANGE: POST /orders now rejects requests without a customer
email. Add the field before upgrading; see docs/migrations/2026-08.md.
```

## 📄 مثال‌ها

```text
feat: add user authentication
```

```text
fix(parser): handle a trailing comma in JSON input
```

```text
feat: add email notifications

Users can now receive email notifications for account changes,
security alerts and system updates. Delivery is queued so a slow
SMTP server never blocks the request.
```

```text
fix: prevent racing of requests

Introduce a request id and a reference to the latest request.
Dismiss incoming responses other than from the latest request.

Closes #123
```

```text
feat(cart): add the ability to remove items

Users can remove items from the cart instead of starting over,
which was the most common complaint in support tickets.

Closes #456
Co-authored-by: Jane Doe <jane@example.com>
```

## 🔢 نسخه‌گذاری

ابزارهای انتشار، تاریخچه پس از آخرین تگ را به یک نسخه معنایی (semantic version) تبدیل می‌کنند:

| کامیت‌های پس از آخرین انتشار  | نسخه جدید از `1.4.2` |
| ----------------------------- | -------------------- |
| فقط `docs`، `chore`، `style`… | بدون انتشار          |
| دست‌کم یک `fix` یا `perf`     | `1.4.3`              |
| دست‌کم یک `feat`              | `1.5.0`              |
| هر `!` یا `BREAKING CHANGE:`  | `2.0.0`              |

## 🛠 ابزارها

### ابزار Commitizen — پرسش و پاسخ به جای ویرایشگر خالی

```bash
npm install -g commitizen cz-conventional-changelog
echo '{ "path": "cz-conventional-changelog" }' > ~/.czrc

# سپس با این دستور کامیت کنید
git cz
```

### ابزار commitlint — رد کردن پیام‌هایی که از قرارداد پیروی نمی‌کنند

```bash
npm install --save-dev @commitlint/cli @commitlint/config-conventional
```

```json
{
  "extends": ["@commitlint/config-conventional"]
}
```

### ابزار husky — اجرای commitlint از یک hook در git

```bash
npm install --save-dev husky
npx husky init

# در husky v9+ فایل hook را خودتان بنویسید
echo 'npx --no -- commitlint --edit "$1"' > .husky/commit-msg
```

### انتشارها و فهرست تغییرات

```bash
# تعیین نسخه، تگ زدن و انتشار بر اساس تاریخچه کامیت‌ها
npm install --save-dev semantic-release

# یا فقط تولید فهرست تغییرات
npx conventional-changelog-cli -p angular -i CHANGELOG.md -s

# یک جایگزین سریع و مستقل از زبان برنامه‌نویسی
git cliff --tag v1.5.0 --output CHANGELOG.md
```

## ✅ عادت‌هایی که آن را مفید نگه می‌دارند

- هر کامیت یک تغییر منطقی — اگر در توضیح به «و» نیاز دارید، آن را تقسیم کنید.
- پیام را برای کسی بنویسید که شش ماه بعد bisect می‌کند، نه برای linter.
- واژگان دامنه‌ها را کم نگه دارید و در `CONTRIBUTING.md` مستند کنید.
- هرگز نوعی نسازید که ابزارها نمی‌شناسند؛ `config` یا `wip` بی‌سروصدا از فهرست تغییرات کنار گذاشته می‌شوند.
- ادغام با squash؟ در این حالت **عنوان PR** پیام کامیت می‌شود، پس آن را هم با lint بررسی کنید.

## 📚 منابع

- [مشخصات Conventional Commits](https://www.conventionalcommits.org/)
- [commitlint](https://commitlint.js.org/)
- [semantic-release](https://semantic-release.gitbook.io/)
- [نسخه‌گذاری معنایی (Semantic Versioning)](https://semver.org/)
