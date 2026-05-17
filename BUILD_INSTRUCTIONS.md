# 📦 Building Desktop Application

## 🚀 Quick Start

### Step 1: Install Dependencies
```bash
npm install
```

This will install:
- Electron (desktop app framework)
- Electron Builder (packaging tool)
- All existing dependencies

### Step 2: Test the Desktop App
```bash
npm run electron
```

This launches the app in development mode to test it works.

### Step 3: Build the Installer
```bash
npm run build
```

This creates:
- **Installer**: `dist/Being Suites Inventory Setup 1.0.0.exe` (full installer)
- **Portable**: `dist/Being-Suites-Inventory-Portable.exe` (no installation needed)

## 📁 Output Files

After building, check the `dist` folder:

```
dist/
├── Being Suites Inventory Setup 1.0.0.exe  (Installer - 150-200MB)
└── Being-Suites-Inventory-Portable.exe     (Portable - 150-200MB)
```

## 🎯 Distribution Options

### Option 1: Installer (Recommended)
- **File**: `Being Suites Inventory Setup 1.0.0.exe`
- Users run the installer
- Creates desktop shortcut
- Adds to Start Menu
- Can be uninstalled normally

### Option 2: Portable
- **File**: `Being-Suites-Inventory-Portable.exe`
- No installation required
- Run directly from USB or any folder
- Perfect for testing or temporary use

## 💻 System Requirements

**For Users:**
- Windows 10 or later (64-bit)
- 4GB RAM minimum
- 500MB free disk space
- Internet connection (for database)

**For Building:**
- Node.js 16+ installed
- Windows OS (for building Windows apps)
- 2GB free disk space

## 🔧 Build Commands

```bash
# Test in development
npm run electron

# Build installer only
npm run build

# Build portable only
npm run build-portable

# Build both
npm run dist
```

## 📝 Important Notes

### Database Configuration
The app uses your `.env` file for database connection. Make sure:
1. `.env` file exists with correct Supabase credentials
2. Database is accessible from user's network
3. Users have internet connection

### First Time Setup
When users run the app for the first time:
1. The app starts automatically
2. Opens in fullscreen
3. Shows login page
4. Connects to your Supabase database

### Customization

**Change App Icon:**
Replace `frontend/assets/being logo.png` with your icon (256x256 PNG)

**Change App Name:**
Edit `package.json` → `build.productName`

**Change Version:**
Edit `package.json` → `version`

## 🐛 Troubleshooting

**Build fails:**
```bash
# Clear cache and rebuild
rmdir /s /q dist
rmdir /s /q node_modules
npm install
npm run build
```

**App won't start:**
- Check `.env` file exists
- Verify database credentials
- Check port 3000 is available

**Slow build:**
- First build takes 5-10 minutes (downloads Electron)
- Subsequent builds are faster (2-3 minutes)

## 📤 Sharing the App

### For Internal Use:
1. Build the installer
2. Share `Being Suites Inventory Setup 1.0.0.exe`
3. Users double-click to install
4. App appears in Start Menu

### For External Distribution:
1. Consider code signing (prevents Windows warnings)
2. Create user documentation
3. Include `.env` setup instructions
4. Test on clean Windows machine

## 🔐 Security Notes

- The `.env` file is included in the build
- Database credentials are embedded
- Consider using environment-specific builds
- Don't share builds publicly if they contain sensitive data

## 🎉 Success!

After building, you'll have a professional desktop application that:
- ✅ Runs on any Windows PC
- ✅ Works offline (UI only, needs internet for database)
- ✅ Has your branding and logo
- ✅ Installs like any professional software
- ✅ Auto-updates available (with additional setup)

---

**Need help?** Check the Electron documentation: https://www.electronjs.org/
