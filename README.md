# Image Saver

A modern, lightweight, and versatile browser extension that allows you to easily save any image from the web in multiple popular and advanced formats directly from the right-click context menu—including **PNG**, **JPG**, **WebP**, **PDF**, **Original file**, **BMP**, **TIFF**, **ICO**, **GIF**, **TGA**, **QOI**, and **PPM**.

<div align="center">
  <img src="Chromium/Icons/icon128.png" width="128" alt="Image Saver Logo"/>
</div>

Compatible with all major browsers: **Chrome, Brave, Edge, Opera (Chromium-based)** and **Mozilla Firefox**.



### <a name="Features"></a> ⭐ Features

- **Context Menu Integration:** Seamlessly access Image Saver by right-clicking any image on any webpage.
- **Common Formats Support:** Instantly save images in primary web formats:
  - **PNG:** Lossless quality with full alpha transparency support.
  - **JPG:** Maximum quality rasterization with automatic white background fill.
  - **WebP:** High-efficiency modern web image format at maximum quality.
  - **PDF:** Directly generate and export a standalone PDF document embedding the image at full resolution.
  - **Original File:** Download the raw source image directly without any alterations.
- **Advanced Formats Support:** Built-in pure JavaScript encoders for specialized and legacy formats:
  - **ICO:** Multi-resolution Windows icon file containing 16, 32, 48, 64, 128, and 256 px representations.
  - **BMP:** 32-bit Windows Bitmap with full alpha transparency channel.
  - **TIFF:** High-definition uncompressed lossless RGBA format.
  - **GIF:** Static 256-color palette image using high-quality NeuQuant color quantization.
  - **TGA:** Truevision TGA 32-bit truecolor format.
  - **QOI:** Quite OK Image format for ultra-fast, modern lossless compression.
  - **PPM:** Netpbm portable pixmap format (24-bit binary).
- **Robust In-Page Extraction:** Automatically recovers protected images, `blob:` URLs, and cross-origin images using in-page tab script injection when direct fetching is restricted.
- **SVG Preservation:** Keeps scalable vector graphics in pristine SVG format without lossy rasterization.
- **Smart Filename Sanitization:** Automatically detects and sanitizes original filenames, removing unwanted query parameters and unsafe characters.
- **100% Local & Zero Dependencies:** Operates completely offline with zero external dependencies, analytics, or external server calls.



### <a name="RepositoryStructure"></a> 📁 Repository Structure

```text

├── Chromium/          # Extension build directory for Chrome, Brave, Edge, Opera, etc.
│   ├── Icons/         # Extension icon assets (16px, 48px, 128px)
│   ├── background.js  # Service worker handling context menus, conversion, and downloads
│   ├── encoders.js    # Pure JavaScript encoders (BMP, TIFF, ICO, GIF, TGA, QOI, PPM)
│   └── manifest.json  # Chromium Manifest V3 configuration
│
├── Firefox/           # Extension build directory for Mozilla Firefox
│   ├── Icons/         # Extension icon assets (16px, 48px, 128px)
│   ├── background.js  # Background script handling context menus, conversion, and downloads
│   ├── encoders.js    # Pure JavaScript encoders (BMP, TIFF, ICO, GIF, TGA, QOI, PPM)
│   └── manifest.json  # Firefox Manifest V3 configuration (with Gecko ID)
│
├── .gitignore         # Prevents tracking of OS metadata, archives, and temporary files
├── LICENSE            # Apache License 2.0
├── PRIVACY_POLICY.md  # Privacy policy and local data handling guidelines
├── README.md          # Project documentation and setup guide
└── SECURITY.md        # Security policy and vulnerability disclosure guide

```



### <a name="InstallationUsage"></a> ⚙️ Installation & Usage

### <a name="ForChromiumBasedBrowsers"></a> 🌐 For Chromium-Based Browsers (Chrome, Brave, Edge, Opera)

1. Open your Chromium-based browser and navigate to:
   - **Google Chrome / Brave / Opera:** `chrome://extensions/`
   - **Microsoft Edge:** `edge://extensions/`

2. Enable **Developer mode** (toggle located in the top-right corner).

3. Click **Load unpacked**.

4. Select the `Chromium` directory:

```text
Chromium/
├── Icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── background.js
├── encoders.js
└── manifest.json
```

5. The extension will be installed and is now ready to use.

### <a name="ForMozillaFirefox"></a> 🦊 For Mozilla Firefox

1. Open **Mozilla Firefox** and navigate to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...**.
3. Select the `manifest.json` file inside the `Firefox` folder:

```text
Firefox/
└── manifest.json
```

4. The extension is now loaded as a temporary add-on.

> [!NOTE]
> For permanent installation in Firefox, the extension can be packaged and signed through [addons.mozilla.org](https://addons.mozilla.org) (e.g. submitted as a self-distributed/unlisted add-on to generate a signed `.xpi`).

### <a name="HowToUse"></a> 🖱️ How to Use

1. Right-click any image on any webpage.
2. Hover over **Image Saver** in the context menu.
3. Select your desired export format:
   - **Quick Formats:** PNG, JPG, WebP, PDF, or Original file.
   - **Advanced Submenu:** BMP, TIFF, ICO, GIF, TGA, QOI, or PPM.
4. The converted image is downloaded directly to your browser's download folder.



### <a name="Privacy & Safety"></a> 🛡️ Privacy & Safety

- **Local Processing:** All image conversions, canvas rasterization, and binary encoding are performed entirely inside your browser. No data or images are ever transmitted to external servers.
- **Safe & Efficient:** Uses native browser APIs (`OffscreenCanvas`, `createImageBitmap`) and lightweight standalone JavaScript encoders without heavy third-party libraries.



> [!WARNING]
> There is always a possibility of error with heavily obfuscated or canvas-rendered elements, so we assume no responsibility for any inaccuracies.

</p>
<h3 align="center">Version 1.0.0</h3>
<p align="center">
</p>

> Changes — October 24, 2026

- Initial project release and core architecture setup for Image Saver
- Context menu integration with categorized common and advanced formats
- Direct format conversion support for PNG, JPG, WebP, PDF, and Original file
- High-performance pure JavaScript encoders for BMP, TIFF, ICO, GIF, TGA, QOI, and PPM
- Multi-size Windows ICO generation supporting 16, 32, 48, 64, 128, and 256 px
- Embedded full-resolution JPEG-to-PDF export
- In-page script fallback mechanism for protected images and blob/data URLs
- Dedicated `Icons/` organization folder for both Chromium and Firefox builds
- Full cross-browser Manifest V3 compatibility for Chromium browsers and Mozilla Firefox

> Build Status

```bash
BUILD SUCCESSFUL
```


### <a name="Copyright©2026"></a> Copyright © 2026

Thank you for engaging with us. For inquiries or collaboration, please contact:  
hamzabellouchcontact@gmail.com

Stay connected and follow us on:  
[WhatsApp](https://whatsapp.com/channel/0029Vb7MArw0LKZMpjjqOk2P) | [Facebook](https://facebook.com/hamzabellouch1) | [Instagram](https://instagram.com/hamzabellouch0) | [Twitter](https://twitter.com/hamzabellouch0) | [Telegram](https://t.me/hammzabellouch) | [LinkedIn](https://www.linkedin.com/in/hamzabellouch)
