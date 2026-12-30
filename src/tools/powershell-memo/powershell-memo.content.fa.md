پوسته و زبان اسکریپت‌نویسی **PowerShell** بر پایه .NET ساخته شده است. برخلاف پوسته‌های POSIX، در پایپ‌لاین به‌جای متن **شیء** جابه‌جا می‌کند؛ پس `Get-Process | Sort-Object CPU` به‌جای تجزیه ستون‌های متنی، عددهای واقعی را مرتب می‌کند.

> ℹ️ نسخه **PowerShell 7+** (`pwsh`) چندسکویی و به‌روز است؛ **Windows PowerShell 5.1** (`powershell.exe`) همراه Windows عرضه می‌شود و فقط نگهداری می‌شود. نسخه خود را با `$PSVersionTable` ببینید.

## 🔎 پیدا کردن راه

```powershell
# برای یک اسم چه دستورهایی وجود دارد؟
Get-Command *service*
Get-Command -Module Microsoft.PowerShell.Management

# راهنما، همراه با بخشی که همه واقعاً دنبالش هستند
Get-Help Get-ChildItem -Examples
Get-Help Get-ChildItem -Full
Update-Help

# این شیء چه ویژگی‌ها و متدهایی دارد؟
Get-Process | Get-Member

# آن دستور واقعاً چه چیزی برگرداند؟
Get-Process | Select-Object -First 1 | Format-List *
```

## 📦 متغیرها

| نحو                             | توضیحات                                        |
| ------------------------------- | ---------------------------------------------- |
| `$var = "string"`               | مقداردهی به یک متغیر                           |
| `[int]$var = 5`                 | متغیر با نوع مشخص                              |
| `[ValidateRange(1,9)][int]$x=1` | با نوع و محدودیت مشخص                          |
| `$a, $b = 'a', 'b'`             | مقداردهی چند متغیر با هم                       |
| `$a, $b = $b, $a`               | جابه‌جا کردن دو مقدار                          |
| `$global:var = "v"`             | محدوده: `global`، `script`، `local`، `private` |
| `${my var}`                     | نامی که فاصله یا علامت نگارشی دارد             |
| `$env:PATH`                     | یک متغیر محیطی                                 |
| `Remove-Variable x`             | حذف یک متغیر                                   |

## 📚 آرایه‌ها

| نحو                                                     | توضیحات                                        |
| ------------------------------------------------------- | ---------------------------------------------- |
| `"a","b","c"`                                           | آرایه‌ای از رشته‌ها                            |
| `@()`                                                   | آرایه خالی                                     |
| `,"hi"`                                                 | آرایه‌ای با دقیقاً یک عنصر                     |
| `1,(2,3),4`                                             | آرایه تودرتو                                   |
| `$arr[5]`                                               | عنصر ششم (شمارش از 0)                          |
| `$arr[2..20]`                                           | بازه‌ای از عناصر                               |
| `$arr[-1]`                                              | آخرین عنصر                                     |
| `$arr[-3..-1]`                                          | سه عنصر آخر                                    |
| `$arr[1,4+6..9]`                                        | جایگاه‌های 1، 4 و 6 تا 9                       |
| `$arr[($arr.length-1)..0]`                              | به ترتیب وارونه                                |
| `@(Get-Process)`                                        | تبدیل اجباری یک نتیجه تکی به آرایه             |
| `$z = $arrA + $arrB`                                    | به هم پیوستن                                   |
| `$list = [System.Collections.Generic.List[int]]::new()` | فهرستی قابل رشد؛ در حلقه بسیار سریع‌تر از `+=` |

## 🗂 جدول‌های هش

| نحو                                        | توضیحات                 |
| ------------------------------------------ | ----------------------- |
| `$hash = @{}`                              | جدول هش خالی            |
| `@{foo=1; bar='two'}`                      | مقداردهی اولیه          |
| `[ordered]@{a=1; b=2}`                     | ترتیب درج را حفظ می‌کند |
| `$hash.key1` / `$hash["key1"]`             | خواندن یک مقدار         |
| `$hash.key1 = 1`                           | نوشتن یک مقدار          |
| `$hash.Remove("key1")`                     | حذف یک کلید             |
| `$hash.ContainsKey("key1")`                | بررسی وجود یک کلید      |
| `$hash.GetEnumerator() \| Sort-Object Key` | پیمایش به ترتیب کلیدها  |
| `[pscustomobject]@{x=1; z="z"}`            | تبدیل جدول هش به شیء    |

