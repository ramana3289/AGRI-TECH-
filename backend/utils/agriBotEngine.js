const Product = require('../models/Product');
const Deal = require('../models/Deal');
const LandListing = require('../models/LandListing');

const TOPIC_KB = [
  {
    id: 'greeting',
    patterns: ['hello', 'hi', 'hey', 'namaste', 'good morning', 'good afternoon', 'good evening', 'నమస్కారం', 'హలో', 'హాయ్'],
    exactOnly: true,
    en: 'Namaste! I am AgriBot. Ask me about specific crops (paddy, tomato, chilli, mango, wheat, turmeric, cotton), soil types, fertilizers, drip irrigation, pest care, live AgriTech prices, or farmland for lease.',
    te: 'నమస్కారం! నేను AgriBot. మీరు వరి, టమాటా, మిర్చి, మామిడి, పత్తి, నేల రకాలు, ఎరువులు, డ్రిప్ సేద్యం, తెగుళ్ల నివారణ, మార్కెట్ ధరలు లేదా లీజు భూముల గురించి అడగవచ్చు.',
  },
  {
    id: 'thanks',
    patterns: ['thank', 'thanks', 'helpful', 'great', 'ధన్యవాదాలు', 'థాంక్స్'],
    exactOnly: true,
    en: 'You are very welcome! Let me know anytime if you need crop cultivation tips, live product prices, or farmland lease guidance.',
    te: 'ధన్యవాదాలు! పంటల సాగు, మార్కెట్ ధరలు లేదా భూమి లీజు గురించి ఎప్పుడైనా అడగవచ్చు.',
  },
  {
    id: 'paddy',
    patterns: ['paddy', 'rice', 'basmati', 'sona masoori', 'వరి', 'బియ్యం'],
    en: 'Paddy / Rice Cultivation: Sow in nursery beds during June–July (Kharif) or Nov–Dec (Rabi) using certified seeds (12–15 kg/acre for transplanting). Maintain 2–5 cm standing water during vegetative growth and drain 10 days before harvest at ~20% grain moisture. Apply zinc sulphate if leaves show rust-brown khaira spots.',
    te: 'వరి సాగు సూచనలు: ఎకరాకు 12–15 కిలోల నాణ్యమైన విత్తనాలతో నారుమడి వేయండి. నాటిన తర్వాత కలుపు నియంత్రణకు 2–5 సెం.మీ నీరు ఉంచి, కోతకు 10 రోజుల ముందు నీరు తీసివేయండి. జింక్ లోపం (ఖైరా తెగులు) కనిపిస్తే జింక్ సల్ఫేట్ పిచికారీ చేయాలి.',
  },
  {
    id: 'wheat',
    patterns: ['wheat', 'sharbati', 'atta', 'గోధుమ'],
    en: 'Wheat Cultivation (Rabi): Ideal sowing window is November in well-drained loamy or black cotton soil. Irrigate at critical Crown Root Initiation (20–25 days), tillering, flowering, and grain-filling stages. Seed treatment protects against loose smut.',
    te: 'గోధుమ సాగు (రబీ): నవంబర్ నెల విత్తడానికి ఉత్తమం. విత్తిన 20–25 రోజులకు (వేరు దశ), పిలక దశ, పూత మరియు గింజ పాలుపోసే దశల్లో తప్పనిసరిగా నీరు పెట్టండి.',
  },
  {
    id: 'tomato',
    patterns: ['tomato', 'tomatoes', 'టమాటా', 'టమాటో'],
    en: 'Tomato Guidance: Prefers well-drained sandy loam (pH 6.0–7.0). Transplant 25-day seedlings on raised beds with drip irrigation and staking for higher yield. Watch for early blight or leaf curl transmitted by whiteflies — use yellow sticky traps and neem oil early.',
    te: 'టమాటా సాగు: నీరు నిలవని ఎర్ర లేదా ఒండ్రు నేలలు ఉత్తమం. 25 రోజుల నారును బెడ్లపై డ్రిప్‌తో నాటి ఊతం (స్టేకింగ్) ఇవ్వాలి. తెల్లదోమ (ఆకుముడత) నివారణకు పసుపు జిగురు అట్టలు మరియు వేప నూనె ఉపయోగించండి.',
  },
  {
    id: 'chilli',
    patterns: ['chilli', 'chillies', 'pepper', 'mirchi', 'guntur', 'మిర్చి', 'మిరప'],
    en: 'Chilli Cultivation: Thrives in black cotton or fertile red loam with warm weather. Avoid excess nitrogen which attracts thrips and mites; supplement with potash and calcium during fruiting. Dry harvested pods cleanly on tarpaulins for bright red grade.',
    te: 'మిర్చి సాగు: నల్లరేగడి లేదా సారవంతమైన ఎర్ర నేలలు అనుకూలం. అధిక నత్రజని వేస్తే తామర పురుగు, నల్లి ఉధృతమవుతుంది — కాయ దశలో పొటాష్ మరియు సేంద్రీయ ఎరువులు వాడండి.',
  },
  {
    id: 'cotton',
    patterns: ['cotton', 'kapas', 'పత్తి'],
    en: 'Cotton Farming: Best suited to deep black cotton soil during Kharif. Maintain 90×60 cm spacing, install pheromone traps (4–5/acre) for pink bollworm monitoring, and use drip irrigation to boost boll retention.',
    te: 'పత్తి సాగు: లోతైన నల్లరేగడి నేలల్లో ఖరీఫ్‌లో సాగు చేయాలి. గులాబీ రంగు కాయతొలుచు పురుగు పర్యవేక్షణకు ఎకరాకు 4–5 ఫెరోమోన్ ఎరలు పెట్టండి.',
  },
  {
    id: 'maize',
    patterns: ['maize', 'corn', 'sweet corn', 'మొక్కజొన్న'],
    en: 'Maize / Sweet Corn: Sow on ridges at 60×20 cm spacing for proper aeration and drainage. Monitor whorls carefully for Fall Armyworm during the first 35 days and apply recommended biopesticides early if window-pane leaf damage appears.',
    te: 'మొక్కజొన్న సాగు: నీరు నిలవకుండా బోదెలపై 60×20 సెం.మీ దూరంలో విత్తండి. మొదటి 35 రోజుల్లో కత్తెర పురుగు (Fall Armyworm) గమనించి వెంటనే నివారణ చర్యలు తీసుకోండి.',
  },
  {
    id: 'mango',
    patterns: ['mango', 'mangoes', 'orchard', 'alphonso', 'kesar', 'మామిడి', 'పండ్ల'],
    en: 'Mango & Orchard Care: Prune dead branches post-harvest for sunlight penetration. Stop irrigation 2–3 months before flowering to encourage uniform panicles, and resume drip irrigation at pea-sized fruit set to minimize fruit drop.',
    te: 'మామిడి తోటల యాజమాన్యం: కోత తర్వాత ఎండిన కొమ్మలు కత్తిరించండి. పూతకు 2 నెలల ముందు నీరు ఆపి, పిందె దశలో డ్రిప్ ద్వారా క్రమంగా నీరు ఇస్తే పిందె రాలడం తగ్గుతుంది.',
  },
  {
    id: 'turmeric',
    patterns: ['turmeric', 'ginger', 'spice', 'spices', 'పసుపు', 'అల్లం', 'సుగంధ'],
    en: 'Turmeric & Spices: Plant disease-free mother rhizomes on raised beds with heavy organic mulch (5–6 tonnes/acre) to preserve moisture and control rhizome rot. Harvest after 8–9 months when leaves yellow and dry down.',
    te: 'పసుపు & అల్లం: నీరు నిలవని బెడ్లపై విత్తన కొమ్ములు నాటి సేంద్రీయ మల్చింగ్ వేస్తే తేమ నిలిచి దుంపకుళ్లు తెగులు తగ్గుతుంది.',
  },
  {
    id: 'pulses',
    patterns: ['pulse', 'pulses', 'dal', 'toor', 'moong', 'masoor', 'chickpea', 'chana', 'gram', 'పప్పు', 'కందులు', 'పెసలు', 'శనగ'],
    en: 'Pulses (Toor, Moong, Masoor, Chana): Treat seeds with Rhizobium culture before sowing to fix atmospheric nitrogen naturally. Pulses need light irrigation at branching and pod-filling stages — avoid waterlogging.',
    te: 'పప్పుధాన్యాలు (కందులు, పెసలు, శనగలు): విత్తే ముందు రైజోబియం కల్చర్‌తో విత్తన శుద్ధి చేస్తే నేలలో నత్రజని పెరుగుతుంది. పూత, కాయ దశల్లో తేలికపాటి తడి ఇవ్వాలి.',
  },
  {
    id: 'onion',
    patterns: ['onion', 'onions', 'potato', 'potatoes', 'carrot', 'vegetable', 'vegetables', 'ఉల్లి', 'బంగాళాదుంప', 'కూరగాయ'],
    en: 'Vegetable & Bulb Crops: Onions and carrots need friable, stone-free soil so bulbs/roots expand evenly. Stop irrigation 12–15 days before harvesting onions and cure bulbs in shade for better storage life.',
    te: 'కూరగాయలు & ఉల్లి సాగు: ఉల్లి మరియు క్యారెట్లకు గుల్లగా ఉండే లోమీ నేలలు ఉత్తమం. ఉల్లి కోతకు 12 రోజుల ముందు నీరు ఆపి నీడలో ఆరబెడితే ఎక్కువ కాలం నిల్వ ఉంటాయి.',
  },
  {
    id: 'soil',
    patterns: ['soil', 'ph', 'compost', 'vermicompost', 'loamy', 'black cotton', 'red soil', 'alluvial', 'laterite', 'prepare', 'నేల', 'మట్టి', 'వర్మీకంపోస్ట్'],
    en: 'Soil Preparation & Health: Test soil pH and organic carbon before sowing (ideal pH 6.0–7.5). Mix 4–5 tonnes/acre of FYM or enriched vermicompost during final ploughing. Loamy/alluvial soils suit vegetables & rice; black cotton holds moisture well for cotton, pulses & wheat.',
    te: 'నేల తయారీ & ఆరోగ్యం: విత్తడానికి ముందు నేల pH (6.0–7.5) పరీక్షించండి. దుక్కిలో ఎకరాకు 4–5 టన్నుల పశువుల ఎరువు లేదా వర్మీకంపోస్ట్ కలపండి. నల్లరేగడి నేలలు పప్పుధాన్యాలకు, లోమీ నేలలు కూరగాయలకు ఉత్తమం.',
  },
  {
    id: 'fertilizer',
    patterns: ['fertilizer', 'fertilizers', 'npk', 'urea', 'dap', 'potash', 'nutrient', 'manure', 'neem cake', 'bio', 'ఎరువు', 'ఎరువులు', 'యూరియా', 'పోషకాలు'],
    en: 'Fertilizer Best Practices: Base fertilizer doses on soil test cards. Apply full phosphorus (DAP/SSP) and potash at sowing, split nitrogen (urea) across vegetative & flowering stages, and enrich with neem cake or bio-fertilizers to protect soil microbes.',
    te: 'ఎరువుల యాజమాన్యం: నేల పరీక్ష ఆధారంగా NPK వేయండి. భాస్వరం మరియు పొటాష్ విత్తేటప్పుడు, నత్రజనిని (యూరియా) పంట దశల్లో విడతలుగా వేయండి. వేప పిండి మరియు జీవ ఎరువులు వాడటం వల్ల నేల సారం పెరుగుతుంది.',
  },
  {
    id: 'irrigation',
    patterns: ['irrigate', 'irrigation', 'water', 'drip', 'sprinkler', 'borewell', 'canal', 'mulch', 'moisture', 'నీరు', 'నీటి', 'డ్రిప్', 'బిందు సేద్యం', 'బోరు'],
    en: 'Smart Irrigation: Drip irrigation cuts water usage by 40–60% and supports fertigation directly at the root zone. Water early morning or evening, apply organic straw mulch in summer, and never allow standing water around vegetable collars.',
    te: 'నీటి పారుదల: బిందు సేద్యం (డ్రిప్) ద్వారా 40–60% నీటిని ఆదా చేయవచ్చు మరియు ఎరువులను నేరుగా వేర్లకు అందించవచ్చు. ఉదయం లేదా సాయంత్రం మాత్రమే నీరు పెట్టండి.',
  },
  {
    id: 'disease',
    patterns: ['disease', 'pest', 'pests', 'blight', 'leaf', 'yellow', 'curl', 'spot', 'insect', 'fungus', 'aphid', 'whitefly', 'wilt', 'rot', 'spray', 'తెగులు', 'తెగుళ్లు', 'పురుగు', 'రోగం', 'ఆకు', 'మచ్చ', 'ముడత'],
    en: 'Crop Pest & Disease Care: Inspect leaf undersides weekly, prune and destroy infected leaves early, maintain spacing for airflow, and rotate crops. Use yellow/blue sticky traps and neem oil (1500 ppm) for early sucking pests. For severe fungal/viral symptoms, consult your local Krishi Vigyan Kendra (KVK) before spraying.',
    te: 'పంట తెగుళ్లు & పురుగుల నివారణ: వారానికి ఒకసారి ఆకుల అడుగు భాగాన్ని పరిశీలించండి. సోకిన ఆకులను తొలగించి, ప్రారంభ దశలో వేప నూనె లేదా జిగురు అట్టలు వాడండి. తీవ్రమైన తెగుళ్లకు మీ సమీప KVK లేదా వ్యవసాయ అధికారి సలహా తీసుకోండి.',
  },
  {
    id: 'seasons',
    patterns: ['season', 'seasons', 'kharif', 'rabi', 'zaid', 'monsoon', 'summer', 'winter', 'when to sow', 'కాలం', 'ఖరీఫ్', 'రబీ', 'వేసవి'],
    en: 'Indian Cropping Seasons: Kharif (June–Oct monsoon): paddy, cotton, maize, toor/moong dal, turmeric. Rabi (Oct–March winter): wheat, chickpea, mustard, onion, potato, cauliflower. Zaid (March–June summer): cucumber, fodder, leafy greens.',
    te: 'పంట కాలాలు: ఖరీఫ్ (జూన్–అక్టోబర్): వరి, పత్తి, మొక్కజొన్న, కందులు, పసుపు. రబీ (అక్టోబర్–మార్చి): గోధుమ, శనగలు, ఆవాలు, ఉల్లి, బంగాళాదుంప. వేసవి (మార్చి–జూన్): దోస, పశుగ్రాసం, ఆకుకూరలు.',
  },
  {
    id: 'dairy',
    patterns: ['dairy', 'milk', 'ghee', 'paneer', 'cow', 'goshala', 'fodder', 'napier', 'పాలు', 'నెయ్యి', 'పశుగ్రాసం', 'గోశాల'],
    en: 'Dairy & Goshala Nutrition: Mix fresh green Napier/lucerne fodder with dry roughage and clean drinking water to sustain A2 milk quality. On AgriTech, farmers list fresh A2 milk, Bilona ghee, paneer, and surplus fodder bundles for direct & goshala orders.',
    te: 'పాడి & గోశాల పోషణ: నాణ్యమైన పాల దిగుబడికి పచ్చి గడ్డి (నేపియర్), ఎండు మేత మరియు శుభ్రమైన నీరు అందించాలి. AgriTech లో A2 పాలు, నెయ్యి, పశుగ్రాసం అందుబాటులో ఉన్నాయి.',
  },
  {
    id: 'equipment',
    patterns: ['equipment', 'tractor', 'tool', 'tools', 'kit', 'sprayer', 'machinery', 'యంత్రం', 'పరికరాలు', 'డ్రిప్ కిట్'],
    en: 'Farming Equipment: Drip irrigation kits, sprayers, and farm tools help cut labor costs and improve input efficiency. Browse the Farming Equipment category on AgriTech for bulk & retail offers.',
    te: 'వ్యవసాయ పరికరాలు: డ్రిప్ కిట్లు, స్ప్రేయర్లు మరియు యంత్రాల వల్ల కూలీ ఖర్చు తగ్గుతుంది. AgriTech లోని Farming Equipment విభాగంలో చూడవచ్చు.',
  },
];

