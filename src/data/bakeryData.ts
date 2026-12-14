import { CakeProduct } from '../types/bakery';

export const HERO_CAKE_IMAGE = '/src/assets/images/hero_veer_cake_3d_1797214682258.jpg';
export const ABOUT_BAKERY_IMAGE = '/src/assets/images/about_bakery_3d_1797214683718.jpg';

export const CAKE_PRODUCTS: CakeProduct[] = [
  {
    id: 'strawberry-cake',
    name: 'เค้กสตรอว์เบอร์รี',
    englishName: 'Strawberry Cream Cake',
    category: 'layer-cake',
    categoryLabel: 'เค้กปอนด์',
    servingLabel: 'ขนาด 1 ปอนด์ (6–8 ชิ้น)',
    price: 690,
    description:
      'สปันจ์เค้กวานิลลานุ่มฟูสลับชั้นวิปปิ้งครีมนมสดฮอกไกโดและสตรอว์เบอร์รีสดคัดลูกโต รสเปรี้ยวอมหวานละมุนลิ้น',
    ingredients: ['สตรอว์เบอร์รีสดคัดพิเศษ', 'วิปปิ้งครีมนมสดแท้', 'เนื้อเค้กสปันจ์วานิลลา'],
    image: '/src/assets/images/cake_strawberry_3d_1797214684215.jpg',
    accentTone: 'rose',
    featuredTag: 'ขายดีอันดับ 1',
  },
  {
    id: 'chocolate-cake',
    name: 'เค้กช็อกโกแลต',
    englishName: 'Rich Cocoa Fudge Cake',
    category: 'layer-cake',
    categoryLabel: 'เค้กปอนด์',
    servingLabel: 'ขนาด 1 ปอนด์ (6–8 ชิ้น)',
    price: 720,
    description:
      'เค้กช็อกโกแลตเนื้อฉ่ำเข้มข้นจากดาร์กช็อกโกแลตแท้ 70% ราดกานาชช็อกโกแลตเงางามและครีมโกโก้ตีสด',
    ingredients: ['ดาร์กช็อกโกแลตเบลเยียม 70%', 'ผงโกโก้พรีเมียม', 'เนยสดแท้ไร้ไขมันทรานส์'],
    image: '/src/assets/images/cake_chocolate_3d_1797214683112.jpg',
    accentTone: 'cocoa',
    featuredTag: 'เข้มข้นพิเศษ',
  },
  {
    id: 'vanilla-cake',
    name: 'เค้กวานิลลา',
    englishName: 'Vanilla Bean Buttercream',
    category: 'layer-cake',
    categoryLabel: 'เค้กปอนด์',
    servingLabel: 'ขนาด 1 ปอนด์ (6–8 ชิ้น)',
    price: 650,
    description:
      'ความคลาสสิกแสนอบอุ่นจากฝักวานิลลาแท้ ผสานบัตเตอร์ครีมเนื้อเนียนเบาสีครีมนวล หอมหวานกำลังดีไม่เลี่ยน',
    ingredients: ['ฝักวานิลลามาดากัสการ์แท้', 'เนยสดเกรดพรีเมียม', 'ไข่ไก่สดจากฟาร์ม'],
    image: '/src/assets/images/cake_vanilla_3d_1797214684368.jpg',
    accentTone: 'cream',
    featuredTag: 'รสคลาสสิก',
  },
  {
    id: 'assorted-cupcakes',
    name: 'คัพเค้ก',
    englishName: 'Signature 3D Cupcakes Box',
    category: 'cupcake',
    categoryLabel: 'คัพเค้ก',
    servingLabel: 'กล่อง 6 ชิ้น คละ 3 รสชาติ',
    price: 390,
    description:
      'คัพเค้กโฮมเมดน่ารัก 3 รสชาติยอดนิยม ทั้งสตรอว์เบอร์รี ช็อกโกแลต และวานิลลา บีบครีมทรง 3D หวานละมุนในถ้วยกระดาษอบอย่างดี',
    ingredients: ['คละรสสตรอว์เบอร์รี-ช็อกโกแลต-วานิลลา', 'แป้งเค้กเนื้อละเอียด', 'ตกแต่งครีมสดทำมือ'],
    image: '/src/assets/images/cake_cupcakes_3d_1797214684151.jpg',
    accentTone: 'rose',
    featuredTag: 'เหมาะเป็นของขวัญ',
  },
];

export const BAKERY_HIGHLIGHTS = [
  {
    step: '01',
    title: 'วัตถุดิบคุณภาพคัดพิเศษ',
    description:
      'เราเลือกใช้เนยสดแท้ 100% ปราศจากไขมันทรานส์ ช็อกโกแลตแท้จากเบลเยียม ฝักวานิลลาแท้ และผลไม้สดใหม่ทุกเช้า',
  },
  {
    step: '02',
    title: 'อบสดใหม่ตามออเดอร์ด้วยความใส่ใจ',
    description:
      'ทุกก้อนอบสดใหม่วันต่อวัน ควบคุมความหวานให้พอดีคำ เพื่อให้เนื้อเค้กนุ่มฟู หอมกรุ่น และทานได้อร่อยทั้งครอบครัว',
  },
  {
    step: '03',
    title: 'ดีไซน์ 3D น่ารักอบอุ่นหัวใจ',
    description:
      'ตกแต่งหน้าเค้กในโทนสีชมพู ครีม และน้ำตาลอย่างประณีต เติมความสุขให้ทุกวันธรรมดาและวันพิเศษของคุณ',
  },
];

export const CONTACT_INFO = {
  facebookName: 'Veer CupCaka Bakery',
  facebookUrl: 'https://www.facebook.com',
  lineId: '@veercupcaka',
  lineUrl: 'https://line.me',
  phoneDisplay: '089-456-7890',
  phoneHref: 'tel:0894567890',
  hours: 'เปิดบริการทุกวัน 09:00 – 19:30 น.',
  address: '99/12 ซอยหวานละมุน ถนนเบเกอรี่ เขตปทุมวัน กรุงเทพมหานคร 10330',
};
