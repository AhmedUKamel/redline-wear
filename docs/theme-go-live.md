# «redline» theme go-live (phase G)

Owner approved the go-live on 2026-12-17. There is no theme upload in the dashboard or the CLI (`eo` 0.3.0 has only
`theme create` and `theme dev`), so EasyOrders installs the theme on the store.

## 1. Owner: send the theme to EasyOrders support

Attach `store/theme/redline-theme/dist/redline-theme.zip` (build: `python3 tools/build.py --zip`) and send:

> السلام عليكم، أنا صاحب متجر RED Line (redline-wear-eg-sihaq.myeasyorders.com، الدومين redline-wear.com).
> عملت ثيم خاص بالمتجر باستخدام EasyOrders CLI (`easyorders theme create` و `theme dev`) وجربته على المتجر بالـ preview
> وشغال تمام. مرفق ملف الثيم redline-theme.zip.
> برجاء رفع الثيم على المتجر كثيم مخصص (custom theme) باسم «redline» وتفعيله، مع الإبقاء على ثيم «sharp» الحالي
> عشان نرجع له لو احتجنا. ولو في طريقة أرفع بيها الثيم بنفسي (من الداشبورد أو أمر في الـ CLI) ياريت تبلغوني بيها.
> شكرًا.

English, if needed:

> Hello, I own the RED Line store (redline-wear-eg-sihaq.myeasyorders.com, domain redline-wear.com). I built a custom theme
> with the EasyOrders CLI (`easyorders theme create` / `theme dev`) and tested it on my store through the preview. The theme is
> attached as redline-theme.zip. Please install it on my store as a custom theme named "redline" and activate it, and keep the
> current "sharp" theme so we can switch back. If there is a way for me to upload a theme myself (dashboard or CLI), please tell me.

## 2. Right after the theme is active (same session, in this order)

1. Header Code: remove the two legacy links (`redline-custom.css` and `redline-custom.js`, phase B-F add-ons for `sharp`).
   The new theme has all of their features built in. Snapshot `stores/settings` first; send back only `header_code`.
   Rollback: switch back to `sharp` and restore the snapshot's Header Code.
2. Theme settings in the dashboard: header links = the 3 categories (suits, hoodies, sweatpants); footer categories = the same 3,
   pages = exchange-return-policy + shipping-policy, social = Instagram, TikTok, Facebook, WhatsApp (as in `theme.yaml`).
3. Home Builder: remove the «الأطقم الكاملة» product list (owner request, round 4; the new theme does not draw it anyway).
4. Verify on both domains at 390 and 1440 px, Arabic and English: home, 3 category pages, 5 products, cart, checkout,
   policy pages, mobile menu, language switch without reload. Compare custom domain and native URL.
5. Owner: one real cart test on a phone in English and Arabic (add to cart, cart drawer, checkout form), then cancel the order.
