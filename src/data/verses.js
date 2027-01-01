// Sanskrit verses quoted in the articles. The translations are our own.
//
// Text: GRETIL (input by Michio Yano). In 4.6 the closing "vā" is missing there but is needed by the
// metre, and is present where the Vachaspatyam quotes the verse.
export const ECLIPSE_VERSES = {
    source: {
        en: 'Surya Siddhanta, chapter 4 (Chandragrahana Adhikara, on lunar eclipses)',
        te: 'సూర్య సిద్ధాంతం, 4వ అధ్యాయం (చంద్రగ్రహణాధికారం)',
    },
    url: 'http://gretil.sub.uni-goettingen.de/gretil/1_sanskr/6_sastra/8_jyot/surysidu.htm',
    verses: [
        {
            number: '4.6',
            devanagari: 'भानोर्भार्धे महीच्छाया तत्तुल्येऽर्कसमेऽपि वा ।\nशशाङ्कपाते ग्रहणं कियद्भागाधिकोनके ॥',
            telugu: 'భానోర్భార్ధే మహీచ్ఛాయా తత్తుల్యేఽర్కసమేఽపి వా ।\nశశాంకపాతే గ్రహణం కియద్భాగాధికోనకే ॥',
            roman: "bhānor bhārdhe mahīcchāyā tattulye 'rkasame 'pi vā |\nśaśāṅkapāte grahaṇaṃ kiyadbhāgādhikonake ||",
            meaning: {
                en: "Earth's shadow lies half the zodiac away from the Sun. When the Moon's node is at the place of the shadow, or of the Sun, or a few degrees more or less, there is an eclipse.",
                te: 'భూమి నీడ సూర్యుని నుండి అర్ధ రాశిచక్రం (ఆరు రాశులు) దూరంలో ఉంటుంది. చంద్రుని పాతం ఆ నీడ ఉన్న చోట గానీ, సూర్యుడు ఉన్న చోట గానీ, కొన్ని భాగలు (డిగ్రీలు) అటూ ఇటూగా గానీ ఉంటే గ్రహణం వస్తుంది.',
            },
        },
        {
            number: '4.9',
            devanagari: 'छादको भास्करस्येन्दुरधःस्थो घनवद्भवेत् ।\nभूच्छायां प्राङ्मुखश्चन्द्रो विशत्यस्य भवेदसौ ॥',
            telugu: 'ఛాదకో భాస్కరస్యేందురధఃస్థో ఘనవద్భవేత్ ।\nభూచ్ఛాయాం ప్రాఙ్ముఖశ్చంద్రో విశత్యస్య భవేదసౌ ॥',
            roman: 'chādako bhāskarasyendur adhaḥstho ghanavad bhavet |\nbhūcchāyāṃ prāṅmukhaś candro viśaty asya bhaved asau ||',
            meaning: {
                en: "The Moon, standing below the Sun like a cloud, covers it. The Moon, moving east, enters Earth's shadow, and the shadow covers the Moon.",
                te: 'సూర్యుని కింద ఉన్న చంద్రుడు మేఘంలా సూర్యుని కప్పుతాడు. తూర్పుకు కదిలే చంద్రుడు భూమి నీడలోకి ప్రవేశిస్తాడు; అప్పుడు ఆ నీడ చంద్రుని కప్పుతుంది.',
            },
        },
    ],
};

