// Places a visitor can choose as the "starting point" (instead of using GPS).
// lat / lng = approximate centre of the city or town.
// Used by the Nearest Places section and the Trip Planner.

const locations = [
  // Dhaka Division
  { name: "Dhaka", division: "Dhaka", lat: 23.8103, lng: 90.4125 },
  { name: "Gazipur", division: "Dhaka", lat: 23.9999, lng: 90.4203 },
  { name: "Narayanganj", division: "Dhaka", lat: 23.6238, lng: 90.5 },
  { name: "Tangail", division: "Dhaka", lat: 24.2513, lng: 89.9167 },
  { name: "Faridpur", division: "Dhaka", lat: 23.607, lng: 89.8429 },

  // Chattogram Division
  { name: "Chattogram", division: "Chattogram", lat: 22.3569, lng: 91.7832 },
  { name: "Cox's Bazar", division: "Chattogram", lat: 21.4272, lng: 92.0058 },
  { name: "Cumilla", division: "Chattogram", lat: 23.4607, lng: 91.1809 },
  { name: "Feni", division: "Chattogram", lat: 23.0159, lng: 91.3976 },
  { name: "Noakhali", division: "Chattogram", lat: 22.8696, lng: 91.0995 },
  { name: "Brahmanbaria", division: "Chattogram", lat: 23.9571, lng: 91.1115 },
  { name: "Rangamati", division: "Chattogram", lat: 22.7324, lng: 92.2985 },
  { name: "Khagrachhari", division: "Chattogram", lat: 23.1193, lng: 91.9847 },
  { name: "Bandarban", division: "Chattogram", lat: 22.1953, lng: 92.2184 },

  // Sylhet Division
  { name: "Sylhet", division: "Sylhet", lat: 24.8949, lng: 91.8687 },
  { name: "Sreemangal", division: "Sylhet", lat: 24.3065, lng: 91.7296 },
  { name: "Habiganj", division: "Sylhet", lat: 24.3745, lng: 91.4155 },

  // Khulna Division
  { name: "Khulna", division: "Khulna", lat: 22.8456, lng: 89.5403 },
  { name: "Jashore", division: "Khulna", lat: 23.1634, lng: 89.2182 },
  { name: "Kushtia", division: "Khulna", lat: 23.9013, lng: 89.122 },

  // Barishal Division
  { name: "Barishal", division: "Barishal", lat: 22.701, lng: 90.3535 },
  { name: "Patuakhali", division: "Barishal", lat: 22.3596, lng: 90.3299 },
  { name: "Kuakata", division: "Barishal", lat: 21.8179, lng: 90.1211 },

  // Rajshahi Division
  { name: "Rajshahi", division: "Rajshahi", lat: 24.3745, lng: 88.6042 },
  { name: "Bogura", division: "Rajshahi", lat: 24.8465, lng: 89.3773 },
  { name: "Pabna", division: "Rajshahi", lat: 24.0064, lng: 89.2372 },

  // Rangpur Division
  { name: "Rangpur", division: "Rangpur", lat: 25.7439, lng: 89.2752 },
  { name: "Dinajpur", division: "Rangpur", lat: 25.6279, lng: 88.6332 },

  // Mymensingh Division
  { name: "Mymensingh", division: "Mymensingh", lat: 24.7471, lng: 90.4203 },
];

export default locations;
