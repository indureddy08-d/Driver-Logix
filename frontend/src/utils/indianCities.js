// Indian cities with state — used for instant local prefix filtering.
// Format: "City, State"
const INDIAN_CITIES = [
  // Andhra Pradesh
  "Visakhapatnam, Andhra Pradesh","Vijayawada, Andhra Pradesh","Guntur, Andhra Pradesh",
  "Nellore, Andhra Pradesh","Kurnool, Andhra Pradesh","Rajahmundry, Andhra Pradesh",
  "Tirupati, Andhra Pradesh","Kakinada, Andhra Pradesh","Kadapa, Andhra Pradesh",
  "Anantapur, Andhra Pradesh","Vizianagaram, Andhra Pradesh","Eluru, Andhra Pradesh",
  "Ongole, Andhra Pradesh","Nandyal, Andhra Pradesh","Chittoor, Andhra Pradesh",
  "Hindupur, Andhra Pradesh","Srikakulam, Andhra Pradesh","Bhimavaram, Andhra Pradesh",
  "Machilipatnam, Andhra Pradesh","Adoni, Andhra Pradesh",

  // Arunachal Pradesh
  "Itanagar, Arunachal Pradesh","Naharlagun, Arunachal Pradesh","Pasighat, Arunachal Pradesh",

  // Assam
  "Guwahati, Assam","Silchar, Assam","Dibrugarh, Assam","Jorhat, Assam",
  "Nagaon, Assam","Tinsukia, Assam","Tezpur, Assam","Bongaigaon, Assam",
  "Dhubri, Assam","Diphu, Assam","North Lakhimpur, Assam","Sivasagar, Assam",

  // Bihar
  "Patna, Bihar","Gaya, Bihar","Bhagalpur, Bihar","Muzaffarpur, Bihar",
  "Purnia, Bihar","Darbhanga, Bihar","Bihar Sharif, Bihar","Arrah, Bihar",
  "Begusarai, Bihar","Katihar, Bihar","Munger, Bihar","Chhapra, Bihar",
  "Bettiah, Bihar","Saharsa, Bihar","Sasaram, Bihar","Hajipur, Bihar",
  "Dehri, Bihar","Siwan, Bihar","Motihari, Bihar","Nawada, Bihar",

  // Chhattisgarh
  "Raipur, Chhattisgarh","Bhilai, Chhattisgarh","Bilaspur, Chhattisgarh",
  "Korba, Chhattisgarh","Durg, Chhattisgarh","Rajnandgaon, Chhattisgarh",
  "Jagdalpur, Chhattisgarh","Raigarh, Chhattisgarh","Ambikapur, Chhattisgarh",

  // Delhi
  "New Delhi, Delhi","Delhi, Delhi","Dwarka, Delhi","Rohini, Delhi",
  "Janakpuri, Delhi","Laxmi Nagar, Delhi","Saket, Delhi","Pitampura, Delhi",

  // Goa
  "Panaji, Goa","Margao, Goa","Vasco da Gama, Goa","Mapusa, Goa","Ponda, Goa",

  // Gujarat
  "Ahmedabad, Gujarat","Surat, Gujarat","Vadodara, Gujarat","Rajkot, Gujarat",
  "Bhavnagar, Gujarat","Jamnagar, Gujarat","Junagadh, Gujarat","Gandhinagar, Gujarat",
  "Anand, Gujarat","Navsari, Gujarat","Morbi, Gujarat","Nadiad, Gujarat",
  "Surendranagar, Gujarat","Bharuch, Gujarat","Mehsana, Gujarat","Bhuj, Gujarat",
  "Porbandar, Gujarat","Amreli, Gujarat","Ankleshwar, Gujarat","Vapi, Gujarat",
  "Gandhidham, Gujarat","Botad, Gujarat","Veraval, Gujarat","Gondal, Gujarat",

  // Haryana
  "Faridabad, Haryana","Gurugram, Haryana","Panipat, Haryana","Ambala, Haryana",
  "Yamunanagar, Haryana","Rohtak, Haryana","Hisar, Haryana","Karnal, Haryana",
  "Sonipat, Haryana","Panchkula, Haryana","Bhiwani, Haryana","Sirsa, Haryana",
  "Bahadurgarh, Haryana","Jind, Haryana","Thanesar, Haryana","Kaithal, Haryana",
  "Rewari, Haryana","Palwal, Haryana","Fatehabad, Haryana","Narnaul, Haryana",

  // Himachal Pradesh
  "Shimla, Himachal Pradesh","Dharamshala, Himachal Pradesh","Solan, Himachal Pradesh",
  "Mandi, Himachal Pradesh","Baddi, Himachal Pradesh","Nahan, Himachal Pradesh",
  "Palampur, Himachal Pradesh","Kullu, Himachal Pradesh","Manali, Himachal Pradesh",

  // Jharkhand
  "Ranchi, Jharkhand","Jamshedpur, Jharkhand","Dhanbad, Jharkhand","Bokaro, Jharkhand",
  "Deoghar, Jharkhand","Phusro, Jharkhand","Hazaribagh, Jharkhand","Giridih, Jharkhand",
  "Ramgarh, Jharkhand","Medininagar, Jharkhand","Chirkunda, Jharkhand",

  // Karnataka
  "Bengaluru, Karnataka","Mysuru, Karnataka","Hubballi, Karnataka","Mangaluru, Karnataka",
  "Belagavi, Karnataka","Kalaburagi, Karnataka","Ballari, Karnataka","Vijayapura, Karnataka",
  "Shivamogga, Karnataka","Tumakuru, Karnataka","Davanagere, Karnataka","Bidar, Karnataka",
  "Udupi, Karnataka","Hospet, Karnataka","Hassan, Karnataka","Dharwad, Karnataka",
  "Chitradurga, Karnataka","Raichur, Karnataka","Gadag, Karnataka","Bagalkot, Karnataka",
  "Mandya, Karnataka","Chikkamagaluru, Karnataka","Kolar, Karnataka","Robertsonpet, Karnataka",
  "Bhadravati, Karnataka","Chikkaballapur, Karnataka","Gangavati, Karnataka",

  // Kerala
  "Thiruvananthapuram, Kerala","Kochi, Kerala","Kozhikode, Kerala","Thrissur, Kerala",
  "Kollam, Kerala","Palakkad, Kerala","Alappuzha, Kerala","Malappuram, Kerala",
  "Kannur, Kerala","Kasaragod, Kerala","Kottayam, Kerala","Idukki, Kerala",
  "Pathanamthitta, Kerala","Wayanad, Kerala","Ernakulam, Kerala",

  // Madhya Pradesh
  "Indore, Madhya Pradesh","Bhopal, Madhya Pradesh","Jabalpur, Madhya Pradesh",
  "Gwalior, Madhya Pradesh","Ujjain, Madhya Pradesh","Sagar, Madhya Pradesh",
  "Dewas, Madhya Pradesh","Satna, Madhya Pradesh","Ratlam, Madhya Pradesh",
  "Rewa, Madhya Pradesh","Murwara, Madhya Pradesh","Singrauli, Madhya Pradesh",
  "Burhanpur, Madhya Pradesh","Khandwa, Madhya Pradesh","Bhind, Madhya Pradesh",
  "Chhindwara, Madhya Pradesh","Guna, Madhya Pradesh","Shivpuri, Madhya Pradesh",
  "Vidisha, Madhya Pradesh","Chhatarpur, Madhya Pradesh","Damoh, Madhya Pradesh",
  "Mandsaur, Madhya Pradesh","Khargone, Madhya Pradesh","Neemuch, Madhya Pradesh",
  "Pithampur, Madhya Pradesh","Hoshangabad, Madhya Pradesh","Itarsi, Madhya Pradesh",

  // Maharashtra
  "Mumbai, Maharashtra","Pune, Maharashtra","Nagpur, Maharashtra","Nashik, Maharashtra",
  "Aurangabad, Maharashtra","Solapur, Maharashtra","Amravati, Maharashtra",
  "Kolhapur, Maharashtra","Sangli, Maharashtra","Malegaon, Maharashtra",
  "Jalgaon, Maharashtra","Akola, Maharashtra","Latur, Maharashtra","Dhule, Maharashtra",
  "Ahmednagar, Maharashtra","Chandrapur, Maharashtra","Parbhani, Maharashtra",
  "Ichalkaranji, Maharashtra","Jalna, Maharashtra","Ambarnath, Maharashtra",
  "Bhiwandi, Maharashtra","Nanded, Maharashtra","Ulhasnagar, Maharashtra",
  "Thane, Maharashtra","Kalyan, Maharashtra","Vasai, Maharashtra","Mira Road, Maharashtra",
  "Navi Mumbai, Maharashtra","Panvel, Maharashtra","Ratnagiri, Maharashtra",
  "Satara, Maharashtra","Osmanabad, Maharashtra","Beed, Maharashtra",
  "Yavatmal, Maharashtra","Wardha, Maharashtra","Gondia, Maharashtra",
  "Bhandara, Maharashtra","Washim, Maharashtra","Hingoli, Maharashtra",

  // Manipur
  "Imphal, Manipur","Thoubal, Manipur","Bishnupur, Manipur",

  // Meghalaya
  "Shillong, Meghalaya","Tura, Meghalaya","Jowai, Meghalaya",

  // Mizoram
  "Aizawl, Mizoram","Lunglei, Mizoram",

  // Nagaland
  "Kohima, Nagaland","Dimapur, Nagaland",

  // Odisha
  "Bhubaneswar, Odisha","Cuttack, Odisha","Rourkela, Odisha","Brahmapur, Odisha",
  "Sambalpur, Odisha","Puri, Odisha","Balasore, Odisha","Bhadrak, Odisha",
  "Baripada, Odisha","Jharsuguda, Odisha","Jeypore, Odisha","Bargarh, Odisha",
  "Rayagada, Odisha","Koraput, Odisha","Kendujhar, Odisha",

  // Punjab
  "Ludhiana, Punjab","Amritsar, Punjab","Jalandhar, Punjab","Patiala, Punjab",
  "Bathinda, Punjab","Mohali, Punjab","Hoshiarpur, Punjab","Batala, Punjab",
  "Pathankot, Punjab","Moga, Punjab","Abohar, Punjab","Malerkotla, Punjab",
  "Khanna, Punjab","Phagwara, Punjab","Muktsar, Punjab","Barnala, Punjab",
  "Rajpura, Punjab","Firozpur, Punjab","Kapurthala, Punjab","Sangrur, Punjab",

  // Rajasthan
  "Jaipur, Rajasthan","Jodhpur, Rajasthan","Kota, Rajasthan","Bikaner, Rajasthan",
  "Ajmer, Rajasthan","Udaipur, Rajasthan","Bhilwara, Rajasthan","Alwar, Rajasthan",
  "Bharatpur, Rajasthan","Sikar, Rajasthan","Pali, Rajasthan","Sri Ganganagar, Rajasthan",
  "Tonk, Rajasthan","Barmer, Rajasthan","Kishangarh, Rajasthan","Beawar, Rajasthan",
  "Hanumangarh, Rajasthan","Dhaulpur, Rajasthan","Gangapur City, Rajasthan",
  "Sawai Madhopur, Rajasthan","Chittorgarh, Rajasthan","Nagaur, Rajasthan",
  "Jhunjhunu, Rajasthan","Bundi, Rajasthan","Churu, Rajasthan","Jhalawar, Rajasthan",

  // Sikkim
  "Gangtok, Sikkim","Namchi, Sikkim",

  // Tamil Nadu
  "Chennai, Tamil Nadu","Coimbatore, Tamil Nadu","Madurai, Tamil Nadu",
  "Tiruchirappalli, Tamil Nadu","Salem, Tamil Nadu","Tirunelveli, Tamil Nadu",
  "Tiruppur, Tamil Nadu","Vellore, Tamil Nadu","Erode, Tamil Nadu",
  "Thoothukkudi, Tamil Nadu","Dindigul, Tamil Nadu","Thanjavur, Tamil Nadu",
  "Ranipet, Tamil Nadu","Sivakasi, Tamil Nadu","Karur, Tamil Nadu",
  "Udhagamandalam, Tamil Nadu","Hosur, Tamil Nadu","Nagercoil, Tamil Nadu",
  "Kanchipuram, Tamil Nadu","Kumarapalayam, Tamil Nadu","Karaikkudi, Tamil Nadu",
  "Neyveli, Tamil Nadu","Cuddalore, Tamil Nadu","Kumbakonam, Tamil Nadu",
  "Tiruvannamalai, Tamil Nadu","Pollachi, Tamil Nadu","Rajapalayam, Tamil Nadu",
  "Gudiyatham, Tamil Nadu","Pudukkottai, Tamil Nadu","Vaniyambadi, Tamil Nadu",

  // Telangana
  "Hyderabad, Telangana","Warangal, Telangana","Nizamabad, Telangana",
  "Karimnagar, Telangana","Ramagundam, Telangana","Khammam, Telangana",
  "Mahbubnagar, Telangana","Nalgonda, Telangana","Adilabad, Telangana",
  "Suryapet, Telangana","Miryalaguda, Telangana","Siddipet, Telangana",
  "Secunderabad, Telangana","Mancherial, Telangana","Jagtial, Telangana",

  // Tripura
  "Agartala, Tripura","Dharmanagar, Tripura","Udaipur, Tripura",

  // Uttar Pradesh
  "Lucknow, Uttar Pradesh","Kanpur, Uttar Pradesh","Ghaziabad, Uttar Pradesh",
  "Agra, Uttar Pradesh","Meerut, Uttar Pradesh","Varanasi, Uttar Pradesh",
  "Allahabad, Uttar Pradesh","Prayagraj, Uttar Pradesh","Bareilly, Uttar Pradesh",
  "Aligarh, Uttar Pradesh","Moradabad, Uttar Pradesh","Saharanpur, Uttar Pradesh",
  "Gorakhpur, Uttar Pradesh","Noida, Uttar Pradesh","Firozabad, Uttar Pradesh",
  "Jhansi, Uttar Pradesh","Muzaffarnagar, Uttar Pradesh","Mathura, Uttar Pradesh",
  "Rampur, Uttar Pradesh","Shahjahanpur, Uttar Pradesh","Farrukhabad, Uttar Pradesh",
  "Mau, Uttar Pradesh","Hapur, Uttar Pradesh","Etawah, Uttar Pradesh",
  "Mirzapur, Uttar Pradesh","Bulandshahr, Uttar Pradesh","Sambhal, Uttar Pradesh",
  "Amroha, Uttar Pradesh","Hardoi, Uttar Pradesh","Fatehpur, Uttar Pradesh",
  "Raebareli, Uttar Pradesh","Orai, Uttar Pradesh","Sitapur, Uttar Pradesh",
  "Bahraich, Uttar Pradesh","Modinagar, Uttar Pradesh","Unnao, Uttar Pradesh",
  "Jaunpur, Uttar Pradesh","Lakhimpur, Uttar Pradesh","Hathras, Uttar Pradesh",
  "Banda, Uttar Pradesh","Pilibhit, Uttar Pradesh","Barabanki, Uttar Pradesh",
  "Khurja, Uttar Pradesh","Gonda, Uttar Pradesh","Mainpuri, Uttar Pradesh",
  "Lalitpur, Uttar Pradesh","Etah, Uttar Pradesh","Deoria, Uttar Pradesh",
  "Bijnor, Uttar Pradesh","Greater Noida, Uttar Pradesh",

  // Uttarakhand
  "Dehradun, Uttarakhand","Haridwar, Uttarakhand","Roorkee, Uttarakhand",
  "Haldwani, Uttarakhand","Rudrapur, Uttarakhand","Kashipur, Uttarakhand",
  "Rishikesh, Uttarakhand","Kotdwar, Uttarakhand","Nainital, Uttarakhand",

  // West Bengal
  "Kolkata, West Bengal","Asansol, West Bengal","Siliguri, West Bengal",
  "Durgapur, West Bengal","Bardhaman, West Bengal","Malda, West Bengal",
  "Baharampur, West Bengal","Habra, West Bengal","Kharagpur, West Bengal",
  "Shantipur, West Bengal","Dankuni, West Bengal","Dhulian, West Bengal",
  "Ranaghat, West Bengal","Haldia, West Bengal","Raiganj, West Bengal",
  "Krishnanagar, West Bengal","Nabadwip, West Bengal","Medinipur, West Bengal",
  "Jalpaiguri, West Bengal","Balurghat, West Bengal","Basirhat, West Bengal",
  "Bankura, West Bengal","Chakdaha, West Bengal","Darjeeling, West Bengal",
  "Alipurduar, West Bengal","Purulia, West Bengal","Baruipur, West Bengal",
  "Bangaon, West Bengal","Cooch Behar, West Bengal",

  // Union Territories
  "Chandigarh, Chandigarh","Puducherry, Puducherry","Silvassa, Dadra and Nagar Haveli",
  "Daman, Daman and Diu","Diu, Daman and Diu","Kavaratti, Lakshadweep",
  "Port Blair, Andaman and Nicobar Islands","Leh, Ladakh","Kargil, Ladakh",
  "Srinagar, Jammu and Kashmir","Jammu, Jammu and Kashmir",
];

export default INDIAN_CITIES;
