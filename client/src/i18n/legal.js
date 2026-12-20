import { TERMS_AND_CONDITIONS } from '@ipa/shared';

export const LEGAL_CONTENT = {
  en: {
    terms: {
      title: TERMS_AND_CONDITIONS.title,
      versionLabel: 'Version',
      rules: TERMS_AND_CONDITIONS.rules,
      admissionFeeHeading: 'ADMISSION FEE & SUBSCRIPTION',
      admissionFeeIntro: TERMS_AND_CONDITIONS.admissionFeeClause.intro,
      categoryCol: 'Category',
      admissionCol: 'At the time of admission',
      annualCol: 'Annual Subscription',
      foreignCol: 'Foreign Member',
      category: TERMS_AND_CONDITIONS.admissionFeeClause.category,
      admissionFee: TERMS_AND_CONDITIONS.admissionFeeClause.admissionFee,
      annualSubscription: TERMS_AND_CONDITIONS.admissionFeeClause.annualSubscription,
      foreignMember: TERMS_AND_CONDITIONS.admissionFeeClause.foreignMember,
      subclause: TERMS_AND_CONDITIONS.admissionFeeClause.subclause,
      feeNote: 'Note: Fee information is for display only. No payment is collected through this online form.',
      declarationHeading: 'Declaration',
      declarationText: TERMS_AND_CONDITIONS.declarationText
    },
    privacy: {
      title: 'Privacy Notice',
      versionLabel: 'Version',
      intro: 'Indian Press Association ("we", "the association") collects personal information through this membership registration form. This notice explains what we collect and why.',
      collectHeading: 'What we collect and why',
      dataCol: 'Data',
      purposeCol: 'Purpose',
      rows: [
        ['Name, date of birth, sex, blood group (optional)', 'Identity verification; age eligibility check; membership records'],
        ['Contact number, email, address', 'Communicating with applicants'],
        ['Photograph, Aadhar card image', 'Identity verification; membership records'],
        ['PAN No. & image (optional)', 'As on the printed form; encrypted at rest'],
        ['Educational background, profession', 'Membership records'],
        ['Declaration and consents', 'Legal record of agreement to terms']
      ],
      rightsHeading: 'Your rights',
      rightsText: 'You may request access to, correction of, or deletion of your personal data by contacting the association. Retention periods, contact details, and the full data handling policy are yet to be confirmed by the association (see open questions on file).',
      draftLabel: 'Notice:',
      draftText: 'This privacy notice is a draft placeholder. It will be replaced with an approved version before this form is used with real applicants. Do not submit real personal data until the full notice is in place.',
      contactLabel: 'Contact'
    }
  },
  hi: {
    terms: {
      title: 'नियम एवं शर्तें तथा नियमावली',
      versionLabel: 'संस्करण',
      rules: [
        { number: 1, text: 'इस संगठन का सक्रिय सदस्य बनने के लिए व्यक्ति की आयु 18 वर्ष से अधिक होनी चाहिए और उसकी कोई आपराधिक पृष्ठभूमि नहीं होनी चाहिए।' },
        { number: 2, text: 'व्यक्ति शारीरिक और मानसिक रूप से सक्षम होना चाहिए और संगठन के लिए व्यक्तिगत रूप से या समूह में काम करने तथा अपने खर्च पर यात्रा करने के लिए इच्छुक होना चाहिए।' },
        { number: 3, text: 'अध्यक्ष या कोर ग्रुप द्वारा दुराचार, दुर्व्यवहार या अनुशासनहीनता के लिए बिना किसी सूचना या कारण बताए किसी सदस्य को हटाया जा सकता है।' },
        { number: 4, text: 'सदस्य अध्यक्ष और कोर ग्रुप के निर्देशों का पालन करने तथा कार्य करने के लिए इच्छुक हो।' },
        { number: 5, text: 'सदस्य सौंपे गए उद्देश्यों और कार्यों को पूरा करने के लिए अपना सर्वश्रेष्ठ प्रयास करेगा।' },
        { number: 6, text: 'सदस्य को सामान्य बैठकों में उपस्थित होकर पूर्ण भागीदारी करनी चाहिए तथा अनुपस्थित रहने के लिए बैठक से 3 दिन पहले लिखित आवेदन देना होगा।' },
        { number: 7, text: 'बैठकें सप्ताहांत में शनिवार या रविवार को विभिन्न स्थानों पर आयोजित की जाएंगी।' },
        { number: 8, text: 'बैठकों की अध्यक्षता अध्यक्ष, कोर ग्रुप और सदस्यों द्वारा की जाएगी।' },
        { number: 9, text: 'अध्यक्ष के पास कोर ग्रुप एवं सदस्यों के गठन या विघटन की सर्वोच्च शक्ति है।' },
        { number: 10, text: 'अध्यक्ष और कोर ग्रुप का सम्मान करना और उनके निर्देशों का पालन करना सदस्य का कर्तव्य है।' },
        { number: 11, text: 'आवेदन पत्र के साथ सदस्यता शुल्क जमा किया जाना चाहिए; आवेदन अस्वीकृत होने पर सदस्यता शुल्क एक सप्ताह के भीतर वापस कर दिया जाएगा।' }
      ],
      admissionFeeHeading: 'प्रवेश शुल्क और सदस्यता',
      admissionFeeIntro: '(i) जब तक सोसाइटी के शासी निकाय द्वारा संशोधित न किया जाए, प्रवेश शुल्क और सदस्यता शुल्क निम्नानुसार होगा:',
      categoryCol: 'श्रेणी',
      admissionCol: 'प्रवेश के समय',
      annualCol: 'वार्षिक शुल्क',
      foreignCol: 'विदेशी सदस्य',
      category: 'कार्यकारी सदस्य (Executive Member)',
      admissionFee: '500 रु.',
      annualSubscription: '500 रु.',
      foreignMember: '100$',
      subclause: '(ii) शासी निकाय को समय-समय पर मासिक/वार्षिक सदस्यता शुल्क बढ़ाने, घटाने या बदलने की शक्ति होगी। किसी सामान्य या विशिष्ट उद्देश्य या परियोजना के लिए अतिरिक्त अंशदान भी लिया जा सकता है।',
      feeNote: 'नोट: शुल्क जानकारी केवल प्रदर्शन के लिए है। इस ऑनलाइन फ़ॉर्म के माध्यम से कोई भुगतान नहीं लिया जाता है।',
      declarationHeading: 'घोषणा',
      declarationText: 'मैं घोषित करता/करती हूँ कि इस फ़ॉर्म में दी गई सभी जानकारी मेरी सर्वोत्तम जानकारी और विश्वास के अनुसार सत्य है। मैंने नियम एवं शर्तें पढ़ ली हैं और मैं उनका पालन करूँगा/करूँगी तथा संगठन के हित में कार्य करूँगा/करूँगी। यदि मेरी गतिविधियाँ या आचरण संगठन के लिए अनुचित पाए जाते हैं तो अध्यक्ष बिना कारण बताए मेरी सदस्यता रद्द कर सकते हैं। इस दस्तावेज़ पर हस्ताक्षर कर मैं अध्यक्ष और संस्थापक के नेतृत्व में कोर ग्रुप द्वारा सौंपे गए कार्यों और निर्देशों का पालन करने के लिए सहमत हूँ।'
    },
    privacy: {
      title: 'गोपनीयता सूचना',
      versionLabel: 'संस्करण',
      intro: 'भारतीय प्रेस एसोसिएशन ("हम", "एसोसिएशन") इस सदस्यता पंजीकरण फ़ॉर्म के माध्यम से व्यक्तिगत जानकारी एकत्र करता है। यह सूचना बताती है कि हम क्या और क्यों एकत्र करते हैं।',
      collectHeading: 'हम क्या एकत्र करते हैं और क्यों',
      dataCol: 'डेटा',
      purposeCol: 'उद्देश्य',
      rows: [
        ['नाम, जन्म तिथि, लिंग, रक्त समूह (वैकल्पिक)', 'पहचान सत्यापन; आयु पात्रता जांच; सदस्यता रिकॉर्ड'],
        ['संपर्क नंबर, ईमेल, पता', 'आवेदकों के साथ संवाद के लिए'],
        ['फ़ोटो, आधार कार्ड छवि', 'पहचान सत्यापन; सदस्यता रिकॉर्ड'],
        ['पैन नंबर और छवि (वैकल्पिक)', 'मुद्रित फ़ॉर्म के अनुसार; सुरक्षित रूप से एन्क्रिप्टेड'],
        ['शैक्षणिक पृष्ठभूमि, व्यवसाय', 'सदस्यता रिकॉर्ड'],
        ['घोषणा और सहमति', 'नियमों की सहमति का कानूनी रिकॉर्ड']
      ],
      rightsHeading: 'आपके अधिकार',
      rightsText: 'आप एसोसिएशन से संपर्क करके अपने व्यक्तिगत डेटा तक पहुँच, सुधार या हटाने का अनुरोध कर सकते हैं। डेटा संग्रहण अवधि, संपर्क विवरण और पूर्ण नीति की पुष्टि अभी एसोसिएशन द्वारा की जानी बाकी है।',
      draftLabel: 'सूचना:',
      draftText: 'यह गोपनीयता सूचना एक ड्राफ्ट प्लेसहोल्डर है। वास्तविक आवेदकों के साथ उपयोग से पहले इसे स्वीकृत संस्करण से बदला जाएगा।',
      contactLabel: 'संपर्क'
    }
  },
  mr: {
    terms: {
      title: 'अटी, शर्ती आणि नियमावली',
      versionLabel: 'आवृत्ती',
      rules: [
        { number: 1, text: 'या संस्थेचे सक्रिय सदस्य होण्यासाठी व्यक्तीचे वय 18 वर्षांपेक्षा जास्त असावे आणि कोणतीही गुन्हेगारी पार्श्वभूमी नसावी.' },
        { number: 2, text: 'व्यक्ती शारीरिक व मानसिकदृष्ट्या सक्षम असावी आणि संस्थेसाठी वैयक्तिकरित्या किंवा गटात काम करण्यास तसेच स्वखर्चाने प्रवास करण्यास इच्छुक असावी.' },
        { number: 3, text: 'गैरवर्तणूक, गैरव्यवहार किंवा बेशिस्तपणाबद्दल अध्यक्ष किंवा कोअर ग्रुपद्वारे कोणतीही पूर्वसूचना किंवा कारण न देता सदस्याला काढून टाकता येईल.' },
        { number: 4, text: 'सदस्य अध्यक्ष आणि कोअर ग्रुपच्या सूचनांचे पालन करून काम करण्यास इच्छुक असावा.' },
        { number: 5, text: 'सदस्य संस्थेची उद्दिष्टे आणि सोपवलेली कामे पूर्ण करण्यासाठी सर्वोत्तम प्रयत्न करेल.' },
        { number: 6, text: 'सदस्याने सर्वसाधारण सभांना उपस्थित राहून पूर्ण सहभाग घ्यावा व अनुपस्थित राहण्यासाठी सभेपूर्वी 3 दिवस आधी लेखी अर्ज द्यावा.' },
        { number: 7, text: 'सभा शनिवार किंवा रविवारी विविध ठिकाणी आयोजित केल्या जातील.' },
        { number: 8, text: 'सभांचे अध्यक्षस्थान अध्यक्ष, कोअर ग्रुप आणि सदस्य भूषवतील.' },
        { number: 9, text: 'कोअर ग्रुप व सदस्यांची नियुक्ती किंवा बरखास्ती करण्याचे सर्वोच्च अधिकार अध्यक्षांकडे राहतील.' },
        { number: 10, text: 'अध्यक्ष व कोअर ग्रुपचा आदर करणे आणि त्यांच्या आदेशांचे पालन करणे हे सदस्याचे कर्तव्य आहे.' },
        { number: 11, text: 'अर्जासोबत सदस्यत्व शुल्क भरावे लागेल; अर्ज नाकारला गेल्यास सदस्यत्व शुल्क एका आठवड्याच्या आत परत केले जाईल.' }
      ],
      admissionFeeHeading: 'प्रवेश शुल्क आणि वार्षिक वर्गणी',
      admissionFeeIntro: '(i) संस्थेच्या नियामक मंडळाकडून बदल केला जाईपर्यंत प्रवेश शुल्क आणि वर्गणी खालीलप्रमाणे राहील:',
      categoryCol: 'प्रवर्ग',
      admissionCol: 'प्रवेशाच्या वेळी',
      annualCol: 'वार्षिक वर्गणी',
      foreignCol: 'परदेशी सदस्य',
      category: 'कार्यकारी सदस्य (Executive Member)',
      admissionFee: '500 रु.',
      annualSubscription: '500 रु.',
      foreignMember: '100$',
      subclause: '(ii) नियामक मंडळाला वेळोवेळी मासिक/वार्षिक वर्गणी वाढवण्याचा, कमी करण्याचा किंवा बदलण्याचा अधिकार राहील. सामान्य किंवा विशिष्ट उद्दिष्टासाठी अथवा प्रकल्पासाठी अतिरिक्त वर्गणी गोळा केली जाऊ शकते.',
      feeNote: 'टीप: शुल्काची माहिती केवळ दर्शवण्यासाठी आहे. या ऑनलाइन अर्जाद्वारे कोणतेही पेमेंट घेतले जात नाही.',
      declarationHeading: 'घोषणापत्र',
      declarationText: 'मी घोषित करतो/करते की या अर्जात दिलेली सर्व माहिती माझ्या सर्वोत्तम ज्ञानानुसार व समजुतीनुसार सत्य आहे. मी अटी, शर्ती आणि नियमावली वाचली असून मी त्यांचे पालन करीन आणि संस्थेच्या हितासाठी कार्य करीन. माझी कृती किंवा वर्तणूक संस्थेसाठी अयोग्य आढळल्यास अध्यक्ष कोणतेही कारण न देता माझे सदस्यत्व रद्द करू शकतात. या दस्तऐवजावर स्वाक्षरी करून मी अध्यक्ष व संस्थापकांच्या नेतृत्वाखाली कोअर ग्रुपने सोपवलेली कामे आणि आदेश पाळण्यास सहमत आहे.'
    },
    privacy: {
      title: 'गोपनीयता सूचना',
      versionLabel: 'आवृत्ती',
      intro: 'भारतीय प्रेस असोसिएशन ("आम्ही", "असोसिएशन") या सदस्यता नोंदणी अर्जाद्वारे वैयक्तिक माहिती गोळा करते. आम्ही काय आणि का गोळा करतो हे या सूचनेत स्पष्ट केले आहे.',
      collectHeading: 'आम्ही काय गोळा करतो आणि का',
      dataCol: 'माहिती',
      purposeCol: 'उद्देश',
      rows: [
        ['नाव, जन्मतारीख, लिंग, रक्तगट (ऐच्छिक)', 'ओळख पडताळणी; वयाची पात्रता तपासणी; सदस्यता नोंदी'],
        ['संपर्क क्रमांक, ईमेल, पत्ता', 'अर्जदारांशी संवाद साधण्यासाठी'],
        ['छायाचित्र, आधार कार्ड प्रत', 'ओळख पडताळणी; सदस्यता नोंदी'],
        ['पॅन क्रमांक व प्रत (ऐच्छिक)', 'छापील अर्जाप्रमाणे; सुरक्षितरीत्या एन्क्रिप्टेड'],
        ['शैक्षणिक पार्श्वभूमी, व्यवसाय', 'सदस्यता नोंदी'],
        ['घोषणापत्र आणि संमती', 'अटी मान्य केल्याची कायदेशीर नोंद']
      ],
      rightsHeading: 'तुमचे हक्क',
      rightsText: 'तुम्ही असोसिएशनशी संपर्क साधून तुमच्या वैयक्तिक माहितीमध्ये प्रवेश, दुरुस्ती किंवा ती हटवण्याची विनंती करू शकता. माहिती जतन करण्याचा कालावधी, संपर्क तपशील आणि संपूर्ण धोरण अद्याप संस्थेकडून निश्चित होणे बाकी आहे.',
      draftLabel: 'सूचना:',
      draftText: 'ही गोपनीयता सूचना मसुदा स्वरूपात आहे. वास्तविक अर्जदारांसाठी वापरण्यापूर्वी ती मंजूर आवृत्तीने बदलली जाईल.',
      contactLabel: 'संपर्क'
    }
  }
};
