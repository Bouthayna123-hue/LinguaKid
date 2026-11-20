export interface MockQuizItem {
  id: string;
  emoji: string;
  frenchWord: string;
  arabicWord: string;
  englishWord: string;
}

export const MOCK_QUIZ_ITEMS: Record<string, MockQuizItem[]> = {
  animals: [
    { id: 'a1', emoji: '🐱', frenchWord: 'Chat', arabicWord: 'قط', englishWord: 'Cat' },
    { id: 'a2', emoji: '🐶', frenchWord: 'Chien', arabicWord: 'كلب', englishWord: 'Dog' },
    { id: 'a3', emoji: '🦁', frenchWord: 'Lion', arabicWord: 'أسد', englishWord: 'Lion' },
    { id: 'a4', emoji: '🐘', frenchWord: 'Éléphant', arabicWord: 'فيل', englishWord: 'Elephant' },
    { id: 'a5', emoji: '🐰', frenchWord: 'Lapin', arabicWord: 'أرنب', englishWord: 'Rabbit' },
    { id: 'a6', emoji: '🐸', frenchWord: 'Grenouille', arabicWord: 'ضفدع', englishWord: 'Frog' },
    { id: 'a7', emoji: '🐦', frenchWord: 'Oiseau', arabicWord: 'طائر', englishWord: 'Bird' },
    { id: 'a8', emoji: '🐠', frenchWord: 'Poisson', arabicWord: 'سمكة', englishWord: 'Fish' },
    { id: 'a9', emoji: '🦊', frenchWord: 'Renard', arabicWord: 'ثعلب', englishWord: 'Fox' },
    { id: 'a10', emoji: '🐢', frenchWord: 'Tortue', arabicWord: 'سلحفاة', englishWord: 'Turtle' }
  ],
  colors: [
    { id: 'c1', emoji: '🔴', frenchWord: 'Rouge', arabicWord: 'أحمر', englishWord: 'Red' },
    { id: 'c2', emoji: '🔵', frenchWord: 'Bleu', arabicWord: 'أزرق', englishWord: 'Blue' },
    { id: 'c3', emoji: '🟢', frenchWord: 'Vert', arabicWord: 'أخضر', englishWord: 'Green' },
    { id: 'c4', emoji: '🟡', frenchWord: 'Jaune', arabicWord: 'أصفر', englishWord: 'Yellow' },
    { id: 'c5', emoji: '🟠', frenchWord: 'Orange', arabicWord: 'برتقالي', englishWord: 'Orange' },
    { id: 'c6', emoji: '🟣', frenchWord: 'Violet', arabicWord: 'بنفسجي', englishWord: 'Purple' },
    { id: 'c7', emoji: '⚫', frenchWord: 'Noir', arabicWord: 'أسود', englishWord: 'Black' },
    { id: 'c8', emoji: '⚪', frenchWord: 'Blanc', arabicWord: 'أبيض', englishWord: 'White' },
    { id: 'c9', emoji: '🩷', frenchWord: 'Rose', arabicWord: 'وردي', englishWord: 'Pink' },
    { id: 'c10', emoji: '🟤', frenchWord: 'Marron', arabicWord: 'بني', englishWord: 'Brown' }
  ],
  numbers: [
    { id: 'n1', emoji: '1️⃣', frenchWord: 'Un', arabicWord: 'واحد', englishWord: 'One' },
    { id: 'n2', emoji: '2️⃣', frenchWord: 'Deux', arabicWord: 'اثنان', englishWord: 'Two' },
    { id: 'n3', emoji: '3️⃣', frenchWord: 'Trois', arabicWord: 'ثلاثة', englishWord: 'Three' },
    { id: 'n4', emoji: '4️⃣', frenchWord: 'Quatre', arabicWord: 'أربعة', englishWord: 'Four' },
    { id: 'n5', emoji: '5️⃣', frenchWord: 'Cinq', arabicWord: 'خمسة', englishWord: 'Five' },
    { id: 'n6', emoji: '6️⃣', frenchWord: 'Six', arabicWord: 'ستة', englishWord: 'Six' },
    { id: 'n7', emoji: '7️⃣', frenchWord: 'Sept', arabicWord: 'سبعة', englishWord: 'Seven' },
    { id: 'n8', emoji: '8️⃣', frenchWord: 'Huit', arabicWord: 'ثمانية', englishWord: 'Eight' },
    { id: 'n9', emoji: '9️⃣', frenchWord: 'Neuf', arabicWord: 'تسعة', englishWord: 'Nine' },
    { id: 'n10', emoji: '🔟', frenchWord: 'Dix', arabicWord: 'عشرة', englishWord: 'Ten' }
  ],
  fruits: [
    { id: 'f1', emoji: '🍎', frenchWord: 'Pomme', arabicWord: 'تفاحة', englishWord: 'Apple' },
    { id: 'f2', emoji: '🍌', frenchWord: 'Banane', arabicWord: 'موزة', englishWord: 'Banana' },
    { id: 'f3', emoji: '🍊', frenchWord: 'Orange', arabicWord: 'برتقالة', englishWord: 'Orange' },
    { id: 'f4', emoji: '🍇', frenchWord: 'Raisin', arabicWord: 'عنب', englishWord: 'Grapes' },
    { id: 'f5', emoji: '🍓', frenchWord: 'Fraise', arabicWord: 'فراولة', englishWord: 'Strawberry' },
    { id: 'f6', emoji: '🍉', frenchWord: 'Pastèque', arabicWord: 'بطيخ', englishWord: 'Watermelon' },
    { id: 'f7', emoji: '🥕', frenchWord: 'Carotte', arabicWord: 'جزرة', englishWord: 'Carrot' },
    { id: 'f8', emoji: '🥦', frenchWord: 'Brocoli', arabicWord: 'بروكلي', englishWord: 'Broccoli' },
    { id: 'f9', emoji: '🥔', frenchWord: 'Pomme de terre', arabicWord: 'بطاطا', englishWord: 'Potato' },
    { id: 'f10', emoji: '🥬', frenchWord: 'Salade', arabicWord: 'خس', englishWord: 'Lettuce' }
  ],
  body: [
    { id: 'b1', emoji: '🧠', frenchWord: 'Tête', arabicWord: 'رأس', englishWord: 'Head' },
    { id: 'b2', emoji: '👁️', frenchWord: 'Yeux', arabicWord: 'عيون', englishWord: 'Eyes' },
    { id: 'b3', emoji: '👂', frenchWord: 'Oreilles', arabicWord: 'آذان', englishWord: 'Ears' },
    { id: 'b4', emoji: '👃', frenchWord: 'Nez', arabicWord: 'أنف', englishWord: 'Nose' },
    { id: 'b5', emoji: '👄', frenchWord: 'Bouche', arabicWord: 'فم', englishWord: 'Mouth' },
    { id: 'b6', emoji: '✋', frenchWord: 'Mains', arabicWord: 'أيد', englishWord: 'Hands' },
    { id: 'b7', emoji: '🦶', frenchWord: 'Pieds', arabicWord: 'أقدام', englishWord: 'Feet' },
    { id: 'b8', emoji: '💪', frenchWord: 'Bras', arabicWord: 'ذراعان', englishWord: 'Arms' },
    { id: 'b9', emoji: '🦵', frenchWord: 'Jambes', arabicWord: 'ساقان', englishWord: 'Legs' },
    { id: 'b10', emoji: '👂', frenchWord: 'Doigts', arabicWord: 'أصابع', englishWord: 'Fingers' }
  ],
  family: [
    { id: 'fm1', emoji: '👩', frenchWord: 'Mère', arabicWord: 'أم', englishWord: 'Mother' },
    { id: 'fm2', emoji: '👨', frenchWord: 'Père', arabicWord: 'أب', englishWord: 'Father' },
    { id: 'fm3', emoji: '👧', frenchWord: 'Sœur', arabicWord: 'أخت', englishWord: 'Sister' },
    { id: 'fm4', emoji: '👦', frenchWord: 'Frère', arabicWord: 'أخ', englishWord: 'Brother' },
    { id: 'fm5', emoji: '👶', frenchWord: 'Bébé', arabicWord: 'طفل', englishWord: 'Baby' },
    { id: 'fm6', emoji: '👵', frenchWord: 'Grand-mère', arabicWord: 'جدّة', englishWord: 'Grandmother' },
    { id: 'fm7', emoji: '👴', frenchWord: 'Grand-père', arabicWord: 'جدّ', englishWord: 'Grandfather' },
    { id: 'fm8', emoji: '👨‍👩‍👧', frenchWord: 'Famille', arabicWord: 'عائلة', englishWord: 'Family' },
    { id: 'fm9', emoji: '🧒', frenchWord: 'Enfant', arabicWord: 'طفل', englishWord: 'Child' },
    { id: 'fm10', emoji: '👩‍👦', frenchWord: 'Maman', arabicWord: 'والدة', englishWord: 'Mom' }
  ],
  transport: [
    { id: 't1', emoji: '🚗', frenchWord: 'Voiture', arabicWord: 'سيارة', englishWord: 'Car' },
    { id: 't2', emoji: '🚌', frenchWord: 'Bus', arabicWord: 'حافلة', englishWord: 'Bus' },
    { id: 't3', emoji: '🚆', frenchWord: 'Train', arabicWord: 'قطار', englishWord: 'Train' },
    { id: 't4', emoji: '✈️', frenchWord: 'Avion', arabicWord: 'طائرة', englishWord: 'Airplane' },
    { id: 't5', emoji: '🚲', frenchWord: 'Vélo', arabicWord: 'دراجة', englishWord: 'Bicycle' },
    { id: 't6', emoji: '⛵', frenchWord: 'Bateau', arabicWord: 'قارب', englishWord: 'Boat' },
    { id: 't7', emoji: '🏍️', frenchWord: 'Moto', arabicWord: 'دراجة نارية', englishWord: 'Motorcycle' },
    { id: 't8', emoji: '🚑', frenchWord: 'Ambulance', arabicWord: 'سيارة إسعاف', englishWord: 'Ambulance' },
    { id: 't9', emoji: '🚕', frenchWord: 'Taxi', arabicWord: 'سيارة أجرة', englishWord: 'Taxi' },
    { id: 't10', emoji: '🚚', frenchWord: 'Camion', arabicWord: 'شاحنة', englishWord: 'Truck' }
  ],
  nature: [
    { id: 'nt1', emoji: '☀️', frenchWord: 'Soleil', arabicWord: 'شمس', englishWord: 'Sun' },
    { id: 'nt2', emoji: '🌙', frenchWord: 'Lune', arabicWord: 'قمر', englishWord: 'Moon' },
    { id: 'nt3', emoji: '⭐', frenchWord: 'Étoiles', arabicWord: 'نجوم', englishWord: 'Stars' },
    { id: 'nt4', emoji: '🌧️', frenchWord: 'Pluie', arabicWord: 'مطر', englishWord: 'Rain' },
    { id: 'nt5', emoji: '☁️', frenchWord: 'Nuage', arabicWord: 'سحابة', englishWord: 'Cloud' },
    { id: 'nt6', emoji: '💨', frenchWord: 'Vent', arabicWord: 'رياح', englishWord: 'Wind' },
    { id: 'nt7', emoji: '🌳', frenchWord: 'Arbre', arabicWord: 'شجرة', englishWord: 'Tree' },
    { id: 'nt8', emoji: '🌸', frenchWord: 'Fleur', arabicWord: 'زهرة', englishWord: 'Flower' },
    { id: 'nt9', emoji: '🌈', frenchWord: 'Arc-en-ciel', arabicWord: 'قوس قزح', englishWord: 'Rainbow' },
    { id: 'nt10', emoji: '❄️', frenchWord: 'Neige', arabicWord: 'ثلج', englishWord: 'Snow' }
  ],
  school: [
    { id: 's1', emoji: '📖', frenchWord: 'Livre', arabicWord: 'كتاب', englishWord: 'Book' },
    { id: 's2', emoji: '✏️', frenchWord: 'Crayon', arabicWord: 'قلم رصاص', englishWord: 'Pencil' },
    { id: 's3', emoji: '🖊️', frenchWord: 'Stylo', arabicWord: 'قلم', englishWord: 'Pen' },
    { id: 's4', emoji: '🧽', frenchWord: 'Gomme', arabicWord: 'ممحاة', englishWord: 'Eraser' },
    { id: 's5', emoji: '📏', frenchWord: 'Règle', arabicWord: 'مسطرة', englishWord: 'Ruler' },
    { id: 's6', emoji: '🎒', frenchWord: 'Sac d’école', arabicWord: 'حقيبة مدرسة', englishWord: 'Schoolbag' },
    { id: 's7', emoji: '📓', frenchWord: 'Cahier', arabicWord: 'دفتر', englishWord: 'Notebook' },
    { id: 's8', emoji: '✂️', frenchWord: 'Ciseaux', arabicWord: 'مقص', englishWord: 'Scissors' },
    { id: 's9', emoji: '🖍️', frenchWord: 'Craies', arabicWord: 'ألوان شمعية', englishWord: 'Crayons' },
    { id: 's10', emoji: '🎓', frenchWord: 'École', arabicWord: 'مدرسة', englishWord: 'School' }
  ],
  clothes: [
    { id: 'cl1', emoji: '👕', frenchWord: 'Chemise', arabicWord: 'قميص', englishWord: 'Shirt' },
    { id: 'cl2', emoji: '👖', frenchWord: 'Pantalon', arabicWord: 'بنطال', englishWord: 'Trousers' },
    { id: 'cl3', emoji: '👗', frenchWord: 'Robe', arabicWord: 'فستان', englishWord: 'Dress' },
    { id: 'cl4', emoji: '👟', frenchWord: 'Chaussures', arabicWord: 'حذاء', englishWord: 'Shoes' },
    { id: 'cl5', emoji: '🧦', frenchWord: 'Chaussettes', arabicWord: 'جوارب', englishWord: 'Socks' },
    { id: 'cl6', emoji: '🧥', frenchWord: 'Veste', arabicWord: 'سترة', englishWord: 'Jacket' },
    { id: 'cl7', emoji: '🧢', frenchWord: 'Casquette', arabicWord: 'قبعة', englishWord: 'Hat' },
    { id: 'cl8', emoji: '👚', frenchWord: 'Jupe', arabicWord: 'تنورة', englishWord: 'Skirt' },
    { id: 'cl9', emoji: '🧣', frenchWord: 'Écharpe', arabicWord: 'وشاح', englishWord: 'Scarf' },
    { id: 'cl10', emoji: '🧤', frenchWord: 'Gants', arabicWord: 'قفازات', englishWord: 'Gloves' }
  ]
};
