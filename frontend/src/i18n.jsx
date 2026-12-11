import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const LanguageContext = createContext(null);

export const supportedLanguages = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'ur', label: 'Urdu', native: 'اردو' }
];

// Translation keys are stable English source strings. Add new locale dictionaries here
// without changing page components. Untranslated content safely falls back to English.
const dictionaries = {
hi: {
'Home':'होम','Products':'उत्पाद','Post Requirement':'आवश्यकता भेजें','Admin':'एडमिन','Admin Login':'एडमिन लॉगिन','Send Enquiry':'पूछताछ भेजें',
'AGRICULTURE B2B MARKETPLACE · ALL INDIA':'कृषि B2B मार्केटप्लेस · पूरे भारत में','Find Agriculture Products.':'कृषि उत्पाद खोजें।','Connect with Suppliers.':'सप्लायरों से जुड़ें।',
'Explore Products':'उत्पाद देखें','Post Bulk Requirement':'थोक आवश्यकता भेजें','Featured Products':'विशेष उत्पाद','Product Catalogue':'उत्पाद सूची','Contact':'संपर्क',
'Post Your Enquiry':'अपनी पूछताछ भेजें','Add one product or multiple products in the same enquiry. No customer account is required.':'एक ही पूछताछ में एक या कई उत्पाद जोड़ें। ग्राहक खाता आवश्यक नहीं है।',
'Contact details':'संपर्क विवरण','Full name':'पूरा नाम','Email address':'ईमेल पता','Mobile number':'मोबाइल नंबर','Company / farm name':'कंपनी / फार्म का नाम','GST number (optional)':'GST नंबर (वैकल्पिक)',
'Delivery location':'डिलीवरी का पता','Address / village':'पता / गांव','Area / landmark':'क्षेत्र / पहचान','City':'शहर','State':'राज्य','PIN code':'पिन कोड','Country':'देश',
'Products required':'आवश्यक उत्पाद','Add all products here. They will be saved under one enquiry reference.':'यहां सभी उत्पाद जोड़ें। सभी एक ही पूछताछ नंबर के अंतर्गत सेव होंगे।',
'Select product':'उत्पाद चुनें','Add another product':'एक और उत्पाद जोड़ें','Additional message':'अतिरिक्त संदेश','Submit Enquiry':'पूछताछ भेजें','Submitting…':'भेजा जा रहा है…',
'No online payment is collected. The supplier will contact you directly.':'ऑनलाइन भुगतान नहीं लिया जाता। सप्लायर आपसे सीधे संपर्क करेगा।',
'Admin Dashboard':'एडमिन डैशबोर्ड','Logout':'लॉगआउट','Enquiries':'पूछताछ','Quotations':'कोटेशन','Suppliers':'सप्लायर','Categories':'श्रेणियां','Add Product':'उत्पाद जोड़ें','Add Supplier':'सप्लायर जोड़ें',
'Create quotation':'कोटेशन बनाएं','View Quotation':'कोटेशन देखें','Edit Quotation':'कोटेशन संपादित करें','View PDF':'PDF देखें','Download PDF':'PDF डाउनलोड करें','Print':'प्रिंट','Close':'बंद करें',
'Explore':'जानें','Business model':'व्यापार मॉडल','Buyers contact suppliers directly.':'खरीदार सीधे सप्लायर से संपर्क करते हैं।','No online payment collection.':'ऑनलाइन भुगतान की सुविधा नहीं।',
'Technical Support':'तकनीकी सहायता','Founder':'संस्थापक','Software Developer':'सॉफ्टवेयर डेवलपर','Area Manager':'एरिया मैनेजर','Company Website':'कंपनी वेबसाइट',
'All rights reserved.':'सर्वाधिकार सुरक्षित।','Leadership':'नेतृत्व','Agriculture product discovery and B2B enquiry platform.':'कृषि उत्पादों की जानकारी और B2B पूछताछ प्लेटफॉर्म।','Connecting buyers with suppliers across India.':'पूरे भारत में खरीदारों और सप्लायरों को जोड़ना।',
'Browse products':'उत्पाद देखें','Send requirement':'आवश्यकता भेजें','Supplier contact':'सप्लायर से संपर्क','One enquiry.':'एक पूछताछ।','The right supplier connection.':'सही सप्लायर से जुड़ाव।',
'Explore seeds, fertilizers, crop protection products, irrigation systems and agricultural equipment. Share your requirement and connect with suppliers directly.':'बीज, उर्वरक, फसल सुरक्षा उत्पाद, सिंचाई प्रणाली और कृषि उपकरण देखें। अपनी आवश्यकता भेजें और सीधे सप्लायर से जुड़ें।',
'Browse products and submit a single or multi-product requirement.':'उत्पाद देखें और एक या कई उत्पादों की आवश्यकता भेजें।',
'Search seeds, fertilizers, pesticides, equipment...':'बीज, उर्वरक, कीटनाशक और उपकरण खोजें...',
'Prices and delivery subject to final confirmation.':'कीमत और डिलीवरी की अंतिम पुष्टि आवश्यक है।'
},
bn: {'Home':'হোম','Products':'পণ্য','Post Requirement':'চাহিদা জানান','Admin':'অ্যাডমিন','Admin Login':'অ্যাডমিন লগইন','Send Enquiry':'অনুসন্ধান পাঠান','Find Agriculture Products.':'কৃষি পণ্য খুঁজুন।','Connect with Suppliers.':'সরবরাহকারীদের সঙ্গে যুক্ত হন।','Explore Products':'পণ্য দেখুন','Post Bulk Requirement':'বাল্ক চাহিদা জানান','Featured Products':'বিশেষ পণ্য','Post Your Enquiry':'আপনার অনুসন্ধান পাঠান','Contact details':'যোগাযোগের বিবরণ','Full name':'পূর্ণ নাম','Email address':'ইমেল ঠিকানা','Mobile number':'মোবাইল নম্বর','Delivery location':'ডেলিভারির স্থান','City':'শহর','State':'রাজ্য','PIN code':'পিন কোড','Products required':'প্রয়োজনীয় পণ্য','Select product':'পণ্য নির্বাচন করুন','Add another product':'আরও পণ্য যোগ করুন','Submit Enquiry':'অনুসন্ধান জমা দিন','Admin Dashboard':'অ্যাডমিন ড্যাশবোর্ড','Logout':'লগআউট','Enquiries':'অনুসন্ধান','Quotations':'কোটেশন','Suppliers':'সরবরাহকারী','Categories':'বিভাগ','Technical Support':'প্রযুক্তিগত সহায়তা','Founder':'প্রতিষ্ঠাতা','Software Developer':'সফটওয়্যার ডেভেলপার','Area Manager':'এরিয়া ম্যানেজার','Company Website':'কোম্পানির ওয়েবসাইট','Leadership':'নেতৃত্ব','All rights reserved.':'সর্বস্বত্ব সংরক্ষিত।'},
ta: {'Home':'முகப்பு','Products':'தயாரிப்புகள்','Post Requirement':'தேவையை பதிவு செய்க','Admin':'நிர்வாகம்','Admin Login':'நிர்வாக உள்நுழைவு','Send Enquiry':'விசாரணை அனுப்பு','Find Agriculture Products.':'வேளாண் பொருட்களைக் கண்டறியுங்கள்.','Connect with Suppliers.':'வழங்குநர்களுடன் இணையுங்கள்.','Explore Products':'தயாரிப்புகளைப் பார்க்கவும்','Post Bulk Requirement':'மொத்த தேவையை பதிவு செய்க','Featured Products':'சிறப்பு தயாரிப்புகள்','Post Your Enquiry':'உங்கள் விசாரணையை அனுப்பவும்','Contact details':'தொடர்பு விவரங்கள்','Full name':'முழுப் பெயர்','Email address':'மின்னஞ்சல் முகவரி','Mobile number':'கைபேசி எண்','Delivery location':'விநியோக இடம்','City':'நகரம்','State':'மாநிலம்','PIN code':'அஞ்சல் குறியீடு','Products required':'தேவையான தயாரிப்புகள்','Select product':'தயாரிப்பைத் தேர்ந்தெடுக்கவும்','Add another product':'மற்றொரு தயாரிப்பைச் சேர்க்கவும்','Submit Enquiry':'விசாரணையை சமர்ப்பிக்கவும்','Admin Dashboard':'நிர்வாக பலகை','Logout':'வெளியேறு','Enquiries':'விசாரணைகள்','Quotations':'விலைப்புள்ளிகள்','Suppliers':'வழங்குநர்கள்','Categories':'வகைகள்','Technical Support':'தொழில்நுட்ப ஆதரவு','Founder':'நிறுவனர்','Software Developer':'மென்பொருள் உருவாக்குநர்','Area Manager':'பகுதி மேலாளர்','Company Website':'நிறுவன இணையதளம்','Leadership':'தலைமை','All rights reserved.':'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.'},
te: {'Home':'హోమ్','Products':'ఉత్పత్తులు','Post Requirement':'అవసరాన్ని పంపండి','Admin':'అడ్మిన్','Admin Login':'అడ్మిన్ లాగిన్','Send Enquiry':'విచారణ పంపండి','Find Agriculture Products.':'వ్యవసాయ ఉత్పత్తులను కనుగొనండి.','Connect with Suppliers.':'సరఫరాదారులతో కనెక్ట్ అవ్వండి.','Explore Products':'ఉత్పత్తులను చూడండి','Post Bulk Requirement':'బల్క్ అవసరాన్ని పంపండి','Featured Products':'ప్రత్యేక ఉత్పత్తులు','Post Your Enquiry':'మీ విచారణను పంపండి','Contact details':'సంప్రదింపు వివరాలు','Full name':'పూర్తి పేరు','Email address':'ఇమెయిల్ చిరునామా','Mobile number':'మొబైల్ నంబర్','Delivery location':'డెలివరీ స్థలం','City':'నగరం','State':'రాష్ట్రం','PIN code':'పిన్ కోడ్','Products required':'అవసరమైన ఉత్పత్తులు','Select product':'ఉత్పత్తిని ఎంచుకోండి','Add another product':'మరొక ఉత్పత్తిని జోడించండి','Submit Enquiry':'విచారణ సమర్పించండి','Admin Dashboard':'అడ్మిన్ డ్యాష్‌బోర్డ్','Logout':'లాగ్ అవుట్','Enquiries':'విచారణలు','Quotations':'కొటేషన్లు','Suppliers':'సరఫరాదారులు','Categories':'వర్గాలు','Technical Support':'సాంకేతిక సహాయం','Founder':'వ్యవస్థాపకుడు','Software Developer':'సాఫ్ట్‌వేర్ డెవలపర్','Area Manager':'ఏరియా మేనేజర్','Company Website':'కంపెనీ వెబ్‌సైట్','Leadership':'నాయకత్వం','All rights reserved.':'అన్ని హక్కులు محفوظ.'},
mr: {'Home':'मुख्यपृष्ठ','Products':'उत्पादने','Post Requirement':'आवश्यकता पाठवा','Admin':'प्रशासक','Admin Login':'प्रशासक लॉगिन','Send Enquiry':'चौकशी पाठवा','Find Agriculture Products.':'शेती उत्पादने शोधा.','Connect with Suppliers.':'पुरवठादारांशी जोडा.','Explore Products':'उत्पादने पहा','Post Bulk Requirement':'मोठ्या प्रमाणातील मागणी पाठवा','Featured Products':'वैशिष्ट्यीकृत उत्पादने','Post Your Enquiry':'तुमची चौकशी पाठवा','Contact details':'संपर्क तपशील','Full name':'पूर्ण नाव','Email address':'ईमेल पत्ता','Mobile number':'मोबाइल क्रमांक','Delivery location':'वितरणाचे ठिकाण','City':'शहर','State':'राज्य','PIN code':'पिन कोड','Products required':'आवश्यक उत्पादने','Select product':'उत्पादन निवडा','Add another product':'आणखी उत्पादन जोडा','Submit Enquiry':'चौकशी सबमिट करा','Admin Dashboard':'प्रशासक डॅशबोर्ड','Logout':'बाहेर पडा','Enquiries':'चौकशी','Quotations':'कोटेशन','Suppliers':'पुरवठादार','Categories':'श्रेणी','Technical Support':'तांत्रिक सहाय्य','Founder':'संस्थापक','Software Developer':'सॉफ्टवेअर विकासक','Area Manager':'क्षेत्र व्यवस्थापक','Company Website':'कंपनी वेबसाइट','Leadership':'नेतृत्व','All rights reserved.':'सर्व हक्क राखीव.'},
gu: {'Home':'હોમ','Products':'ઉત્પાદનો','Post Requirement':'જરૂરિયાત મોકલો','Admin':'એડમિન','Admin Login':'એડમિન લૉગિન','Send Enquiry':'પૂછપરછ મોકલો','Find Agriculture Products.':'કૃષિ ઉત્પાદનો શોધો.','Connect with Suppliers.':'સપ્લાયર્સ સાથે જોડાઓ.','Explore Products':'ઉત્પાદનો જુઓ','Post Bulk Requirement':'જથ્થાબંધ જરૂરિયાત મોકલો','Featured Products':'વિશેષ ઉત્પાદનો','Post Your Enquiry':'તમારી પૂછપરછ મોકલો','Contact details':'સંપર્ક વિગતો','Full name':'પૂરું નામ','Email address':'ઇમેઇલ સરનામું','Mobile number':'મોબાઇલ નંબર','Delivery location':'ડિલિવરીનું સ્થળ','City':'શહેર','State':'રાજ્ય','PIN code':'પિન કોડ','Products required':'જરૂરી ઉત્પાદનો','Select product':'ઉત્પાદન પસંદ કરો','Add another product':'બીજું ઉત્પાદન ઉમેરો','Submit Enquiry':'પૂછપરછ સબમિટ કરો','Admin Dashboard':'એડમિન ડેશબોર્ડ','Logout':'લૉગઆઉટ','Enquiries':'પૂછપરછ','Quotations':'ક્વોટેશન','Suppliers':'સપ્લાયર્સ','Categories':'શ્રેણીઓ','Technical Support':'ટેકનિકલ સપોર્ટ','Founder':'સ્થાપક','Software Developer':'સોફ્ટવેર ડેવલપર','Area Manager':'એરિયા મેનેજર','Company Website':'કંપની વેબસાઇટ','Leadership':'નેતૃત્વ','All rights reserved.':'બધા હકો સુરક્ષિત.'},
kn: {'Home':'ಮುಖಪುಟ','Products':'ಉತ್ಪನ್ನಗಳು','Post Requirement':'ಅವಶ್ಯಕತೆ ಸಲ್ಲಿಸಿ','Admin':'ನಿರ್ವಾಹಕ','Admin Login':'ನಿರ್ವಾಹಕ ಲಾಗಿನ್','Send Enquiry':'ವಿಚಾರಣೆ ಕಳುಹಿಸಿ','Find Agriculture Products.':'ಕೃಷಿ ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕಿ.','Connect with Suppliers.':'ಪೂರೈಕೆದಾರರೊಂದಿಗೆ ಸಂಪರ್ಕಿಸಿ.','Explore Products':'ಉತ್ಪನ್ನಗಳನ್ನು ವೀಕ್ಷಿಸಿ','Post Bulk Requirement':'ಬೃಹತ್ ಅವಶ್ಯಕತೆ ಸಲ್ಲಿಸಿ','Featured Products':'ವೈಶಿಷ್ಟ್ಯಗೊಳಿಸಿದ ಉತ್ಪನ್ನಗಳು','Post Your Enquiry':'ನಿಮ್ಮ ವಿಚಾರಣೆ ಕಳುಹಿಸಿ','Contact details':'ಸಂಪರ್ಕ ವಿವರಗಳು','Full name':'ಪೂರ್ಣ ಹೆಸರು','Email address':'ಇಮೇಲ್ ವಿಳಾಸ','Mobile number':'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ','Delivery location':'ವಿತರಣಾ ಸ್ಥಳ','City':'ನಗರ','State':'ರಾಜ್ಯ','PIN code':'ಪಿನ್ ಕೋಡ್','Products required':'ಅಗತ್ಯವಿರುವ ಉತ್ಪನ್ನಗಳು','Select product':'ಉತ್ಪನ್ನ ಆಯ್ಕೆಮಾಡಿ','Add another product':'ಇನ್ನೊಂದು ಉತ್ಪನ್ನ ಸೇರಿಸಿ','Submit Enquiry':'ವಿಚಾರಣೆ ಸಲ್ಲಿಸಿ','Admin Dashboard':'ನಿರ್ವಾಹಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್','Logout':'ಲಾಗ್ ಔಟ್','Enquiries':'ವಿಚಾರಣೆಗಳು','Quotations':'ಉಲ್ಲೇಖಗಳು','Suppliers':'ಪೂರೈಕೆದಾರರು','Categories':'ವರ್ಗಗಳು','Technical Support':'ತಾಂತ್ರಿಕ ಬೆಂಬಲ','Founder':'ಸ್ಥಾಪಕರು','Software Developer':'ಸಾಫ್ಟ್‌ವೇರ್ ಡೆವಲಪರ್','Area Manager':'ಪ್ರದೇಶ ವ್ಯವಸ್ಥಾಪಕ','Company Website':'ಕಂಪನಿ ವೆಬ್‌ಸೈಟ್','Leadership':'ನಾಯಕತ್ವ','All rights reserved.':'ಎಲ್ಲ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.'},
ml: {'Home':'ഹോം','Products':'ഉൽപ്പന്നങ്ങൾ','Post Requirement':'ആവശ്യം അറിയിക്കുക','Admin':'അഡ്മിൻ','Admin Login':'അഡ്മിൻ ലോഗിൻ','Send Enquiry':'അന്വേഷണം അയയ്ക്കുക','Find Agriculture Products.':'കാർഷിക ഉൽപ്പന്നങ്ങൾ കണ്ടെത്തുക.','Connect with Suppliers.':'വിതരണക്കാരുമായി ബന്ധപ്പെടുക.','Explore Products':'ഉൽപ്പന്നങ്ങൾ കാണുക','Post Bulk Requirement':'ബൾക്ക് ആവശ്യം അറിയിക്കുക','Featured Products':'തിരഞ്ഞെടുത്ത ഉൽപ്പന്നങ്ങൾ','Post Your Enquiry':'നിങ്ങളുടെ അന്വേഷണം അയയ്ക്കുക','Contact details':'ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ','Full name':'പൂർണ്ണ പേര്','Email address':'ഇമെയിൽ വിലാസം','Mobile number':'മൊബൈൽ നമ്പർ','Delivery location':'ഡെലിവറി സ്ഥലം','City':'നഗരം','State':'സംസ്ഥാനം','PIN code':'പിൻ കോഡ്','Products required':'ആവശ്യമായ ഉൽപ്പന്നങ്ങൾ','Select product':'ഉൽപ്പന്നം തിരഞ്ഞെടുക്കുക','Add another product':'മറ്റൊരു ഉൽപ്പന്നം ചേർക്കുക','Submit Enquiry':'അന്വേഷണം സമർപ്പിക്കുക','Admin Dashboard':'അഡ്മിൻ ഡാഷ്ബോർഡ്','Logout':'ലോഗൗട്ട്','Enquiries':'അന്വേഷണങ്ങൾ','Quotations':'ക്വട്ടേഷനുകൾ','Suppliers':'വിതരണക്കാർ','Categories':'വിഭാഗങ്ങൾ','Technical Support':'സാങ്കേതിക പിന്തുണ','Founder':'സ്ഥാപകൻ','Software Developer':'സോഫ്റ്റ്‌വെയർ ഡെവലപ്പർ','Area Manager':'ഏരിയ മാനേജർ','Company Website':'കമ്പനി വെബ്സൈറ്റ്','Leadership':'നേതൃത്വം','All rights reserved.':'എല്ലാ അവകാശങ്ങളും സംരക്ഷിച്ചിരിക്കുന്നു.'},
pa: {'Home':'ਮੁੱਖ ਪੰਨਾ','Products':'ਉਤਪਾਦ','Post Requirement':'ਲੋੜ ਭੇਜੋ','Admin':'ਐਡਮਿਨ','Admin Login':'ਐਡਮਿਨ ਲਾਗਇਨ','Send Enquiry':'ਪੁੱਛਗਿੱਛ ਭੇਜੋ','Find Agriculture Products.':'ਖੇਤੀਬਾੜੀ ਉਤਪਾਦ ਲੱਭੋ।','Connect with Suppliers.':'ਸਪਲਾਇਰਾਂ ਨਾਲ ਜੁੜੋ।','Explore Products':'ਉਤਪਾਦ ਵੇਖੋ','Post Bulk Requirement':'ਥੋਕ ਲੋੜ ਭੇਜੋ','Featured Products':'ਖਾਸ ਉਤਪਾਦ','Post Your Enquiry':'ਆਪਣੀ ਪੁੱਛਗਿੱਛ ਭੇਜੋ','Contact details':'ਸੰਪਰਕ ਵੇਰਵੇ','Full name':'ਪੂਰਾ ਨਾਮ','Email address':'ਈਮੇਲ ਪਤਾ','Mobile number':'ਮੋਬਾਈਲ ਨੰਬਰ','Delivery location':'ਡਿਲਿਵਰੀ ਸਥਾਨ','City':'ਸ਼ਹਿਰ','State':'ਰਾਜ','PIN code':'ਪਿਨ ਕੋਡ','Products required':'ਲੋੜੀਂਦੇ ਉਤਪਾਦ','Select product':'ਉਤਪਾਦ ਚੁਣੋ','Add another product':'ਹੋਰ ਉਤਪਾਦ ਸ਼ਾਮਲ ਕਰੋ','Submit Enquiry':'ਪੁੱਛਗਿੱਛ ਜਮ੍ਹਾਂ ਕਰੋ','Admin Dashboard':'ਐਡਮਿਨ ਡੈਸ਼ਬੋਰਡ','Logout':'ਲਾਗਆਉਟ','Enquiries':'ਪੁੱਛਗਿੱਛਾਂ','Quotations':'ਕੋਟੇਸ਼ਨ','Suppliers':'ਸਪਲਾਇਰ','Categories':'ਸ਼੍ਰੇਣੀਆਂ','Technical Support':'ਤਕਨੀਕੀ ਸਹਾਇਤਾ','Founder':'ਸੰਸਥਾਪਕ','Software Developer':'ਸਾਫਟਵੇਅਰ ਡਿਵੈਲਪਰ','Area Manager':'ਏਰੀਆ ਮੈਨੇਜਰ','Company Website':'ਕੰਪਨੀ ਵੈੱਬਸਾਈਟ','Leadership':'ਲੀਡਰਸ਼ਿਪ','All rights reserved.':'ਸਾਰੇ ਹੱਕ ਰਾਖਵੇਂ ਹਨ।'},
ur: {'Home':'صفحہ اول','Products':'مصنوعات','Post Requirement':'ضرورت بھیجیں','Admin':'ایڈمن','Admin Login':'ایڈمن لاگ اِن','Send Enquiry':'استفسار بھیجیں','Find Agriculture Products.':'زرعی مصنوعات تلاش کریں۔','Connect with Suppliers.':'سپلائرز سے رابطہ کریں۔','Explore Products':'مصنوعات دیکھیں','Post Bulk Requirement':'تھوک ضرورت بھیجیں','Featured Products':'نمایاں مصنوعات','Post Your Enquiry':'اپنا استفسار بھیجیں','Contact details':'رابطے کی تفصیلات','Full name':'پورا نام','Email address':'ای میل پتہ','Mobile number':'موبائل نمبر','Delivery location':'ترسیل کا مقام','City':'شہر','State':'ریاست','PIN code':'پن کوڈ','Products required':'درکار مصنوعات','Select product':'مصنوعات منتخب کریں','Add another product':'ایک اور مصنوعات شامل کریں','Submit Enquiry':'استفسار جمع کریں','Admin Dashboard':'ایڈمن ڈیش بورڈ','Logout':'لاگ آؤٹ','Enquiries':'استفسارات','Quotations':'کوٹیشنز','Suppliers':'سپلائرز','Categories':'اقسام','Technical Support':'تکنیکی معاونت','Founder':'بانی','Software Developer':'سافٹ ویئر ڈویلپر','Area Manager':'ایریا مینیجر','Company Website':'کمپنی ویب سائٹ','Leadership':'قیادت','All rights reserved.':'جملہ حقوق محفوظ ہیں۔'}
};



