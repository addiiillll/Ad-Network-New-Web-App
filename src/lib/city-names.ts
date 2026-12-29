/**
 * Our City table holds districts for India (from the pincode file), so many
 * cities sit under another name: Noida is "Gautam Buddha Nagar", Kochi is
 * "Ernakulam". This maps the everyday name to the row name, per state.
 *
 * Used both ways: to place a visitor, and to show the everyday name in pickers.
 */
const CITY_ROWS: Record<string, Record<string, string[]>> = {
  "IN-AP": {
    Visakhapatnam: ["Visakhapatanam"],
    Vijayawada: ["Krishna"],
    Nellore: ["Spsr Nellore"],
    Kadapa: ["Y.s.r."],
    Tirupati: ["Chittoor"],
    Rajahmundry: ["East Godavari"],
    Kakinada: ["East Godavari"],
    Eluru: ["West Godavari"],
  },
  "IN-AS": { Guwahati: ["Kamrup Metro"], Silchar: ["Cachar"], Tezpur: ["Sonitpur"] },
  "IN-CG": { Bhilai: ["Durg"], Ambikapur: ["Surguja"], Jagdalpur: ["Bastar"] },
  "IN-DL": { Delhi: ["New Delhi"] },
  "IN-GA": { Panaji: ["North Goa"], Mapusa: ["North Goa"], Margao: ["South Goa"], "Vasco da Gama": ["South Goa"] },
  "IN-GJ": { Ahmedabad: ["Ahmadabad"], Mehsana: ["Mahesana"], Bhuj: ["Kachchh"], Gandhidham: ["Kachchh"], Dahod: ["Dohad"] },
  "IN-HR": { Gurgaon: ["Gurugram"], Bahadurgarh: ["Jhajjar"] },
  "IN-JH": { Jamshedpur: ["East Singhbum"] },
  "IN-KA": {
    Bengaluru: ["Bengaluru Urban"],
    Bangalore: ["Bengaluru Urban"],
    Mysore: ["Mysuru"],
    Mangaluru: ["Dakshina Kannada"],
    Mangalore: ["Dakshina Kannada"],
    Hubballi: ["Dharwad"],
    Hubli: ["Dharwad"],
    Belgaum: ["Belagavi"],
    Gulbarga: ["Kalaburagi"],
    Bellary: ["Ballari"],
    Shimoga: ["Shivamogga"],
    Tumkur: ["Tumakuru"],
    Davanagere: ["Davangere"],
  },
  "IN-KL": { Kochi: ["Ernakulam"], Cochin: ["Ernakulam"], Calicut: ["Kozhikode"], Trivandrum: ["Thiruvananthapuram"], Trichur: ["Thrissur"] },
  "IN-MH": {
    Mumbai: ["Mumbai", "Mumbai Suburban"],
    "Navi Mumbai": ["Thane", "Raigad"],
    Panvel: ["Raigad"],
    Kalyan: ["Thane"],
    Dombivli: ["Thane"],
    Bhiwandi: ["Thane"],
    Ulhasnagar: ["Thane"],
    "Mira Bhayandar": ["Thane"],
    Vasai: ["Palghar"],
    Virar: ["Palghar"],
    Pimpri: ["Pune"],
    "Pimpri-Chinchwad": ["Pune"],
    Nasik: ["Nashik"],
    "Chhatrapati Sambhajinagar": ["Aurangabad"],
    Ahilyanagar: ["Ahmednagar"],
    Dharashiv: ["Osmanabad"],
  },
  "IN-ML": { Shillong: ["East Khasi Hills"], Tura: ["West Garo Hills"] },
  "IN-MN": { Imphal: ["Imphal East", "Imphal West"] },
  "IN-OD": { Bhubaneswar: ["Khordha"], Rourkela: ["Sundargarh"], Berhampur: ["Ganjam"], Brahmapur: ["Ganjam"], Balasore: ["Baleshwar"] },
  "IN-PB": { Mohali: ["S.a.s Nagar"], "Sahibzada Ajit Singh Nagar": ["S.a.s Nagar"], Phagwara: ["Kapurthala"] },
  "IN-PY": { Puducherry: ["Pondicherry"] },
  "IN-SK": { Gangtok: ["East District"] },
  "IN-TN": { Thoothukudi: ["Tuticorin"], Tiruchchirappalli: ["Tiruchirappalli"], Trichy: ["Tiruchirappalli"], Hosur: ["Krishnagiri"], Ooty: ["The Nilgiris"], Nagercoil: ["Kanniyakumari"], Tirupur: ["Tiruppur"] },
  "IN-TR": { Agartala: ["West Tripura"] },
  "IN-TS": { Secunderabad: ["Hyderabad"], Warangal: ["Warangal Urban"], Hanamkonda: ["Warangal Urban"] },
  "IN-UK": { Haldwani: ["Nainital"], Roorkee: ["Haridwar"], Rishikesh: ["Dehradun"], Rudrapur: ["Udam Singh Nagar"] },
  "IN-UP": { Noida: ["Gautam Buddha Nagar"], "Greater Noida": ["Gautam Buddha Nagar"], Kanpur: ["Kanpur Nagar"], Allahabad: ["Prayagraj"], Faizabad: ["Ayodhya"] },
  "IN-WB": { Siliguri: ["Darjeeling"], Asansol: ["Paschim Bardhaman"], Durgapur: ["Paschim Bardhaman"], Bidhannagar: ["24 Paraganas North"], "Salt Lake City": ["24 Paraganas North"], Kharagpur: ["Medinipur West"], Calcutta: ["Kolkata"] },
  "US-NY": { "New York": ["New York City"] },
}

/** Every name a visitor's city may have in our City table, itself included. */
export function cityRowNames(country: string, state: string, city: string): string[] {
  const rows = CITY_ROWS[`${country}-${state}`] ?? {}
  const everydayName = Object.keys(rows).find((name) => name.toLowerCase() === city.toLowerCase())
  return everydayName ? [...new Set([city, ...rows[everydayName]])] : [city]
}

/** "Gautam Buddha Nagar (Noida, Greater Noida)", or the name alone if it needs no help. */
export function cityLabel(country: string, state: string, rowName: string): string {
  const everydayNames = Object.entries(CITY_ROWS[`${country}-${state}`] ?? {})
    .filter(([name, rows]) => rows.includes(rowName) && name !== rowName)
    .map(([name]) => name)
  return everydayNames.length ? `${rowName} (${everydayNames.slice(0, 3).join(", ")})` : rowName
}
