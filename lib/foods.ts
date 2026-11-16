import type { FoodItem, PlateAmounts, ServingUnit } from "./nutrition";

// Built-in food list for the nutrition journal.
// Values are typical figures per listed serving, rounded from USDA FoodData Central
// reference foods. They are estimates: brands and preparation change the numbers.
// Names are [en, es, fr, pt, de, it, id].
// plate = MyPlate equivalents per serving (cups for fruits/vegetables/dairy, ounces for grains/protein).

type Names = readonly [string, string, string, string, string, string, string];

function f(
  id: string, names: Names, amount: number, unit: ServingUnit, grams: number,
  calories: number, protein: number, carbs: number, fat: number, fiber: number,
  plate?: PlateAmounts,
): FoodItem {
  return { id, names, amount, unit, grams, calories, protein, carbs, fat, fiber, plate };
}

export const FOODS: readonly FoodItem[] = [
  // ── Fruits ──
  f("apple", ["Apple", "Manzana", "Pomme", "Maçã", "Apfel", "Mela", "Apel"], 1, "medium", 182, 95, 0.5, 25, 0.3, 4.4, { fruits: 1 }),
  f("banana", ["Banana", "Plátano", "Banane", "Banana", "Banane", "Banana", "Pisang"], 1, "medium", 118, 105, 1.3, 27, 0.4, 3.1, { fruits: 0.75 }),
  f("orange", ["Orange", "Naranja", "Orange", "Laranja", "Orange", "Arancia", "Jeruk"], 1, "medium", 131, 62, 1.2, 15.4, 0.2, 3.1, { fruits: 0.75 }),
  f("strawberries", ["Strawberries", "Fresas", "Fraises", "Morangos", "Erdbeeren", "Fragole", "Stroberi"], 1, "cup", 152, 49, 1, 11.7, 0.5, 3, { fruits: 1 }),
  f("blueberries", ["Blueberries", "Arándanos", "Myrtilles", "Mirtilos", "Heidelbeeren", "Mirtilli", "Bluberi"], 1, "cup", 148, 84, 1.1, 21.4, 0.5, 3.6, { fruits: 1 }),
  f("grapes", ["Grapes", "Uvas", "Raisins", "Uvas", "Weintrauben", "Uva", "Anggur"], 1, "cup", 151, 104, 1.1, 27.3, 0.2, 1.4, { fruits: 1 }),
  f("mango", ["Mango", "Mango", "Mangue", "Manga", "Mango", "Mango", "Mangga"], 1, "cup", 165, 99, 1.4, 24.7, 0.6, 2.6, { fruits: 1 }),
  f("pineapple", ["Pineapple", "Piña", "Ananas", "Abacaxi", "Ananas", "Ananas", "Nanas"], 1, "cup", 165, 82, 0.9, 21.6, 0.2, 2.3, { fruits: 1 }),
  f("watermelon", ["Watermelon", "Sandía", "Pastèque", "Melancia", "Wassermelone", "Anguria", "Semangka"], 1, "cup", 152, 46, 0.9, 11.5, 0.2, 0.6, { fruits: 1 }),
  f("pear", ["Pear", "Pera", "Poire", "Pera", "Birne", "Pera", "Pir"], 1, "medium", 178, 101, 0.6, 27, 0.2, 5.5, { fruits: 1 }),
  f("peach", ["Peach", "Durazno (melocotón)", "Pêche", "Pêssego", "Pfirsich", "Pesca", "Persik"], 1, "medium", 150, 59, 1.4, 14.3, 0.4, 2.3, { fruits: 0.75 }),
  f("kiwi", ["Kiwi", "Kiwi", "Kiwi", "Kiwi", "Kiwi", "Kiwi", "Kiwi"], 1, "medium", 69, 42, 0.8, 10.1, 0.4, 2.1, { fruits: 0.5 }),
  f("orange-juice", ["Orange juice", "Jugo de naranja", "Jus d'orange", "Suco de laranja", "Orangensaft", "Succo d'arancia", "Jus jeruk"], 1, "cup", 248, 112, 1.7, 25.8, 0.5, 0.5, { fruits: 1 }),

  // ── Vegetables ──
  f("avocado", ["Avocado", "Aguacate", "Avocat", "Abacate", "Avocado", "Avocado", "Alpukat"], 100, "g", 100, 160, 2, 8.5, 14.7, 6.7, { vegetables: 0.65 }),
  f("broccoli", ["Broccoli, cooked", "Brócoli cocido", "Brocoli cuit", "Brócolis cozido", "Brokkoli, gegart", "Broccoli cotti", "Brokoli matang"], 1, "cup", 156, 55, 3.7, 11.2, 0.6, 5.1, { vegetables: 1 }),
  f("spinach", ["Spinach, raw", "Espinaca cruda", "Épinards crus", "Espinafre cru", "Spinat, roh", "Spinaci crudi", "Bayam mentah"], 1, "cup", 30, 7, 0.9, 1.1, 0.1, 0.7, { vegetables: 0.5 }),
  f("carrot", ["Carrot", "Zanahoria", "Carotte", "Cenoura", "Karotte", "Carota", "Wortel"], 1, "medium", 61, 25, 0.6, 5.8, 0.1, 1.7, { vegetables: 0.5 }),
  f("tomato", ["Tomato", "Tomate", "Tomate", "Tomate", "Tomate", "Pomodoro", "Tomat"], 1, "medium", 123, 22, 1.1, 4.8, 0.2, 1.5, { vegetables: 0.75 }),
  f("cucumber", ["Cucumber", "Pepino", "Concombre", "Pepino", "Gurke", "Cetriolo", "Mentimun"], 1, "cup", 104, 16, 0.7, 3.8, 0.1, 0.5, { vegetables: 1 }),
  f("bell-pepper", ["Bell pepper", "Pimiento", "Poivron", "Pimentão", "Paprika", "Peperone", "Paprika"], 1, "medium", 119, 31, 1.2, 7.2, 0.4, 2.5, { vegetables: 0.75 }),
  f("onion", ["Onion", "Cebolla", "Oignon", "Cebola", "Zwiebel", "Cipolla", "Bawang bombai"], 1, "medium", 110, 44, 1.2, 10.3, 0.1, 1.9, { vegetables: 0.75 }),
  f("lettuce", ["Lettuce, romaine", "Lechuga romana", "Laitue romaine", "Alface romana", "Römersalat", "Lattuga romana", "Selada romaine"], 1, "cup", 47, 8, 0.6, 1.5, 0.1, 1, { vegetables: 0.5 }),
  f("potato", ["Potato, baked", "Papa (patata) asada", "Pomme de terre au four", "Batata assada", "Ofenkartoffel", "Patata al forno", "Kentang panggang"], 1, "medium", 173, 161, 4.3, 36.6, 0.2, 3.8, { vegetables: 1 }),
  f("sweet-potato", ["Sweet potato, baked", "Camote (batata) asado", "Patate douce au four", "Batata-doce assada", "Süßkartoffel, gebacken", "Patata dolce al forno", "Ubi jalar panggang"], 1, "medium", 114, 103, 2.3, 23.6, 0.2, 3.8, { vegetables: 0.75 }),
  f("corn", ["Corn kernels, cooked", "Maíz cocido", "Maïs cuit", "Milho cozido", "Mais, gegart", "Mais cotto", "Jagung pipil matang"], 1, "cup", 149, 143, 5, 31, 2.2, 3.6, { vegetables: 1 }),
  f("green-beans", ["Green beans, cooked", "Ejotes (judías verdes) cocidos", "Haricots verts cuits", "Vagem cozida", "Grüne Bohnen, gegart", "Fagiolini cotti", "Buncis matang"], 1, "cup", 125, 44, 2.4, 9.9, 0.4, 4, { vegetables: 1 }),
  f("mushrooms", ["Mushrooms, raw", "Champiñones crudos", "Champignons crus", "Cogumelos crus", "Champignons, roh", "Funghi crudi", "Jamur mentah"], 1, "cup", 70, 15, 2.2, 2.3, 0.2, 0.7, { vegetables: 1 }),
  f("zucchini", ["Zucchini, cooked", "Calabacín cocido", "Courgette cuite", "Abobrinha cozida", "Zucchini, gegart", "Zucchine cotte", "Zukini matang"], 1, "cup", 180, 27, 2, 4.8, 0.6, 1.8, { vegetables: 1 }),
  f("cauliflower", ["Cauliflower", "Coliflor", "Chou-fleur", "Couve-flor", "Blumenkohl", "Cavolfiore", "Kembang kol"], 1, "cup", 107, 27, 2.1, 5.3, 0.3, 2.1, { vegetables: 1 }),
  f("peas", ["Green peas, cooked", "Guisantes cocidos", "Petits pois cuits", "Ervilhas cozidas", "Erbsen, gegart", "Piselli cotti", "Kacang polong matang"], 1, "cup", 160, 134, 8.6, 25, 0.4, 8.8, { vegetables: 1 }),
  f("marinara", ["Tomato sauce (marinara)", "Salsa de tomate (marinara)", "Sauce tomate (marinara)", "Molho de tomate (marinara)", "Tomatensauce (Marinara)", "Sugo di pomodoro (marinara)", "Saus tomat (marinara)"], 0.5, "cup", 125, 66, 1.8, 10, 2, 2.4, { vegetables: 0.5 }),
  f("french-fries", ["French fries", "Papas fritas", "Frites", "Batata frita", "Pommes frites", "Patatine fritte", "Kentang goreng"], 100, "g", 100, 312, 3.4, 41, 15, 3.8, { vegetables: 0.75 }),
  f("salsa", ["Salsa", "Salsa picada", "Salsa (sauce mexicaine)", "Salsa mexicana", "Salsa", "Salsa messicana", "Salsa"], 2, "tbsp", 32, 10, 0.5, 2.1, 0.1, 0.6, { vegetables: 0.1 }),

  // ── Grains ──
  f("white-rice", ["White rice, cooked", "Arroz blanco cocido", "Riz blanc cuit", "Arroz branco cozido", "Weißer Reis, gekocht", "Riso bianco cotto", "Nasi putih"], 1, "cup", 158, 205, 4.3, 44.5, 0.4, 0.6, { grains: 2 }),
  f("brown-rice", ["Brown rice, cooked", "Arroz integral cocido", "Riz complet cuit", "Arroz integral cozido", "Naturreis, gekocht", "Riso integrale cotto", "Nasi merah"], 1, "cup", 195, 216, 5, 44.8, 1.8, 3.5, { grains: 2 }),
  f("pasta", ["Pasta, cooked", "Pasta cocida", "Pâtes cuites", "Macarrão cozido", "Nudeln, gekocht", "Pasta cotta", "Pasta matang"], 1, "cup", 140, 221, 8.1, 43.2, 1.3, 2.5, { grains: 2 }),
  f("whole-wheat-bread", ["Whole wheat bread", "Pan integral", "Pain complet", "Pão integral", "Vollkornbrot", "Pane integrale", "Roti gandum utuh"], 1, "slice", 32, 81, 4, 13.8, 1.1, 1.9, { grains: 1 }),
  f("white-bread", ["White bread", "Pan blanco", "Pain blanc", "Pão branco", "Weißbrot", "Pane bianco", "Roti tawar"], 1, "slice", 29, 77, 2.6, 14.3, 1, 0.8, { grains: 1 }),
  f("oatmeal", ["Oatmeal, cooked", "Avena cocida", "Flocons d'avoine cuits (porridge)", "Mingau de aveia", "Haferbrei", "Porridge d'avena", "Bubur oat"], 1, "cup", 234, 158, 5.9, 27.4, 3.2, 4, { grains: 2 }),
  f("oats-dry", ["Rolled oats, dry", "Avena en hojuelas (seca)", "Flocons d'avoine (secs)", "Aveia em flocos (seca)", "Haferflocken (trocken)", "Fiocchi d'avena (secchi)", "Oat kering"], 40, "g", 40, 152, 5.3, 27, 2.6, 4, { grains: 1.4 }),
  f("quinoa", ["Quinoa, cooked", "Quinoa cocida", "Quinoa cuit", "Quinoa cozida", "Quinoa, gekocht", "Quinoa cotta", "Kinoa matang"], 1, "cup", 185, 222, 8.1, 39.4, 3.6, 5.2, { grains: 2 }),
  f("couscous", ["Couscous, cooked", "Cuscús cocido", "Couscous cuit", "Cuscuz marroquino cozido", "Couscous, gekocht", "Couscous cotto", "Kuskus matang"], 1, "cup", 157, 176, 6, 36.5, 0.3, 2.2, { grains: 2 }),
  f("flour-tortilla", ["Flour tortilla (8 in)", "Tortilla de harina (20 cm)", "Tortilla de blé (20 cm)", "Tortilha de trigo (20 cm)", "Weizentortilla (20 cm)", "Tortilla di farina (20 cm)", "Tortilla tepung (20 cm)"], 1, "piece", 49, 146, 3.9, 24.6, 3.6, 1.5, { grains: 1.5 }),
  f("corn-tortilla", ["Corn tortilla", "Tortilla de maíz", "Tortilla de maïs", "Tortilha de milho", "Maistortilla", "Tortilla di mais", "Tortilla jagung"], 1, "piece", 26, 57, 1.5, 11.6, 0.7, 1.6, { grains: 1 }),
  f("bagel", ["Bagel, plain", "Bagel natural", "Bagel nature", "Bagel simples", "Bagel, natur", "Bagel semplice", "Bagel polos"], 1, "piece", 105, 289, 11, 56, 2, 2.4, { grains: 3.5 }),
  f("corn-flakes", ["Corn flakes", "Hojuelas de maíz", "Corn flakes", "Flocos de milho", "Cornflakes", "Corn flakes", "Sereal jagung"], 1, "cup", 28, 100, 2, 24, 0.1, 0.9, { grains: 1 }),
  f("granola", ["Granola", "Granola", "Granola", "Granola", "Knuspermüsli", "Granola", "Granola"], 50, "g", 50, 235, 5.5, 32, 10, 4, { grains: 1.5 }),
  f("popcorn", ["Popcorn, air-popped", "Palomitas sin aceite", "Pop-corn nature", "Pipoca sem óleo", "Popcorn, ohne Fett", "Popcorn senza olio", "Popcorn tanpa minyak"], 3, "cup", 24, 93, 3, 18.6, 1.1, 3.5, { grains: 1 }),
  f("pancake", ["Pancake", "Panqueque (hot cake)", "Pancake", "Panqueca americana", "Pancake", "Pancake", "Panekuk"], 1, "piece", 38, 86, 2.4, 10.8, 3.7, 0.4, { grains: 1 }),
  f("pizza", ["Cheese pizza", "Pizza de queso", "Pizza au fromage", "Pizza de queijo", "Käsepizza", "Pizza margherita", "Pizza keju"], 1, "slice", 107, 285, 12.2, 35.7, 10.4, 2.5, { grains: 2, dairy: 0.5 }),
  f("hamburger", ["Hamburger with bun", "Hamburguesa con pan", "Hamburger", "Hambúrguer com pão", "Hamburger mit Brötchen", "Hamburger con panino", "Hamburger dengan roti"], 1, "piece", 110, 266, 13.3, 30.3, 10.1, 1.1, { grains: 2, protein: 2 }),

  // ── Protein foods ──
  f("chicken-breast", ["Chicken breast, cooked", "Pechuga de pollo cocida", "Blanc de poulet cuit", "Peito de frango cozido", "Hähnchenbrust, gegart", "Petto di pollo cotto", "Dada ayam matang"], 100, "g", 100, 165, 31, 0, 3.6, 0, { protein: 3.5 }),
  f("chicken-thigh", ["Chicken thigh, cooked", "Muslo de pollo cocido", "Cuisse de poulet cuite", "Sobrecoxa de frango cozida", "Hähnchenschenkel, gegart", "Coscia di pollo cotta", "Paha ayam matang"], 100, "g", 100, 209, 26, 0, 10.9, 0, { protein: 3.5 }),
  f("ground-beef", ["Ground beef (85% lean), cooked", "Carne molida de res cocida", "Bœuf haché cuit", "Carne moída cozida", "Rinderhack, gebraten", "Macinato di manzo cotto", "Daging sapi giling matang"], 100, "g", 100, 250, 26, 0, 15, 0, { protein: 3.5 }),
  f("steak", ["Beef steak (sirloin), cooked", "Bistec de res cocido", "Steak de bœuf cuit", "Bife bovino grelhado", "Rindersteak, gebraten", "Bistecca di manzo cotta", "Steik sapi matang"], 100, "g", 100, 243, 27, 0, 14, 0, { protein: 3.5 }),
  f("pork-chop", ["Pork chop, cooked", "Chuleta de cerdo cocida", "Côte de porc cuite", "Costeleta de porco cozida", "Schweinekotelett, gebraten", "Braciola di maiale cotta", "Daging babi matang"], 100, "g", 100, 231, 26, 0, 13.5, 0, { protein: 3.5 }),
  f("turkey-breast", ["Turkey breast, roasted", "Pechuga de pavo asada", "Blanc de dinde rôti", "Peito de peru assado", "Putenbrust, gebraten", "Petto di tacchino arrosto", "Dada kalkun panggang"], 100, "g", 100, 135, 30, 0, 0.7, 0, { protein: 3.5 }),
  f("ham", ["Ham", "Jamón cocido", "Jambon", "Presunto cozido", "Kochschinken", "Prosciutto cotto", "Ham"], 100, "g", 100, 145, 21, 1.5, 5.5, 0, { protein: 3.5 }),
  f("bacon", ["Bacon", "Tocino", "Bacon", "Bacon", "Speck (Bacon)", "Pancetta (bacon)", "Bacon"], 1, "slice", 8, 43, 3, 0.1, 3.3, 0, { protein: 0.25 }),
  f("salmon", ["Salmon, cooked", "Salmón cocido", "Saumon cuit", "Salmão cozido", "Lachs, gegart", "Salmone cotto", "Salmon matang"], 100, "g", 100, 206, 22, 0, 12.4, 0, { protein: 3.5 }),
  f("tuna", ["Tuna, canned in water", "Atún en agua", "Thon au naturel", "Atum em água", "Thunfisch im eigenen Saft", "Tonno al naturale", "Tuna kaleng dalam air"], 100, "g", 100, 116, 25.5, 0, 0.8, 0, { protein: 3.5 }),
  f("shrimp", ["Shrimp, cooked", "Camarones cocidos", "Crevettes cuites", "Camarão cozido", "Garnelen, gegart", "Gamberi cotti", "Udang matang"], 100, "g", 100, 99, 24, 0.2, 0.3, 0, { protein: 3.5 }),
  f("white-fish", ["White fish (cod), cooked", "Pescado blanco (bacalao) cocido", "Poisson blanc (cabillaud) cuit", "Peixe branco (bacalhau) cozido", "Weißfisch (Kabeljau), gegart", "Pesce bianco (merluzzo) cotto", "Ikan putih (kod) matang"], 100, "g", 100, 105, 23, 0, 0.9, 0, { protein: 3.5 }),
  f("egg", ["Egg", "Huevo", "Œuf", "Ovo", "Ei", "Uovo", "Telur"], 1, "large", 50, 72, 6.3, 0.4, 4.8, 0, { protein: 1 }),
  f("egg-white", ["Egg white", "Clara de huevo", "Blanc d'œuf", "Clara de ovo", "Eiklar", "Albume", "Putih telur"], 1, "large", 33, 17, 3.6, 0.2, 0.1, 0, { protein: 0.5 }),
  f("tofu", ["Tofu, firm", "Tofu firme", "Tofu ferme", "Tofu firme", "Tofu, fest", "Tofu compatto", "Tahu padat"], 100, "g", 100, 144, 17.3, 2.8, 8.7, 2.3, { protein: 1.6 }),
  f("tempeh", ["Tempeh", "Tempeh", "Tempeh", "Tempeh", "Tempeh", "Tempeh", "Tempe"], 100, "g", 100, 192, 20.3, 7.6, 10.8, 0, { protein: 3.5 }),
  f("black-beans", ["Black beans, cooked", "Frijoles negros cocidos", "Haricots noirs cuits", "Feijão-preto cozido", "Schwarze Bohnen, gekocht", "Fagioli neri cotti", "Kacang hitam matang"], 1, "cup", 172, 227, 15.2, 40.8, 0.9, 15, { protein: 2, vegetables: 0.5 }),
  f("lentils", ["Lentils, cooked", "Lentejas cocidas", "Lentilles cuites", "Lentilhas cozidas", "Linsen, gekocht", "Lenticchie cotte", "Lentil matang"], 1, "cup", 198, 230, 17.9, 39.9, 0.8, 15.6, { protein: 2, vegetables: 0.5 }),
  f("chickpeas", ["Chickpeas, cooked", "Garbanzos cocidos", "Pois chiches cuits", "Grão-de-bico cozido", "Kichererbsen, gekocht", "Ceci cotti", "Kacang arab matang"], 1, "cup", 164, 269, 14.5, 45, 4.2, 12.5, { protein: 2, vegetables: 0.5 }),
  f("edamame", ["Edamame, shelled", "Edamame sin vaina", "Edamame écossé", "Edamame sem casca", "Edamame, ohne Schote", "Edamame sgusciati", "Edamame kupas"], 1, "cup", 155, 188, 18.4, 13.8, 8.1, 8, { protein: 2, vegetables: 0.5 }),
  f("hummus", ["Hummus", "Hummus", "Houmous", "Homus", "Hummus", "Hummus", "Hummus"], 2, "tbsp", 30, 50, 2.4, 4.3, 2.9, 1.8, { protein: 0.5 }),
  f("peanut-butter", ["Peanut butter", "Mantequilla de maní (cacahuate)", "Beurre de cacahuète", "Pasta de amendoim", "Erdnussbutter", "Burro di arachidi", "Selai kacang"], 1, "tbsp", 16, 94, 3.6, 3.5, 8, 1, { protein: 1 }),
  f("almonds", ["Almonds", "Almendras", "Amandes", "Amêndoas", "Mandeln", "Mandorle", "Kacang almon"], 28, "g", 28, 164, 6, 6.1, 14.2, 3.5, { protein: 2 }),
  f("walnuts", ["Walnuts", "Nueces", "Noix", "Nozes", "Walnüsse", "Noci", "Kenari"], 28, "g", 28, 185, 4.3, 3.9, 18.5, 1.9, { protein: 2 }),
  f("peanuts", ["Peanuts", "Maní (cacahuates)", "Cacahuètes", "Amendoim", "Erdnüsse", "Arachidi", "Kacang tanah"], 28, "g", 28, 161, 7.3, 4.6, 14, 2.4, { protein: 2 }),
  f("chia", ["Chia seeds", "Semillas de chía", "Graines de chia", "Sementes de chia", "Chiasamen", "Semi di chia", "Biji chia"], 1, "tbsp", 12, 58, 2, 5.1, 3.7, 4.1, { protein: 0.85 }),
  f("whey", ["Whey protein powder", "Proteína de suero en polvo", "Protéine de lactosérum en poudre", "Whey protein em pó", "Whey-Proteinpulver", "Proteine del siero in polvere", "Bubuk protein whey"], 30, "g", 30, 120, 24, 3, 1.5, 0),

  // ── Dairy and alternatives ──
  f("whole-milk", ["Whole milk", "Leche entera", "Lait entier", "Leite integral", "Vollmilch", "Latte intero", "Susu murni"], 1, "cup", 244, 149, 7.7, 11.7, 7.9, 0, { dairy: 1 }),
  f("milk-2", ["Milk, 2% fat", "Leche semidescremada", "Lait demi-écrémé", "Leite semidesnatado", "Fettarme Milch", "Latte parzialmente scremato", "Susu rendah lemak"], 1, "cup", 244, 122, 8.1, 11.7, 4.8, 0, { dairy: 1 }),
  f("skim-milk", ["Skim milk", "Leche descremada", "Lait écrémé", "Leite desnatado", "Magermilch", "Latte scremato", "Susu skim"], 1, "cup", 245, 83, 8.3, 12.2, 0.2, 0, { dairy: 1 }),
  f("soy-milk", ["Soy milk, unsweetened", "Bebida de soya sin azúcar", "Boisson de soja non sucrée", "Bebida de soja sem açúcar", "Sojadrink, ungesüßt", "Bevanda di soia senza zucchero", "Susu kedelai tawar"], 1, "cup", 243, 80, 7, 4, 4, 1, { dairy: 1 }),
  f("almond-milk", ["Almond milk, unsweetened", "Bebida de almendra sin azúcar", "Boisson d'amande non sucrée", "Bebida de amêndoa sem açúcar", "Mandeldrink, ungesüßt", "Bevanda di mandorla senza zucchero", "Susu almon tawar"], 1, "cup", 240, 39, 1, 3.4, 2.5, 0.5),
  f("greek-yogurt", ["Greek yogurt, plain nonfat", "Yogur griego natural sin grasa", "Yaourt grec nature 0 %", "Iogurte grego natural desnatado", "Griechischer Joghurt, natur, fettarm", "Yogurt greco bianco magro", "Yogurt Yunani tawar tanpa lemak"], 170, "g", 170, 100, 17.3, 6.1, 0.7, 0, { dairy: 0.75 }),
  f("yogurt", ["Yogurt, plain whole milk", "Yogur natural entero", "Yaourt nature entier", "Iogurte natural integral", "Naturjoghurt, vollfett", "Yogurt bianco intero", "Yogurt tawar"], 1, "cup", 245, 149, 8.5, 11.4, 8, 0, { dairy: 1 }),
  f("cheddar", ["Cheddar cheese", "Queso cheddar", "Cheddar", "Queijo cheddar", "Cheddar", "Cheddar", "Keju cheddar"], 28, "g", 28, 114, 7, 0.4, 9.4, 0, { dairy: 0.67 }),
  f("mozzarella", ["Mozzarella", "Mozzarella", "Mozzarella", "Muçarela", "Mozzarella", "Mozzarella", "Keju mozzarella"], 28, "g", 28, 85, 6.3, 0.6, 6.3, 0, { dairy: 0.67 }),
  f("feta", ["Feta cheese", "Queso feta", "Feta", "Queijo feta", "Feta", "Feta", "Keju feta"], 28, "g", 28, 75, 4, 1.2, 6, 0, { dairy: 0.5 }),
  f("parmesan", ["Parmesan, grated", "Parmesano rallado", "Parmesan râpé", "Parmesão ralado", "Parmesan, gerieben", "Parmigiano grattugiato", "Keju parmesan parut"], 1, "tbsp", 5, 21, 1.9, 0.2, 1.4, 0, { dairy: 0.1 }),
  f("cottage-cheese", ["Cottage cheese, low-fat", "Queso cottage bajo en grasa", "Cottage cheese allégé", "Queijo cottage light", "Hüttenkäse, fettarm", "Fiocchi di latte magri", "Keju cottage rendah lemak"], 0.5, "cup", 113, 92, 12, 5, 2.6, 0, { dairy: 0.25 }),
  f("ice-cream", ["Vanilla ice cream", "Helado de vainilla", "Glace à la vanille", "Sorvete de baunilha", "Vanilleeis", "Gelato alla vaniglia", "Es krim vanila"], 0.5, "cup", 66, 137, 2.3, 15.6, 7.3, 0.5, { dairy: 0.33 }),

  // ── Fats, sweets, snacks and drinks ──
  f("olive-oil", ["Olive oil", "Aceite de oliva", "Huile d'olive", "Azeite de oliva", "Olivenöl", "Olio d'oliva", "Minyak zaitun"], 1, "tbsp", 13.5, 119, 0, 0, 13.5, 0),
  f("butter", ["Butter", "Mantequilla", "Beurre", "Manteiga", "Butter", "Burro", "Mentega"], 1, "tbsp", 14, 102, 0.1, 0, 11.5, 0),
  f("mayonnaise", ["Mayonnaise", "Mayonesa", "Mayonnaise", "Maionese", "Mayonnaise", "Maionese", "Mayones"], 1, "tbsp", 14, 94, 0.1, 0.1, 10.3, 0),
  f("honey", ["Honey", "Miel", "Miel", "Mel", "Honig", "Miele", "Madu"], 1, "tbsp", 21, 64, 0.1, 17.3, 0, 0),
  f("sugar", ["Sugar", "Azúcar", "Sucre", "Açúcar", "Zucker", "Zucchero", "Gula"], 1, "tsp", 4, 16, 0, 4.2, 0, 0),
  f("jam", ["Jam", "Mermelada", "Confiture", "Geleia", "Marmelade", "Marmellata", "Selai buah"], 1, "tbsp", 20, 56, 0.1, 13.8, 0, 0.2),
  f("ketchup", ["Ketchup", "Kétchup", "Ketchup", "Ketchup", "Ketchup", "Ketchup", "Saus tomat botol"], 1, "tbsp", 17, 17, 0.2, 4.7, 0, 0),
  f("soy-sauce", ["Soy sauce", "Salsa de soya", "Sauce soja", "Molho de soja", "Sojasauce", "Salsa di soia", "Kecap asin"], 1, "tbsp", 16, 9, 1.3, 0.8, 0.1, 0.1),
  f("dark-chocolate", ["Dark chocolate (70–85%)", "Chocolate negro (70–85 %)", "Chocolat noir (70–85 %)", "Chocolate amargo (70–85%)", "Zartbitterschokolade (70–85 %)", "Cioccolato fondente (70–85%)", "Cokelat hitam (70–85%)"], 28, "g", 28, 170, 2.2, 13, 12, 3.1),
  f("cookie", ["Chocolate chip cookie", "Galleta con chispas de chocolate", "Cookie aux pépites de chocolat", "Cookie com gotas de chocolate", "Schoko-Cookie", "Biscotto con gocce di cioccolato", "Kukis cokelat chip"], 1, "piece", 16, 78, 0.9, 9.3, 4.5, 0.4),
  f("potato-chips", ["Potato chips", "Papas fritas de bolsa", "Chips", "Batata chips", "Kartoffelchips", "Patatine in busta", "Keripik kentang"], 28, "g", 28, 152, 1.9, 14.9, 9.8, 1.2),
  f("coffee", ["Coffee, black", "Café negro", "Café noir", "Café preto", "Kaffee, schwarz", "Caffè nero", "Kopi hitam"], 1, "cup", 237, 2, 0.3, 0, 0, 0),
  f("cola", ["Cola (regular)", "Refresco de cola", "Soda au cola", "Refrigerante de cola", "Cola", "Cola", "Minuman kola"], 355, "ml", 368, 140, 0, 39, 0, 0),
  f("beer", ["Beer", "Cerveza", "Bière", "Cerveja", "Bier", "Birra", "Bir"], 355, "ml", 356, 153, 1.6, 12.6, 0, 0),
  f("red-wine", ["Red wine", "Vino tinto", "Vin rouge", "Vinho tinto", "Rotwein", "Vino rosso", "Anggur merah"], 150, "ml", 147, 125, 0.1, 3.8, 0, 0),
];

const FOOD_INDEX = new Map(FOODS.map(food => [food.id, food]));

export function findFood(id: string | undefined): FoodItem | undefined {
  return id ? FOOD_INDEX.get(id) : undefined;
}

/** Shown before the visitor has typed anything or logged any food. */
export const STARTER_FOOD_IDS = ["egg", "banana", "oatmeal", "chicken-breast", "white-rice", "greek-yogurt", "avocado", "whole-wheat-bread"];
