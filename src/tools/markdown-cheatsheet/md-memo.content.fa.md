---
layout: default
title: راهنمای سریع Markdown
description: مرجع سریع نحو Markdown.
last_modified_at: 2021-12-05
---

## مرور کلی

این راهنما مروری سریع بر همه عناصر نحو Markdown است. همه حالت‌های خاص را پوشش نمی‌دهد؛ اگر درباره هر یک از این عناصر اطلاعات بیشتری می‌خواهید، راهنماهای مرجع <n-a target="_blank" href="https://www.markdownguide.org/basic-syntax/">نحو پایه</n-a> و <n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/">نحو گسترده</n-a> را ببینید.

## نحو پایه

این‌ها عناصری هستند که در سند طراحی اولیه John Gruber آمده‌اند. همه برنامه‌های Markdown از این عناصر پشتیبانی می‌کنند.

<n-table :single-line="false">
  <thead>
    <tr>
      <th>عنصر</th>
      <th>نحو Markdown</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/basic-syntax/#headings">سرتیتر</n-a></td>
      <td><code># H1<br>
          ## H2<br>
          ### H3</code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/basic-syntax/#bold">ضخیم</n-a></td>
      <td><code>**bold text**</code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/basic-syntax/#italic">مورب</n-a></td>
      <td><code>*italicized text*</code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/basic-syntax/#blockquotes-1">نقل قول</n-a></td>
      <td><code>> blockquote</code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/basic-syntax/#ordered-lists">فهرست شماره‌دار</n-a></td>
      <td><code>
        1. First item<br>
        2. Second item<br>
        3. Third item<br>
      </code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/basic-syntax/#unordered-lists">فهرست نشانه‌دار</n-a></td>
      <td>
        <code>
          - First item<br>
          - Second item<br>
          - Third item<br>
        </code>
      </td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/basic-syntax/#code">کد</n-a></td>
      <td><code>`code`</code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/basic-syntax/#horizontal-rules">خط افقی</n-a></td>
      <td><code>---</code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/basic-syntax/#links">پیوند</n-a></td>
      <td><code>[title](https://www.example.com)</code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/basic-syntax/#images-1">تصویر</n-a></td>
      <td><code>![alt text](image.jpg)</code></td>
    </tr>
  </tbody>
</n-table>

## نحو گسترده

این عناصر با افزودن امکانات بیشتر، نحو پایه را گسترش می‌دهند. همه برنامه‌های Markdown از این عناصر پشتیبانی نمی‌کنند.

<n-table :single-line="false">
  <thead>
    <tr>
      <th>عنصر</th>
      <th>نحو Markdown</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/#tables">جدول</n-a></td>
      <td><code>
          | Syntax      | Description |<br>
          | ----------- | ----------- |<br>
          | Header      | Title       |<br>
          | Paragraph   | Text        |
      </code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/#fenced-code-blocks">بلوک کد حصاردار</n-a></td>
      <td><code>```<br>
      {<br>
      &nbsp;&nbsp;"firstName": "John",<br>
      &nbsp;&nbsp;"lastName": "Smith",<br>
      &nbsp;&nbsp;"age": 25<br>
      }<br>
      ```
      </code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/#footnotes">پاورقی</n-a></td>
      <td><code>
        Here's a sentence with a footnote. [^1]<br><br>
        [^1]: This is the footnote.
      </code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/#heading-ids">شناسه سرتیتر</n-a></td>
      <td><code>### My Great Heading {#custom-id}</code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/#definition-lists">فهرست تعریف‌ها</n-a></td>
      <td><code>
        term<br>
        : definition
      </code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/#strikethrough">خط‌خورده</n-a></td>
      <td><code>~~The world is flat.~~</code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/#task-lists">فهرست کارها</n-a></td>
      <td><code>
        - [x] Write the press release<br>
        - [ ] Update the website<br>
        - [ ] Contact the media
      </code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/#emoji">ایموجی</n-a><br>(همچنین ببینید: <n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/#copying-and-pasting-emoji">کپی و چسباندن ایموجی</n-a>)</td>
      <td><code>
        That is so funny! :joy:
      </code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/#highlight">برجسته‌سازی</n-a></td>
      <td><code>
        I need to highlight these ==very important words==.
      </code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/#subscript">زیرنویس</n-a></td>
      <td><code>
        H~2~O
      </code></td>
    </tr>
    <tr>
      <td><n-a target="_blank" href="https://www.markdownguide.org/extended-syntax/#superscript">بالانویس</n-a></td>
      <td><code>
        X^2^
      </code></td>
    </tr>
  </tbody>
</n-table>
