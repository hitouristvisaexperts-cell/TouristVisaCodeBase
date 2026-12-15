export interface Airport {
  city: string
  code: string
  country: string
  keywords?: string[]
}

/**
 * Normalizes text for accent-insensitive, case-insensitive, whitespace-normalized search.
 */
export function normalizeAirportQuery(text: string): string {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export const AIRPORTS: Airport[] = [
  // ── India (Existing 20 with enriched keywords) ──────────────────────────────
  { city: 'Mumbai', code: 'BOM', country: 'India', keywords: ['Bombay', 'Chhatrapati Shivaji', 'CSMIA', 'Sahar'] },
  { city: 'Delhi', code: 'DEL', country: 'India', keywords: ['New Delhi', 'NCR', 'IGI', 'Indira Gandhi'] },
  { city: 'Bangalore', code: 'BLR', country: 'India', keywords: ['Bengaluru', 'Kempegowda', 'Devanahalli'] },
  { city: 'Chennai', code: 'MAA', country: 'India', keywords: ['Madras', 'Meenambakkam'] },
  { city: 'Hyderabad', code: 'HYD', country: 'India', keywords: ['Secunderabad', 'Shamshabad', 'Rajiv Gandhi', 'RGIA'] },
  { city: 'Kolkata', code: 'CCU', country: 'India', keywords: ['Calcutta', 'Dum Dum', 'Netaji Subhas Chandra Bose'] },
  { city: 'Pune', code: 'PNQ', country: 'India', keywords: ['Poona', 'Lohegaon'] },
  { city: 'Ahmedabad', code: 'AMD', country: 'India', keywords: ['Ahmadabad', 'Sardar Vallabhbhai Patel'] },
  { city: 'Goa', code: 'GOI', country: 'India', keywords: ['South Goa', 'Dabolim', 'Vasco da Gama'] },
  { city: 'Kochi', code: 'COK', country: 'India', keywords: ['Cochin', 'Ernakulam', 'Nedumbassery'] },
  { city: 'Jaipur', code: 'JAI', country: 'India', keywords: ['Pink City', 'Sanganer'] },
  { city: 'Lucknow', code: 'LKO', country: 'India', keywords: ['Amausi', 'Chaudhary Charan Singh'] },
  { city: 'Nagpur', code: 'NAG', country: 'India', keywords: ['Babasaheb Ambedkar', 'Sonegaon'] },
  { city: 'Patna', code: 'PAT', country: 'India', keywords: ['Jay Prakash Narayan', 'JPNI'] },
  { city: 'Thiruvananthapuram', code: 'TRV', country: 'India', keywords: ['Trivandrum'] },
  { city: 'Coimbatore', code: 'CJB', country: 'India', keywords: ['Kovai', 'Peelamedu'] },
  { city: 'Bhubaneswar', code: 'BBI', country: 'India', keywords: ['Bhubaneshwar', 'Biju Patnaik'] },
  { city: 'Guwahati', code: 'GAU', country: 'India', keywords: ['Gauhati', 'Borjhar', 'Lokpriya Gopinath Bordoloi'] },
  { city: 'Amritsar', code: 'ATQ', country: 'India', keywords: ['Raja Sansi', 'Sri Guru Ram Dass Jee'] },
  { city: 'Indore', code: 'IDR', country: 'India', keywords: ['Devi Ahilyabai Holkar'] },

  // ── India (Newly added 47 airports) ────────────────────────────────────────
  { city: 'Visakhapatnam', code: 'VTZ', country: 'India', keywords: ['Vizag', 'Waltair'] },
  { city: 'Vijayawada', code: 'VGA', country: 'India', keywords: ['Bezawada', 'Gannavaram'] },
  { city: 'Tirupati', code: 'TIR', country: 'India', keywords: ['Tirupathi', 'Renigunta'] },
  { city: 'Chandigarh', code: 'IXC', country: 'India', keywords: ['Mohali', 'Shaheed Bhagat Singh'] },
  { city: 'Varanasi', code: 'VNS', country: 'India', keywords: ['Banaras', 'Benares', 'Kashi', 'Lal Bahadur Shastri'] },
  { city: 'Srinagar', code: 'SXR', country: 'India', keywords: ['Kashmir', 'Sheikh ul-Alam'] },
  { city: 'Dehradun', code: 'DED', country: 'India', keywords: ['Dehra Dun', 'Jolly Grant'] },
  { city: 'Tiruchirappalli', code: 'TRZ', country: 'India', keywords: ['Trichy', 'Tiruchi'] },
  { city: 'Madurai', code: 'IXM', country: 'India', keywords: ['Madura'] },
  { city: 'Kozhikode', code: 'CCJ', country: 'India', keywords: ['Calicut', 'Karipur'] },
  { city: 'Kannur', code: 'CNN', country: 'India', keywords: ['Cannanore', 'Mattannur'] },
  { city: 'Mangaluru', code: 'IXE', country: 'India', keywords: ['Mangalore', 'Bajpe'] },
  { city: 'Surat', code: 'STV', country: 'India', keywords: ['Dumas'] },
  { city: 'Vadodara', code: 'BDQ', country: 'India', keywords: ['Baroda', 'Harni'] },
  { city: 'Bhopal', code: 'BHO', country: 'India', keywords: ['Raja Bhoj'] },
  { city: 'Ranchi', code: 'IXR', country: 'India', keywords: ['Birsa Munda'] },
  { city: 'Raipur', code: 'RPR', country: 'India', keywords: ['Swami Vivekananda', 'Mana'] },
  { city: 'Bagdogra', code: 'IXB', country: 'India', keywords: ['Siliguri'] },
  { city: 'Goa Mopa', code: 'GOX', country: 'India', keywords: ['Goa', 'North Goa', 'Mopa', 'Manohar International'] },
  { city: 'Rajahmundry', code: 'RJA', country: 'India', keywords: ['Rajamahendravaram', 'Madhurapudi'] },
  { city: 'Kadapa', code: 'CDP', country: 'India', keywords: ['Cuddapah'] },
  { city: 'Kurnool', code: 'KJB', country: 'India', keywords: ['Orvakal', 'Uyyalawada Narasimha Reddy'] },
  { city: 'Shirdi', code: 'SAG', country: 'India', keywords: ['Sainagar Shirdi', 'Kakadi'] },
  { city: 'Aurangabad', code: 'IXU', country: 'India', keywords: ['Chhatrapati Sambhajinagar', 'Chikalthana'] },
  { city: 'Jodhpur', code: 'JDH', country: 'India', keywords: ['Sun City'] },
  { city: 'Udaipur', code: 'UDR', country: 'India', keywords: ['Maharana Pratap', 'Dabok'] },
  { city: 'Jaisalmer', code: 'JSA', country: 'India', keywords: ['Golden City'] },
  { city: 'Jammu', code: 'IXJ', country: 'India', keywords: ['Satwari'] },
  { city: 'Leh', code: 'IXL', country: 'India', keywords: ['Ladakh', 'Kushok Bakula Rimpochee'] },
  { city: 'Port Blair', code: 'IXZ', country: 'India', keywords: ['Sri Vijaya Puram', 'Andaman', 'Veer Savarkar'] },
  { city: 'Agartala', code: 'IXA', country: 'India', keywords: ['Maharaja Bir Bikram', 'Tripura'] },
  { city: 'Imphal', code: 'IMF', country: 'India', keywords: ['Bir Tikendrajit', 'Manipur'] },
  { city: 'Dibrugarh', code: 'DIB', country: 'India', keywords: ['Mohanbari', 'Assam'] },
  { city: 'Gaya', code: 'GAY', country: 'India', keywords: ['Bodh Gaya', 'Bihar'] },
  { city: 'Gorakhpur', code: 'GOP', country: 'India', keywords: ['Mahayogi Gorakhnath'] },
  { city: 'Prayagraj', code: 'IXD', country: 'India', keywords: ['Allahabad', 'Bamrauli'] },
  { city: 'Kanpur', code: 'KNU', country: 'India', keywords: ['Chakeri'] },
  { city: 'Ayodhya', code: 'AYJ', country: 'India', keywords: ['Faizabad', 'Maharishi Valmiki'] },
  { city: 'Jabalpur', code: 'JLR', country: 'India', keywords: ['Dumna'] },
  { city: 'Hubballi', code: 'HBX', country: 'India', keywords: ['Hubli'] },
  { city: 'Belagavi', code: 'IXG', country: 'India', keywords: ['Belgaum', 'Sambra'] },
  { city: 'Mysuru', code: 'MYQ', country: 'India', keywords: ['Mysore', 'Mandakalli'] },
  { city: 'Salem', code: 'SXV', country: 'India', keywords: ['Kamalapuram'] },
  { city: 'Tuticorin', code: 'TCR', country: 'India', keywords: ['Thoothukudi', 'Vagaikulam'] },
  { city: 'Puducherry', code: 'PNY', country: 'India', keywords: ['Pondicherry', 'Lawspet'] },
  { city: 'Nashik', code: 'ISK', country: 'India', keywords: ['Nasik', 'Ozar'] },
  { city: 'Kolhapur', code: 'KLH', country: 'India', keywords: ['Chhatrapati Rajaram Maharaj', 'Ujalaiwadi'] },

  // ── Middle East ────────────────────────────────────────────────────────────
  { city: 'Dubai', code: 'DXB', country: 'UAE', keywords: ['United Arab Emirates', 'Dubai International', 'Al Garhoud'] },
  { city: 'Abu Dhabi', code: 'AUH', country: 'UAE', keywords: ['United Arab Emirates', 'Zayed International', 'Abu Zaby'] },
  { city: 'Sharjah', code: 'SHJ', country: 'UAE', keywords: ['United Arab Emirates', 'Sharjah International'] },
  { city: 'Doha', code: 'DOH', country: 'Qatar', keywords: ['Hamad International', 'HIA'] },
  { city: 'Riyadh', code: 'RUH', country: 'Saudi Arabia', keywords: ['KSA', 'King Khalid International'] },
  { city: 'Jeddah', code: 'JED', country: 'Saudi Arabia', keywords: ['KSA', 'King Abdulaziz International', 'Makkah', 'Mecca'] },
  { city: 'Dammam', code: 'DMM', country: 'Saudi Arabia', keywords: ['KSA', 'King Fahd International', 'Khobar'] },
  { city: 'Kuwait City', code: 'KWI', country: 'Kuwait', keywords: ['Kuwait International', 'Al Kuwait'] },
  { city: 'Muscat', code: 'MCT', country: 'Oman', keywords: ['Seeb', 'Muscat International'] },
  { city: 'Bahrain', code: 'BAH', country: 'Bahrain', keywords: ['Manama', 'Muharraq', 'Bahrain International'] },
  { city: 'Amman', code: 'AMM', country: 'Jordan', keywords: ['Queen Alia International'] },
  { city: 'Beirut', code: 'BEY', country: 'Lebanon', keywords: ['Rafic Hariri International'] },
  { city: 'Tel Aviv', code: 'TLV', country: 'Israel', keywords: ['Ben Gurion', 'Lod'] },

  // ── Southeast Asia & South Asia ────────────────────────────────────────────
  { city: 'Singapore', code: 'SIN', country: 'Singapore', keywords: ['Changi', 'Singapore Changi'] },
  { city: 'Bangkok Suvarnabhumi', code: 'BKK', country: 'Thailand', keywords: ['Bangkok', 'Suvarnabhumi', 'Bang Phli'] },
  { city: 'Bangkok Don Mueang', code: 'DMK', country: 'Thailand', keywords: ['Bangkok', 'Don Muang', 'Don Mueang'] },
  { city: 'Phuket', code: 'HKT', country: 'Thailand', keywords: ['Phuket International', 'Thalang'] },
  { city: 'Kuala Lumpur', code: 'KUL', country: 'Malaysia', keywords: ['KLIA', 'Sepang', 'KL'] },
  { city: 'Jakarta', code: 'CGK', country: 'Indonesia', keywords: ['Soekarno-Hatta', 'Soekarno Hatta', 'Tangerang'] },
  { city: 'Bali Denpasar', code: 'DPS', country: 'Indonesia', keywords: ['Bali', 'Denpasar', 'Ngurah Rai'] },
  { city: 'Manila', code: 'MNL', country: 'Philippines', keywords: ['Ninoy Aquino', 'NAIA', 'Pasay'] },
  { city: 'Ho Chi Minh City', code: 'SGN', country: 'Vietnam', keywords: ['Saigon', 'Tan Son Nhat'] },
  { city: 'Hanoi', code: 'HAN', country: 'Vietnam', keywords: ['Noi Bai'] },
  { city: 'Colombo', code: 'CMB', country: 'Sri Lanka', keywords: ['Bandaranaike', 'Katunayake'] },
  { city: 'Dhaka', code: 'DAC', country: 'Bangladesh', keywords: ['Dacca', 'Hazrat Shahjalal'] },
  { city: 'Kathmandu', code: 'KTM', country: 'Nepal', keywords: ['Tribhuvan International'] },
  { city: 'Paro', code: 'PBH', country: 'Bhutan', keywords: ['Thimphu', 'Paro International'] },
  { city: 'Yangon', code: 'RGN', country: 'Myanmar', keywords: ['Rangoon', 'Mingaladon', 'Burma'] },
  { city: 'Phnom Penh', code: 'PNH', country: 'Cambodia', keywords: ['Pochentong'] },

  // ── East Asia ──────────────────────────────────────────────────────────────
  { city: 'Tokyo Narita', code: 'NRT', country: 'Japan', keywords: ['Tokyo', 'Narita', 'Chiba'] },
  { city: 'Tokyo Haneda', code: 'HND', country: 'Japan', keywords: ['Tokyo', 'Haneda', 'Ota'] },
  { city: 'Osaka', code: 'KIX', country: 'Japan', keywords: ['Kansai', 'Kyoto'] },
  { city: 'Seoul Incheon', code: 'ICN', country: 'South Korea', keywords: ['Seoul', 'Incheon', 'Korea'] },
  { city: 'Beijing', code: 'PEK', country: 'China', keywords: ['Peking', 'Beijing Capital'] },
  { city: 'Shanghai Pudong', code: 'PVG', country: 'China', keywords: ['Shanghai', 'Pudong'] },
  { city: 'Guangzhou', code: 'CAN', country: 'China', keywords: ['Canton', 'Baiyun'] },
  { city: 'Shenzhen', code: 'SZX', country: 'China', keywords: ['Baoan', "Bao'an"] },
  { city: 'Hong Kong', code: 'HKG', country: 'Hong Kong', keywords: ['Chek Lap Kok', 'HK'] },
  { city: 'Taipei', code: 'TPE', country: 'Taiwan', keywords: ['Taoyuan', 'Taiwan Taoyuan'] },

  // ── Europe (Existing 30 + 10 new Schengen/EU airports) ──────────────────────
  { city: 'London Heathrow', code: 'LHR', country: 'United Kingdom', keywords: ['London', 'UK', 'Heathrow', 'Great Britain', 'England'] },
  { city: 'London Gatwick', code: 'LGW', country: 'United Kingdom', keywords: ['London', 'UK', 'Gatwick', 'Crawley', 'Great Britain'] },
  { city: 'Manchester', code: 'MAN', country: 'United Kingdom', keywords: ['UK', 'Ringway', 'Great Britain'] },
  { city: 'Birmingham', code: 'BHX', country: 'United Kingdom', keywords: ['UK', 'Solihull', 'Great Britain'] },
  { city: 'Paris Charles de Gaulle', code: 'CDG', country: 'France', keywords: ['Paris', 'Roissy', 'Charles de Gaulle', 'Schengen'] },
  { city: 'Paris Orly', code: 'ORY', country: 'France', keywords: ['Paris', 'Orly', 'Schengen'] },
  { city: 'Frankfurt', code: 'FRA', country: 'Germany', keywords: ['Frankfurt am Main', 'Rhein-Main', 'Schengen'] },
  { city: 'Munich', code: 'MUC', country: 'Germany', keywords: ['Muenchen', 'Munchen', 'Franz Josef Strauss', 'Schengen'] },
  { city: 'Berlin', code: 'BER', country: 'Germany', keywords: ['Berlin Brandenburg', 'Willy Brandt', 'Schengen'] },
  { city: 'Amsterdam', code: 'AMS', country: 'Netherlands', keywords: ['Schiphol', 'Holland', 'Schengen'] },
  { city: 'Madrid', code: 'MAD', country: 'Spain', keywords: ['Barajas', 'Adolfo Suarez', 'Schengen'] },
  { city: 'Barcelona', code: 'BCN', country: 'Spain', keywords: ['El Prat', 'Josep Tarradellas', 'Schengen'] },
  { city: 'Rome Fiumicino', code: 'FCO', country: 'Italy', keywords: ['Rome', 'Roma', 'Leonardo da Vinci', 'Fiumicino', 'Schengen'] },
  { city: 'Milan Malpensa', code: 'MXP', country: 'Italy', keywords: ['Milan', 'Milano', 'Malpensa', 'Schengen'] },
  { city: 'Zurich', code: 'ZRH', country: 'Switzerland', keywords: ['Zuerich', 'Kloten', 'Schengen'] },
  { city: 'Geneva', code: 'GVA', country: 'Switzerland', keywords: ['Geneve', 'Cointrin', 'Schengen'] },
  { city: 'Vienna', code: 'VIE', country: 'Austria', keywords: ['Wien', 'Schwechat', 'Schengen'] },
  { city: 'Brussels', code: 'BRU', country: 'Belgium', keywords: ['Bruxelles', 'Zaventem', 'Schengen'] },
  { city: 'Copenhagen', code: 'CPH', country: 'Denmark', keywords: ['Kobenhavn', 'Kastrup', 'Schengen'] },
  { city: 'Stockholm', code: 'ARN', country: 'Sweden', keywords: ['Arlanda', 'Schengen'] },
  { city: 'Oslo', code: 'OSL', country: 'Norway', keywords: ['Gardermoen', 'Schengen'] },
  { city: 'Helsinki', code: 'HEL', country: 'Finland', keywords: ['Vantaa', 'Helsingfors', 'Schengen'] },
  { city: 'Lisbon', code: 'LIS', country: 'Portugal', keywords: ['Lisboa', 'Humberto Delgado', 'Portela', 'Schengen'] },
  { city: 'Prague', code: 'PRG', country: 'Czech Republic', keywords: ['Praha', 'Vaclav Havel', 'Ruzyne', 'Czechia', 'Schengen'] },
  { city: 'Warsaw', code: 'WAW', country: 'Poland', keywords: ['Warszawa', 'Chopin', 'Okecie', 'Schengen'] },
  { city: 'Budapest', code: 'BUD', country: 'Hungary', keywords: ['Ferenc Liszt', 'Ferihegy', 'Schengen'] },
  { city: 'Athens', code: 'ATH', country: 'Greece', keywords: ['Athina', 'Eleftherios Venizelos', 'Spata', 'Schengen'] },
  { city: 'Istanbul', code: 'IST', country: 'Turkey', keywords: ['Turkiye', 'Istanbul Airport', 'Arnavutkoy'] },
  { city: 'Dublin', code: 'DUB', country: 'Ireland', keywords: ['Baile Atha Cliath', 'Collinstown'] },
  { city: 'Reykjavik', code: 'KEF', country: 'Iceland', keywords: ['Keflavik', 'Schengen'] },
  // Newly added European / Schengen airports
  { city: 'Sofia', code: 'SOF', country: 'Bulgaria', keywords: ['Vrazhdebna', 'Schengen'] },
  { city: 'Zagreb', code: 'ZAG', country: 'Croatia', keywords: ['Franjo Tudman', 'Pleso', 'Schengen'] },
  { city: 'Tallinn', code: 'TLL', country: 'Estonia', keywords: ['Lennart Meri', 'Ulemiste', 'Schengen'] },
  { city: 'Riga', code: 'RIX', country: 'Latvia', keywords: ['Marupe', 'Schengen'] },
  { city: 'Vilnius', code: 'VNO', country: 'Lithuania', keywords: ['Schengen'] },
  { city: 'Luxembourg', code: 'LUX', country: 'Luxembourg', keywords: ['Findel', 'Luxembourg City', 'Schengen'] },
  { city: 'Malta', code: 'MLA', country: 'Malta', keywords: ['Luqa', 'Valletta', 'Schengen'] },
  { city: 'Bucharest', code: 'OTP', country: 'Romania', keywords: ['Bucuresti', 'Otopeni', 'Henri Coanda', 'Schengen'] },
  { city: 'Bratislava', code: 'BTS', country: 'Slovakia', keywords: ['M. R. Stefanik', 'Ivanka', 'Schengen'] },
  { city: 'Ljubljana', code: 'LJU', country: 'Slovenia', keywords: ['Brnik', 'Joze Pucnik', 'Schengen'] },

  // ── North America ──────────────────────────────────────────────────────────
  { city: 'New York JFK', code: 'JFK', country: 'USA', keywords: ['New York', 'NYC', 'John F. Kennedy', 'United States', 'America'] },
  { city: 'New York Newark', code: 'EWR', country: 'USA', keywords: ['New York', 'NYC', 'Newark', 'Liberty', 'New Jersey', 'United States'] },
  { city: 'Los Angeles', code: 'LAX', country: 'USA', keywords: ['LA', 'California', 'United States', 'America'] },
  { city: "Chicago O'Hare", code: 'ORD', country: 'USA', keywords: ['Chicago', 'OHare', 'Illinois', 'United States'] },
  { city: 'San Francisco', code: 'SFO', country: 'USA', keywords: ['SF', 'Bay Area', 'California', 'United States'] },
  { city: 'Miami', code: 'MIA', country: 'USA', keywords: ['Florida', 'United States'] },
  { city: 'Dallas Fort Worth', code: 'DFW', country: 'USA', keywords: ['Dallas', 'Fort Worth', 'Texas', 'United States'] },
  { city: 'Seattle', code: 'SEA', country: 'USA', keywords: ['Seattle-Tacoma', 'SeaTac', 'Washington', 'United States'] },
  { city: 'Boston', code: 'BOS', country: 'USA', keywords: ['Logan', 'Massachusetts', 'United States'] },
  { city: 'Houston', code: 'IAH', country: 'USA', keywords: ['George Bush Intercontinental', 'Texas', 'United States'] },
  { city: 'Atlanta', code: 'ATL', country: 'USA', keywords: ['Hartsfield-Jackson', 'Georgia', 'United States'] },
  { city: 'Washington DC', code: 'IAD', country: 'USA', keywords: ['Washington', 'Dulles', 'Virginia', 'United States'] },
  { city: 'Las Vegas', code: 'LAS', country: 'USA', keywords: ['Harry Reid', 'McCarran', 'Nevada', 'United States'] },
  { city: 'Denver', code: 'DEN', country: 'USA', keywords: ['Colorado', 'United States'] },
  { city: 'Toronto', code: 'YYZ', country: 'Canada', keywords: ['Pearson', 'Ontario'] },
  { city: 'Vancouver', code: 'YVR', country: 'Canada', keywords: ['Richmond', 'British Columbia', 'BC'] },
  { city: 'Montreal', code: 'YUL', country: 'Canada', keywords: ['Trudeau', 'Dorval', 'Quebec'] },
  { city: 'Calgary', code: 'YYC', country: 'Canada', keywords: ['Alberta'] },
  { city: 'Mexico City', code: 'MEX', country: 'Mexico', keywords: ['Ciudad de Mexico', 'CDMX', 'Benito Juarez'] },
  { city: 'Cancún', code: 'CUN', country: 'Mexico', keywords: ['Cancun', 'Quintana Roo'] },

  // ── Australia / Pacific ────────────────────────────────────────────────────
  { city: 'Sydney', code: 'SYD', country: 'Australia', keywords: ['Kingsford Smith', 'Mascot', 'NSW'] },
  { city: 'Melbourne', code: 'MEL', country: 'Australia', keywords: ['Tullamarine', 'Victoria'] },
  { city: 'Brisbane', code: 'BNE', country: 'Australia', keywords: ['Queensland'] },
  { city: 'Perth', code: 'PER', country: 'Australia', keywords: ['Western Australia'] },
  { city: 'Auckland', code: 'AKL', country: 'New Zealand', keywords: ['Mangere', 'NZ'] },
  { city: 'Queenstown', code: 'ZQN', country: 'New Zealand', keywords: ['Frankton', 'NZ'] },
  { city: 'Christchurch', code: 'CHC', country: 'New Zealand', keywords: ['Harewood', 'NZ'] },

  // ── Africa ─────────────────────────────────────────────────────────────────
  { city: 'Johannesburg', code: 'JNB', country: 'South Africa', keywords: ['OR Tambo', 'Joburg'] },
  { city: 'Cape Town', code: 'CPT', country: 'South Africa', keywords: ['Matroosfontein'] },
  { city: 'Nairobi', code: 'NBO', country: 'Kenya', keywords: ['Jomo Kenyatta', 'JKIA'] },
  { city: 'Cairo', code: 'CAI', country: 'Egypt', keywords: ['Al Qahirah', 'Heliopolis'] },
  { city: 'Lagos', code: 'LOS', country: 'Nigeria', keywords: ['Murtala Muhammed', 'Ikeja'] },
  { city: 'Addis Ababa', code: 'ADD', country: 'Ethiopia', keywords: ['Bole International'] },
  { city: 'Casablanca', code: 'CMN', country: 'Morocco', keywords: ['Mohammed V', 'Nouasseur'] },

  // ── South America ──────────────────────────────────────────────────────────
  { city: 'São Paulo', code: 'GRU', country: 'Brazil', keywords: ['Sao Paulo', 'Guarulhos'] },
  { city: 'Buenos Aires', code: 'EZE', country: 'Argentina', keywords: ['Ezeiza', 'Ministro Pistarini'] },
  { city: 'Bogotá', code: 'BOG', country: 'Colombia', keywords: ['Bogota', 'El Dorado'] },
  { city: 'Lima', code: 'LIM', country: 'Peru', keywords: ['Jorge Chavez', 'Callao'] },
  { city: 'Santiago', code: 'SCL', country: 'Chile', keywords: ['Arturo Merino Benitez', 'Pudahuel'] },
]

function scoreAirportMatch(airport: Airport, q: string): number {
  const code = normalizeAirportQuery(airport.code)
  const city = normalizeAirportQuery(airport.city)
  const country = normalizeAirportQuery(airport.country)
  const keywords = (airport.keywords || []).map(normalizeAirportQuery)

  // 0: Exact IATA code match
  if (code === q) return 0
  // 1: Exact city name match
  if (city === q) return 1
  // 2: Exact keyword/alias match
  if (keywords.some((k) => k === q)) return 2
  // 3: City name starts with query
  if (city.startsWith(q)) return 3
  // 4: Keyword/alias starts with query
  if (keywords.some((k) => k.startsWith(q))) return 4
  // 5: Country exact or starts with query
  if (country === q || country.startsWith(q)) return 5
  // 6: Partial match across code, city, country, or keywords
  if (
    code.includes(q) ||
    city.includes(q) ||
    country.includes(q) ||
    keywords.some((k) => k.includes(q))
  ) {
    return 6
  }
  return -1
}

/**
 * Searches and ranks airports by exact code, exact city, alias/keyword,
 * prefix, country, and partial matches. Preserves dataset order on ties.
 */
export function searchAirports(airports: Airport[], rawQuery: string): Airport[] {
  const q = normalizeAirportQuery(rawQuery)
  if (!q) return airports

  const scored: Array<{ airport: Airport; score: number; idx: number }> = []
  for (let i = 0; i < airports.length; i++) {
    const score = scoreAirportMatch(airports[i], q)
    if (score >= 0) scored.push({ airport: airports[i], score, idx: i })
  }
  scored.sort((a, b) => (a.score !== b.score ? a.score - b.score : a.idx - b.idx))
  return scored.map((s) => s.airport)
}
