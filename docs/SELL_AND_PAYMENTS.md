# Sell Book · QR payment · Notifications

## Customer flow
1. **Sell Book** button – header (desktop), chip row + centre tab (mobile), Account page banner.
2. Modal step 1 – read *Instructions*, *Privacy*, *Terms* (all 3 tabs must be opened) → tick agree.
3. Step 2 book details (title, author, edition, condition, MRP, expected price) → Step 3 **6 required photos**
   → Step 4 pickup address + payout UPI → Step 5 review → **Submit for approval**.
4. Request appears in **Account → My listings** (status, full details, photos, history timeline).
5. Admin approves → book is published in the store as a *Pre-owned* product and the seller is notified.

## QR payment (no payment gateway)
* Checkout → "Pay now by QR (UPI)" → QR opens in a modal with a 5-minute countdown
  (`VITE_PAY_WINDOW_SEC`). After expiry the QR hides and can be re-opened.
* Customer pays in any UPI app, pastes the **12-digit transaction ID**, submits → "Thank you" message.
* Admin → Orders (or Sell requests) → **Payment received** / **Not received**.
  Approved → order becomes *Confirmed* and customer is notified. Rejected → customer can re-submit.
* A transaction ID can only be used once.
* QR image: `public/images/payment-qr.jpeg` (original) and `payment-qr-card.jpg` (cropped, shown in the modal).
  To change account: replace the image and set `VITE_UPI_ID` / `VITE_UPI_NAME` in `.env`.
* Optional **listing fee** for sellers: `VITE_SELL_FEE=29` (0 = free, no payment step).

## Notifications
* 🔔 bell (customer header + Account tab, admin top bar) and toast pop-ups.
* Events: order placed, payment submitted / approved / rejected, order status changes,
  sell request submitted / approved / rejected, new orders & requests for admin.

## Demo-mode note
Everything is stored in `localStorage` (two tabs stay in sync). Photos are compressed in the browser.
For production connect `VITE_API_URL` to a backend and store photos in file/cloud storage.