## 🔤 رشته‌ها

| نحو                              | توضیحات                                                   |
| -------------------------------- | --------------------------------------------------------- |
| `"$var expands"`                 | گیومه دوتایی متغیر را با مقدارش جایگزین می‌کند            |
| `'$var does not'`                | گیومه تکی متن را بدون تغییر نگه می‌دارد                   |
| `"Total: $($items.Count)"`       | نحو `$( )` یک عبارت را درون رشته ارزیابی می‌کند           |
| `"{0} of {1}" -f $a, $b`         | عملگر قالب‌بندی                                           |
| ``"col1`tcol2`n"``               | &rlm;`` `t `` تب، `` `n `` خط جدید، ` ` ` ` ` برای گریز   |
| `@"…"@` / `@'…'@`                | رشته چندخطی (here-string)، با جایگزینی متغیر / بدون تغییر |
| `"abc".ToUpper()`                | متدهای .NET روی رشته‌ها کار می‌کنند                       |
| `$s -split ','` / `$a -join ','` | جدا کردن و به هم پیوستن                                   |
| `$s.Trim()` / `.PadLeft(5)`      | حذف فاصله‌های دو سر و پر کردن تا طول معین                 |
| `$s -replace 'a','b'`            | جایگزینی با عبارت باقاعده                                 |

## 💬 توضیحات و گریز

```powershell
# توضیح یک‌خطی

<#
  توضیح چندخطی، که برای متن راهنما هم به کار می‌رود
#>

# بک‌تیک نویسه گریز است
Write-Output "He said `"hi`""
Write-Output "line one`nline two"

# و نویسه ادامه دادن خط
Get-ChildItem -Path C:\ `
              -Recurse `
              -Filter *.log
```

## 📁 فایل‌ها و مسیرها

| دستور                                                     | کارکرد                                    |
| --------------------------------------------------------- | ----------------------------------------- |
| `Get-Location` (`pwd`)                                    | پوشه فعلی                                 |
| `Set-Location` (`cd`)                                     | تغییر پوشه                                |
| `Get-ChildItem` (`ls`, `dir`)                             | فهرست محتوای یک پوشه                      |
| `Get-Content` (`cat`)                                     | خواندن یک فایل                            |
| `Set-Content` / `Add-Content`                             | بازنویسی / افزودن به انتها                |
| `Out-File` / `Out-Null` / `Out-String`                    | نوشتن در فایل / دور ریختن / تبدیل به رشته |
| `New-Item -ItemType Directory`                            | ساخت فایل یا پوشه                         |
| `Copy-Item` / `Move-Item` / `Rename-Item` / `Remove-Item` | کپی، جابه‌جایی، تغییر نام، حذف            |
| `Test-Path`                                               | آیا وجود دارد؟                            |
| `Split-Path -Parent`                                      | بخش پوشه از یک مسیر                       |
| `Join-Path a b`                                           | ساخت مسیر به شکلی که همه‌جا کار کند       |
| `Resolve-Path`                                            | تبدیل به مسیر کامل                        |
| `Get-FileHash file.zip`                                   | محاسبه چک‌سام یک فایل                     |

```powershell
# خواندن خط به خط یک فایل بزرگ بدون بارگذاری کامل آن در حافظه
Get-Content big.log -ReadCount 1000 | ForEach-Object { $_ }

# tail -f
Get-Content app.log -Wait -Tail 20

# همه فایل‌های .log که در یک روز گذشته تغییر کرده‌اند
Get-ChildItem C:\logs -Recurse -Filter *.log |
  Where-Object LastWriteTime -gt (Get-Date).AddDays(-1)
```

## 🔀 کنترل جریان

```powershell
if ($x -eq 5) { "five" } elseif ($x -gt 5) { "more" } else { "less" }

while ($x -lt 10) { $x; $x++ }

do { $x++ } while ($x -lt 10)

for ($i = 0; $i -lt 10; $i++) { $i }

foreach ($file in Get-ChildItem C:\) { $file.Name }

1..10 | ForEach-Object { $_ * 2 }

# اجرای موازی، PowerShell 7+
1..10 | ForEach-Object -Parallel { Start-Sleep 1; $_ } -ThrottleLimit 5

