# Blueprint Q&A: decisions log (2026-12-09)

Running record of the point-by-point review of `docs/blueprint-plan.md`. Feeds `docs/implementation-specs.md`.

## Round 1: branding and header
| # | Point | Decision |
|---|---|---|
| D1 | Buy / add-to-cart button colors | **Both red** `#DC2626`, white text |
| D2 | Announcement bar | **Honest now, offer later**: COD + inspection lines now; blueprint suit-offer line once the offer is live |
| D3 | Header home link | **Add «الرئيسية»** as first of 4 links |
| D4 | Suits category name | **Keep «أطقم ميلتون كاملة»** |

## Round 2: live homepage fixes
| # | Point | Decision |
|---|---|---|
| D5 | Demo slider ("TRAVEL BAGGAGE") | **Temporary hero built from existing product photos**, replaced by the real shoot later |
| D6 | Hero build | **Text drawn in the image, 2 slides**: slide 1 suits + headline → `melton-tracksuits`; slide 2 hoodies/pants → `melton-hoodies` |
| D7 | Trust bar | **Fix spelling + real icons, 2x2 on mobile / 4 in a row on desktop** |
| D8 | Footer payment icons | **Hide** (`show_payment_icons: false`) |

## Round 3: rest of the homepage
| # | Point | Decision |
|---|---|---|
| D9 | «الأكثر توفيرًا» badge on suits card | **Yes, drawn into the suits category thumbnail** |
| D10 | Suit offers section | **Suits product list + true "vs separately" saving** (1,639 → 1,299 وفّر 340; 1,580 → 1,249 وفّر 331); no fake compare price |
| D11 | Best sellers | **«تشكيلة الشتاء», all 5 products, 2 columns**; rename to «الأكثر مبيعًا» + bestsellers source once sales exist |
| D12 | Fabric + reviews | **Fabric banner now** (user supplies inside close-up); real review screenshots added later, blurred |

## Round 4: product page
| # | Point | Decision |
|---|---|---|
| D13 | Inline COD form | **Investigate `sharp` theme setting first; fallback = EasyOrders product landing page** (inline form) for ad traffic |
| D14 | Sticky bottom CTA | **Mobile only, red**, «اطلب الآن — الدفع عند الاستلام», hides when the form/buy button is visible; same text as buy button on all products |
| D15 | Size chart | **Popup with weight + height table**, button next to sizes; table kept in description as backup (user supplies height ranges) |
| D16 | English names | **English subtitle line at the top of the description**; Arabic product name unchanged |

## Round 5: trust signals and catalog
| # | Point | Decision |
|---|---|---|
| D17 | Star rating | **Real reviews only**; team collects reviews via WhatsApp after delivery, adds them in `#/reviews` |
| D18 | Strike-through price | **None for now**; savings shown via suits and quantity offers; real time-limited sale later |
| D19 | Stock badge / tracking | **Static «متوفر في المخزن — جاهز للشحن» badge, no stock tracking**; sold-out variants hidden manually |
| D20 | 3XL | **Add 3XL to all 5 products, every color** (price and size-chart range to confirm) |

## Round 6: order-value engine
| # | Point | Decision |
|---|---|---|
| D21 | Quantity offers 1/2/3 pieces | **Skipped for now** |
| D22 | Offer scope | **Skipped for now** |
| D23 | «كمّل الطقم» cross-sell | **Skipped for now** |
| D24 | Post-purchase offer | **Skipped for now** |