function extractSearchTerms(message) {
  const stopWords = new Set([
    'what', 'which', 'where', 'when', 'how', 'show', 'find', 'give', 'tell', 'about', 'want',
    'need', 'buy', 'price', 'cost', 'rate', 'available', 'best', 'good', 'for', 'with', 'from',
    'the', 'and', 'are', 'you', 'can', 'please', 'near', 'any', 'list', 'agri', 'agritech',
    'products', 'product', 'items', 'item', 'land', 'lands', 'lease', 'farmland', 'rent',
    'deals', 'deal', 'offer', 'offers', 'discount', 'in', 'on', 'to', 'of', 'is', 'me',
    'grow', 'growing', 'manage', 'managing', 'crop', 'crops', 'tips', 'guide', 'today',
    'deficiency', 'care', 'plant', 'plants', 'farming', 'farm', 'prepare', 'season',
  ]);
  return String(message || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));
}

async function queryLiveCatalogContext(message) {
  const lower = String(message || '').toLowerCase();
  const wantsDeal = /deal|offer|discount|cheap|save|ఆఫర్|డిస్కౌంట్/.test(lower);
  const wantsLand = /land|lease|acre|rent|farmland|plot|soil|భూమి|లీజు|ఎకర/.test(lower);
  const wantsProduct = /buy|price|cost|rate|shop|order|available|seed|fertilizer|fruit|vegetable|grain|rice|mango|tomato|ghee|milk|paneer|dal|spice|turmeric|chilli|equipment|ధర|కొన|విత్తన|ఎరువు/.test(
    lower
  );

  const terms = extractSearchTerms(message);
  const suggestions = [];
  const contextLines = [];

  if (wantsDeal) {
    const deals = await Deal.find({ isActive: true, expiresAt: { $gt: new Date() } })
      .populate('product', 'name unit categoryName location')
      .sort({ discountPercent: -1 })
      .limit(3);
    for (const d of deals) {
      if (!d.product) continue;
      suggestions.push({
        type: 'deal',
        title: d.title,
        subtitle: `${d.discountPercent}% OFF • ₹${d.offerPrice}/${d.product.unit} (was ₹${d.originalPrice})`,
        path: `/products/${d.product._id}`,
      });
      contextLines.push(
        `Active Deal: ${d.title} (${d.discountPercent}% off, ₹${d.offerPrice}/${d.product.unit})`
      );
    }
  }

  if (wantsLand) {
    const landFilter = { status: 'Available' };
    if (terms.length > 0) {
      const rx = new RegExp(terms.join('|'), 'i');
      const matched = await LandListing.find({
        status: 'Available',
        $or: [{ location: rx }, { title: rx }, { soilType: rx }, { state: rx }, { district: rx }],
      }).limit(3);
      for (const l of matched) {
        suggestions.push({
          type: 'land',
          title: l.title,
          subtitle: `${l.acreage} acres • ${l.soilType} • ₹${l.rentalPrice}/${l.rentalPeriod} • ${l.location}`,
          path: `/land-leasing/${l._id}`,
        });
        contextLines.push(
          `Land: ${l.title} (${l.acreage} acres, ${l.soilType}, ${l.location}, ₹${l.rentalPrice}/${l.rentalPeriod})`
        );
      }
    }
    if (suggestions.filter((s) => s.type === 'land').length === 0) {
      const latestLands = await LandListing.find(landFilter).sort({ createdAt: -1 }).limit(3);
      for (const l of latestLands) {
        suggestions.push({
          type: 'land',
          title: l.title,
          subtitle: `${l.acreage} acres • ₹${l.rentalPrice}/${l.rentalPeriod} • ${l.location}`,
          path: `/land-leasing/${l._id}`,
        });
        contextLines.push(
          `Land: ${l.title} (${l.acreage} acres, ${l.location}, ₹${l.rentalPrice}/${l.rentalPeriod})`
        );
      }
    }
  }

  if (wantsProduct || (terms.length > 0 && !wantsLand)) {
    const rx = terms.length > 0 ? new RegExp(terms.join('|'), 'i') : null;
    const query = { status: 'Available' };
    if (rx) {
      query.$or = [{ name: rx }, { categoryName: rx }, { location: rx }];
    }
    const products = await Product.find(query).sort({ isFeatured: -1, salesCount: -1 }).limit(3);
    for (const p of products) {
      suggestions.push({
        type: 'product',
        title: p.name,
        subtitle: `₹${p.price}/${p.unit} • ${p.quantity} ${p.unit} left • ${p.location}`,
        path: `/products/${p._id}`,
      });
      contextLines.push(
        `Product: ${p.name} (${p.categoryName}, ₹${p.price}/${p.unit}, stock ${p.quantity}, ${p.location})`
      );
    }
  }

  return {
    suggestions: suggestions.slice(0, 4),
    contextSummary: contextLines.join('\n'),
  };
}

