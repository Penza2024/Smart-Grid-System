# Quick Start - UI Verification Guide

## ⚡ 3-Minute Verification

### Step 1: Clear Cache (30 seconds)
```
F12 → Application → Clear site data
```

### Step 2: Restart Server (30 seconds)
```bash
npm run dev
```

### Step 3: Hard Refresh (30 seconds)
```
Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
```

### Step 4: Verify Changes (1 minute)

**Look for:**
- ✅ Orange ZESCO logo in top-left
- ✅ Orange bottom border on navigation
- ✅ "ZESCO Grid Management" title
- ✅ Orange active tab
- ✅ Orange metric bars
- ✅ Professional white background

---

## 🎨 What You Should See

### Navigation Bar
```
[Z] ZESCO Grid Management    ⚡ Grid  📊 Utility  🟢 Online
    Operations Center
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
↑ Orange logo and border
```

### Dashboard Tabs
```
[Overview] [Demand] [Health] [Anomalies] [Renewable]
    ↑ Orange active tab
```

### Metric Cards
```
┌─────────────┐
│ Grid Health │
│ 85.2/100    │
│ ████████    │ ← Orange fill bar
└─────────────┘
```

---

## ✅ Verification Checklist

- [ ] Orange ZESCO logo visible
- [ ] Orange navigation border
- [ ] Orange active tabs
- [ ] Orange metric bars
- [ ] Orange event borders
- [ ] White/gray background
- [ ] All text readable
- [ ] No layout issues
- [ ] Mobile layout works
- [ ] No console errors

---

## 🐛 Troubleshooting

### Changes Not Visible?

**Try 1**: Hard refresh
```
Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
```

**Try 2**: Clear cache completely
```
F12 → Application → Clear site data
Close browser completely
Reopen browser
```

**Try 3**: Restart dev server
```bash
Ctrl+C (stop)
npm run dev (restart)
```

**Try 4**: Check files
- Verify `main.tsx` has design-system import
- Verify `navigation.css` has orange colors
- Verify `utility-dashboard.css` has orange colors
- Verify `grid-dashboard.css` has orange colors

**Try 5**: Different browser
- Try Chrome, Firefox, Safari
- Check if issue is browser-specific

---

## 📱 Mobile Testing

### Resize to Mobile (< 768px)
- [ ] Navigation stacks properly
- [ ] Tabs are full width
- [ ] All colors visible
- [ ] No horizontal scroll
- [ ] Touch targets are large

### Test on Actual Mobile
- [ ] Open on phone/tablet
- [ ] Check all colors
- [ ] Test navigation
- [ ] Test tabs
- [ ] Check responsiveness

---

## 🎯 Success Indicators

✅ **You're good if:**
- Orange ZESCO logo visible
- Orange active tabs
- Orange metric bars
- Professional appearance
- No console errors
- Mobile layout works

❌ **Something's wrong if:**
- No orange colors visible
- Old purple/blue colors showing
- Layout is broken
- Console has errors
- Mobile layout broken

---

## 📊 Color Reference

| Element | Color | Hex |
|---------|-------|-----|
| Logo | Orange | #FF6B35 |
| Active Tab | Orange | #FF6B35 |
| Metric Bar | Orange | #FF6B35 |
| Border | Orange | #FF6B35 |
| Background | Light Gray | #F9FAFB |
| Cards | White | #FFFFFF |

---

## 🚀 Next Steps

### If Verification Passes ✅
1. Test all interactive elements
2. Check accessibility
3. Test on different browsers
4. Ready for deployment

### If Verification Fails ❌
1. Follow troubleshooting steps
2. Check file modifications
3. Clear cache and restart
4. Try different browser
5. Check console for errors

---

## 📞 Quick Help

**Q: Where's the orange color?**
A: Check navigation bar, active tabs, metric bars, and event cards

**Q: Why don't I see changes?**
A: Clear cache (F12 → Application → Clear site data) and hard refresh

**Q: Is it working on mobile?**
A: Resize to < 768px or test on actual device

**Q: What if I see errors?**
A: Check browser console (F12 → Console) for error messages

---

## ⏱️ Time Estimate

- Clear cache: 30 seconds
- Restart server: 30 seconds
- Hard refresh: 30 seconds
- Verify changes: 1 minute
- **Total: ~3 minutes**

---

**Status**: Ready to Verify
**Expected**: Orange ZESCO branding visible
**Time**: 3 minutes

---

**Last Updated**: April 22, 2026
