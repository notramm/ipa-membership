import { Link } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import { ORG_CONFIG } from '@ipa/shared';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function AboutUsPage() {
  const { t } = useLanguage();

  return (
    <div className="page">
      <SiteHeader showMenu />

      <section id="about-us" className="landing-section" style={{ paddingBottom: '1.75rem' }} aria-labelledby="about-heading">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
          <Link to="/" className="btn btn--outline" style={{ fontSize: '0.82rem' }}>
            {t('backToHome')}
          </Link>
        </div>

        <h1 id="about-heading" className="form-section__title" style={{ fontSize: '1.25rem' }}>
          {t('aboutUsHeading')} — Indian Press Association – Mira Bhayandar
        </h1>

        <div className="about-us-card" data-testid="about-us-page-content">
          <div className="about-us-tagline">
            पत्रकारों की एकजुटता, सम्मान और अधिकारों की मजबूत आवाज़
          </div>

          <p style={{ fontWeight: 600, marginBottom: '0.55rem' }}>
            Indian Press Association (Mira Bhayandar) में आपका स्वागत है।
          </p>
          <p style={{ marginBottom: '0.55rem' }}>
            Indian Press Association, Mira Bhayandar पत्रकारों का एक ऐसा साझा मंच बनाने के उद्देश्य से कार्यरत है, जहां पत्रकारिता से जुड़े लोगों को एकजुट किया जा सके, उनके अधिकारों और सम्मान की रक्षा की जा सके और पत्रकारिता के क्षेत्र में सकारात्मक बदलाव लाने के लिए सामूहिक प्रयास किए जा सकें।
          </p>
          <p style={{ marginBottom: '0.55rem' }}>
            हमारा मानना है कि एक मजबूत लोकतंत्र के लिए स्वतंत्र, निष्पक्ष और जिम्मेदार पत्रकारिता बेहद जरूरी है। पत्रकार समाज और प्रशासन के बीच एक महत्वपूर्ण कड़ी होते हैं। वे जनता की समस्याओं को सामने लाते हैं, जनहित के मुद्दों को आवाज देते हैं और लोकतांत्रिक व्यवस्था को मजबूत बनाने में अपनी महत्वपूर्ण भूमिका निभाते हैं।
          </p>
          <p>
            इसी सोच के साथ हमारा एसोसिएशन पत्रकारों को एक साझा मंच प्रदान करने के लिए प्रतिबद्ध है।
          </p>

          <div className="about-us-block">
            <h2>हमारा उद्देश्य (Our Mission)</h2>
            <p>
              हमारा मुख्य उद्देश्य मीरा-भाईंदर और आसपास के क्षेत्रों में कार्यरत पत्रकारों को एकजुट करना और उनके व्यावसायिक, सामाजिक एवं संस्थागत हितों को मजबूत बनाना है।
            </p>
            <p>हम निम्नलिखित उद्देश्यों के लिए कार्य करना चाहते हैं:</p>
            <ul>
              <li><strong>पत्रकारों की एकता:</strong> सभी मीडिया संस्थानों, समाचार पत्रों, न्यूज चैनलों और डिजिटल मीडिया से जुड़े पत्रकारों को एक मंच पर लाना।</li>
              <li><strong>पत्रकारों के अधिकार और सम्मान:</strong> पत्रकारों के अधिकारों, स्वतंत्रता, सुरक्षा और सम्मान से जुड़े मुद्दों को उचित मंच पर उठाना।</li>
              <li><strong>नए पत्रकारों को अवसर:</strong> पत्रकारिता के क्षेत्र में नए कदम रखने वाले युवाओं और नवोदित पत्रकारों को मार्गदर्शन, सहयोग और अनुभव साझा करने का अवसर देना।</li>
              <li><strong>प्रशासन के साथ समन्वय:</strong> पत्रकारों और सरकारी प्रशासन के बीच सकारात्मक संवाद और बेहतर समन्वय स्थापित करना।</li>
              <li><strong>प्रशिक्षण और विकास:</strong> पत्रकारिता से जुड़े प्रशिक्षण, कार्यशालाओं, चर्चाओं और जागरूकता कार्यक्रमों को प्रोत्साहित करना।</li>
              <li><strong>सामाजिक जिम्मेदारी:</strong> जनहित, पारदर्शिता, सामाजिक न्याय और लोकतांत्रिक मूल्यों को बढ़ावा देना।</li>
              <li><strong>एक-दूसरे का सहयोग:</strong> पत्रकारिता के दौरान आने वाली चुनौतियों में सदस्यों के बीच सहयोग और एकजुटता की भावना विकसित करना।</li>
            </ul>
          </div>

          <div className="about-us-block">
            <h2>नए पत्रकार हमारे साथ क्यों जुड़ें?</h2>
            <p>
              यदि आप पत्रकारिता के क्षेत्र में नए हैं, किसी न्यूज चैनल, समाचार पत्र, डिजिटल मीडिया प्लेटफॉर्म या स्वतंत्र पत्रकार के रूप में काम कर रहे हैं, तो Indian Press Association (Mira Bhayandar) आपके लिए एक उपयोगी साझा मंच बन सकता है।
            </p>
            <p>हम मानते हैं कि पत्रकारिता में अनुभव महत्वपूर्ण है, लेकिन नए विचार और युवा ऊर्जा भी उतनी ही आवश्यक हैं।</p>
            <p>हमारे साथ जुड़कर आपको:</p>
            <ol>
              <li>अनुभवी पत्रकारों के साथ संवाद और विचारों का आदान-प्रदान करने का अवसर मिलेगा।</li>
              <li>पत्रकारिता से जुड़ी चुनौतियों और व्यावसायिक मुद्दों पर सामूहिक चर्चा का मंच मिलेगा।</li>
              <li>पत्रकारिता के क्षेत्र में अपनी पहचान और नेटवर्क विकसित करने में सहयोग मिलेगा।</li>
              <li>मीडिया से संबंधित बैठकों, कार्यक्रमों और गतिविधियों में भाग लेने का अवसर मिलेगा।</li>
              <li>पत्रकारों की एकता, सम्मान और अधिकारों के लिए सामूहिक प्रयासों का हिस्सा बनने का अवसर मिलेगा।</li>
              <li>नए पत्रकारों को सीखने, आगे बढ़ने और अपनी क्षमताओं को विकसित करने के लिए प्रोत्साहन मिलेगा।</li>
            </ol>
            <p style={{ fontWeight: 600 }}>
              हमारा उद्देश्य केवल सदस्य संख्या बढ़ाना नहीं, बल्कि एक मजबूत, सक्रिय, जिम्मेदार और एकजुट पत्रकार संगठन का निर्माण करना है।
            </p>
          </div>

          <div className="about-us-block">
            <h2>हमारी सोच – मजबूत संगठन, सशक्त पत्रकारिता</h2>
            <p>हमारा विश्वास है कि जब पत्रकार एकजुट होते हैं, तो उनकी सामूहिक आवाज और अधिक प्रभावशाली बनती है।</p>
            <p>
              किसी भी पत्रकार की व्यक्तिगत समस्या को केवल उसकी समस्या न मानकर, संगठन के स्तर पर समझना और उचित तरीके से उसका समाधान तलाशना हमारी सामूहिक जिम्मेदारी होनी चाहिए।
            </p>
            <p>
              हम किसी भी मीडिया संस्थान या पत्रकार के बीच भेदभाव किए बिना, आपसी सम्मान, सहयोग और पत्रकारिता के मूल्यों को प्राथमिकता देने में विश्वास रखते हैं।
            </p>
            <p style={{ fontWeight: 600 }}>
              हम निष्पक्षता, सत्यनिष्ठा, जिम्मेदारी और जनहित को पत्रकारिता की बुनियाद मानते हैं।
            </p>
          </div>

          <div className="about-us-block">
            <h2>आइए, हमारे साथ जुड़ें!</h2>
            <p>
              यदि आप पत्रकार हैं और पत्रकारिता की गरिमा, स्वतंत्रता, सम्मान और एकता में विश्वास रखते हैं, तो Indian Press Association (Mira Bhayandar) से जुड़कर इस सामूहिक प्रयास का हिस्सा बनें।
            </p>
            <p>
              चाहे आप अनुभवी पत्रकार हों या पत्रकारिता के क्षेत्र में अपना सफर शुरू कर रहे हों, आपका योगदान हमारे संगठन को मजबूत बनाने में महत्वपूर्ण हो सकता है।
            </p>
            <p style={{ fontWeight: 700, color: 'var(--secondary)' }}>
              एक सदस्य, एक आवाज़ नहीं; एकजुट पत्रकार, एक मजबूत संगठन!
            </p>
            <p>
              आइए, मिलकर पत्रकारों के सम्मान, अधिकारों और बेहतर भविष्य के लिए एक सशक्त मंच का निर्माण करें।
            </p>
          </div>

          <div className="about-us-banner">
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 700, letterSpacing: '0.03em' }}>
              INDIAN PRESS ASSOCIATION
            </div>
            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#dfd59b', letterSpacing: '0.08em', marginTop: '0.15rem' }}>
              MIRA BHAYANDAR
            </div>
            <div style={{ fontSize: '0.85rem', marginTop: '0.45rem', color: '#f3f1e8' }}>
              एकता • सम्मान • सुरक्षा • सहयोग • जिम्मेदार पत्रकारिता
            </div>
            <div style={{ fontSize: '0.84rem', marginTop: '0.35rem', fontWeight: 600 }}>
              आज ही सदस्य बनें और पत्रकारों की एकजुटता को मजबूत करने में अपना योगदान दें।
            </div>
          </div>

          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'grid', gap: '0.3rem', marginTop: '1rem' }}>
            <div><strong>{t('aboutHeadOffice')}:</strong> {ORG_CONFIG.contact.headOffice}</div>
            <div><strong>{t('aboutBranchOffice')}:</strong> {ORG_CONFIG.contact.branchOffice}</div>
            <div><strong>{t('aboutContact')}:</strong> {ORG_CONFIG.contact.mobile} | {ORG_CONFIG.contact.email}</div>
          </div>

          <div style={{ marginTop: '1.1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/apply" className="btn btn--primary" style={{ fontSize: '0.88rem' }}>
              {t('landingApplyCta')}
            </Link>
            <Link to="/" className="btn btn--outline" style={{ fontSize: '0.88rem' }}>
              {t('backToHome')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