switch ($value) {
  'a'       { 'letter a'; break }
  { $_ -gt 10 } { 'big' }
  default   { 'something else' }
}
```

## ⚖️ عملگرها

| عملگر                          | معنی                                                       |
| ------------------------------ | ---------------------------------------------------------- |
| `= += -= *= /= %= ++ --`       | انتساب                                                     |
| `-eq` / `-ne`                  | برابر / نابرابر                                            |
| `-gt` `-ge` `-lt` `-le`        | مقایسه عددی                                                |
| `-and` `-or` `-xor` `-not` `!` | منطقی                                                      |
| `-like` / `-notlike`           | تطبیق با نویسه‌های عام (`*`، `?`)                          |
| `-match` / `-notmatch`         | تطبیق با عبارت باقاعده؛ `$Matches` را پر می‌کند            |
| `-replace 'a','b'`             | جایگزینی با عبارت باقاعده                                  |
| `-contains` / `-in`            | عضویت در آرایه، از هر دو سو                                |
| `-split` / `-join`             | جدا کردن رشته / به هم پیوستن آرایه                         |
| `-is` / `-isnot` / `-as`       | بررسی و تبدیل نوع                                          |
| `-f`                           | قالب‌بندی رشته                                             |
| `..`                           | بازه                                                       |
| `$( )` / `@( )`                | زیرعبارت / زیرعبارت آرایه‌ای                               |
| `&` / `.`                      | اجرای یک دستور / اجرای اسکریپت در محدوده فعلی (dot-source) |
| `??` / `??=`                   | مقدار جایگزین برای null (PowerShell 7+)                    |
| `?.` / `?[ ]`                  | دسترسی مشروط به null نبودن (PowerShell 7+)                 |

> ⚠️ مقایسه‌ها به‌طور پیش‌فرض **به بزرگی و کوچکی حروف حساس نیستند**. وقتی این تفاوت مهم است از `-ceq`، `-clike` و `-cmatch` استفاده کنید.

## 🧱 اشیا و پایپ‌لاین

```powershell
# ویژگی‌ها و متدها
(Get-Date).Date
(Get-Date).AddDays(-7)
"string".ToUpper()

# اعضای ایستا
[DateTime]::Now
[Math]::Round(3.14159, 2)
[System.Net.Dns]::GetHostByAddress("127.0.0.1")

# ساخت شیء دلخواه
[pscustomobject]@{ Name = 'web01'; Status = 'up' }

# افزودن یک ویژگی محاسبه‌شده
Get-Process | Select-Object Name, @{ Name = 'MB'; Expression = { [math]::Round($_.WorkingSet / 1MB, 1) } }
```

## 🔍 پالایش، مرتب‌سازی، گروه‌بندی، قالب‌بندی

| مثال                                                      | کارکرد                   |
| --------------------------------------------------------- | ------------------------ |
| `Get-Process \| Where-Object CPU -gt 100`                 | پالایش (نحو ساده)        |
| `Get-Process \| Where-Object { $_.Name -like "chrome*" }` | پالایش (بلوک اسکریپت)    |
| `Get-Process \| Sort-Object WorkingSet -Descending`       | مرتب‌سازی                |
| `Get-Process \| Select-Object -First 5`                   | برداشتن چند مورد اول     |
| `"a","b","a" \| Select-Object -Unique`                    | حذف موارد تکراری         |
| `Get-Service \| Group-Object Status`                      | گروه‌بندی                |
| `Get-Process \| Measure-Object WorkingSet -Sum -Average`  | محاسبه تجمیعی            |
| `Get-Process \| Select-Object -ExpandProperty Modules`    | باز کردن یک ویژگی تودرتو |
| `Get-Process \| Format-Table Name, Id -AutoSize`          | خروجی جدولی              |
| `Get-Item C:\ \| Format-List *`                           | همه ویژگی‌ها             |
| `Get-Content log.txt \| Select-String "error"`            | معادل grep               |
| `Compare-Object $a $b`                                    | مقایسه دو مجموعه         |

> 💡 دستورهای `Format-*` همیشه **آخرین** مرحله‌اند؛ خروجی آن‌ها متن نمایشی است نه شیء، پس بعد از آن دیگر نمی‌توان چیزی را پالایش کرد.

## 🧰 توابع و اسکریپت‌ها

```powershell
function Get-Square {
  param(
    [Parameter(Mandatory)][int]$Number,
    [switch]$Verbose
  )
  $Number * $Number
}