Consequences: no Offers/Bundles app; `marketing/offers-bundles.yaml` stays empty; announcement bar stays on the
honest COD/inspection text (D2's later switch is deferred); suits section (D10) shows only the true "vs separately" saving.
Price notes kept for later: hoodie 2 pcs w/ 15% off 2nd = 1,571; cross-sell add-on matching the suit = pants 450 with hoodie.

## Round 7: checkout, payment, shipping, returns
| # | Point | Decision |
|---|---|---|
| D25 | Checkout fields | **4 required built-ins** (name, mobile 11 digits, governorate, address) **+ optional: notes, alternative phone, Google Maps location**; no email, no postcode |
| D26 | Payment | **Cash on delivery only** |
| D27 | Shipping | **Temporarily free to all governorates** (keep 0); zone prices later |
| D28 | Returns | **Free exchange within 14 days; return allowed, customer pays shipping; refuse at the door paying shipping only**. Trust bar item becomes «استبدال مجاني خلال 14 يوم» |

## Round 8: location, free shipping, WhatsApp, tracking
| # | Point | Decision |
|---|---|---|
| D29 | Google Maps location | **EO optional "Detailed Address" field relabeled** «رابط اللوكيشن على جوجل ماب (اختياري)» with a how-to hint |
| D30 | Free shipping message | **Not advertised**; customers see «مجاني» only at checkout. Trust bar delivery item stays «توصيل سريع خلال 2–4 أيام» |
| D31 | WhatsApp confirmation | **Manual by the team now** with ready templates; automate later |
| D32 | Tracking | **Meta Pixel + Conversions API + TikTok Pixel** (IDs and token from user; token only in `.env`) |

## Round 9: facts behind the claims
| # | Point | Decision |
|---|---|---|
| D33 | Fabric | **Blend**: no "100% قطن" claim; trust bar «خامة ميلتون تقيلة مبطنة ضد الوبر»; exact % added to descriptions when known |
| D34 | Delivery time | **2–4 days Cairo/Giza, up to 5–7 days elsewhere**; trust bar «توصيل سريع لكل مصر»; exact times in the shipping policy |
| D35 | Size data | **Claude drafts height ranges + 3XL ranges/measurements, marked DRAFT**; nothing live until the user confirms factory measurements |
| D36 | 3XL price / photos | **3XL at the same price**; back / close-up / fit photos added after the next shoot |

## Round 10: owner inputs
| # | Point | Decision |
|---|---|---|
| D37 | Generated size data (heights per size, 3XL 120–135 kg / 180–192 cm, +2 cm garment step) | **Accepted** |
| D38 | Inside-fabric photo | **Open point** (`home-builder.yaml _open: [fabric_banner_image]`) |
| D39 | Meta Pixel / CAPI / TikTok Pixel | **Open point** (`pixels.yaml _open`) |
| D40 | Policy texts and WhatsApp templates | **Approved** as written in `implementation-specs.md` §WI-15, §WI-16 |

## Round 11: owner updates (2026-12-10)
| # | Point | Decision |
|---|---|---|
| D41 | Store phone | **Changed to +201129236728** everywhere (Store Info phone, return policy, exchange page). The number **has WhatsApp** (owner). **Footer WhatsApp icon added** linking `wa.me/201129236728` (owner) |
| D42 | Mobile menu "shows no categories" | Root cause: empty header text colour (dark text on dark drawer). **Fix:** palette `hd_text #FFFFFF` + «بحث» label + 44 px ☰ tap area |
| D43 | Shipping | **Flat 100 EGP** for all governorates; **free for orders ≥ 1,500 EGP**; **announced in the announcement bar**. Replaces D27 (free everywhere) and D30 (not advertised). Price and bar line go live only with a working threshold |

## Round 12: size charts (2026-12-10)
| # | Point | Decision |
|---|---|---|
| D44 | Size range | **Hoodie M–3XL; the other 4 products M–2XL** (the hoodie tracksuit too: its pants stop at 2XL). Replaces D20 for those 4 |
| D45 | Size data | **The owner's 3 charts replace the generated data** (D35/D37). The height column is dropped (not in the charts). Crewneck M/L weight overlap is open point E-1 |
| D46 | Size-chart images | **One template for the 3 charts**, regenerated in the brand style with the website's names; 1 image on single products, 2 on suits (top + pants), last in the gallery; **approved 2026-12-10** |
| D47 | Suits tables | **Two tables** (top + pants), each with its own weight column; the size popup shows both |
| D48 | Hero sublines | Slides 2–3 go back to the sublines without «لحد 3XL» |
| D49 | Suits thumbnail badge | **Removed**; the homepage saving banner carries the saving message. Replaces D9 |

## Round 13: social links, fabric photos, reference stores (2026-12-14)
Owner inputs 2026-12-14: Facebook, TikTok and Instagram links; 18 real photos of the light-grey («رصاصي فاتح») hoodie and
wide-leg sweatpants with inside/detail shots (the open fabric photo, D38 / I-3); three local brands as design references
(dxlr-eg.com, devotee-eg.com, mavin-wear.com). Rows marked **Proposed** wait for the owner's OK (spec: `implementation-specs.md` Phase F).

| # | Topic | Decision |
|---|---|---|
| D50 | Social links | **Instagram, TikTok, Facebook** as footer icons (order Instagram, TikTok, Facebook, WhatsApp) and in `#/social-links`. Facebook was given as a `/share/` link: replace it with the page address (open point F-1) |
| D51 | Fabric photos: processing | **Proposed:** crop out the camera timestamp and «REDMI Note 13» watermark, soften the hard sun shadows at 45% strength, light sharpening, **no colour change** (the grey must stay true to «رصاصي فاتح»). 10 of 18 used; the other 8 kept as backups. Originals kept untouched as masters |
| D52 | Fabric photos: product galleries | **Proposed:** 1–3 detail images per product, after the colour photos and before the size chart(s) (D46 keeps charts last). The crewneck sweatshirt has no own close-up: it gets the hoodie's inside-sleeve shot captioned «صورة توضيحية للخامة من جوه» (open point F-2: owner confirms the crewneck uses the same fleece) **Owner 2026-12-14:** the fabric differs from the hoodie's, so the crewneck sweatshirt gets no fabric image. The crewneck tracksuit is skipped too (no crewneck photos). |
| D53 | Fabric banner (homepage section 6) | **Proposed:** «detail callout» banner (one big inside-fleece photo + 2 zoomed callouts with Arabic labels), modelled on Devotee's set banner; text «خامة ميلتون تقيلة مبطّنة من جوه — دافية ومش بتوبّر», links to `melton-hoodies`. Closes D38 / I-3 |
| D54 | Product page additions | **Proposed:** fabric chips under the price; 3-item trust row under the order button; delivery line that switches to the chosen governorate's range (texts only from the approved policies) |
| D55 | FAQ | **Proposed:** homepage FAQ block «أسئلة بتتكرر» above the footer, 8 questions answered only with approved policy texts and D43 shipping prices |
| D56 | Homepage styling | **Proposed:** category tiles with the name on a dark gradient over the image and an arrow chip; centred section titles with a short red underline. CSS only, no new images |
| D57 | Not adopted from the references | Newsletter/signup popup, bottom app bar (account/wishlist), strike-through prices and %-off badges (D18), star counts without real reviews (D17), «runs large, size down» hints (no return data), payment-logo rows (COD only, D8), «Complete the look» cross-sell (D23 skipped; owner may reopen), quick-add icon on product cards (sizes must be picked first) |
| D58 | Next photo shoot | Follow the shoot brief in `implementation-specs.md` §Phase F (shade, watermark off, model fit line for I-6) |
