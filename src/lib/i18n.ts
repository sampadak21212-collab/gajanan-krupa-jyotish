import type { Locale } from "./types";

export const LOCALE_LABELS: Record<Locale, string> = {
  mr: "मराठी",
  hi: "हिन्दी",
  en: "English",
};

export interface UIStrings {
  nav: {
    home: string;
    about: string;
    services: string;
    pooja: string;
    courses: string;
    gemstones: string;
    appointment: string;
    feedback: string;
    videos: string;
    gallery: string;
    contact: string;
    admin: string;
  };
  hero: {
    badge: string;
    ctaBook: string;
    ctaCourses: string;
    ctaContact: string;
    openHoursLabel: string;
    placeholderLogoTag: string;
    placeholderContactBadge: string;
    scrollExplore: string;
    callNow: string;
    whatsappNow: string;
    emailNow: string;
    visitUs: string;
    copied: string;
  };
  about: {
    eyebrow: string;
    title: string;
    expYears: string;
    consultations: string;
    students: string;
    qualifications: string;
    expertise: string;
    servicesTitle: string;
    onlineLabel: string;
    offlineLabel: string;
    sameFeeLabel: string;
    existingFreeBadge: string;
    bookService: string;
    mins: string;
  };
  courses: {
    eyebrow: string;
    title: string;
    subtitle: string;
    modeOnline: string;
    modeOffline: string;
    modeHybrid: string;
    seatsLeft: string;
    batchStarts: string;
    duration: string;
    level: string;
    syllabus: string;
    viewDetails: string;
    enrolNow: string;
    full: string;
    modalTitle: string;
    studentName: string;
    phone: string;
    emailOptional: string;
    notesOptional: string;
    preferredLang: string;
    feeLabel: string;
    proceedPayment: string;
    enrolSuccessTitle: string;
    enrolSuccessMsg: string;
    refLabel: string;
  };
  gemstones: {
    eyebrow: string;
    title: string;
    subtitle: string;
    inStock: string;
    lowStock: string;
    outOfStock: string;
    selectWeight: string;
    quantity: string;
    planet: string;
    origin: string;
    quality: string;
    certification: string;
    verifiableNote: string;
    buyNow: string;
    subtotal: string;
    shipping: string;
    freeShipping: string;
    totalPayable: string;
    orderModalTitle: string;
    customerName: string;
    phone: string;
    emailOptional: string;
    deliveryAddress: string;
    city: string;
    pincode: string;
    notesOptional: string;
    orderMethodOnline: string;
    orderMethodUpi: string;
    orderMethodRequest: string;
    submitOrder: string;
    orderSuccessTitle: string;
    orderSuccessMsg: string;
    freeShippingHint: string;
  };
  appointment: {
    eyebrow: string;
    title: string;
    subtitle: string;
    stepMode: string;
    stepService: string;
    stepSlot: string;
    stepDetails: string;
    onlineTitle: string;
    onlineDesc: string;
    offlineTitle: string;
    offlineDesc: string;
    selectDate: string;
    selectSlot: string;
    noSlots: string;
    slotBooked: string;
    blockedDay: string;
    closedDay: string;
    fullName: string;
    phone: string;
    emailOptional: string;
    preferredLang: string;
    birthDetailsOptional: string;
    birthDetailsPlaceholder: string;
    purposeLabel: string;
    purposePlaceholder: string;
    consultationFee: string;
    customerTypeLabel: string;
    newCustomerLabel: string;
    existingCustomerLabel: string;
    freeLabel: string;
    confirmFreeBooking: string;
    payAndConfirm: string;
    successTitle: string;
    successMsgOnline: string;
    successMsgOffline: string;
    visitLabel: string;
    meetingNote: string;
    doubleBookError: string;
    prevStep: string;
    nextStep: string;
  };
  payment: {
    title: string;
    subtitle: string;
    methodCard: string;
    methodUpiManual: string;
    methodOrderReq: string;
    mockNotice: string;
    upiRefLabel: string;
    upiRefPlaceholder: string;
    upiInstruction: string;
    simulateSuccess: string;
    simulateFailure: string;
    submitManualUpi: string;
    processing: string;
    failedTitle: string;
    failedMsg: string;
    retry: string;
    statuses: {
      Pending: string;
      Paid: string;
      Failed: string;
      Refunded: string;
      "Payment Verification Required": string;
    };
  };
  feedback: {
    eyebrow: string;
    title: string;
    subtitle: string;
    writeReview: string;
    nameLabel: string;
    ratingLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitBtn: string;
    moderationNote: string;
    successMsg: string;
    emptyState: string;
  };
  videos: {
    eyebrow: string;
    title: string;
    subtitle: string;
    watchOnYoutube: string;
    playVideo: string;
  };
  gallery: {
    eyebrow: string;
    title: string;
    subtitle: string;
    allCategories: string;
    close: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    phoneLabel: string;
    whatsappLabel: string;
    emailLabel: string;
    addressLabel: string;
    hoursLabel: string;
    openMap: string;
    copy: string;
    copied: string;
    placeholderBanner: string;
    socialLabel: string;
  };
  footer: {
    quickLinks: string;
    contactTitle: string;
    hoursTitle: string;
    privacy: string;
    terms: string;
    rights: string;
    privacyBody: string;
    termsBody: string;
  };
  validation: {
    required: string;
    invalidPhone: string;
    invalidEmail: string;
    invalidPincode: string;
    minLength: string;
    selectSlot: string;
    upiRefRequired: string;
    genericError: string;
  };
  common: {
    close: string;
    loading: string;
    cancel: string;
    confirm: string;
    currency: string;
    backToSite: string;
  };
}