// The hymn to the nine grahas, as given by Vignanam, in the spelling used for the other verses. Where Vignanam notes
// a second reading, this is its first one.
export const NAVAGRAHA_STOTRAM = {
    source: { en: 'Navagraha Stotram', te: 'నవగ్రహ స్తోత్రం' },
    url: 'https://vignanam.org/english/nava-graha-stotram.html',
    linkText: 'vignanam.org',
    verses: [
        {
            heading: { en: 'Opening verse', te: 'ధ్యాన శ్లోకం' },
            devanagari: 'आदित्याय च सोमाय मङ्गलाय बुधाय च ।\nगुरुशुक्रशनिभ्यश्च राहवे केतवे नमः ॥',
            telugu: 'ఆదిత్యాయ చ సోమాయ మంగళాయ బుధాయ చ ।\nగురుశుక్రశనిభ్యశ్చ రాహవే కేతవే నమః ॥',
            roman: 'ādityāya ca somāya maṅgalāya budhāya ca |\nguruśukraśanibhyaś ca rāhave ketave namaḥ ||',
            meaning: {
                en: 'Salutations to the Sun, the Moon, Mars and Mercury, to Jupiter, Venus and Saturn, to Rahu and to Ketu.',
                te: 'సూర్యునికి, చంద్రునికి, మంగళునికి, బుధునికి, గురు, శుక్ర, శనులకు, రాహువుకు, కేతువుకు నమస్కారం.',
            },
        },
        {
            number: '1',
            target: 'SUN',
            devanagari: 'जपाकुसुमसङ्काशं काश्यपेयं महाद्युतिम् ।\nतमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम् ॥',
            telugu: 'జపాకుసుమసంకాశం కాశ్యపేయం మహాద్యుతిమ్ ।\nతమోఽరిం సర్వపాపఘ్నం ప్రణతోఽస్మి దివాకరమ్ ॥',
            roman: 'japākusumasaṅkāśaṃ kāśyapeyaṃ mahādyutim |\ntamo \'riṃ sarvapāpaghnaṃ praṇato \'smi divākaram ||',
            meaning: {
                en: 'I bow to the maker of day, red as a hibiscus flower, son of Kashyapa, of great brilliance, the enemy of darkness, who destroys all sins.',
                te: 'మందార పువ్వులా ఎర్రనివాడు, కశ్యపుని కుమారుడు, గొప్ప కాంతి కలవాడు, చీకటికి శత్రువు, అన్ని పాపాలను పోగొట్టేవాడు అయిన దివాకరునికి (పగటిని కలిగించేవానికి) నమస్కరిస్తున్నాను.',
            },
        },
        {
            number: '2',
            target: 'MOON',
            devanagari: 'दधिशङ्खतुषाराभं क्षीरार्णवसमुद्भवम् ।\nनमामि शशिनं सोमं शम्भोर्मकुटभूषणम् ॥',
            telugu: 'దధిశంఖతుషారాభం క్షీరార్ణవసముద్భవమ్ ।\nనమామి శశినం సోమం శంభోర్మకుటభూషణమ్ ॥',
            roman: 'dadhiśaṅkhatuṣārābhaṃ kṣīrārṇavasamudbhavam |\nnamāmi śaśinaṃ somaṃ śambhor makuṭabhūṣaṇam ||',
            meaning: {
                en: 'I bow to Soma, white as curd, conch and frost, born from the ocean of milk, marked with a hare, the ornament on Shiva\'s crown.',
                te: 'పెరుగు, శంఖం, మంచులా తెల్లనివాడు, పాలసముద్రం నుండి పుట్టినవాడు, కుందేలు గుర్తు కలవాడు, శివుని కిరీటానికి అలంకారం అయిన సోమునికి నమస్కరిస్తున్నాను.',
            },
        },
        {
            number: '3',
            target: 'PLANET_4',
            devanagari: 'धरणीगर्भसम्भूतं विद्युत्कान्तिसमप्रभम् ।\nकुमारं शक्तिहस्तं तं कुजं प्रणमाम्यहम् ॥',
            telugu: 'ధరణీగర్భసంభూతం విద్యుత్కాంతిసమప్రభమ్ ।\nకుమారం శక్తిహస్తం తం కుజం ప్రణమామ్యహమ్ ॥',
            roman: 'dharaṇīgarbhasambhūtaṃ vidyutkāntisamaprabham |\nkumāraṃ śaktihastaṃ taṃ kujaṃ praṇamāmy aham ||',
            meaning: {
                en: 'I bow to Kuja (Mars), whose name means “Earth-born”: born from the womb of the Earth, bright as lightning, a youth with a spear in his hand.',
                te: 'భూమి గర్భం నుండి పుట్టినవాడు, మెరుపులాంటి కాంతి కలవాడు, శక్తి ఆయుధాన్ని చేత పట్టిన యువకుడు అయిన కుజునికి (“భూమి నుండి పుట్టినవాడు”) నమస్కరిస్తున్నాను.',
            },
        },
        {
            number: '4',
            target: 'PLANET_2',
            devanagari: 'प्रियङ्गुकलिकाश्यामं रूपेणाप्रतिमं बुधम् ।\nसौम्यं सौम्यगुणोपेतं तं बुधं प्रणमाम्यहम् ॥',
            telugu: 'ప్రియంగుకలికాశ్యామం రూపేణాప్రతిమం బుధమ్ ।\nసౌమ్యం సౌమ్యగుణోపేతం తం బుధం ప్రణమామ్యహమ్ ॥',
            roman: 'priyaṅgukalikāśyāmaṃ rūpeṇāpratimaṃ budham |\nsaumyaṃ saumyaguṇopetaṃ taṃ budhaṃ praṇamāmy aham ||',
            meaning: {
                en: 'I bow to Budha, dark as a priyangu bud, unequalled in beauty, wise, gentle and with gentle qualities. Saumya, “gentle”, also means “son of Soma”, the Moon.',
                te: 'ప్రియంగు మొగ్గలా శ్యామ వర్ణం కలవాడు, సాటిలేని రూపం కలవాడు, జ్ఞాని, సౌమ్యుడు, సౌమ్య గుణాలు కలవాడు అయిన బుధునికి నమస్కరిస్తున్నాను. “సౌమ్య” అంటే “సోముని (చంద్రుని) కుమారుడు” అని కూడా అర్థం.',
            },
        },
        {
            number: '5',
            target: 'PLANET_5',
            devanagari: 'देवानां च ऋषीणां च गुरुं काञ्चनसन्निभम् ।\nबुद्धिमन्तं त्रिलोकेशं तं नमामि बृहस्पतिम् ॥',
            telugu: 'దేవానాం చ ఋషీణాం చ గురుం కాంచనసన్నిభమ్ ।\nబుద్ధిమంతం త్రిలోకేశం తం నమామి బృహస్పతిమ్ ॥',
            roman: 'devānāṃ ca ṛṣīṇāṃ ca guruṃ kāñcanasannibham |\nbuddhimantaṃ trilokeśaṃ taṃ namāmi bṛhaspatim ||',
            meaning: {
                en: 'I bow to Brihaspati, teacher of the gods and the sages, golden in colour, wise, lord of the three worlds.',
                te: 'దేవతలకు, ఋషులకు గురువు, బంగారు రంగు కలవాడు, బుద్ధిమంతుడు, మూడు లోకాలకు ప్రభువు అయిన బృహస్పతికి నమస్కరిస్తున్నాను.',
            },
        },
        {
            number: '6',
            target: 'PLANET_3',
            devanagari: 'हिमकुन्दमृणालाभं दैत्यानां परमं गुरुम् ।\nसर्वशास्त्रप्रवक्तारं भार्गवं प्रणमाम्यहम् ॥',
            telugu: 'హిమకుందమృణాళాభం దైత్యానాం పరమం గురుమ్ ।\nసర్వశాస్త్రప్రవక్తారం భార్గవం ప్రణమామ్యహమ్ ॥',
            roman: 'himakundamṛṇālābhaṃ daityānāṃ paramaṃ gurum |\nsarvaśāstrapravaktāraṃ bhārgavaṃ praṇamāmy aham ||',
            meaning: {
                en: 'I bow to the descendant of Bhrigu (Shukra), white as snow, jasmine and lotus fibre, the supreme teacher of the Daityas, who expounds all the sciences.',
                te: 'మంచు, మల్లె, తామర తూడులా తెల్లనివాడు, దైత్యులకు పరమ గురువు, అన్ని శాస్త్రాలను బోధించేవాడు అయిన భార్గవునికి (భృగు వంశజుడైన శుక్రునికి) నమస్కరిస్తున్నాను.',
            },
        },
        {
            number: '7',
            target: 'PLANET_6',
            devanagari: 'नीलाञ्जनसमाभासं रविपुत्रं यमाग्रजम् ।\nछायामार्तण्डसम्भूतं तं नमामि शनैश्चरम् ॥',
            telugu: 'నీలాంజనసమాభాసం రవిపుత్రం యమాగ్రజమ్ ।\nఛాయామార్తాండసంభూతం తం నమామి శనైశ్చరమ్ ॥',
            roman: 'nīlāñjanasamābhāsaṃ raviputraṃ yamāgrajam |\nchāyāmārtaṇḍasambhūtaṃ taṃ namāmi śanaiścaram ||',
            meaning: {
                en: 'I bow to Shanaishchara, the slow mover, dark blue as collyrium, son of the Sun, elder brother of Yama, born of Chhaya (Shadow) and the Sun.',
                te: 'నల్లని కాటుకలాంటి కాంతి కలవాడు, సూర్యుని కుమారుడు, యముని అన్న, ఛాయకు, సూర్యునికి పుట్టినవాడు అయిన శనైశ్చరునికి (నెమ్మదిగా కదిలేవానికి) నమస్కరిస్తున్నాను.',
            },
        },
        {
            number: '8',
            target: 'RAHU',
            devanagari: 'अर्धकायं महावीरं चन्द्रादित्यविमर्दनम् ।\nसिंहिकागर्भसम्भूतं तं राहुं प्रणमाम्यहम् ॥',
            telugu: 'అర్ధకాయం మహావీరం చంద్రాదిత్యవిమర్దనమ్ ।\nసింహికాగర్భసంభూతం తం రాహుం ప్రణమామ్యహమ్ ॥',
            roman: 'ardhakāyaṃ mahāvīraṃ candrādityavimardanam |\nsiṃhikāgarbhasambhūtaṃ taṃ rāhuṃ praṇamāmy aham ||',
            meaning: {
                en: 'I bow to Rahu, half-bodied, the great hero who torments the Moon and the Sun, born from the womb of Simhika. This refers to eclipses.',
                te: 'సగం శరీరం కలవాడు, మహావీరుడు, చంద్రుని, సూర్యుని పీడించేవాడు, సింహిక గర్భం నుండి పుట్టినవాడు అయిన రాహువుకు నమస్కరిస్తున్నాను. ఇది గ్రహణాలను సూచిస్తుంది.',
            },
        },
        {
            number: '9',
            target: 'KETU',
            devanagari: 'पलाशपुष्पसङ्काशं तारकाग्रहमस्तकम् ।\nरौद्रं रौद्रात्मकं घोरं तं केतुं प्रणमाम्यहम् ॥',
            telugu: 'పలాశపుష్పసంకాశం తారకాగ్రహమస్తకమ్ ।\nరౌద్రం రౌద్రాత్మకం ఘోరం తం కేతుం ప్రణమామ్యహమ్ ॥',
            roman: 'palāśapuṣpasaṅkāśaṃ tārakāgrahamastakam |\nraudraṃ raudrātmakaṃ ghoraṃ taṃ ketuṃ praṇamāmy aham ||',
            meaning: {
                en: 'I bow to Ketu, red as a palasha flower, at the head of the stars and grahas, fierce, of fierce nature and terrible.',
                te: 'మోదుగ పువ్వులా ఎర్రనివాడు, తారలకు, గ్రహాలకు శిరస్సు వంటివాడు, రౌద్రుడు, రౌద్ర స్వభావం కలవాడు, భయంకరుడు అయిన కేతువుకు నమస్కరిస్తున్నాను.',
            },
        },
        {
            heading: { en: 'Benefits of reciting it', te: 'ఫలశ్రుతి' },
            number: '10',
            devanagari: 'इति व्यासमुखोद्गीतं यः पठेत्सुसमाहितः ।\nदिवा वा यदि वा रात्रौ विघ्नशान्तिर्भविष्यति ॥',
            telugu: 'ఇతి వ్యాసముఖోద్గీతం యః పఠేత్సుసమాహితః ।\nదివా వా యది వా రాత్రౌ విఘ్నశాంతిర్భవిష్యతి ॥',
            roman: 'iti vyāsamukhodgītaṃ yaḥ paṭhet susamāhitaḥ |\ndivā vā yadi vā rātrau vighnaśāntir bhaviṣyati ||',
            meaning: {
                en: 'For one who recites with a calm mind this hymn, sung from the mouth of Vyasa, by day or by night, obstacles will be quieted.',
                te: 'వ్యాసుని నోట వెలువడిన ఈ స్తోత్రాన్ని పగలు గానీ రాత్రి గానీ ఏకాగ్రతతో చదివేవారికి విఘ్నాలు శాంతిస్తాయి.',
            },
        },
        {
            number: '11',
            devanagari: 'नरनारीनृपाणां च भवेद्दुःस्वप्ननाशनम् ।\nऐश्वर्यमतुलं तेषामारोग्यं पुष्टिवर्धनम् ॥',
            telugu: 'నరనారీనృపాణాం చ భవేద్దుఃస్వప్ననాశనమ్ ।\nఐశ్వర్యమతులం తేషామారోగ్యం పుష్టివర్ధనమ్ ॥',
            roman: 'naranārīnṛpāṇāṃ ca bhaved duḥsvapnanāśanam |\naiśvaryam atulaṃ teṣām ārogyaṃ puṣṭivardhanam ||',
            meaning: {
                en: 'For men, women and kings, bad dreams are destroyed. They gain matchless prosperity, health and growing strength.',
                te: 'పురుషులకు, స్త్రీలకు, రాజులకు చెడ్డ కలలు తొలగిపోతాయి. వారికి సాటిలేని ఐశ్వర్యం, ఆరోగ్యం, పుష్టి కలుగుతాయి.',
            },
        },
        {
            number: '12',
            devanagari: 'ग्रहनक्षत्रजाः पीडास्तस्कराग्निसमुद्भवाः ।\nताः सर्वाः प्रशमं यान्ति व्यासो ब्रूते न संशयः ॥',
            telugu: 'గ్రహనక్షత్రజాః పీడాస్తస్కరాగ్నిసముద్భవాః ।\nతాః సర్వాః ప్రశమం యాంతి వ్యాసో బ్రూతే న సంశయః ॥',
            roman: 'grahanakṣatrajāḥ pīḍās taskarāgnisamudbhavāḥ |\ntāḥ sarvāḥ praśamaṃ yānti vyāso brūte na saṃśayaḥ ||',
            meaning: {
                en: 'Troubles that come from grahas and nakshatras, from thieves and from fire are all calmed. Vyasa says so; there is no doubt.',
                te: 'గ్రహాలు, నక్షత్రాల వల్ల, దొంగల వల్ల, అగ్ని వల్ల కలిగే బాధలన్నీ శాంతిస్తాయి. ఇది వ్యాసుని మాట; సందేహం లేదు.',
            },
        },
    ],
};
