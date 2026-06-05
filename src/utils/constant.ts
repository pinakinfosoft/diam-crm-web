export const MasterType: any = {

  Metal: "metal_master",
  Metal_tone: "metal_tone_master",
  Metal_karat: "metal_karat_master",

  Stone: "stone_master",
  Stone_carat: "stone_carat_master",
  Stone_shape: "stone_shape_master",

  Diamond_color: "diamond_color_master",
  Diamond_white_color: "white_color_master", 
  Diamond_clarity: "diamond_clarity_master",
  Diamond_cut: "diamond_cut_master",
  Diamond_certificate: "diamond_certificate_master",
  Diamond_process: "diamond_process_master",

  Item_size: "item_size_master",
  Item_length: "item_length_master",

  fluorescenceIntensity: "fluorescence_intensity_master",
  fluorescenceColor: "fluorescence_color_master",
  fluorescenceMaster: "fluorescence_master",

  fancyColor: "fancy_color_master",
  fancyColorIntensity: "fancy_color_intensity_master",
  fancyColorOvertone: "fancy_color_overtone_master",

  GirdleThin: "girdle_thin_master",
  GirdleThick: "girdle_thick_master",
  GirdleCondition: "girdle_condition_master",

  pair: "pair_master",
  pairSeparable: "pair_separable_master",
  pairStock: "pair_stock_master",

  centerInclusion: "center_inclusion_master",
  blackInclusion: "black_inclusion_master",

  lab: "lab_master",
  labLocation: "lab_location_master",


  Setting_style: "setting_style_master",
  Tag: "tag_master",
  Brand: "brand_master",
  Availability: "availability_master",
  Polish: "polish_master",
  symmetry: "symmetry_master",
  culetCondition: "culet_condition_master",
  LaserInscription: "laser_inscription_master",
  certComment: "cert_comment_master",
  TimeToLocation: "time_to_location_master",
  parcelStones: "parcel_stones_master",
  tradeShow: "trade_show_master",
  shade: "shade_master",
  ReportType: "report_type_master",
  milky: "milky_master",
  BGM: "bgm_master",
  HandA: "H&A_master",
  color: "color_intensity_master",
  Tax: "tax_master",

  growthType: "growth_type_master",
  EyeClean: "eye_clean",
  Treatment: "treatment_master",
  Country: "country",
  City: "city",
  State: "state",

  Payment_Method: "payment_method",
}

export const ProductType: any = {
  diamond: "Diamond",
  jewelry: "Jewelry",
  loose_diamond: " Smalls Diamond"
}

export const PAYMENT_STATUS: any = {
    UNPAID: 'unpaid',
    PARTIALLY_PAID: 'partially_paid',
    PAID: 'paid',
    OVERPAID: 'overpaid',
    CANCELLED: 'cancelled'
};