export const UI: Record<Locale, UIStrings> = {
  en: {
    nav: {
      home: "Home",
      about: "About",
      services: "Services",
      pooja: "Pooja",
      courses: "Courses",
      gemstones: "Gemstones",
      appointment: "Book",
      feedback: "Reviews",
      videos: "Videos",
      gallery: "Gallery",
      contact: "Contact",
      admin: "Admin",
    },
    hero: {
      badge: "Authentic Vedic Astrology & Sacred Guidance",
      ctaBook: "Book an Appointment",
      ctaCourses: "Explore Courses",
      ctaContact: "Contact Us",
      openHoursLabel: "Hours",
      placeholderLogoTag: "Logo Placeholder — Replace in Admin",
      placeholderContactBadge: "Placeholder Contact Details",
      scrollExplore: "Scroll to explore the cosmos",
      callNow: "Call",
      whatsappNow: "WhatsApp",
      emailNow: "Email",
      visitUs: "Location",
      copied: "Copied!",
    },
    about: {
      eyebrow: "Acharya & Practice",
      title: "Guided by Ancient Wisdom & Compassion",
      expYears: "Years of Practice",
      consultations: "Consultations",
      students: "Students Trained",
      qualifications: "Qualifications & Lineage",
      expertise: "Areas of Expertise",
      servicesTitle: "Sacred Consultation Services",
      onlineLabel: "Online",
      offlineLabel: "In-Person",
      sameFeeLabel: "Online & Offline",
      existingFreeBadge: "Free for existing customers",
      bookService: "Book This",
      mins: "mins",
    },
    courses: {
      eyebrow: "Jyotish Vidyalaya",
      title: "Structured Astrology Courses",
      subtitle:
        "Learn classical Vedic Jyotish, Kundli reading, Muhurat and Vastu Shastra through clear, practical modules.",
      modeOnline: "Online",
      modeOffline: "Offline",
      modeHybrid: "Hybrid",
      seatsLeft: "seats left",
      batchStarts: "Batch Starts",
      duration: "Duration",
      level: "Level",
      syllabus: "Course Syllabus",
      viewDetails: "View Details",
      enrolNow: "Enrol / Book Course",
      full: "Batch Full",
      modalTitle: "Course Enrolment",
      studentName: "Student Full Name",
      phone: "Mobile Number",
      emailOptional: "Email Address (Optional)",
      notesOptional: "Questions / Notes (Optional)",
      preferredLang: "Preferred Language",
      feeLabel: "Course Fee",
      proceedPayment: "Proceed to Payment",
      enrolSuccessTitle: "Enrolment Submitted!",
      enrolSuccessMsg:
        "Your course enrolment has been recorded. Our team will share batch details shortly.",
      refLabel: "Booking Reference",
    },
    gemstones: {
      eyebrow: "Ratna Bhandar",
      title: "Authentic Energised Gemstones",
      subtitle:
        "Transparent weight-based pricing with verifiable origin, quality and laboratory certification details.",
      inStock: "In Stock",
      lowStock: "Limited Stock",
      outOfStock: "Out of Stock",
      selectWeight: "Select Weight Variant",
      quantity: "Quantity",
      planet: "Ruling Planet",
      origin: "Origin",
      quality: "Quality Grade",
      certification: "Certification",
      verifiableNote:
        "Details shown are subject to owner verification & original lab certificate included with order.",
      buyNow: "Order Gemstone",
      subtotal: "Subtotal",
      shipping: "Shipping",
      freeShipping: "Free",
      totalPayable: "Total Payable",
      orderModalTitle: "Gemstone Order & Delivery",
      customerName: "Full Name",
      phone: "Mobile Number",
      emailOptional: "Email (Optional)",
      deliveryAddress: "Full Delivery Address",
      city: "City",
      pincode: "PIN Code",
      notesOptional: "Ring / Energisation Notes (Optional)",
      orderMethodOnline: "Pay Online (Demo Gateway)",
      orderMethodUpi: "Manual UPI Transfer",
      orderMethodRequest: "Submit Order Request",
      submitOrder: "Continue to Payment",
      orderSuccessTitle: "Order Confirmed!",
      orderSuccessMsg:
        "Your gemstone order has been received. You will be notified once energisation and dispatch begin.",
      freeShippingHint: "Free shipping on orders above",
    },
    appointment: {
      eyebrow: "Personal Consultation",
      title: "Book an Appointment",
      subtitle:
        "Choose an online video session or an in-person visit with live slot availability and instant double-booking protection.",
      stepMode: "1. Mode",
      stepService: "2. Service",
      stepSlot: "3. Date & Time",
      stepDetails: "4. Details & Pay",
      onlineTitle: "Online Consultation",
      onlineDesc: "Google Meet / Zoom / WhatsApp video session from anywhere.",
      offlineTitle: "Offline (In-Person)",
      offlineDesc: "Personal face-to-face consultation at our Jyotish office.",
      selectDate: "Choose Preferred Date",
      selectSlot: "Available Time Slots",
      noSlots: "No slots available on this date. Please select another day.",
      slotBooked: "Booked",
      blockedDay: "Holiday / Blocked",
      closedDay: "Closed",
      fullName: "Your Full Name",
      phone: "Phone / WhatsApp Number",
      emailOptional: "Email Address (Optional)",
      preferredLang: "Consultation Language",
      birthDetailsOptional: "Birth Details (Optional)",
      birthDetailsPlaceholder: "Date, Time & Place of Birth (DD/MM/YYYY, HH:MM, City)",
      purposeLabel: "Message / Consultation Purpose",
      purposePlaceholder: "Briefly describe your questions (career, marriage, health, vastu...)",
      consultationFee: "Consultation Fee",
      customerTypeLabel: "Customer Type",
      newCustomerLabel: "New Customer",
      existingCustomerLabel: "Existing Customer",
      freeLabel: "Free",
      confirmFreeBooking: "Confirm Free Consultation",
      payAndConfirm: "Proceed to Payment",
      successTitle: "Appointment Request Received!",
      successMsgOnline:
        "Your online consultation slot is reserved. Once confirmed by the Acharya, your meeting link will be shared.",
      successMsgOffline:
        "Your in-person consultation slot is reserved. Please arrive 10 minutes prior using the visit instructions below.",
      visitLabel: "Office Location & Visit Instructions",
      meetingNote: "Online meeting link will be provided upon owner confirmation.",
      doubleBookError:
        "This slot was just reserved by another visitor. Please choose a different time slot.",
      prevStep: "Back",
      nextStep: "Continue",
    },
    payment: {
      title: "Complete Payment",
      subtitle: "Secure server-verified transaction — card numbers & UPI PINs are never stored.",
      methodCard: "Online Payment (Razorpay Demo)",
      methodUpiManual: "Manual UPI / Verification Required",
      methodOrderReq: "Pay on Confirmation (Order Request)",
      mockNotice:
        "Development payment sandbox: test server-side signed webhook verification for success or failure.",
      upiRefLabel: "UPI Transaction / UTR Reference",
      upiRefPlaceholder: "e.g. 429810293847",
      upiInstruction:
        "Pay to placeholder UPI ID (gajanankrupa@upi) and enter the 12-digit UTR reference for admin verification.",
      simulateSuccess: "Simulate Verified Payment",
      simulateFailure: "Simulate Failed Payment",
      submitManualUpi: "Submit for Verification",
      processing: "Verifying with server...",
      failedTitle: "Payment Failed",
      failedMsg: "Your payment could not be verified. No amount has been charged. Please try again.",
      retry: "Try Again",
      statuses: {
        Pending: "Pending",
        Paid: "Paid",
        Failed: "Failed",
        Refunded: "Refunded",
        "Payment Verification Required": "Payment Verification Required",
      },
    },
    feedback: {
      eyebrow: "Blessed Voices",
      title: "Client Testimonials",
      subtitle: "Experiences shared by seekers and students. All submissions are moderated before publishing.",
      writeReview: "Share Your Experience",
      nameLabel: "Your Name",
      ratingLabel: "Your Rating",
      messageLabel: "Your Feedback",
      messagePlaceholder: "Share how the consultation or course helped you...",
      submitBtn: "Submit Feedback",
      moderationNote: "Thank you — feedback appears publicly once approved by the Acharya.",
      successMsg: "Your feedback has been submitted for review. Dhanyawad!",
      emptyState: "Approved testimonials will appear here soon.",
    },
    videos: {
      eyebrow: "Sacred Knowledge",
      title: "YouTube Video Guidance",
      subtitle: "Watch discourses, planetary transits, festival muhurats and astrology lessons.",
      watchOnYoutube: "Watch on YouTube",
      playVideo: "Play Video",
    },
    gallery: {
      eyebrow: "Moments & Sanctum",
      title: "Image & Video Gallery",
      subtitle: "Glimpses of our consultation room, rituals, energised gemstones and classes.",
      allCategories: "All",
      close: "Close",
    },
    contact: {
      eyebrow: "Reach Out",
      title: "Connect With Gajanan Krupa Jyotish",
      subtitle: "Call, message on WhatsApp, email, or visit our practice. Placeholder details are animated and ready to replace.",
      phoneLabel: "Phone Line",
      whatsappLabel: "WhatsApp Direct",
      emailLabel: "Email Address",
      addressLabel: "Office Address",
      hoursLabel: "Opening Hours",
      openMap: "Open in Google Maps",
      copy: "Copy",
      copied: "Copied!",
      placeholderBanner: "Placeholder contact details — replace in Admin → Settings",
      socialLabel: "Follow Us",
    },
    footer: {
      quickLinks: "Quick Navigation",
      contactTitle: "Contact Details",
      hoursTitle: "Visiting Hours",
      privacy: "Privacy Policy",
      terms: "Terms & Conditions",
      rights: "All rights reserved.",
      privacyBody:
        "We collect only the details necessary to fulfil your consultation booking, course enrolment or gemstone order. Payment credentials such as card numbers or UPI PINs are never stored on our servers.",
      termsBody:
        "Astrological guidance is provided for spiritual insight and traditional educational purposes. Consultation slots are protected against double-booking and confirmed subject to payment verification and owner approval.",
    },
    validation: {
      required: "This field is required.",
      invalidPhone: "Please enter a valid 10-digit phone number.",
      invalidEmail: "Please enter a valid email address.",
      invalidPincode: "Please enter a valid 6-digit PIN code.",
      minLength: "Please enter a bit more detail.",
      selectSlot: "Please select a date and available time slot.",
      upiRefRequired: "Please enter your UPI / UTR reference number.",
      genericError: "Something went wrong. Please try again.",
    },
    common: {
      close: "Close",
      loading: "Loading...",
      cancel: "Cancel",
      confirm: "Confirm",
      currency: "INR",
      backToSite: "Back to Website",
    },
  },
  hi: {
    nav: {
      home: "मुख्य पृष्ठ",
      about: "परिचय",
      services: "सेवाएँ",
      pooja: "पूजा सेवाएँ",
      courses: "पाठ्यक्रम",
      gemstones: "रत्न",
      appointment: "अपॉइंटमेंट",
      feedback: "प्रतिक्रिया",
      videos: "वीडियो",
      gallery: "गैलरी",
      contact: "संपर्क",
      admin: "एडमिन",
    },
    hero: {
      badge: "प्रामाणिक वैदिक ज्योतिष एवं आध्यात्मिक मार्गदर्शन",
      ctaBook: "अपॉइंटमेंट बुक करें",
      ctaCourses: "पाठ्यक्रम देखें",
      ctaContact: "संपर्क करें",
      openHoursLabel: "समय",
      placeholderLogoTag: "लोगो प्लेसहोल्डर — एडमिन में बदलें",
      placeholderContactBadge: "प्लेसहोल्डर संपर्क विवरण",
      scrollExplore: "आगे देखने के लिए स्क्रॉल करें",
      callNow: "कॉल करें",
      whatsappNow: "व्हाट्सएप",
      emailNow: "ईमेल",
      visitUs: "पता",
      copied: "कॉपी हुआ!",
    },
    about: {
      eyebrow: "आचार्य एवं संस्थान",
      title: "प्राचीन वैदिक ज्ञान एवं करुणा से मार्गदर्शन",
      expYears: "वर्षों का अनुभव",
      consultations: "परामर्श",
      students: "प्रशिक्षित विद्यार्थी",
      qualifications: "योग्यता एवं परंपरा",
      expertise: "विशेषज्ञता के क्षेत्र",
      servicesTitle: "ज्योतिष परामर्श सेवाएँ",
      onlineLabel: "ऑनलाइन",
      offlineLabel: "प्रत्यक्ष",
      sameFeeLabel: "ऑनलाइन व ऑफलाइन",
      existingFreeBadge: "पुराने ग्राहकों के लिए निःशुल्क",
      bookService: "बुक करें",
      mins: "मिनट",
    },
    courses: {
      eyebrow: "ज्योतिष विद्यालय",
      title: "व्यवस्थित ज्योतिष पाठ्यक्रम",
      subtitle:
        "सरल और व्यावहारिक अध्यायों के माध्यम से शास्त्रीय वैदिक ज्योतिष, कुंडली विश्लेषण, मुहूर्त और वास्तु शास्त्र सीखें।",
      modeOnline: "ऑनलाइन",
      modeOffline: "ऑफलाइन",
      modeHybrid: "हाइब्रिड",
      seatsLeft: "सीटें शेष",
      batchStarts: "बैच प्रारंभ",
      duration: "अवधि",
      level: "स्तर",
      syllabus: "पाठ्यक्रम विषय",
      viewDetails: "विवरण देखें",
      enrolNow: "प्रवेश / कोर्स बुक करें",
      full: "बैच पूर्ण",
      modalTitle: "पाठ्यक्रम प्रवेश फॉर्म",
      studentName: "विद्यार्थी का पूरा नाम",
      phone: "मोबाइल नंबर",
      emailOptional: "ईमेल पता (वैकल्पिक)",
      notesOptional: "प्रश्न / टिप्पणी (वैकल्पिक)",
      preferredLang: "पसंदीदा भाषा",
      feeLabel: "कोर्स शुल्क",
      proceedPayment: "भुगतान के लिए आगे बढ़ें",
      enrolSuccessTitle: "प्रवेश अनुरोध प्राप्त हुआ!",
      enrolSuccessMsg:
        "आपका पाठ्यक्रम पंजीकरण दर्ज कर लिया गया है। हमारी टीम शीघ्र ही बैच का विवरण साझा करेगी।",
      refLabel: "बुकिंग संदर्भ संख्या",
    },
    gemstones: {
      eyebrow: "रत्न भंडार",
      title: "प्रामाणिक एवं अभिमंत्रित रत्न",
      subtitle:
        "स्पष्ट वजन-आधारित मूल्य, गुणवत्ता, उत्पत्ति एवं सत्यापन योग्य प्रमाणपत्र विवरण के साथ।",
      inStock: "उपलब्ध",
      lowStock: "सीमित स्टॉक",
      outOfStock: "स्टॉक समाप्त",
      selectWeight: "वजन विकल्प चुनें",
      quantity: "मात्रा",
      planet: "स्वामी ग्रह",
      origin: "उत्पत्ति",
      quality: "गुणवत्ता श्रेणी",
      certification: "प्रमाणपत्र",
      verifiableNote:
        "दिखाए गए विवरण स्वामी के सत्यापन के अधीन हैं और ऑर्डर के साथ मूल लैब प्रमाणपत्र दिया जाता है।",
      buyNow: "रत्न ऑर्डर करें",
      subtotal: "उप-कुल",
      shipping: "शिपिंग शुल्क",
      freeShipping: "निःशुल्क",
      totalPayable: "कुल देय राशि",
      orderModalTitle: "रत्न ऑर्डर एवं डिलीवरी",
      customerName: "पूरा नाम",
      phone: "मोबाइल नंबर",
      emailOptional: "ईमेल (वैकल्पिक)",
      deliveryAddress: "पूरा डिलीवरी पता",
      city: "शहर",
      pincode: "पिन कोड",
      notesOptional: "अंगूठी / अभिमंत्रण नोट्स (वैकल्पिक)",
      orderMethodOnline: "ऑनलाइन भुगतान (डेमो गेटवे)",
      orderMethodUpi: "मैनुअल UPI भुगतान",
      orderMethodRequest: "ऑर्डर अनुरोध भेजें",
      submitOrder: "भुगतान के लिए आगे बढ़ें",
      orderSuccessTitle: "ऑर्डर दर्ज हो गया!",
      orderSuccessMsg:
        "आपका रत्न ऑर्डर प्राप्त हो गया है। अभिमंत्रण और डिस्पैच की सूचना आपको दी जाएगी।",
      freeShippingHint: "इससे अधिक के ऑर्डर पर निःशुल्क शिपिंग",
    },
    appointment: {
      eyebrow: "व्यक्तिगत परामर्श",
      title: "अपॉइंटमेंट बुक करें",
      subtitle:
        "लाइव स्लॉट उपलब्धता और डबल-बुकिंग सुरक्षा के साथ ऑनलाइन वीडियो या प्रत्यक्ष परामर्श चुनें।",
      stepMode: "1. माध्यम",
      stepService: "2. सेवा",
      stepSlot: "3. तिथि व समय",
      stepDetails: "4. विवरण व भुगतान",
      onlineTitle: "ऑनलाइन परामर्श",
      onlineDesc: "कहीं से भी Google Meet / Zoom / WhatsApp वीडियो द्वारा परामर्श।",
      offlineTitle: "ऑफलाइन (प्रत्यक्ष भेंट)",
      offlineDesc: "हमारे ज्योतिष कार्यालय में व्यक्तिगत परामर्श।",
      selectDate: "पसंदीदा तिथि चुनें",
      selectSlot: "उपलब्ध समय स्लॉट",
      noSlots: "इस तिथि पर कोई स्लॉट उपलब्ध नहीं है। कृपया दूसरी तिथि चुनें।",
      slotBooked: "बुक है",
      blockedDay: "अवकाश / बंद",
      closedDay: "बंद",
      fullName: "आपका पूरा नाम",
      phone: "फोन / व्हाट्सएप नंबर",
      emailOptional: "ईमेल पता (वैकल्पिक)",
      preferredLang: "परामर्श भाषा",
      birthDetailsOptional: "जन्म विवरण (वैकल्पिक)",
      birthDetailsPlaceholder: "जन्म तिथि, समय और स्थान (DD/MM/YYYY, HH:MM, शहर)",
      purposeLabel: "संदेश / परामर्श का उद्देश्य",
      purposePlaceholder: "अपने प्रश्न संक्षेप में लिखें (करियर, विवाह, स्वास्थ्य, वास्तु...)",
      consultationFee: "परामर्श शुल्क",
      customerTypeLabel: "ग्राहक प्रकार",
      newCustomerLabel: "नए ग्राहक",
      existingCustomerLabel: "पुराने ग्राहक",
      freeLabel: "निःशुल्क",
      confirmFreeBooking: "निःशुल्क परामर्श बुक करें",
      payAndConfirm: "भुगतान के लिए आगे बढ़ें",
      successTitle: "अपॉइंटमेंट अनुरोध प्राप्त हुआ!",
      successMsgOnline:
        "आपका ऑनलाइन स्लॉट आरक्षित है। आचार्य जी की पुष्टि के बाद मीटिंग लिंक साझा किया जाएगा।",
      successMsgOffline:
        "आपका प्रत्यक्ष परामर्श स्लॉट आरक्षित है। कृपया नीचे दिए गए निर्देशों के अनुसार 10 मिनट पूर्व पधारें।",
      visitLabel: "कार्यालय का पता व भेंट निर्देश",
      meetingNote: "स्वीकृति के पश्चात ऑनलाइन मीटिंग लिंक उपलब्ध कराया जाएगा।",
      doubleBookError:
        "यह समय स्लॉट अभी किसी अन्य व्यक्ति द्वारा बुक किया गया है। कृपया दूसरा समय चुनें।",
      prevStep: "पीछे",
      nextStep: "आगे बढ़ें",
    },
    payment: {
      title: "भुगतान पूर्ण करें",
      subtitle: "सर्वर-सत्यापित सुरक्षित लेनदेन — कार्ड नंबर या UPI PIN कभी संग्रहित नहीं होते।",
      methodCard: "ऑनलाइन भुगतान (रेज़रपे डेमो)",
      methodUpiManual: "मैनुअल UPI / सत्यापन आवश्यक",
      methodOrderReq: "पुष्टि पर भुगतान (ऑर्डर अनुरोध)",
      mockNotice:
        "डेवलपमेंट सैंडबॉक्स: सफलता या विफलता के लिए सर्वर-साइड वेबहुक सत्यापन का परीक्षण करें।",
      upiRefLabel: "UPI लेनदेन / UTR संदर्भ संख्या",
      upiRefPlaceholder: "उदा. 429810293847",
      upiInstruction:
        "प्लेसहोल्डर UPI ID (gajanankrupa@upi) पर भुगतान करें और सत्यापन हेतु 12 अंकों की UTR संख्या दर्ज करें।",
      simulateSuccess: "सफल भुगतान का परीक्षण करें",
      simulateFailure: "विफल भुगतान का परीक्षण करें",
      submitManualUpi: "सत्यापन हेतु भेजें",
      processing: "सर्वर से सत्यापन जारी है...",
      failedTitle: "भुगतान विफल",
      failedMsg: "आपका भुगतान सत्यापित नहीं हो सका। कोई राशि काटी नहीं गई है। कृपया पुनः प्रयास करें।",
      retry: "पुनः प्रयास करें",
      statuses: {
        Pending: "लंबित",
        Paid: "भुगतान पूर्ण",
        Failed: "विफल",
        Refunded: "धनवापसी",
        "Payment Verification Required": "भुगतान सत्यापन आवश्यक",
      },
    },
    feedback: {
      eyebrow: "शुभ अनुभव",
      title: "श्रद्धालुओं की प्रतिक्रियाएँ",
      subtitle: "साधकों एवं विद्यार्थियों के अनुभव। सभी प्रतिक्रियाएँ स्वीकृति के बाद प्रकाशित होती हैं।",
      writeReview: "अपना अनुभव साझा करें",
      nameLabel: "आपका नाम",
      ratingLabel: "आपकी रेटिंग",
      messageLabel: "आपकी प्रतिक्रिया",
      messagePlaceholder: "लिखें कि परामर्श या कोर्स से आपको कैसे सहायता मिली...",
      submitBtn: "प्रतिक्रिया भेजें",
      moderationNote: "धन्यवाद — आचार्य जी की स्वीकृति के बाद आपकी प्रतिक्रिया दिखाई जाएगी।",
      successMsg: "आपकी प्रतिक्रिया समीक्षा के लिए भेजी गई है। धन्यवाद!",
      emptyState: "स्वीकृत प्रतिक्रियाएँ शीघ्र ही यहाँ दिखाई देंगी।",
    },
    videos: {
      eyebrow: "ज्ञान प्रवाह",
      title: "यूट्यूब वीडियो मार्गदर्शन",
      subtitle: "प्रवचन, ग्रह गोचर, पर्व मुहूर्त एवं ज्योतिष कक्षाएँ देखें।",
      watchOnYoutube: "यूट्यूब पर देखें",
      playVideo: "वीडियो चलाएँ",
    },
    gallery: {
      eyebrow: "झलकियाँ एवं संस्थान",
      title: "छवि एवं वीडियो गैलरी",
      subtitle: "हमारे परामर्श कक्ष, अनुष्ठान, अभिमंत्रित रत्न और कक्षाओं की झलकियाँ।",
      allCategories: "सभी",
      close: "बंद करें",
    },
    contact: {
      eyebrow: "संपर्क सूत्र",
      title: "गजानन कृपा ज्योतिष से जुड़ें",
      subtitle: "कॉल करें, व्हाट्सएप पर संदेश भेजें, ईमेल करें या कार्यालय पधारें। ये प्लेसहोल्डर विवरण आसानी से बदले जा सकते हैं।",
      phoneLabel: "फ़ोन नंबर",
      whatsappLabel: "व्हाट्सएप",
      emailLabel: "ईमेल पता",
      addressLabel: "कार्यालय पता",
      hoursLabel: "खुलने का समय",
      openMap: "गूगल मैप्स में देखें",
      copy: "कॉपी",
      copied: "कॉपी हुआ!",
      placeholderBanner: "प्लेसहोल्डर संपर्क विवरण — एडमिन → सेटिंग्स में बदलें",
      socialLabel: "सोशल मीडिया",
    },
    footer: {
      quickLinks: "त्वरित लिंक",
      contactTitle: "संपर्क विवरण",
      hoursTitle: "कार्यालय समय",
      privacy: "गोपनीयता नीति",
      terms: "नियम एवं शर्तें",
      rights: "सर्वाधिकार सुरक्षित।",
      privacyBody:
        "हम केवल परामर्श बुकिंग, कोर्स प्रवेश या रत्न ऑर्डर के लिए आवश्यक जानकारी ही एकत्र करते हैं। कार्ड नंबर या UPI PIN कभी संग्रहित नहीं किए जाते।",
      termsBody:
        "ज्योतिषीय मार्गदर्शन पारंपरिक आध्यात्मिक एवं शैक्षणिक उद्देश्य हेतु प्रदान किया जाता है। सभी स्लॉट डबल-बुकिंग से सुरक्षित हैं और भुगतान सत्यापन के बाद पुष्ट होते हैं।",
    },
    validation: {
      required: "यह फ़ील्ड आवश्यक है।",
      invalidPhone: "कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।",
      invalidEmail: "कृपया सही ईमेल पता दर्ज करें।",
      invalidPincode: "कृपया सही 6 अंकों का पिन कोड दर्ज करें।",
      minLength: "कृपया थोड़ा और विवरण लिखें।",
      selectSlot: "कृपया तिथि और उपलब्ध समय स्लॉट चुनें।",
      upiRefRequired: "कृपया UPI / UTR संदर्भ संख्या दर्ज करें।",
      genericError: "कुछ त्रुटि हुई। कृपया पुनः प्रयास करें।",
    },
    common: {
      close: "बंद करें",
      loading: "लोड हो रहा है...",
      cancel: "रद्द करें",
      confirm: "पुष्टि करें",
      currency: "INR",
      backToSite: "वेबसाइट पर लौटें",
    },
  },
  mr: {
    nav: {
      home: "मुख्यपृष्ठ",
      about: "परिचय",
      services: "सेवा",
      pooja: "पूजा सेवा",
      courses: "अभ्यासक्रम",
      gemstones: "रत्ने",
      appointment: "अपॉइंटमेंट",
      feedback: "अभिप्राय",
      videos: "व्हिडिओ",
      gallery: "गॅलरी",
      contact: "संपर्क",
      admin: "अॅडमिन",
    },
    hero: {
      badge: "अस्सल वैदिक ज्योतिष आणि आध्यात्मिक मार्गदर्शन",
      ctaBook: "अपॉइंटमेंट बुक करा",
      ctaCourses: "अभ्यासक्रम पहा",
      ctaContact: "संपर्क साधा",
      openHoursLabel: "वेळ",
      placeholderLogoTag: "लोगो प्लेसहोल्डर — अॅडमिनमध्ये बदला",
      placeholderContactBadge: "प्लेसहोल्डर संपर्क तपशील",
      scrollExplore: "पुढे पाहण्यासाठी स्क्रोल करा",
      callNow: "कॉल करा",
      whatsappNow: "व्हॉट्सअॅप",
      emailNow: "ईमेल",
      visitUs: "पत्ता",
      copied: "कॉपी झाले!",
    },
    about: {
      eyebrow: "आचार्य आणि संस्था",
      title: "प्राचीन वैदिक ज्ञान आणि श्रद्धेने मार्गदर्शन",
      expYears: "वर्षांचा अनुभव",
      consultations: "मार्गदर्शने",
      students: "प्रशिक्षित विद्यार्थी",
      qualifications: "पात्रता आणि परंपरा",
      expertise: "तज्ज्ञतेची क्षेत्रे",
      servicesTitle: "ज्योतिष सल्लामसलत सेवा",
      onlineLabel: "ऑनलाइन",
      offlineLabel: "प्रत्यक्ष",
      sameFeeLabel: "ऑनलाइन व ऑफलाइन",
      existingFreeBadge: "विद्यमान ग्राहकांसाठी मोफत",
      bookService: "बुक करा",
      mins: "मिनिटे",
    },
    courses: {
      eyebrow: "ज्योतिष विद्यालय",
      title: "सुसूत्र ज्योतिष अभ्यासक्रम",
      subtitle:
        "सोप्या आणि व्यावहारिक पद्धतीने शास्त्रीय वैदिक ज्योतिष, कुंडली वाचन, मुहूर्त आणि वास्तुशास्त्र शिका.",
      modeOnline: "ऑनलाइन",
      modeOffline: "ऑफलाइन",
      modeHybrid: "हायब्रिड",
      seatsLeft: "जागा शिल्लक",
      batchStarts: "बॅच सुरू",
      duration: "कालावधी",
      level: "स्तर",
      syllabus: "अभ्यासक्रमाचे विषय",
      viewDetails: "तपशील पहा",
      enrolNow: "प्रवेश / कोर्स बुक करा",
      full: "बॅच पूर्ण",
      modalTitle: "अभ्यासक्रम प्रवेश अर्ज",
      studentName: "विद्यार्थ्याचे पूर्ण नाव",
      phone: "मोबाइल क्रमांक",
      emailOptional: "ईमेल पत्ता (ऐच्छिक)",
      notesOptional: "प्रश्न / सूचना (ऐच्छिक)",
      preferredLang: "पसंतीची भाषा",
      feeLabel: "कोर्स शुल्क",
      proceedPayment: "पेमेंटसाठी पुढे जा",
      enrolSuccessTitle: "प्रवेश विनंती नोंदवली गेली!",
      enrolSuccessMsg:
        "आपली अभ्यासक्रम नोंदणी यशस्वीरित्या झाली आहे. आमची टीम लवकरच बॅचचा तपशील पाठवेल.",
      refLabel: "बुकिंग संदर्भ क्रमांक",
    },
    gemstones: {
      eyebrow: "रत्न भांडार",
      title: "अस्सल व अभिमंत्रित रत्ने",
      subtitle:
        "स्पष्ट वजनानुसार किंमत, गुणवत्ता, मूळ स्थान आणि पडताळण्यायोग्य प्रमाणपत्र तपशिलासह.",
      inStock: "उपलब्ध",
      lowStock: "मर्यादित साठा",
      outOfStock: "साठा संपला",
      selectWeight: "वजनाचा पर्याय निवडा",
      quantity: "नग",
      planet: "स्वामी ग्रह",
      origin: "मूळ स्थान",
      quality: "दर्जा",
      certification: "प्रमाणपत्र",
      verifiableNote:
        "दर्शविलेला तपशील मालकाच्या पडताळणीच्या अधीन असून ऑर्डरसोबत मूळ लॅब प्रमाणपत्र दिले जाते.",
      buyNow: "रत्न ऑर्डर करा",
      subtotal: "उप-एकूण",
      shipping: "शिपिंग शुल्क",
      freeShipping: "मोफत",
      totalPayable: "एकूण देय रक्कम",
      orderModalTitle: "रत्न ऑर्डर व वितरण",
      customerName: "पूर्ण नाव",
      phone: "मोबाइल क्रमांक",
      emailOptional: "ईमेल (ऐच्छिक)",
      deliveryAddress: "संपूर्ण वितरण पत्ता",
      city: "शहर",
      pincode: "पिन कोड",
      notesOptional: "अंगठी / अभिमंत्रणा सूचना (ऐच्छिक)",
      orderMethodOnline: "ऑनलाइन पेमेंट (डेमो गेटवे)",
      orderMethodUpi: "मॅन्युअल UPI पेमेंट",
      orderMethodRequest: "ऑर्डर विनंती पाठवा",
      submitOrder: "पेमेंटसाठी पुढे जा",
      orderSuccessTitle: "ऑर्डर निश्चित झाली!",
      orderSuccessMsg:
        "आपली रत्न ऑर्डर प्राप्त झाली आहे. अभिमंत्रण आणि पाठविण्याची माहिती आपणास कळवली जाईल.",
      freeShippingHint: "यापेक्षा जास्त रकमेच्या ऑर्डरवर मोफत शिपिंग",
    },
    appointment: {
      eyebrow: "वैयक्तिक सल्लामसलत",
      title: "अपॉइंटमेंट बुक करा",
      subtitle:
        "लाइव्ह स्लॉट उपलब्धता आणि डबल-बुकिंग संरक्षणासह ऑनलाइन व्हिडिओ किंवा प्रत्यक्ष भेट निवडा.",
      stepMode: "१. प्रकार",
      stepService: "२. सेवा",
      stepSlot: "३. तारीख व वेळ",
      stepDetails: "४. तपशील व पेमेंट",
      onlineTitle: "ऑनलाइन सल्लामसलत",
      onlineDesc: "कोठूनही Google Meet / Zoom / WhatsApp व्हिडिओद्वारे मार्गदर्शन.",
      offlineTitle: "ऑफलाइन (प्रत्यक्ष भेट)",
      offlineDesc: "आमच्या ज्योतिष कार्यालयात समोरासमोर मार्गदर्शन.",
      selectDate: "पसंतीची तारीख निवडा",
      selectSlot: "उपलब्ध वेळा",
      noSlots: "या तारखेला स्लॉट उपलब्ध नाहीत. कृपया दुसरी तारीख निवडा.",
      slotBooked: "बुक आहे",
      blockedDay: "सुट्टी / बंद",
      closedDay: "बंद",
      fullName: "तुमचे पूर्ण नाव",
      phone: "फोन / व्हॉट्सअॅप क्रमांक",
      emailOptional: "ईमेल पत्ता (ऐच्छिक)",
      preferredLang: "सल्लामसलतीची भाषा",
      birthDetailsOptional: "जन्म तपशील (ऐच्छिक)",
      birthDetailsPlaceholder: "जन्मतारीख, वेळ आणि ठिकाण (DD/MM/YYYY, HH:MM, शहर)",
      purposeLabel: "संदेश / मार्गदर्शनाचा हेतू",
      purposePlaceholder: "तुमचे प्रश्न थोडक्यात लिहा (करिअर, विवाह, आरोग्य, वास्तू...)",
      consultationFee: "सल्लामसलत शुल्क",
      customerTypeLabel: "ग्राहक प्रकार",
      newCustomerLabel: "नवीन ग्राहक",
      existingCustomerLabel: "विद्यमान (जुने) ग्राहक",
      freeLabel: "मोफत",
      confirmFreeBooking: "मोफत सल्लामसलत बुक करा",
      payAndConfirm: "पेमेंटसाठी पुढे जा",
      successTitle: "अपॉइंटमेंट विनंती प्राप्त!",
      successMsgOnline:
        "तुमचा ऑनलाइन स्लॉट राखीव ठेवला आहे. आचार्यजींच्या मंजुरीनंतर मीटिंग लिंक पाठवली जाईल.",
      successMsgOffline:
        "तुमचा प्रत्यक्ष भेटीचा स्लॉट राखीव आहे. कृपया खालील सूचनांनुसार १० मिनिटे आधी यावे.",
      visitLabel: "कार्यालयाचा पत्ता व भेट सूचना",
      meetingNote: "मंजुरीनंतर ऑनलाइन मीटिंग लिंक दिली जाईल.",
      doubleBookError:
        "हा स्लॉट आत्ताच दुसऱ्या व्यक्तीने बुक केला आहे. कृपया दुसरी वेळ निवडा.",
      prevStep: "मागे",
      nextStep: "पुढे जा",
    },
    payment: {
      title: "पेमेंट पूर्ण करा",
      subtitle: "सर्वर-पडताळणीकृत सुरक्षित व्यवहार — कार्ड क्रमांक किंवा UPI PIN कधीही जतन होत नाहीत.",
      methodCard: "ऑनलाइन पेमेंट (रेझरपे डेमो)",
      methodUpiManual: "मॅन्युअल UPI / पडताळणी आवश्यक",
      methodOrderReq: "मंजुरीनंतर पेमेंट (ऑर्डर विनंती)",
      mockNotice:
        "डेव्हलपमेंट सँडबॉक्स: यशस्वी किंवा अयशस्वी सर्वर-साइड वेबहुक पडताळणीची चाचणी घ्या.",
      upiRefLabel: "UPI व्यवहार / UTR संदर्भ क्रमांक",
      upiRefPlaceholder: "उदा. 429810293847",
      upiInstruction:
        "प्लेसहोल्डर UPI ID (gajanankrupa@upi) वर पेमेंट करा आणि पडताळणीसाठी १२ अंकी UTR क्रमांक टाका.",
      simulateSuccess: "यशस्वी पेमेंट तपासा",
      simulateFailure: "अयशस्वी पेमेंट तपासा",
      submitManualUpi: "पडताळणीसाठी पाठवा",
      processing: "सर्वरवरून पडताळणी सुरू आहे...",
      failedTitle: "पेमेंट अयशस्वी",
      failedMsg: "तुमचे पेमेंट पडताळता आले नाही. कोणतीही रक्कम कापलेली नाही. कृपया पुन्हा प्रयत्न करा.",
      retry: "पुन्हा प्रयत्न करा",
      statuses: {
        Pending: "प्रलंबित",
        Paid: "भरलेले",
        Failed: "अयशस्वी",
        Refunded: "परतावा",
        "Payment Verification Required": "पेमेंट पडताळणी आवश्यक",
      },
    },
    feedback: {
      eyebrow: "शुभ अनुभव",
      title: "ग्राहकांचे अभिप्राय",
      subtitle: "साधक आणि विद्यार्थ्यांचे अनुभव. सर्व अभिप्राय मंजुरीनंतर प्रकाशित केले जातात.",
      writeReview: "तुमचा अनुभव शेअर करा",
      nameLabel: "तुमचे नाव",
      ratingLabel: "तुमचे रेटिंग",
      messageLabel: "तुमचा अभिप्राय",
      messagePlaceholder: "सल्लामसलत किंवा अभ्यासक्रमाचा तुम्हाला कसा फायदा झाला ते लिहा...",
      submitBtn: "अभिप्राय पाठवा",
      moderationNote: "धन्यवाद — आचार्यजींच्या मंजुरीनंतर तुमचा अभिप्राय येथे दिसेल.",
      successMsg: "तुमचा अभिप्राय पुनरावलोकनासाठी पाठवला आहे. धन्यवाद!",
      emptyState: "मंजूर झालेले अभिप्राय लवकरच येथे दिसतील.",
    },
    videos: {
      eyebrow: "ज्ञान धारा",
      title: "यूट्यूब व्हिडिओ मार्गदर्शन",
      subtitle: "प्रवचने, ग्रह गोचर, सण-मुहूर्त आणि ज्योतिष धडे पहा.",
      watchOnYoutube: "यूट्यूबवर पहा",
      playVideo: "व्हिडिओ पहा",
    },
    gallery: {
      eyebrow: "क्षणचित्रे आणि संस्था",
      title: "छायाचित्र व व्हिडिओ गॅलरी",
      subtitle: "आमचे कार्यालय, पूजा-विधी, अभिमंत्रित रत्ने आणि वर्गांची झलक.",
      allCategories: "सर्व",
      close: "बंद करा",
    },
    contact: {
      eyebrow: "संपर्क",
      title: "गजानन कृपा ज्योतिषशी संपर्क साधा",
      subtitle: "कॉल करा, व्हॉट्सअॅपवर मेसेज करा, ईमेल करा किंवा कार्यालयाला भेट द्या. हे प्लेसहोल्डर तपशील सहज बदलता येतात.",
      phoneLabel: "फोन क्रमांक",
      whatsappLabel: "व्हॉट्सअॅप",
      emailLabel: "ईमेल पत्ता",
      addressLabel: "कार्यालयाचा पत्ता",
      hoursLabel: "वेळ",
      openMap: "गुगल मॅपमध्ये पहा",
      copy: "कॉपी",
      copied: "कॉपी झाले!",
      placeholderBanner: "प्लेसहोल्डर संपर्क तपशील — अॅडमिन → सेटिंग्जमध्ये बदला",
      socialLabel: "सोशल मीडिया",
    },
    footer: {
      quickLinks: "त्वरित दुवे",
      contactTitle: "संपर्क तपशील",
      hoursTitle: "कार्यालय वेळ",
      privacy: "गोपनीयता धोरण",
      terms: "नियम व अटी",
      rights: "सर्व हक्क राखीव.",
      privacyBody:
        "अपॉइंटमेंट बुकिंग, अभ्यासक्रम प्रवेश किंवा रत्न ऑर्डर पूर्ण करण्यासाठी आवश्यक तीच माहिती आम्ही गोळा करतो. कार्ड क्रमांक किंवा UPI PIN कधीही जतन केले जात नाहीत.",
      termsBody:
        "ज्योतिष मार्गदर्शन पारंपरिक आध्यात्मिक व शैक्षणिक हेतूने दिले जाते. सर्व स्लॉट डबल-बुकिंगपासून सुरक्षित असून पेमेंट पडताळणीनंतर निश्चित होतात.",
    },
    validation: {
      required: "ही माहिती आवश्यक आहे.",
      invalidPhone: "कृपया वैध १० अंकी मोबाइल क्रमांक टाका.",
      invalidEmail: "कृपया वैध ईमेल पत्ता टाका.",
      invalidPincode: "कृपया वैध ६ अंकी पिन कोड टाका.",
      minLength: "कृपया थोडा अधिक तपशील लिहा.",
      selectSlot: "कृपया तारीख आणि उपलब्ध वेळ निवडा.",
      upiRefRequired: "कृपया UPI / UTR संदर्भ क्रमांक टाका.",
      genericError: "काहीतरी चूक झाली. कृपया पुन्हा प्रयत्न करा.",
    },
    common: {
      close: "बंद करा",
      loading: "लोड होत आहे...",
      cancel: "रद्द करा",
      confirm: "निश्चित करा",
      currency: "INR",
      backToSite: "वेबसाइटवर परत जा",
    },
  },
};
