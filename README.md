# Nikan LAN Messenger

A lightweight, browser-based messenger for devices on the same local network. It runs on a computer with Node.js and lets phones, tablets, and computers chat through their web browsers — no client app installation required.

**Version:** 1.0.0  
**Status:** Initial working prototype, tested on a local Wi-Fi network.

## Features

- Works over a shared Wi-Fi or wired LAN; internet is not required after Node.js is installed.
- Browser-based interface for phones, tablets, and desktop computers.
- Public messages and one-to-one private messages.
- Online device list with periodic heartbeat.
- Message history stored on the host computer in `data/messages.json`.
- No third-party npm dependencies.

## Requirements

- Node.js (LTS recommended)
- All devices connected to the same Wi-Fi/LAN
- The host computer must remain powered on while the server is in use

## Run on Windows

1. Install Node.js LTS.
2. Download or clone this repository.
3. Open the project folder in File Explorer.
4. Type `cmd` in the address bar and press Enter.
5. Run:

   ```bash
   npm start
   ```

6. Open `http://localhost:3000` on the host computer.
7. On other devices, open the LAN address printed in the terminal, for example `http://192.168.1.10:3000`.

If Windows Firewall asks, allow Node.js on **Private networks** only.

## Run on macOS / Linux

Open a terminal in the project directory and run:

```bash
npm start
```

Then open `http://localhost:3000` on the host and the LAN IP with port `3000` on other devices.

## Configuration

The default port is `3000`. To use another port:

**Windows CMD**
```cmd
set PORT=3001
npm start
```

**macOS / Linux**
```bash
PORT=3001 npm start
```

## Important limitations and security

- This is an early prototype intended for trusted private networks, not the public internet.
- The current version does not provide strong authentication, HTTPS, or end-to-end encryption. Do not use it for sensitive or confidential conversations.
- Browser notifications are not implemented. A recipient needs to open the website to receive updates; messages are stored and can be seen when the site is opened again.
- The host computer and server process must stay running.
- Some routers enable client/AP isolation, which prevents devices on Wi-Fi from communicating with each other. Disable that setting on a trusted network if device-to-device access is blocked.
- Message history is stored locally in `data/messages.json`. Back it up before deleting the `data` folder.

## Project structure

```text
.
├── package.json
├── server.js
├── README.md
└── public
    ├── index.html
    ├── app.js
    └── style.css
```

The `data/` directory is created automatically at runtime and is intentionally excluded from Git.

---

# پیام‌رسان شبکه محلی نیکان

یک پیام‌رسان سبک و تحت مرورگر برای دستگاه‌هایی که به یک شبکهٔ Wi-Fi یا LAN مشترک متصل هستند. سرور روی یک کامپیوتر با Node.js اجرا می‌شود و گوشی‌ها و کامپیوترهای دیگر بدون نصب برنامه، از طریق مرورگر به آن وصل می‌شوند.

**نسخه:** ۱٫۰٫۰  
**وضعیت:** نمونهٔ اولیهٔ فعال؛ روی شبکهٔ Wi-Fi محلی آزمایش شده است.

## امکانات

- کارکرد روی شبکهٔ محلی، بدون نیاز به اینترنت پس از نصب Node.js
- رابط کاربری مناسب گوشی و کامپیوتر
- پیام عمومی و گفت‌وگوی خصوصی بین دو دستگاه
- نمایش دستگاه‌های آنلاین
- ذخیرهٔ تاریخچهٔ پیام‌ها روی کامپیوتر میزبان
- بدون وابستگی خارجی npm

## نصب و اجرا در ویندوز

۱. نسخهٔ LTS نرم‌افزار Node.js را نصب کنید.  
۲. مخزن را دانلود یا Clone کنید.  
۳. وارد پوشهٔ پروژه شوید.  
۴. در نوار آدرس File Explorer عبارت `cmd` را بنویسید و Enter بزنید.  
۵. دستور زیر را اجرا کنید:

```cmd
npm start
```

۶. روی کامپیوتر میزبان آدرس `http://localhost:3000` را باز کنید.  
۷. روی گوشی‌ها و دستگاه‌های دیگر، آدرس IP محلی که در CMD نمایش داده می‌شود را با پورت ۳۰۰۰ باز کنید؛ برای نمونه:

```text
http://192.168.1.10:3000
```

اگر Windows Firewall اجازه خواست، دسترسی Node.js را فقط برای شبکه‌های Private مجاز کنید.

## محدودیت‌ها و نکات امنیتی

- این نسخهٔ اولیه برای شبکهٔ خصوصی و مورداعتماد طراحی شده و برای اینترنت عمومی مناسب نیست.
- در نسخهٔ فعلی احراز هویت قوی، HTTPS و رمزنگاری سرتاسری وجود ندارد؛ اطلاعات حساس ارسال نکنید.
- اعلان مرورگر پیاده‌سازی نشده است. برای دریافت پیام باید صفحهٔ سایت باز باشد؛ پیام‌ها ذخیره می‌شوند و پس از بازکردن دوبارهٔ سایت قابل مشاهده‌اند.
- کامپیوتر میزبان و سرور باید روشن و در حال اجرا باشند.
- تاریخچهٔ پیام‌ها در مسیر `data/messages.json` ذخیره می‌شود.

## ساختار پروژه

```text
.
├── package.json
├── server.js
├── README.md
└── public
    ├── index.html
    ├── app.js
    └── style.css
```

پوشهٔ `data/` هنگام اجرای برنامه به‌صورت خودکار ساخته می‌شود و در Git قرار نمی‌گیرد.
