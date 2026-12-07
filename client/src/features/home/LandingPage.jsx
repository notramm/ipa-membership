import { Link } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import { ORG_CONFIG } from '@ipa/shared';
import { useLanguage } from '../../context/LanguageContext.jsx';

function PortraitPlaceholderIcon({ size = 40 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ opacity: 0.55 }}
      aria-hidden="true"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

const CORE_MEMBERS = [
  'Dharmendra Pal',
  'English Khan',
  'Arvind Joshi',
  'Vivek More',
  'Jitesh Vora',
  'Mehboob Qureshi'
];

export default function LandingPage() {
  const { t } = useLanguage();

  const officeBearers = [
    {
      key: 'secretary',
      name: 'Ghanshyam Ambokar',
      role: t('designationSecretary'),
      photo: '/team/secretary.jpeg'
    },
    {
      key: 'treasurer',
      name: 'Seshmani Yadav',
      role: t('designationTreasurer'),
      photo: '/team/treasurer.jpeg'
    }
  ];

  return (
    <div className="page">
      <SiteHeader showMenu />

      {/* Top CTA Banner redirecting to /apply */}
      <section className="landing-section">
        <div className="landing-cta-box">
          <h1 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '0.45rem' }}>
            {t('landingHeroTitle')}
          </h1>
          <p className="text-muted" style={{ maxWidth: '560px', margin: '0 auto 1.15rem', lineHeight: 1.55 }}>
            {t('landingHeroDesc')}
          </p>
          <Link
            to="/apply"
            className="btn btn--primary"
            data-testid="landing-apply-btn"
            style={{ fontSize: '0.96rem', padding: '0.7rem 1.65rem' }}
          >
            {t('landingApplyCta')}
          </Link>
        </div>
      </section>

      {/* Leadership Team: President + 2 Office Bearers */}
      <section className="landing-section" aria-labelledby="leadership-heading">
        <h2 id="leadership-heading" className="form-section__title" style={{ justifyContent: 'center' }}>
          {t('leadershipHeading')}
        </h2>
        <p
          style={{
            textAlign: 'center',
            fontWeight: 600,
            color: 'var(--secondary)',
            fontSize: '0.92rem',
            marginBottom: '0.4rem'
          }}
        >
          {t('leadershipOrgSubtitle')}
        </p>
        <p
          className="text-muted"
          style={{
            textAlign: 'center',
            maxWidth: '640px',
            margin: '0 auto 0.5rem',
            fontSize: '0.88rem',
            lineHeight: 1.55
          }}
        >
          {t('leadershipIntro')}
        </p>

        {/* President */}
        <div className="landing-president-card" data-testid="president-section">
          <div className="landing-photo-frame landing-photo-frame--president">
            <img src="/team/president.jpeg" alt="Prabhakar Dashrath Giri — President" />
          </div>
          <div style={{ fontSize: '1.12rem', fontWeight: 700, color: 'var(--text)', marginTop: '0.85rem' }}>
            Prabhakar Dashrath Giri
          </div>
          <div
            style={{
              fontSize: '0.88rem',
              fontWeight: 600,
              color: 'var(--secondary)',
              marginTop: '0.15rem',
              textTransform: 'uppercase',
              letterSpacing: '0.06em'
            }}
          >
            {t('designationPresident')}
          </div>
        </div>

        {/* 2 Office Bearers: Secretary & Treasurer */}
        <div className="landing-office-bearers-grid" data-testid="office-bearers-grid">
          {officeBearers.map(member => (
            <div key={member.key} className="landing-member-card">
              <div className="landing-photo-frame landing-photo-frame--office-bearer">
                <img src={member.photo} alt={`${member.name} — ${member.role}`} />
              </div>
              <div style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text)', marginTop: '0.7rem', lineHeight: 1.25 }}>
                {member.name}
              </div>
              <div
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--secondary)',
                  marginTop: '0.2rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}
              >
                {member.role}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Team Members (6 Members) */}
      <section className="landing-section" aria-labelledby="members-heading">
        <h2 id="members-heading" className="form-section__title" style={{ justifyContent: 'center' }}>
          {t('membersHeading')}
        </h2>

        <div className="landing-members-grid" data-testid="members-grid">
          {CORE_MEMBERS.map(name => (
            <div key={name} className="landing-member-card">
              <div className="landing-photo-frame landing-photo-frame--member">
                <PortraitPlaceholderIcon size={32} />
                <span style={{ fontSize: '0.62rem', marginTop: '0.2rem', fontWeight: 500, padding: '0 0.25rem' }}>
                  {t('memberPhotoPlaceholder')}
                </span>
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text)', marginTop: '0.65rem', lineHeight: 1.25 }}>
                {name}
              </div>
              <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                {t('designationCoreMember')}
              </div>
            </div>
          ))}
        </div>

        {/* Leadership Team Roster & Vision Summary */}
        <div className="landing-leadership-summary" data-testid="leadership-team-details">
          <div style={{ fontWeight: 700, color: 'var(--secondary)', fontSize: '0.96rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
            OUR LEADERSHIP TEAM
          </div>
          <div style={{ fontWeight: 600, color: 'var(--text)', marginTop: '0.15rem' }}>
            Indian Press Association – Mira Bhayandar
          </div>
          <p style={{ marginTop: '0.45rem' }}>
            A strong organization is built on dedicated leadership, teamwork and a shared vision. Our leadership team is committed to strengthening the association, promoting journalistic unity and working for the welfare, dignity and professional growth of journalists.
          </p>

          <div className="landing-leadership-lists">
            <div>
              <strong>{t('officeBearersHeading')}</strong>
              <ul>
                <li><strong>President:</strong> Prabhakar Giri</li>
                <li><strong>Secretary:</strong> Ghanshyam Ambokar</li>
                <li><strong>Treasurer:</strong> Seshmani Yadav</li>
              </ul>
            </div>
            <div>
              <strong>Core Team Members</strong>
              <ul>
                {CORE_MEMBERS.map(name => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>
          </div>

          <p>{t('leadershipClosingText')}</p>
          <div className="landing-motto">{t('leadershipMotto')}</div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about-us" className="landing-section" style={{ marginTop: '0.5rem', paddingBottom: '1.75rem' }} aria-labelledby="about-heading">
        <h2 id="about-heading" className="form-section__title">
          {t('aboutUsHeading')} — Indian Press Association – Mira Bhayandar
        </h2>

        <div className="about-us-card">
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
            <h3>हमारा उद्देश्य (Our Mission)</h3>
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
            <h3>नए पत्रकार हमारे साथ क्यों जुड़ें?</h3>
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
            <h3>हमारी सोच – मजबूत संगठन, सशक्त पत्रकारिता</h3>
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
            <h3>आइए, हमारे साथ जुड़ें!</h3>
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

          <div style={{ marginTop: '1rem' }}>
            <Link to="/apply" className="btn btn--primary" style={{ fontSize: '0.88rem' }}>
              {t('landingApplyCta')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