Get-Square -Number 7

# تابع پیشرفته: ورودی از پایپ‌لاین، به‌همراه -WhatIf و -Verbose آماده
function Remove-OldLog {
  [CmdletBinding(SupportsShouldProcess)]
  param(
    [Parameter(ValueFromPipeline)][string]$Path,
    [int]$Days = 30
  )
  process {
    if ($PSCmdlet.ShouldProcess($Path, "delete")) {
      Remove-Item $Path
    }
  }
}
```

## 🚨 مدیریت خطا

```powershell
try {
  Get-Content missing.txt -ErrorAction Stop
}
catch [System.IO.FileNotFoundException] {
  Write-Warning "no such file"
}
catch {
  Write-Error "unexpected: $($_.Exception.Message)"
}
finally {
  "always runs"
}

# خطاهای غیرمتوقف‌کننده را متوقف‌کننده کنید تا catch آن‌ها را ببیند
Get-Item missing -ErrorAction Stop

# پیش‌فرض برای کل نشست
$ErrorActionPreference = 'Stop'

# آخرین خطا، و کد خروج آخرین دستور بومی
$Error[0]
$LASTEXITCODE
$?
```

## 🌐 وب و داده

```powershell
# فراخوانی REST، با پاسخی که به شیء تبدیل شده است
$data = Invoke-RestMethod https://api.github.com/repos/vuejs/core
$data.stargazers_count

# همراه با سرآیند و بدنه JSON
Invoke-RestMethod -Uri $url -Method Post `
  -Headers @{ Authorization = "Bearer $token" } `
  -ContentType 'application/json' `
  -Body (@{ name = 'demo' } | ConvertTo-Json)

# پاسخ خام، برای استخراج داده از صفحه یا دانلود
Invoke-WebRequest $url -OutFile page.html

# تبدیل بین قالب‌ها
Get-Process | Select-Object Name, Id | ConvertTo-Json
Get-Content data.json | ConvertFrom-Json
Import-Csv users.csv | Where-Object Dept -eq 'IT' | Export-Csv it.csv -NoTypeInformation
Export-Clixml / Import-Clixml   # ذخیره و بازیابی شیء واقعی
```

## 🖥 مدیریت سیستم

```powershell
# پردازه‌ها
Get-Process | Sort-Object CPU -Descending | Select-Object -First 10
Stop-Process -Name notepad -Force

# سرویس‌ها
Get-Service | Where-Object Status -eq 'Running'
Restart-Service -Name Spooler
Set-Service -Name Spooler -StartupType Manual

# کارهای پس‌زمینه
$job = Start-Job { Start-Sleep 10; "done" }
Receive-Job $job -Wait

# کارهای زمان‌بندی‌شده، گزارش رویدادها، اطلاعات سیستم
Get-ScheduledTask
Get-WinEvent -LogName System -MaxEvents 20
Get-CimInstance Win32_LogicalDisk | Select-Object DeviceID, FreeSpace
Test-Connection example.com -Count 2
```

## 🔗 کار از راه دور

```powershell
# یک دستور روی چند ماشین
Invoke-Command -ComputerName web01, web02 -ScriptBlock { Get-Service Spooler }

# نشست تعاملی
Enter-PSSession -ComputerName web01
Exit-PSSession

# نشست قابل استفاده دوباره
$s = New-PSSession -ComputerName web01 -Credential (Get-Credential)
Invoke-Command -Session $s { hostname }
Remove-PSSession $s
```

## 📦 ماژول‌ها و سیاست اجرا

```powershell
# پیدا کردن، نصب، بارگذاری
Find-Module Pester
Install-Module Pester -Scope CurrentUser
Import-Module Pester
Get-Module -ListAvailable

# خود PowerShell کجا دنبال ماژول‌ها می‌گردد؟
$env:PSModulePath -split [IO.Path]::PathSeparator

# اسکریپت‌ها اجرا نمی‌شوند؟ سیاست اجرا را بررسی و آسان‌تر کنید
Get-ExecutionPolicy -List
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser

# اسکریپت پروفایل شما
notepad $PROFILE
```

## 🧾 متغیرهای خودکار