export const shapesData = [
  { id: 1, src: "/matching-pair-diamond/1.png", name: "Baguette Tapered" },
  { id: 2, src: "/matching-pair-diamond/2.png", name: "Trapezoid" },
  { id: 3, src: "/matching-pair-diamond/3.png", name: "Trapezoid Step" },
  { id: 4, src: "/matching-pair-diamond/4.png", name: "Trillion" },
  { id: 5, src: "/matching-pair-diamond/5.png", name: "Triangle" },
  { id: 6, src: "/matching-pair-diamond/6.png", name: "Half Moon" },
  { id: 7, src: "/matching-pair-diamond/7.png", name: "Half Moon Step" },
  { id: 8, src: "/matching-pair-diamond/8.png", name: "Straight Bag" },
  { id: 9, src: "/matching-pair-diamond/9.png", name: "Oval" },
  { id: 10, src: "/matching-pair-diamond/10.png", name: "Emerald" },
  { id: 11, src: "/matching-pair-diamond/11.png", name: "Princess" },
  { id: 12, src: "/matching-pair-diamond/12.png", name: "Heart" },
  { id: 13, src: "/matching-pair-diamond/13.png", name: "Marquise" },
  { id: 14, src: "/matching-pair-diamond/14.png", name: "Cadillac" },
  { id: 15, src: "/matching-pair-diamond/15.png", name: "Asscher" },
  { id: 16, src: "/matching-pair-diamond/16.png", name: "Radiant" },
  { id: 17, src: "/matching-pair-diamond/17.png", name: "Round" },
  { id: 18, src: "/matching-pair-diamond/18.png", name: "Pear" },
  { id: 19, src: "/matching-pair-diamond/19.png", name: "Kite" },
  { id: 20, src: "/matching-pair-diamond/20.png", name: "Bullet" },
  { id: 21, src: "/matching-pair-diamond/21.png", name: "Shield" },
  { id: 22, src: "/matching-pair-diamond/22.png", name: "Cushion" },
  { id: 23, src: "/matching-pair-diamond/23.png", name: "Calfs Head" },
  { id: 24, src: "/matching-pair-diamond/24.png", name: "Lozenge" },
  { id: 25, src: "/matching-pair-diamond/25.png", name: "Oval Step" },
  { id: 26, src: "/matching-pair-diamond/26.png", name: "Butterfly" },
  { id: 27, src: "/matching-pair-diamond/27.png", name: "Star" },
  { id: 28, src: "/matching-pair-diamond/28.png", name: "Briolette" },
  { id: 29, src: "/matching-pair-diamond/29.png", name: "Dutch Marquise" },
  { id: 30, src: "/matching-pair-diamond/30.png", name: "Hexagon Bri" },
  { id: 31, src: "/matching-pair-diamond/31.png", name: "Portugal Cut" },
  { id: 32, src: "/matching-pair-diamond/32.png", name: "Criss Cut" },
  { id: 33, src: "/matching-pair-diamond/33.png", name: "Double Rose Cut" },
  { id: 34, src: "/matching-pair-diamond/34.png", name: "Flower" },
  { id: 35, src: "/matching-pair-diamond/35.png", name: "Old European" },
  { id: 36, src: "/matching-pair-diamond/36.png", name: "Other" },
];

export const colors = ["D", "E", "F", "G", "H", "I", "J", "K"];
export const clarity = ["IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2", "I1"];

export const polish = ["Good", "Excelent", "Very Good"];
export const symmetry = ["Excelent", "Good", "Very Good"];


export const shade = ["Yellow", "White"];
export const cutGrade = ["Excelent", "Good", "Very Good"];

export const fluorescence = ["Very Slight", "Strong", "Slight", "None"];
export const colorIntensity = ["Fancy", "Fancy Light"];

export const listData = [
  { id: "1", label: "A", shape: "ASSCHER", weight: "0.29", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 36.25, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "2", label: "M", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "3", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "4", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "5", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "6", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "7", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "8", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "9", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "10", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "11", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "12", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "13", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "14", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "15", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "16", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "17", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "18", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "19", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "20", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "21", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "22", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "23", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "24", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "25", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "26", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "27", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "28", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "29", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "30", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
  { id: "31", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video.mp4", image: "/image/image.jpg" },
  { id: "32", label: "A", shape: "ASSCHER", weight: "0.30", color: "E", clarity: "VS1", pricePerCt: 125, totalPrice: 37.50, video: "/video/video2.mp4", image: "/image/image.jpg" },
];






export const growthType = [
  {
    "value": "HPHT",
    "label": "HPHT"
  },
  {
    "value": "CVD",
    "label": "CVD"
  },
]

export const status = [
  {
    "value": "available",
    "label": "AVAILABLE"
  },
  {
    "value": "sold",
    "label": "SOLD"
  },
  {
    "value": "memo",
    "label": "MEMO"
  },
]

export const culet = [
  {
    "value": "NON",
    "label": "NON"
  },
  {
    "value": "VSM",
    "label": "VSM"
  },
  {
    "value": "SML",
    "label": "SML"
  },
]


export const cutGradeData = [
  {
    "value": "GOOD",
    "label": "GOOD"
  },
  {
    "value": "EXCELENT",
    "label": "EXCELENT"
  },
  {
    "value": "VERY GOOD",
    "label": "VERY GOOD"
  },
]