Object.assign(dictionaries.hi, {
'Add all products, quantities and delivery location in one form.':'एक ही फॉर्म में सभी उत्पाद, मात्रा और डिलीवरी का पता जोड़ें।',
'Explore agriculture products without creating an account.':'बिना खाता बनाए कृषि उत्पाद देखें।',
'Our admin team routes your enquiry to the relevant supplier.':'हमारी एडमिन टीम आपकी पूछताछ संबंधित सप्लायर तक पहुंचाती है।',
'Submit one product or multiple products in a single enquiry.':'एक ही पूछताछ में एक या कई उत्पाद भेजें।',
'Post one bulk requirement.':'एक थोक आवश्यकता भेजें।','Send enquiry':'पूछताछ भेजें','Browse products':'उत्पाद देखें',
'Send requirement':'आवश्यकता भेजें','Supplier contact':'सप्लायर से संपर्क','Explore':'जानें',
'Area / landmark':'क्षेत्र / नजदीकी पहचान','Add Product':'उत्पाद जोड़ें','Add Supplier':'सप्लायर जोड़ें',
'Search seeds, fertilizers, pesticides, equipment...':'बीज, उर्वरक, कीटनाशक और उपकरण खोजें...',
'Prices and delivery subject to final confirmation.':'कीमत और डिलीवरी की अंतिम पुष्टि आवश्यक है।'
});
Object.assign(dictionaries.bn, {
'Add all products here. They will be saved under one enquiry reference.':'এখানে সব পণ্য যোগ করুন। সব এক অনুসন্ধান নম্বরে সংরক্ষিত হবে।',
'Add all products, quantities and delivery location in one form.':'একটি ফর্মে সব পণ্য, পরিমাণ ও ডেলিভারির স্থান যোগ করুন।',
'Company / farm name':'কোম্পানি / খামারের নাম','GST number (optional)':'GST নম্বর (ঐচ্ছিক)','Products required':'প্রয়োজনীয় পণ্য',
'Add another product':'আরও পণ্য যোগ করুন','Additional message':'অতিরিক্ত বার্তা','Submit Enquiry':'অনুসন্ধান জমা দিন',
'No online payment is collected. The supplier will contact you directly.':'অনলাইনে পেমেন্ট নেওয়া হয় না। সরবরাহকারী সরাসরি যোগাযোগ করবেন।',
'Explore':'দেখুন','Product Catalogue':'পণ্যের তালিকা','Technical Support':'প্রযুক্তিগত সহায়তা'
});
Object.assign(dictionaries.ta, {
'Add all products here. They will be saved under one enquiry reference.':'அனைத்து தயாரிப்புகளையும் இங்கே சேர்க்கவும். ஒரே விசாரணை எண்ணில் சேமிக்கப்படும்.',
'Add all products, quantities and delivery location in one form.':'அனைத்து தயாரிப்புகள், அளவுகள் மற்றும் விநியோக இடத்தை ஒரே படிவத்தில் சேர்க்கவும்.',
'Company / farm name':'நிறுவனம் / பண்ணை பெயர்','GST number (optional)':'GST எண் (விருப்பம்)','Products required':'தேவையான தயாரிப்புகள்',
'Additional message':'கூடுதல் செய்தி','No online payment is collected. The supplier will contact you directly.':'ஆன்லைன் கட்டணம் வசூலிக்கப்படாது. வழங்குநர் நேரடியாக தொடர்பு கொள்வார்.',
'Explore':'ஆராயுங்கள்','Product Catalogue':'தயாரிப்பு பட்டியல்','Technical Support':'தொழில்நுட்ப ஆதரவு'
});
Object.assign(dictionaries.te, {
'Add all products here. They will be saved under one enquiry reference.':'అన్ని ఉత్పత్తులను ఇక్కడ జోడించండి. ఒకే విచారణ నంబర్ కింద సేవ్ అవుతాయి.',
'Add all products, quantities and delivery location in one form.':'అన్ని ఉత్పత్తులు, పరిమాణాలు మరియు డెలివరీ స్థానాన్ని ఒకే ఫారమ్‌లో జోడించండి.',
'Company / farm name':'కంపెనీ / ఫారం పేరు','GST number (optional)':'GST నంబర్ (ఐచ్ఛికం)','Products required':'అవసరమైన ఉత్పత్తులు',
'Additional message':'అదనపు సందేశం','No online payment is collected. The supplier will contact you directly.':'ఆన్‌లైన్ చెల్లింపు తీసుకోబడదు. సరఫరాదారు నేరుగా సంప్రదిస్తారు.',
'Explore':'అన్వేషించండి','Product Catalogue':'ఉత్పత్తుల జాబితా','Technical Support':'సాంకేతిక సహాయం'
});
Object.assign(dictionaries.mr, {
'Add all products here. They will be saved under one enquiry reference.':'सर्व उत्पादने येथे जोडा. ती एकाच चौकशी क्रमांकाखाली जतन होतील.',
'Add all products, quantities and delivery location in one form.':'सर्व उत्पादने, प्रमाण आणि वितरणाचे ठिकाण एका फॉर्ममध्ये जोडा.',
'Company / farm name':'कंपनी / फार्मचे नाव','GST number (optional)':'GST क्रमांक (ऐच्छिक)','Products required':'आवश्यक उत्पादने',
'Additional message':'अतिरिक्त संदेश','No online payment is collected. The supplier will contact you directly.':'ऑनलाइन पेमेंट घेतले जात नाही. पुरवठादार थेट संपर्क करेल.',
'Explore':'पहा','Product Catalogue':'उत्पादन सूची','Technical Support':'तांत्रिक सहाय्य'
});
Object.assign(dictionaries.gu, {
'Add all products here. They will be saved under one enquiry reference.':'બધા ઉત્પાદનો અહીં ઉમેરો. તે એક જ પૂછપરછ નંબર હેઠળ સાચવાશે.',
'Add all products, quantities and delivery location in one form.':'બધા ઉત્પાદનો, જથ્થો અને ડિલિવરી સ્થળ એક જ ફોર્મમાં ઉમેરો.',
'Company / farm name':'કંપની / ફાર્મનું નામ','GST number (optional)':'GST નંબર (વૈકલ્પિક)','Products required':'જરૂરી ઉત્પાદનો',
'Additional message':'વધારાનો સંદેશ','No online payment is collected. The supplier will contact you directly.':'ઓનલાઇન ચુકવણી લેવામાં આવતી નથી. સપ્લાયર સીધો સંપર્ક કરશે.',
'Explore':'અન્વેષણ કરો','Product Catalogue':'ઉત્પાદન સૂચિ','Technical Support':'ટેકનિકલ સપોર્ટ'
});
Object.assign(dictionaries.kn, {
'Add all products here. They will be saved under one enquiry reference.':'ಎಲ್ಲಾ ಉತ್ಪನ್ನಗಳನ್ನು ಇಲ್ಲಿ ಸೇರಿಸಿ. ಒಂದೇ ವಿಚಾರಣೆ ಸಂಖ್ಯೆಯಡಿ ಉಳಿಸಲಾಗುತ್ತದೆ.',
'Add all products, quantities and delivery location in one form.':'ಎಲ್ಲಾ ಉತ್ಪನ್ನಗಳು, ಪ್ರಮಾಣ ಮತ್ತು ವಿತರಣಾ ಸ್ಥಳವನ್ನು ಒಂದೇ ಫಾರ್ಮ್‌ನಲ್ಲಿ ಸೇರಿಸಿ.',
'Company / farm name':'ಕಂಪನಿ / ಫಾರ್ಮ್ ಹೆಸರು','GST number (optional)':'GST ಸಂಖ್ಯೆ (ಐಚ್ಛಿಕ)','Products required':'ಅಗತ್ಯವಿರುವ ಉತ್ಪನ್ನಗಳು',
'Additional message':'ಹೆಚ್ಚುವರಿ ಸಂದೇಶ','No online payment is collected. The supplier will contact you directly.':'ಆನ್‌ಲೈನ್ ಪಾವತಿ ಸ್ವೀಕರಿಸುವುದಿಲ್ಲ. ಪೂರೈಕೆದಾರರು ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸುತ್ತಾರೆ.',
'Explore':'ಅನ್ವೇಷಿಸಿ','Product Catalogue':'ಉತ್ಪನ್ನ ಕ್ಯಾಟಲಾಗ್','Technical Support':'ತಾಂತ್ರಿಕ ಬೆಂಬಲ'
});
Object.assign(dictionaries.ml, {
'Add all products here. They will be saved under one enquiry reference.':'എല്ലാ ഉൽപ്പന്നങ്ങളും ഇവിടെ ചേർക്കുക. ഒരേ അന്വേഷണ നമ്പറിൽ സംരക്ഷിക്കും.',
'Add all products, quantities and delivery location in one form.':'എല്ലാ ഉൽപ്പന്നങ്ങളും അളവുകളും ഡെലിവറി സ്ഥലവും ഒരേ ഫോമിൽ ചേർക്കുക.',
'Company / farm name':'കമ്പനി / ഫാം പേര്','GST number (optional)':'GST നമ്പർ (ഐച്ഛികം)','Products required':'ആവശ്യമായ ഉൽപ്പന്നങ്ങൾ',
'Additional message':'അധിക സന്ദേശം','No online payment is collected. The supplier will contact you directly.':'ഓൺലൈൻ പേയ്‌മെന്റ് സ്വീകരിക്കുന്നില്ല. വിതരണക്കാരൻ നേരിട്ട് ബന്ധപ്പെടും.',
'Explore':'കാണുക','Product Catalogue':'ഉൽപ്പന്ന കാറ്റലോഗ്','Technical Support':'സാങ്കേതിക പിന്തുണ'
});
Object.assign(dictionaries.pa, {
'Add all products here. They will be saved under one enquiry reference.':'ਸਾਰੇ ਉਤਪਾਦ ਇੱਥੇ ਜੋੜੋ। ਇਹ ਇੱਕੋ ਪੁੱਛਗਿੱਛ ਨੰਬਰ ਹੇਠ ਸੰਭਾਲੇ ਜਾਣਗੇ।',
'Add all products, quantities and delivery location in one form.':'ਸਾਰੇ ਉਤਪਾਦ, ਮਾਤਰਾ ਅਤੇ ਡਿਲਿਵਰੀ ਸਥਾਨ ਇੱਕੋ ਫਾਰਮ ਵਿੱਚ ਜੋੜੋ।',
'Company / farm name':'ਕੰਪਨੀ / ਫਾਰਮ ਦਾ ਨਾਮ','GST number (optional)':'GST ਨੰਬਰ (ਵਿਕਲਪਿਕ)','Products required':'ਲੋੜੀਂਦੇ ਉਤਪਾਦ',
'Additional message':'ਵਾਧੂ ਸੁਨੇਹਾ','No online payment is collected. The supplier will contact you directly.':'ਆਨਲਾਈਨ ਭੁਗਤਾਨ ਨਹੀਂ ਲਿਆ ਜਾਂਦਾ। ਸਪਲਾਇਰ ਸਿੱਧਾ ਸੰਪਰਕ ਕਰੇਗਾ।',
'Explore':'ਵੇਖੋ','Product Catalogue':'ਉਤਪਾਦ ਕੈਟਾਲਾਗ','Technical Support':'ਤਕਨੀਕੀ ਸਹਾਇਤਾ'
});
Object.assign(dictionaries.ur, {
'Add all products here. They will be saved under one enquiry reference.':'تمام مصنوعات یہاں شامل کریں۔ یہ ایک ہی استفسار نمبر کے تحت محفوظ ہوں گی۔',
'Add all products, quantities and delivery location in one form.':'تمام مصنوعات، مقدار اور ترسیل کا مقام ایک ہی فارم میں شامل کریں۔',
'Company / farm name':'کمپنی / فارم کا نام','GST number (optional)':'GST نمبر (اختیاری)','Products required':'درکار مصنوعات',
'Additional message':'اضافی پیغام','No online payment is collected. The supplier will contact you directly.':'آن لائن ادائیگی وصول نہیں کی جاتی۔ سپلائر براہ راست رابطہ کرے گا۔',
'Explore':'دیکھیں','Product Catalogue':'مصنوعات کی فہرست','Technical Support':'تکنیکی معاونت'
});

