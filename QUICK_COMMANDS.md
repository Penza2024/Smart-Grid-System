# ⚡ Quick Commands - ZESCO UI Verification

## 🚀 Start Here (Copy & Paste)

### 1. Navigate to Project
```bash
cd smart-grid-react
```

### 2. Clear Cache & Start Server
```bash
# Clear npm cache (optional but recommended)
npm cache clean --force

# Install dependencies (if needed)
npm install

# Start development server
npm run dev
```

### 3. Open in Browser
```
http://localhost:5173
```

### 4. Clear Browser Cache
**In Browser DevTools (F12):**
1. Go to "Application" tab
2. Click "Clear site data"
3. Confirm

**Or Hard Refresh:**
- Mac: `Cmd + Shift + R`
- Windows/Linux: `Ctrl + Shift + R`

---

## 📋 Verification Commands

### Check for Build Errors
```bash
npm run build
```

### Check for TypeScript Errors
```bash
npm run type-check
```

### Check for Lint Errors
```bash
npm run lint
```

### Preview Production Build
```bash
npm run preview
```

---

## 🔍 What to Look For

### In Navigation Bar
- ✅ Orange ZESCO logo (top-left)
- ✅ "ZESCO Grid Management" title
- ✅ Orange bottom border
- ✅ Orange active tab

### In Dashboard
- ✅ Orange metric fill bars
- ✅ Orange alert borders
- ✅ Professional white background
- ✅ Smooth hover effects

### On Mobile
- ✅ Responsive layout
- ✅ Touch-friendly buttons
- ✅ Readable text
- ✅ Proper spacing

---

## 📁 Key Files to Check

### CSS Files
```bash
# Design system (all colors & variables)
cat smart-grid-react/src/styles/design-system.css

# Navigation styling
cat smart-grid-react/src/styles/navigation.css

# Dashboard styling
cat smart-grid-react/src/styles/utility-dashboard.css
cat smart-grid-react/src/styles/grid-dashboard.css
```

### Component Files
```bash
# Navigation component
cat smart-grid-react/src/components/Navigation.tsx

# Main entry point
cat smart-grid-react/src/main.tsx
```

---

## 🐛 Troubleshooting Commands

### If Changes Not Visible
```bash
# 1. Stop server (Ctrl+C)
# 2. Clear node_modules
rm -rf node_modules

# 3. Reinstall
npm install

# 4. Start again
npm run dev

# 5. Hard refresh browser (Cmd+Shift+R or Ctrl+Shift+R)
```

### If Build Fails
```bash
# Check for errors
npm run build

# Check TypeScript
npm run type-check

# Check lint
npm run lint
```

### If Port 5173 is In Use
```bash
# Kill process on port 5173
# Mac/Linux:
lsof -ti:5173 | xargs kill -9

# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

---

## 📊 File Locations

### Modified Files
```
smart-grid-react/src/
├── main.tsx (added design-system import)
├── components/
│   └── Navigation.tsx (ZESCO logo & title)
└── styles/
    ├── design-system.css (NEW - unified design)
    ├── navigation.css (orange branding)
    ├── utility-dashboard.css (orange colors)
    └── grid-dashboard.css (orange colors)
```

### Documentation Files
```
Root directory:
├── FINAL_STATUS.md (completion report)
├── VERIFICATION_AND_DEPLOYMENT_GUIDE.md (this guide)
├── WHAT_YOU_WILL_SEE.md (visual guide)
├── QUICK_COMMANDS.md (quick reference)
└── UI_UX_AUDIT_AND_CLEANUP.md (detailed audit)
```

---

## 🎨 ZESCO Colors Reference

```bash
# Primary Orange
#FF6B35

# Orange Light (hover)
#FF8C5A

# Orange Dark (active)
#E55A24

# Dark Blue (secondary)
#004E89

# Gold (accent)
#F7B801

# Success Cyan
#06B6D4

# Warning Amber
#F59E0B

# Danger Red
#EF4444
```

---

## ✅ Verification Checklist

```bash
# 1. Check files exist
ls -la smart-grid-react/src/styles/design-system.css
ls -la smart-grid-react/src/components/Navigation.tsx

# 2. Check for build errors
npm run build

# 3. Check for TypeScript errors
npm run type-check

# 4. Start dev server
npm run dev

# 5. Open browser and verify:
# - Orange ZESCO logo visible
# - Orange bottom border on nav
# - Orange active tabs
# - Orange metric bars
# - Professional styling
```

---

## 🚀 Deployment Commands

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel deploy
```

### Deploy to Netlify
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Deploy to AWS S3
```bash
aws s3 sync dist/ s3://your-bucket-name/
```

---

## 📞 Support

### If Something Goes Wrong

1. **Check browser console** (F12)
   - Look for red errors
   - Check network tab for failed requests

2. **Check terminal output**
   - Look for build errors
   - Check for TypeScript errors

3. **Clear everything and restart**
   ```bash
   rm -rf node_modules dist
   npm install
   npm run dev
   ```

4. **Check documentation**
   - VERIFICATION_AND_DEPLOYMENT_GUIDE.md
   - WHAT_YOU_WILL_SEE.md
   - UI_UX_AUDIT_AND_CLEANUP.md

---

## 📝 Quick Reference

| Task | Command |
|------|---------|
| Start dev server | `npm run dev` |
| Build for production | `npm run build` |
| Preview production | `npm run preview` |
| Check TypeScript | `npm run type-check` |
| Check lint | `npm run lint` |
| Clear cache | `npm cache clean --force` |
| Reinstall deps | `rm -rf node_modules && npm install` |

---

## 🎯 Expected Results

After running these commands, you should see:

✅ Dev server starts without errors
✅ Browser opens to http://localhost:5173
✅ Orange ZESCO logo visible in navigation
✅ Orange bottom border on navigation bar
✅ Orange active tab indicators
✅ Orange metric fill bars
✅ Professional white/gray background
✅ Smooth hover effects on cards
✅ Responsive design on mobile

---

## 🎉 You're Ready!

Everything is set up and ready to go. Just run the commands above and verify the changes are visible.

**Next Steps:**
1. Run `npm run dev`
2. Open http://localhost:5173
3. Clear browser cache (F12 → Application → Clear site data)
4. Hard refresh (Cmd+Shift+R or Ctrl+Shift+R)
5. Look for ZESCO branding

---

*Generated: April 22, 2026*
*Project: ZESCO Grid Management System - UI Cleanup*