function buildSmartLocalReply(message, language, liveData) {
  const lower = String(message || '').toLowerCase().trim();
  const isTelugu = language === 'te';

  // Score every topic by keyword hits
  const scored = TOPIC_KB.map((topic) => {
    let score = 0;
    for (const p of topic.patterns) {
      if (topic.exactOnly) {
        if (lower === p || lower.startsWith(`${p} `) || lower.endsWith(` ${p}`)) score += 2;
      } else if (lower.includes(p)) {
        score += p.length >= 5 ? 3 : 2;
      }
    }
    return { topic, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const nonGreeting = scored.filter(
    (s) => s.topic.id !== 'greeting' && s.topic.id !== 'thanks'
  );
  const chosen = (nonGreeting.length > 0 ? nonGreeting : scored).slice(0, 2);

  const parts = chosen.map((c) => (isTelugu ? c.topic.te : c.topic.en));

  if (liveData.suggestions.length > 0) {
    parts.push(
      isTelugu
        ? `AgriTech లో మీ ప్రశ్నకు సంబంధించిన ${liveData.suggestions.length} ప్రత్యక్ష జాబితాలు క్రింద ఉన్నాయి — వివరాల కోసం వాటిపై క్లిక్ చేయండి.`
        : `I also found ${liveData.suggestions.length} matching live listing(s) on AgriTech below — click any card to view full details or buy/request directly.`
    );
  }

  if (parts.length > 0) {
    return parts.join('\n\n');
  }

  // Fallback with helpful topic map
  return isTelugu
    ? 'మీ ప్రశ్నకు సంబంధించిన అంశాన్ని నేను కనుగొనలేకపోయాను. దయచేసి పంట పేరు (వరి, టమాటా, మిర్చి, మామిడి, పసుపు), నేల, ఎరువులు, డ్రిప్ సేద్యం, మార్కెట్ ధరలు లేదా భూమి లీజు గురించి అడగండి.'
    : 'I can help with specific crops (paddy, wheat, tomato, chilli, cotton, maize, mango, turmeric, pulses), soil health, NPK & organic fertilizers, drip irrigation, pest care, live AgriTech prices, or farmland leases. Try naming a crop, location, or farming topic!';
}

module.exports = {
  queryLiveCatalogContext,
  buildSmartLocalReply,
};