| متغیر                    | محتوا                                                         |
| ------------------------ | ------------------------------------------------------------- |
| `$_` / `$PSItem`         | شیء فعلی در پایپ‌لاین                                         |
| `$Args`                  | آرگومان‌های اسکریپت یا تابع که به پارامتری نسبت داده نشده‌اند |
| `$Error`                 | تاریخچه خطاها، جدیدترین در ابتدا                              |
| `$Matches`               | گروه‌های به‌دست‌آمده از آخرین `-match`                        |
| `$PSVersionTable`        | اطلاعات نسخه و ویرایش                                         |
| `$PWD` / `$HOME`         | پوشه فعلی / پوشه خانگی                                        |
| `$PSScriptRoot`          | پوشه‌ای که اسکریپت در حال اجرا در آن است                      |
| `$LASTEXITCODE`          | کد خروج آخرین دستور بومی                                      |
| `$?`                     | آیا آخرین دستور موفق بود؟                                     |
| `$true` `$false` `$null` | ثابت‌ها                                                       |
| `$PROFILE`               | مسیر اسکریپت پروفایل شما                                      |

## 💾 درایوهای PowerShell (PSDrives)

| درایو             | محتوا                  |
| ----------------- | ---------------------- |
| `Env:`            | متغیرهای محیطی         |
| `Alias:`          | نام‌های مستعار دستورها |
| `Function:`       | توابع تعریف‌شده        |
| `Variable:`       | متغیرها                |
| `Cert:`           | مخزن‌های گواهی         |
| `HKLM:` / `HKCU:` | رجیستری                |
| `WSMan:`          | پیکربندی WinRM         |

```powershell
Set-Location HKLM:\SOFTWARE
Get-ChildItem Env: | Sort-Object Name
Get-ChildItem Variable:
```

## ⌨️ نام‌های مستعار کاربردی

| نام مستعار         | دستور اصلی      | نام مستعار  | دستور اصلی                     |
| ------------------ | --------------- | ----------- | ------------------------------ |
| `ls`, `dir`, `gci` | `Get-ChildItem` | `%`         | `ForEach-Object`               |
| `cat`, `gc`        | `Get-Content`   | `?`         | `Where-Object`                 |
| `cd`, `sl`         | `Set-Location`  | `select`    | `Select-Object`                |
| `cp`, `copy`       | `Copy-Item`     | `sort`      | `Sort-Object`                  |
| `rm`, `del`        | `Remove-Item`   | `ft` / `fl` | `Format-Table` / `Format-List` |
| `ps`, `gps`        | `Get-Process`   | `sls`       | `Select-String`                |
| `kill`             | `Stop-Process`  | `gm`        | `Get-Member`                   |

> ⚠️ نام‌های مستعار برای کنسول‌اند، نه برای اسکریپت؛ در هر کدی که کامیت می‌کنید نام کامل cmdlet را بنویسید.

## 🔣 عبارت‌های باقاعده (regex)

| الگو                 | مطابق با              |
| -------------------- | --------------------- |
| `\w` / `\W`          | نویسه واژه / غیر واژه |
| `\s` / `\S`          | فاصله سفید / غیر آن   |
| `\d` / `\D`          | رقم / غیر رقم         |
| `{n}` `{n,}` `{n,m}` | تعداد تکرار           |
| `^` / `$`            | ابتدا / انتهای رشته   |
| `(?<name>…)`         | گروه نام‌دار          |

```powershell
# عملگر -match متغیر $Matches را پر می‌کند
if ("build-1234" -match '(?<name>\w+)-(?<id>\d+)') { $Matches.id }

# استخراج همه موارد مطابق از یک فایل
Select-String -Path app.log -Pattern '\b\d{1,3}(\.\d{1,3}){3}\b' -AllMatches |
  ForEach-Object { $_.Matches.Value } | Sort-Object -Unique
```

موتور عبارت باقاعده در PowerShell همان موتور .NET است؛ [عبارت‌های باقاعده در .NET](https://learn.microsoft.com/dotnet/standard/base-types/regular-expressions) را ببینید.

## 📚 منابع

- [مستندات PowerShell](https://learn.microsoft.com/powershell/)
- [مرجع cmdlet‌ها](https://learn.microsoft.com/powershell/module/)
- [مخزن PowerShell Gallery](https://www.powershellgallery.com/)
- [راهنمای سبک کدنویسی (جامعه کاربران)](https://poshcode.gitbook.io/powershell-practice-and-style/)