const quotationLabels = {
  hi: {'COMMERCIAL QUOTATION':'व्यावसायिक कोटेशन','Quotation Reference':'कोटेशन संदर्भ','Customer / Buyer Details':'ग्राहक / खरीदार विवरण','Quotation No':'कोटेशन नंबर','Enquiry Ref':'पूछताछ संदर्भ','Date Created':'बनाने की तारीख','Valid Until':'मान्य तिथि','Buyer Name':'खरीदार का नाम','Company / Farm':'कंपनी / फार्म','Mobile':'मोबाइल','Email':'ईमेल','Delivery Location':'डिलीवरी स्थान','Product Description':'उत्पाद विवरण','Qty & Unit':'मात्रा और इकाई','Unit Price':'प्रति इकाई मूल्य','Line Total':'कुल राशि','Subtotal':'उप-योग','Discount':'छूट','Taxable Amount':'कर योग्य राशि','GST':'जीएसटी','Shipping Charges':'शिपिंग शुल्क','Grand Total':'कुल देय राशि','Terms & Conditions':'नियम और शर्तें','For':'की ओर से','Page':'पृष्ठ'},
  bn: {'COMMERCIAL QUOTATION':'বাণিজ্যিক কোটেশন','Quotation Reference':'কোটেশনের তথ্য','Customer / Buyer Details':'গ্রাহকের বিবরণ','Quotation No':'কোটেশন নম্বর','Enquiry Ref':'অনুসন্ধান নম্বর','Date Created':'তৈরির তারিখ','Valid Until':'মেয়াদ শেষ','Buyer Name':'ক্রেতার নাম','Company / Farm':'কোম্পানি / খামার','Mobile':'মোবাইল','Email':'ইমেল','Delivery Location':'ডেলিভারির স্থান','Product Description':'পণ্যের বিবরণ','Qty & Unit':'পরিমাণ ও একক','Unit Price':'একক মূল্য','Line Total':'মোট','Subtotal':'উপমোট','Discount':'ছাড়','Taxable Amount':'করযোগ্য পরিমাণ','GST':'জিএসটি','Shipping Charges':'পরিবহন খরচ','Grand Total':'সর্বমোট','Terms & Conditions':'শর্তাবলি','For':'পক্ষে','Page':'পৃষ্ঠা'},
  ta: {'COMMERCIAL QUOTATION':'வணிக விலைப்புள்ளி','Quotation Reference':'விலைப்புள்ளி குறிப்பு','Customer / Buyer Details':'வாடிக்கையாளர் விவரங்கள்','Quotation No':'விலைப்புள்ளி எண்','Enquiry Ref':'விசாரணை குறிப்பு','Date Created':'உருவாக்கிய தேதி','Valid Until':'செல்லுபடியாகும் தேதி','Buyer Name':'வாங்குபவர் பெயர்','Company / Farm':'நிறுவனம் / பண்ணை','Mobile':'கைபேசி','Email':'மின்னஞ்சல்','Delivery Location':'விநியோக இடம்','Product Description':'தயாரிப்பு விவரம்','Qty & Unit':'அளவு மற்றும் அலகு','Unit Price':'அலகு விலை','Line Total':'மொத்தம்','Subtotal':'இடைமொத்தம்','Discount':'தள்ளுபடி','Taxable Amount':'வரி விதிக்கத்தக்க தொகை','GST':'ஜிஎஸ்டி','Shipping Charges':'கப்பல் கட்டணம்','Grand Total':'மொத்தத் தொகை','Terms & Conditions':'விதிமுறைகள் மற்றும் நிபந்தனைகள்','For':'சார்பாக','Page':'பக்கம்'},
  te: {'COMMERCIAL QUOTATION':'వాణిజ్య కొటేషన్','Quotation Reference':'కొటేషన్ సూచన','Customer / Buyer Details':'కస్టమర్ వివరాలు','Quotation No':'కొటేషన్ నంబర్','Enquiry Ref':'విచారణ సూచన','Date Created':'సృష్టించిన తేదీ','Valid Until':'చెల్లుబాటు తేదీ','Buyer Name':'కొనుగోలుదారు పేరు','Company / Farm':'కంపెనీ / ఫారం','Mobile':'మొబైల్','Email':'ఇమెయిల్','Delivery Location':'డెలివరీ స్థలం','Product Description':'ఉత్పత్తి వివరణ','Qty & Unit':'పరిమాణం & యూనిట్','Unit Price':'యూనిట్ ధర','Line Total':'మొత్తం','Subtotal':'ఉప మొత్తం','Discount':'తగ్గింపు','Taxable Amount':'పన్ను విధించదగిన మొత్తం','GST':'జీఎస్టీ','Shipping Charges':'రవాణా ఛార్జీలు','Grand Total':'మొత్తం చెల్లించాల్సింది','Terms & Conditions':'నిబంధనలు మరియు షరతులు','For':'తరఫున','Page':'పేజీ'},
  mr: {'COMMERCIAL QUOTATION':'व्यावसायिक कोटेशन','Quotation Reference':'कोटेशन संदर्भ','Customer / Buyer Details':'ग्राहक / खरेदीदार तपशील','Quotation No':'कोटेशन क्रमांक','Enquiry Ref':'चौकशी संदर्भ','Date Created':'तयार केल्याची तारीख','Valid Until':'वैधता तारीख','Buyer Name':'खरेदीदाराचे नाव','Company / Farm':'कंपनी / फार्म','Mobile':'मोबाइल','Email':'ईमेल','Delivery Location':'वितरण ठिकाण','Product Description':'उत्पादनाचे वर्णन','Qty & Unit':'प्रमाण आणि एकक','Unit Price':'प्रति एकक किंमत','Line Total':'एकूण','Subtotal':'उपएकूण','Discount':'सवलत','Taxable Amount':'करपात्र रक्कम','GST':'जीएसटी','Shipping Charges':'वाहतूक शुल्क','Grand Total':'एकूण देय','Terms & Conditions':'नियम व अटी','For':'तर्फे','Page':'पृष्ठ'},
  gu: {'COMMERCIAL QUOTATION':'વ્યાવસાયિક ક્વોટેશન','Quotation Reference':'ક્વોટેશન સંદર્ભ','Customer / Buyer Details':'ગ્રાહકની વિગતો','Quotation No':'ક્વોટેશન નંબર','Enquiry Ref':'પૂછપરછ સંદર્ભ','Date Created':'બનાવ્યાની તારીખ','Valid Until':'માન્ય તારીખ','Buyer Name':'ખરીદદારનું નામ','Company / Farm':'કંપની / ફાર્મ','Mobile':'મોબાઇલ','Email':'ઇમેઇલ','Delivery Location':'ડિલિવરી સ્થળ','Product Description':'ઉત્પાદન વર્ણન','Qty & Unit':'જથ્થો અને એકમ','Unit Price':'એકમ કિંમત','Line Total':'કુલ','Subtotal':'પેટા કુલ','Discount':'ડિસ્કાઉન્ટ','Taxable Amount':'કરપાત્ર રકમ','GST':'જીએસટી','Shipping Charges':'શિપિંગ ચાર્જ','Grand Total':'કુલ રકમ','Terms & Conditions':'નિયમો અને શરતો','For':'વતી','Page':'પૃષ્ઠ'},
  kn: {'COMMERCIAL QUOTATION':'ವಾಣಿಜ್ಯ ಉಲ್ಲೇಖ','Quotation Reference':'ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ','Customer / Buyer Details':'ಗ್ರಾಹಕರ ವಿವರಗಳು','Quotation No':'ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ','Enquiry Ref':'ವಿಚಾರಣೆ ಉಲ್ಲೇಖ','Date Created':'ರಚಿಸಿದ ದಿನಾಂಕ','Valid Until':'ಮಾನ್ಯ ದಿನಾಂಕ','Buyer Name':'ಖರೀದಿದಾರರ ಹೆಸರು','Company / Farm':'ಕಂಪನಿ / ಫಾರ್ಮ್','Mobile':'ಮೊಬೈಲ್','Email':'ಇಮೇಲ್','Delivery Location':'ವಿತರಣಾ ಸ್ಥಳ','Product Description':'ಉತ್ಪನ್ನ ವಿವರಣೆ','Qty & Unit':'ಪ್ರಮಾಣ ಮತ್ತು ಘಟಕ','Unit Price':'ಘಟಕ ಬೆಲೆ','Line Total':'ಒಟ್ಟು','Subtotal':'ಉಪಮೊತ್ತ','Discount':'ರಿಯಾಯಿತಿ','Taxable Amount':'ತೆರಿಗೆ ವಿಧಿಸಬಹುದಾದ ಮೊತ್ತ','GST':'ಜಿಎಸ್‌ಟಿ','Shipping Charges':'ರವಾನೆ ಶುಲ್ಕ','Grand Total':'ಒಟ್ಟು ಮೊತ್ತ','Terms & Conditions':'ನಿಯಮಗಳು ಮತ್ತು ಷರತ್ತುಗಳು','For':'ಪರವಾಗಿ','Page':'ಪುಟ'},
  ml: {'COMMERCIAL QUOTATION':'വാണിജ്യ ക്വട്ടേഷൻ','Quotation Reference':'ക്വട്ടേഷൻ റഫറൻസ്','Customer / Buyer Details':'ഉപഭോക്തൃ വിവരങ്ങൾ','Quotation No':'ക്വട്ടേഷൻ നമ്പർ','Enquiry Ref':'അന്വേഷണ റഫറൻസ്','Date Created':'തയ്യാറാക്കിയ തീയതി','Valid Until':'കാലാവധി','Buyer Name':'വാങ്ങുന്നയാളുടെ പേര്','Company / Farm':'കമ്പനി / ഫാം','Mobile':'മൊബൈൽ','Email':'ഇമെയിൽ','Delivery Location':'ഡെലിവറി സ്ഥലം','Product Description':'ഉൽപ്പന്ന വിവരണം','Qty & Unit':'അളവും യൂണിറ്റും','Unit Price':'യൂണിറ്റ് വില','Line Total':'ആകെ','Subtotal':'ഉപമൊത്തം','Discount':'കിഴിവ്','Taxable Amount':'നികുതി ബാധകമായ തുക','GST':'ജിഎസ്ടി','Shipping Charges':'ഷിപ്പിംഗ് ചാർജ്','Grand Total':'ആകെ തുക','Terms & Conditions':'നിബന്ധനകളും വ്യവസ്ഥകളും','For':'വേണ്ടി','Page':'പേജ്'},
  pa: {'COMMERCIAL QUOTATION':'ਵਪਾਰਕ ਕੋਟੇਸ਼ਨ','Quotation Reference':'ਕੋਟੇਸ਼ਨ ਹਵਾਲਾ','Customer / Buyer Details':'ਗਾਹਕ ਵੇਰਵੇ','Quotation No':'ਕੋਟੇਸ਼ਨ ਨੰਬਰ','Enquiry Ref':'ਪੁੱਛਗਿੱਛ ਹਵਾਲਾ','Date Created':'ਬਣਾਉਣ ਦੀ ਮਿਤੀ','Valid Until':'ਵੈਧਤਾ ਮਿਤੀ','Buyer Name':'ਖਰੀਦਦਾਰ ਦਾ ਨਾਮ','Company / Farm':'ਕੰਪਨੀ / ਫਾਰਮ','Mobile':'ਮੋਬਾਈਲ','Email':'ਈਮੇਲ','Delivery Location':'ਡਿਲਿਵਰੀ ਸਥਾਨ','Product Description':'ਉਤਪਾਦ ਵੇਰਵਾ','Qty & Unit':'ਮਾਤਰਾ ਅਤੇ ਇਕਾਈ','Unit Price':'ਇਕਾਈ ਕੀਮਤ','Line Total':'ਕੁੱਲ','Subtotal':'ਉਪ-ਕੁੱਲ','Discount':'ਛੂਟ','Taxable Amount':'ਟੈਕਸਯੋਗ ਰਕਮ','GST':'ਜੀਐਸਟੀ','Shipping Charges':'ਸ਼ਿਪਿੰਗ ਖਰਚਾ','Grand Total':'ਕੁੱਲ ਰਕਮ','Terms & Conditions':'ਨਿਯਮ ਅਤੇ ਸ਼ਰਤਾਂ','For':'ਵੱਲੋਂ','Page':'ਪੰਨਾ'},
  ur: {'COMMERCIAL QUOTATION':'تجارتی کوٹیشن','Quotation Reference':'کوٹیشن حوالہ','Customer / Buyer Details':'خریدار کی تفصیلات','Quotation No':'کوٹیشن نمبر','Enquiry Ref':'استفسار حوالہ','Date Created':'تخلیق کی تاریخ','Valid Until':'آخری تاریخ','Buyer Name':'خریدار کا نام','Company / Farm':'کمپنی / فارم','Mobile':'موبائل','Email':'ای میل','Delivery Location':'ترسیل کا مقام','Product Description':'مصنوعات کی تفصیل','Qty & Unit':'مقدار اور اکائی','Unit Price':'فی اکائی قیمت','Line Total':'کل رقم','Subtotal':'ذیلی کل','Discount':'رعایت','Taxable Amount':'قابل ٹیکس رقم','GST':'جی ایس ٹی','Shipping Charges':'ترسیل کے اخراجات','Grand Total':'مجموعی رقم','Terms & Conditions':'شرائط و ضوابط','For':'کی جانب سے','Page':'صفحہ'}
};
export function translateText(source, language = 'en') {
  return dictionaries[language]?.[source] || quotationLabels[language]?.[source] || source;
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('arzovia-language') || 'en';
    return supportedLanguages.some(item => item.code === saved) ? saved : 'en';
  });
  useEffect(() => {
    localStorage.setItem('arzovia-language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
  }, [language]);
  const value = useMemo(() => ({
    language, setLanguage, languages: supportedLanguages,
    t: (source) => source === 'Add one product or multiple products in the same enquiry. No customer account is required.'
      ? (language === 'hi'
        ? 'एक ही पूछताछ में एक या कई उत्पाद जोड़ें। पूछताछ भेजने के लिए ग्राहक खाते में लॉगिन करें।'
        : 'Add one or multiple products to an enquiry. Sign in to a customer account to submit it.')
      : dictionaries[language]?.[source] || source
  }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
