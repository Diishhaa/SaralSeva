import { Scheme } from '../types';

export const GOVERNMENT_SCHEMES: Scheme[] = [
  {
    id: 'pm-kisan',
    name: 'PM Kisan Samman Nidhi',
    hindiName: 'पीएम किसान सम्मान निधि',
    iconName: 'Sprout',
    benefit: '₹6,000 per year (3 installments of ₹2,000)',
    hindiBenefit: '₹6,000 प्रति वर्ष (₹2,000 की 3 किस्तें)',
    eligibilityDesc: 'Small and marginal landholder farmers.',
    hindiEligibilityDesc: 'छोटे और सीमांत किसान जिनके पास स्वयं की भूमि है।',
    description: 'Income support scheme for landholding farmer families to buy agricultural supplies.',
    hindiDescription: 'कृषि उपकरण और बीज खरीदने के लिए भूमिधारक किसान परिवारों के लिए प्रत्यक्ष वित्तीय सहायता योजना।',
    agency: 'Ministry of Agriculture and Farmers Welfare'
  },
  {
    id: 'ayushman-bharat',
    name: 'Ayushman Bharat (PM-JAY)',
    hindiName: 'आयुष्मान भारत (पीएम-जन आरोग्य)',
    iconName: 'HeartPulse',
    benefit: 'Free health cover up to ₹5 Lakh per family per year',
    hindiBenefit: 'प्रति परिवार प्रति वर्ष ₹5 लाख तक का मुफ्त इलाज',
    eligibilityDesc: 'Low income families listed in SECC database.',
    hindiEligibilityDesc: 'कम आय वाले परिवार और गरीब नागरिक।',
    description: 'Provides cashless access to secondary and tertiary health care services at empanelled hospitals.',
    hindiDescription: 'अस्पतालों में माध्यमिक और तृतीयक स्वास्थ्य देखभाल सेवाओं के लिए कैशलेस इलाज प्रदान करता है।',
    agency: 'National Health Authority'
  },
  {
    id: 'pm-awas',
    name: 'PM Awas Yojana (Gramin)',
    hindiName: 'पीएम आवास योजना (ग्रामीण)',
    iconName: 'Home',
    benefit: 'Financial assistance up to ₹1.2 Lakh for building a house',
    hindiBenefit: 'पक्का मकान बनाने के लिए ₹1.2 लाख तक की वित्तीय सहायता',
    eligibilityDesc: 'Families living in kutcha houses or without homes.',
    hindiEligibilityDesc: 'कच्चे घरों में रहने वाले या बेघर परिवार।',
    description: 'Provides monetary support to rural families to construct a secure, permanent house.',
    hindiDescription: 'ग्रामीण क्षेत्रों में जरूरतमंद परिवारों को पक्का और सुरक्षित घर बनाने के लिए सरकारी सहायता।',
    agency: 'Ministry of Rural Development'
  },
  {
    id: 'old-age-pension',
    name: 'Indira Gandhi National Old Age Pension',
    hindiName: 'वृद्धावस्था पेंशन योजना',
    iconName: 'UserCheck',
    benefit: '₹200 to ₹500 monthly pension directly to bank account',
    hindiBenefit: '₹200 से ₹500 प्रति माह सीधे बैंक खाते में पेंशन',
    eligibilityDesc: 'Citizens aged 60 years or above living below poverty line.',
    hindiEligibilityDesc: '60 वर्ष या उससे अधिक आयु के गरीबी रेखा से नीचे (BPL) के नागरिक।',
    description: 'Social security scheme providing monthly financial support to elderly citizens.',
    hindiDescription: 'बुजुर्ग नागरिकों को सम्मानपूर्वक जीवन जीने के लिए मासिक सामाजिक सुरक्षा पेंशन सहायता।',
    agency: 'Ministry of Rural Development'
  },
  {
    id: 'nsp-scholarship',
    name: 'NSP National Scholarship',
    hindiName: 'राष्ट्रीय छात्रवृत्ति (एनएसपी)',
    iconName: 'GraduationCap',
    benefit: 'Direct educational support up to ₹12,000 per year',
    hindiBenefit: 'पढ़ाई के लिए प्रति वर्ष ₹12,000 तक की छात्रवृत्ति',
    eligibilityDesc: 'Students studying in school/college with family income below ₹2.5 Lakh.',
    hindiEligibilityDesc: 'स्कूल या कॉलेज में पढ़ रहे छात्र जिनके परिवार की आय ₹2.5 लाख से कम है।',
    description: 'Financial assistance for underprivileged children to prevent school dropouts.',
    hindiDescription: 'गरीब और मेधावी बच्चों को अपनी पढ़ाई जारी रखने के लिए छात्रवृत्ति सहायता।',
    agency: 'Ministry of Minority Affairs / Ministry of Education'
  },
  {
    id: 'disability-pension',
    name: 'Disability Pension / UDID Card Support',
    hindiName: 'दिव्यांग पेंशन योजना',
    iconName: 'Accessibility',
    benefit: '₹500 to ₹1000 monthly pension and assistive devices',
    hindiBenefit: '₹500 से ₹1,000 प्रति माह पेंशन और सहायक उपकरण सहायता',
    eligibilityDesc: 'Citizens with 40% or more disability, below poverty line.',
    hindiEligibilityDesc: '40% या अधिक विकलांगता वाले गरीबी रेखा से नीचे (BPL) के नागरिक।',
    description: 'Empowers and supports differently-abled individuals with monthly aid and medical devices.',
    hindiDescription: 'दिव्यांग व्यक्तियों को मासिक पेंशन और उपकरण देकर उन्हें आत्मनिर्भर बनाने की योजना।',
    agency: 'Department of Empowerment of Persons with Disabilities'
  },
  {
    id: 'pmjdy',
    name: 'PM Jan Dhan Yojana',
    hindiName: 'पीएम जन धन योजना',
    iconName: 'Wallet',
    benefit: 'Zero-balance bank account, ₹10,000 overdraft & free debit card',
    hindiBenefit: 'जीरो-बैलेंस बैंक खाता, ₹10,000 ओवरड्राफ्ट और मुफ्त रुपे कार्ड',
    eligibilityDesc: 'Any Indian citizen without an existing bank account.',
    hindiEligibilityDesc: 'कोई भी भारतीय नागरिक जिसके पास बैंक खाता नहीं है।',
    description: 'Financial inclusion program ensuring access to financial services like savings accounts and insurance.',
    hindiDescription: 'सभी गरीबों के लिए बैंक खाता, बीमा और पेंशन सुविधाओं तक सीधी पहुँच प्रदान करने वाली योजना।',
    agency: 'Department of Financial Services'
  }
];

export const STATES_LIST = [
  { code: 'BR', name: 'Bihar', hindiName: 'बिहार' },
  { code: 'UP', name: 'Uttar Pradesh', hindiName: 'उत्तर प्रदेश' },
  { code: 'MP', name: 'Madhya Pradesh', hindiName: 'मध्य प्रदेश' },
  { code: 'RJ', name: 'Rajasthan', hindiName: 'राजस्थान' },
  { code: 'MH', name: 'Maharashtra', hindiName: 'महाराष्ट्र' },
  { code: 'HR', name: 'Haryana', hindiName: 'हरियाणा' },
  { code: 'PB', name: 'Punjab', hindiName: 'पंजाब' },
  { code: 'JH', name: 'Jharkhand', hindiName: 'झारखंड' },
  { code: 'CG', name: 'Chhattisgarh', hindiName: 'छत्तीसगढ़' },
  { code: 'GJ', name: 'Gujarat', hindiName: 'गुजरात' }
];
