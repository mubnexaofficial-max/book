// Copy shown inside the "Sell Book" modal. Edit freely – nothing else depends on it.
export const SELL_PHOTOS = [
  { k: "front", label: "Front cover", hint: "Whole cover, good light" },
  { k: "back", label: "Back cover", hint: "Include barcode / price" },
  { k: "spine", label: "Spine", hint: "Title visible along the spine" },
  { k: "title", label: "Title page", hint: "First inside page" },
  { k: "edition", label: "Edition page", hint: "Edition & printing year clear" },
  { k: "condition", label: "Inside / wear", hint: "Close-up of marks or wear" },
];

export const CONDITIONS = [
  ["Like new", "No marks, looks unread"],
  ["Good", "Light use, clean pages"],
  ["Fair", "Some pencil marks / wear"],
];

export const SELL_CATS = ["Books", "Competitive Exams", "Exam Materials"];

export const GUIDE = {
  instructions: {
    title: "How it works",
    icon: "📋",
    steps: [
      ["Read & agree", "Go through these instructions, privacy note and terms."],
      ["Book details", "Title, author, edition, condition and your expected price."],
      ["6 clear photos", "Front, back, spine, title page, edition page and a wear close-up. All 6 are required."],
      ["Pickup address", "Where our team should collect the book, plus your payout UPI ID."],
      ["Admin review", "Our team checks your listing and photos. You get a notification as soon as it is approved or needs changes."],
      ["Goes live", "Approved books are listed in the store. You can track every step in Account → My listings."],
    ],
    dos: [
      "Original books only – no photocopies or pirated prints",
      "All pages present, cover not torn, no water damage or mould",
      "Photos taken in daylight on a plain background",
      "Mention highlights / writing honestly in the description",
    ],
    donts: [
      "Old syllabus or outdated edition exam guides",
      "Books with missing pages or loose binding",
      "Stock photos or photos copied from the internet",
    ],
  },
  privacy: {
    title: "Privacy",
    icon: "🔒",
    points: [
      "Your phone number, pickup address and UPI ID are visible only to you and the BooksTroupe admin team. They are never shown on the public listing.",
      "Your book photos and the details you enter (title, author, edition, condition, price) become public once the listing is approved.",
      "We use your contact details only to arrange pickup, verification and payout – never for spam, and never sold to anyone.",
      "You can ask us on WhatsApp to remove your listing and personal data at any time.",
    ],
  },
  terms: {
    title: "Terms",
    icon: "📜",
    points: [
      "You confirm you are the owner of the book and that all details and photos are genuine.",
      "BooksTroupe may approve, reject, or ask you to edit a listing. Rejected listings can be re-submitted.",
      "The admin may adjust the final selling price after checking condition and market rate – you will be notified.",
      "Listings with false information, fake photos or counterfeit books are removed without notice.",
      "Pickup, inspection and payout are confirmed with you on WhatsApp before any money is sent.",
      "If the book is found to be different from the photos at pickup, the offer can be revised or cancelled.",
    ],
  },
};
