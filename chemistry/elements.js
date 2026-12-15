// Atomic numbers, symbols, names, family colors by PubChem classification.
// Electron shell totals use PubChem configurations, except Lr (NIST).
// Weights are abridged CIAAW values. A dash means no standard atomic weight.
// The last two fields are original study clues and explanations.
const rows = [
  [1, "H", "Hydrogen", "nonmetal", "1.0080", [1], "The lightest element and the most common one in the universe.", "Two atoms of this gas combine with one oxygen atom in each water molecule, H₂O."],
  [2, "He", "Helium", "noble", "4.0026", [2], "A very light noble gas that lifts balloons without burning.", "Its atoms have a full first electron shell. Liquid helium helps keep some scientific instruments extremely cold."],
  [3, "Li", "Lithium", "alkali", "6.94", [2, 1], "The lightest metal, widely used in rechargeable phone batteries.", "Its ions move between the two sides of a battery as the battery charges and runs down."],
  [4, "Be", "Beryllium", "earth", "9.0122", [2, 2], "A light, stiff metal used for the gold-coated mirrors of the James Webb Space Telescope.", "It holds its shape well in the extreme cold of space."],
  [5, "B", "Boron", "metalloid", "10.81", [2, 3], "A metalloid in borax and in glass that resists sudden temperature changes.", "Mixed into glass, its compounds help some baking dishes expand less when heated."],
  [6, "C", "Carbon", "nonmetal", "12.011", [2, 4], "The element that forms both diamonds and the graphite in pencils.", "Its atoms link in flat sheets in graphite and in a strong three-dimensional network in diamond."],
  [7, "N", "Nitrogen", "nonmetal", "14.007", [2, 5], "A gas that makes up about 78% of dry air on Earth.", "Living things need it to build proteins. Most plants get it from compounds in the soil."],
  [8, "O", "Oxygen", "nonmetal", "15.999", [2, 6], "The gas that makes up about 21% of dry air and supports most cellular respiration.", "Your cells use it to release energy from food. Each molecule of this gas has two atoms."],
  [9, "F", "Fluorine", "halogen", "18.998", [2, 7], "The most reactive halogen, found in toothpaste as fluoride compounds.", "Fluoride helps strengthen tooth enamel. The pure element is a very reactive gas."],
  [10, "Ne", "Neon", "noble", "20.180", [2, 8], "A noble gas that glows red-orange in classic illuminated signs.", "Electricity gives its atoms energy. They release light as they return to lower energy levels."],
  [11, "Na", "Sodium", "alkali", "22.990", [2, 8, 1], "A soft metal whose ions join chloride ions in table salt.", "Its symbol comes from the Latin name natrium. Its ions help nerves send signals."],
  [12, "Mg", "Magnesium", "earth", "24.305", [2, 8, 2], "A light metal at the center of the green pigment chlorophyll.", "Plants rely on this atom in chlorophyll to help capture energy from sunlight."],
  [13, "Al", "Aluminum", "post", "26.982", [2, 8, 3], "A lightweight metal used in beverage cans, kitchen foil and airplanes.", "A thin layer of oxide forms on its surface and helps protect it from corrosion."],
  [14, "Si", "Silicon", "metalloid", "28.085", [2, 8, 4], "A metalloid at the heart of computer chips and a major part of quartz.", "It is a semiconductor. Engineers control how easily electricity travels through it."],
  [15, "P", "Phosphorus", "nonmetal", "30.974", [2, 8, 5], "An element in the phosphate groups of DNA, ATP and many fertilizers.", "Phosphate groups help link the building blocks of DNA into long strands."],
  [16, "S", "Sulfur", "nonmetal", "32.06", [2, 8, 6], "A yellow nonmetal found near volcanoes and in some amino acids.", "Pairs of its atoms can link different parts of a protein and help hold its shape."],
  [17, "Cl", "Chlorine", "halogen", "35.45", [2, 8, 7], "A greenish-yellow halogen whose compounds disinfect swimming pools.", "Its chloride ions combine with sodium ions to make ordinary table salt."],
  [18, "Ar", "Argon", "noble", "39.95", [2, 8, 8], "The most common noble gas in Earth’s atmosphere.", "It makes up just under 1% of dry air. It protects hot metals from reacting with air during welding."],
  [19, "K", "Potassium", "alkali", "39.098", [2, 8, 8, 1], "A soft metal whose ions help muscles work and are plentiful in bananas.", "Its symbol comes from kalium. Nerve cells use its ions to send signals."],
  [20, "Ca", "Calcium", "earth", "40.078", [2, 8, 8, 2], "A metal whose compounds give bones, teeth and seashells their strength.", "Chalk and limestone both contain its carbonate. Your muscles also use its ions to contract."],
  [21, "Sc", "Scandium", "transition", "44.956", [2, 8, 9, 2], "A light metal named after Scandinavia, sometimes added to aluminum in sports equipment.", "Small amounts help aluminum alloys keep their strength in lightweight frames."],
  [22, "Ti", "Titanium", "transition", "47.867", [2, 8, 10, 2], "A strong, low-density metal used in aircraft and artificial joints.", "Its surface forms a protective oxide. Its dioxide is a white pigment in many paints."],
  [23, "V", "Vanadium", "transition", "50.942", [2, 8, 11, 2], "A metal named after the Norse goddess Vanadis that strengthens tool steels.", "Its compounds can be several colors depending on how many electrons the metal has lost."],
  [24, "Cr", "Chromium", "transition", "51.996", [2, 8, 13, 1], "The metal that makes stainless steel resist rust and gives chrome plating its shine.", "A thin, tightly attached oxide layer slows further corrosion."],
  [25, "Mn", "Manganese", "transition", "54.938", [2, 8, 13, 2], "A metal whose dioxide is used in many ordinary alkaline batteries.", "It also helps plants split water during photosynthesis."],
  [26, "Fe", "Iron", "transition", "55.845", [2, 8, 14, 2], "The main metal in steel and the element that helps hemoglobin carry oxygen.", "Its symbol comes from ferrum. Rust forms when this metal reacts with oxygen and water."],
  [27, "Co", "Cobalt", "transition", "58.933", [2, 8, 15, 2], "A metal famous for the deep blue color its compounds give glass and ceramics.", "Vitamin B12 contains an atom of this element at its center."],
  [28, "Ni", "Nickel", "transition", "58.693", [2, 8, 16, 2], "A silvery metal in many rechargeable batteries and the US five-cent coin.", "Most US five-cent coins contain more copper than this metal, even though the coin is named for it."],
  [29, "Cu", "Copper", "transition", "63.546", [2, 8, 18, 1], "A reddish metal used in electrical wiring that can develop a green coating outdoors.", "It conducts electricity well. A thin layer of its compounds gives the Statue of Liberty its green color."],
  [30, "Zn", "Zinc", "transition", "65.38", [2, 8, 18, 2], "A metal used to coat steel to protect it from rusting, a process called galvanizing.", "It also combines with copper to form brass."],
  [31, "Ga", "Gallium", "post", "69.723", [2, 8, 18, 3], "A silvery metal that melts just above typical room temperature, near 30 °C.", "Its compounds are used in light-emitting diodes, called LEDs."],
  [32, "Ge", "Germanium", "metalloid", "72.630", [2, 8, 18, 4], "A metalloid named after Germany that was used in early transistors.", "Some infrared camera lenses use it because it lets infrared light through."],
  [33, "As", "Arsenic", "metalloid", "74.922", [2, 8, 18, 5], "A metalloid that can contaminate groundwater and forms a semiconductor with gallium.", "The semiconductor made with gallium is used in some solar cells and electronic devices."],
  [34, "Se", "Selenium", "nonmetal", "78.971", [2, 8, 18, 6], "A nonmetal named after the Moon whose electrical conductivity can increase in light.", "It was used in early photocopiers to make an electrical pattern from light."],
  [35, "Br", "Bromine", "halogen", "79.904", [2, 8, 18, 7], "The only nonmetal that is a liquid at ordinary room temperature.", "This red-brown halogen gets its name from a Greek word for a strong smell."],
  [36, "Kr", "Krypton", "noble", "83.798", [2, 8, 18, 8], "A noble gas whose name means hidden and whose light once helped define the meter.", "Its atoms produce narrow bands of color that scientists can use as precise references."],
  [37, "Rb", "Rubidium", "alkali", "85.468", [2, 8, 18, 8, 1], "A soft alkali metal named for the dark red lines in its light spectrum.", "Some compact atomic clocks use its atoms to keep time."],
  [38, "Sr", "Strontium", "earth", "87.62", [2, 8, 18, 8, 2], "A metal whose compounds make the bright red color in many fireworks.", "Its name comes from Strontian, a village in Scotland where a mineral containing it was found."],
  [39, "Y", "Yttrium", "transition", "88.906", [2, 8, 18, 9, 2], "A silvery metal named for Ytterby whose oxide helps produce red in some screens.", "Its compounds also form crystals used in lasers."],
  [40, "Zr", "Zirconium", "transition", "91.222", [2, 8, 18, 10, 2], "A corrosion-resistant metal found in zircon and in the white ceramic used for some dental crowns.", "Its oxide can also form cubic zirconia, a clear crystal used in jewelry."],
  [41, "Nb", "Niobium", "transition", "92.906", [2, 8, 18, 12, 1], "A metal named for Niobe that helps make superconducting magnets in MRI scanners.", "An alloy of this metal and titanium can carry electricity without resistance when very cold."],
  [42, "Mo", "Molybdenum", "transition", "95.95", [2, 8, 18, 13, 1], "A high-melting metal that strengthens steel and helps certain bacteria use nitrogen from air.", "It is part of a common form of the enzyme that lets these bacteria convert nitrogen into useful compounds."],
  [43, "Tc", "Technetium", "transition", "—", [2, 8, 18, 13, 2], "The first artificially produced element, with a name meaning artificial.", "One short-lived form is used to make images of how organs work."],
  [44, "Ru", "Ruthenium", "transition", "101.07", [2, 8, 18, 15, 1], "A platinum-group metal named for Ruthenia that helps harden electrical contacts.", "Small amounts of it can make platinum alloys more resistant to wear."],
  [45, "Rh", "Rhodium", "transition", "102.91", [2, 8, 18, 16, 1], "A shiny metal named for rose-colored salts, used in car catalytic converters.", "It helps turn nitrogen oxides in engine exhaust into less harmful gases."],
  [46, "Pd", "Palladium", "transition", "106.42", [2, 8, 18, 18], "A silver-white metal named after the asteroid Pallas that can absorb large amounts of hydrogen.", "Hydrogen atoms can fit into gaps between its metal atoms."],
  [47, "Ag", "Silver", "transition", "107.87", [2, 8, 18, 18, 1], "The metal with the highest electrical conductivity at room temperature.", "Its symbol comes from argentum. Its shiny surface also reflects visible light very well."],
  [48, "Cd", "Cadmium", "transition", "112.41", [2, 8, 18, 18, 2], "A metal once common in rechargeable batteries paired with nickel.", "Its name comes from an old word for a zinc mineral. It often occurs in zinc ores."],
  [49, "In", "Indium", "post", "114.82", [2, 8, 18, 18, 3], "A soft metal named for an indigo line in its spectrum and used in touchscreens.", "A thin layer of its oxide mixed with tin oxide can conduct electricity while letting light through."],
  [50, "Sn", "Tin", "post", "118.71", [2, 8, 18, 18, 4], "The main metal in pewter, also used as a thin coating on steel food cans.", "Its symbol comes from stannum. Its coating helps keep food from reacting with the steel."],
  [51, "Sb", "Antimony", "metalloid", "121.76", [2, 8, 18, 18, 5], "A brittle metalloid with a symbol from stibium, used to harden lead alloys.", "One of its minerals, stibnite, forms long, shiny gray crystals."],
  [52, "Te", "Tellurium", "metalloid", "127.60", [2, 8, 18, 18, 6], "A metalloid named after Earth that pairs with cadmium in some thin-film solar panels.", "The compound absorbs sunlight and helps convert it into electricity."],
  [53, "I", "Iodine", "halogen", "126.90", [2, 8, 18, 18, 7], "A halogen that forms dark crystals and a violet vapor and is added to some table salt as a compound.", "Your thyroid uses tiny amounts of this element to make hormones."],
  [54, "Xe", "Xenon", "noble", "131.29", [2, 8, 18, 18, 8], "A heavy noble gas used in bright flash lamps and some spacecraft engines.", "In ion engines, its atoms lose electrons and are accelerated to push the spacecraft forward."],
  [55, "Cs", "Cesium", "alkali", "132.91", [2, 8, 18, 18, 8, 1], "A soft metal whose atoms provide the official definition of the second.", "Its name comes from the sky-blue lines in its light spectrum."],
  [56, "Ba", "Barium", "earth", "137.33", [2, 8, 18, 18, 8, 2], "A metal whose sulfate shows up clearly in X-ray images of the digestive tract.", "Its dense sulfate absorbs X-rays. Other compounds of this element can give off green light."],
  [57, "La", "Lanthanum", "lanthanide", "138.91", [2, 8, 18, 18, 9, 2], "The first lanthanide, used in special glass for camera lenses.", "Its oxide helps bend light strongly, which lets lens designers make compact optical systems."],
  [58, "Ce", "Cerium", "lanthanide", "140.12", [2, 8, 18, 19, 9, 2], "The most abundant lanthanide in Earth’s crust, named after the dwarf planet Ceres.", "Its oxide helps polish glass and helps catalytic converters manage oxygen."],
  [59, "Pr", "Praseodymium", "lanthanide", "140.91", [2, 8, 18, 21, 8, 2], "A lanthanide whose name means green twin, used to color glass.", "It was once mistaken for part of a single element together with its neighbor neodymium."],
  [60, "Nd", "Neodymium", "lanthanide", "144.24", [2, 8, 18, 22, 8, 2], "A lanthanide that combines with iron and boron to make powerful permanent magnets.", "These magnets help small earbuds and large wind turbines work."],
  [61, "Pm", "Promethium", "lanthanide", "—", [2, 8, 18, 23, 8, 2], "The only lanthanide with no stable isotopes, named after Prometheus.", "All forms of this element change into other elements over time through radioactive decay."],
  [62, "Sm", "Samarium", "lanthanide", "150.36", [2, 8, 18, 24, 8, 2], "A lanthanide paired with cobalt to make magnets that work well at high temperatures.", "These magnets can keep their magnetism in hot motors."],
  [63, "Eu", "Europium", "lanthanide", "151.96", [2, 8, 18, 25, 8, 2], "A lanthanide named after Europe whose compounds produce bright red light in displays.", "It helps create glowing security features in some banknotes under ultraviolet light."],
  [64, "Gd", "Gadolinium", "lanthanide", "157.25", [2, 8, 18, 25, 9, 2], "A lanthanide named after Johan Gadolin, used in some MRI contrast agents.", "Its magnetic properties can make certain tissues stand out in an MRI image."],
  [65, "Tb", "Terbium", "lanthanide", "158.93", [2, 8, 18, 27, 8, 2], "A lanthanide named after Ytterby whose compounds produce bright green light.", "It can help produce the green part of the image on some color screens."],
  [66, "Dy", "Dysprosium", "lanthanide", "162.50", [2, 8, 18, 28, 8, 2], "A lanthanide with a name meaning hard to get that helps magnets resist heat.", "Some electric motors use it to help their magnets stay strong at high temperatures."],
  [67, "Ho", "Holmium", "lanthanide", "164.93", [2, 8, 18, 29, 8, 2], "A lanthanide named for Stockholm, with unusually strong magnetic properties.", "Its ions in some crystals produce laser light that water absorbs easily."],
  [68, "Er", "Erbium", "lanthanide", "167.26", [2, 8, 18, 30, 8, 2], "A lanthanide that helps boost light signals in fiber-optic cables.", "Its ions can also give glass a pink color."],
  [69, "Tm", "Thulium", "lanthanide", "168.93", [2, 8, 18, 31, 8, 2], "A rare lanthanide named after Thule, an ancient name for a far northern land.", "Its ions can produce infrared light in certain lasers."],
  [70, "Yb", "Ytterbium", "lanthanide", "173.05", [2, 8, 18, 32, 8, 2], "A lanthanide named for Ytterby whose atoms are used in very precise optical clocks.", "It is also used in high-power fiber lasers."],
  [71, "Lu", "Lutetium", "lanthanide", "174.97", [2, 8, 18, 32, 9, 2], "The last lanthanide, named for the ancient Roman name of Paris.", "Crystals containing it can give off flashes of light in PET scanners."],
  [72, "Hf", "Hafnium", "transition", "178.49", [2, 8, 18, 32, 10, 2], "A metal named after Copenhagen that is often found with zirconium.", "Its oxide is a thin insulating layer in many computer chips."],
  [73, "Ta", "Tantalum", "transition", "180.95", [2, 8, 18, 32, 11, 2], "A metal named after Tantalus that helps small capacitors store electric charge.", "Its thin oxide layer is an effective insulator, useful in tiny electronic parts."],
  [74, "W", "Tungsten", "transition", "183.84", [2, 8, 18, 32, 12, 2], "The metal with the highest melting point, used in traditional light bulb filaments.", "Its symbol comes from wolfram. A thin wire can glow white-hot without melting."],
  [75, "Re", "Rhenium", "transition", "186.21", [2, 8, 18, 32, 13, 2], "A high-melting metal named after the Rhine River and used in jet engine alloys.", "Small amounts help turbine blades keep their shape in intense heat."],
  [76, "Os", "Osmium", "transition", "190.23", [2, 8, 18, 32, 14, 2], "A very dense platinum-group metal named for the smell of one of its oxides.", "Its atoms pack so much mass into a small volume that it is one of the densest elements."],
  [77, "Ir", "Iridium", "transition", "192.22", [2, 8, 18, 32, 15, 2], "A dense, corrosion-resistant metal named for the rainbow, linked to the asteroid event that ended the age of dinosaurs.", "A thin layer of rock rich in this element helped scientists find evidence of the impact."],
  [78, "Pt", "Platinum", "transition", "195.08", [2, 8, 18, 32, 17, 1], "A precious gray-white metal whose name comes from the Spanish word for little silver.", "It can speed up chemical reactions in fuel cells without being used up."],
  [79, "Au", "Gold", "transition", "196.97", [2, 8, 18, 32, 18, 1], "A yellow precious metal that resists tarnishing and can be beaten into thin sheets.", "Its symbol comes from aurum. It makes dependable electrical contacts in electronics."],
  [80, "Hg", "Mercury", "transition", "200.59", [2, 8, 18, 32, 18, 2], "The only metal that is liquid at ordinary room temperature, once common in thermometers.", "Its old name, quicksilver, describes how shiny drops of this metal move."],
  [81, "Tl", "Thallium", "post", "204.38", [2, 8, 18, 32, 18, 3], "A soft metal named for a bright green line in its light spectrum that reminded scientists of a new shoot.", "Special crystals containing this element can help detect radiation."],
  [82, "Pb", "Lead", "post", "207.2", [2, 8, 18, 32, 18, 4], "A dense, soft metal with a symbol from plumbum, used in many car batteries.", "Pencil cores are graphite despite the common nickname that suggests this metal."],
  [83, "Bi", "Bismuth", "post", "208.98", [2, 8, 18, 32, 18, 5], "A metal known for stair-step crystals that can show rainbow colors.", "A thin layer of oxide on its surface changes how light reflects, producing the colors."],
  [84, "Po", "Polonium", "metalloid", "—", [2, 8, 18, 32, 18, 6], "A radioactive element named after Marie Curie’s home country, Poland.", "Marie and Pierre Curie identified it while studying a mineral called pitchblende."],
  [85, "At", "Astatine", "halogen", "—", [2, 8, 18, 32, 18, 7], "A very rare radioactive halogen whose name means unstable.", "It forms briefly in natural radioactive decay chains and then changes into other elements."],
  [86, "Rn", "Radon", "noble", "—", [2, 8, 18, 32, 18, 8], "A radioactive noble gas that can seep from rocks and soil into buildings.", "It forms naturally as radium atoms decay."],
  [87, "Fr", "Francium", "alkali", "—", [2, 8, 18, 32, 18, 8, 1], "A very rare radioactive alkali metal named after France.", "Marguerite Perey discovered it while studying the decay of actinium."],
  [88, "Ra", "Radium", "earth", "—", [2, 8, 18, 32, 18, 8, 2], "A radioactive alkaline earth metal whose name comes from the Latin word for ray.", "Marie and Pierre Curie helped discover this metal in the same year as polonium."],
  [89, "Ac", "Actinium", "actinide", "—", [2, 8, 18, 32, 18, 9, 2], "The first actinide, named for the Greek word for a ray or beam.", "Its radioactive decay led to the discovery of francium."],
  [90, "Th", "Thorium", "actinide", "232.04", [2, 8, 18, 32, 18, 10, 2], "A naturally occurring radioactive metal named after the Norse god of thunder.", "It occurs in minerals such as monazite and slowly decays into other elements."],
  [91, "Pa", "Protactinium", "actinide", "231.04", [2, 8, 18, 32, 20, 9, 2], "An actinide whose name means before actinium because one form decays into actinium.", "Tiny traces occur in uranium ores."],
  [92, "U", "Uranium", "actinide", "238.03", [2, 8, 18, 32, 21, 9, 2], "The naturally occurring metal named after the planet Uranus.", "The slow decay of two of its isotopes helps geologists work out the ages of very old rocks."],
  [93, "Np", "Neptunium", "actinide", "—", [2, 8, 18, 32, 22, 9, 2], "The first element beyond uranium, named for the planet Neptune.", "It was the first element beyond uranium that scientists identified."],
  [94, "Pu", "Plutonium", "actinide", "—", [2, 8, 18, 32, 24, 8, 2], "An actinide named after Pluto, following the elements named for Uranus and Neptune.", "Heat from one isotope helps supply electricity to spacecraft far from the Sun."],
  [95, "Am", "Americium", "actinide", "—", [2, 8, 18, 32, 25, 8, 2], "An actinide named for the Americas that is found in some smoke alarms.", "One isotope gives off particles that ionize air. Smoke changes the small electric current in the detector."],
  [96, "Cm", "Curium", "actinide", "—", [2, 8, 18, 32, 25, 9, 2], "A radioactive metal named after Marie and Pierre Curie.", "Instruments on Mars rovers have used one isotope to help identify the elements in rocks."],
  [97, "Bk", "Berkelium", "actinide", "—", [2, 8, 18, 32, 27, 8, 2], "A lab-made actinide named for the California city of Berkeley.", "Its name follows the example of terbium, another element named for a place."],
  [98, "Cf", "Californium", "actinide", "—", [2, 8, 18, 32, 28, 8, 2], "An actinide named after the US state where scientists first made it.", "Some of its atoms release neutrons as they split. Researchers use these neutrons to study materials."],
  [99, "Es", "Einsteinium", "actinide", "—", [2, 8, 18, 32, 29, 8, 2], "A synthetic actinide named in honor of the scientist who developed relativity.", "It honors Albert Einstein. Its radioactivity makes even small samples difficult to study."],
  [100, "Fm", "Fermium", "actinide", "—", [2, 8, 18, 32, 30, 8, 2], "A lab-made actinide named for the physicist Enrico Fermi.", "Only tiny quantities exist, so scientists study its atoms using the radiation they release."],
  [101, "Md", "Mendelevium", "actinide", "—", [2, 8, 18, 32, 31, 8, 2], "An actinide named for the scientist who predicted missing elements in the periodic table.", "Dmitri Mendeleev left gaps where he thought undiscovered elements belonged."],
  [102, "No", "Nobelium", "actinide", "—", [2, 8, 18, 32, 32, 8, 2], "An actinide named for the founder of the Nobel Prizes.", "It honors Alfred Nobel. Researchers study how this element loses electrons to form ions."],
  [103, "Lr", "Lawrencium", "actinide", "—", [2, 8, 18, 32, 32, 8, 3], "The final actinide, named after the inventor of the cyclotron.", "It honors Ernest Lawrence. A cyclotron is a machine that speeds up charged particles."],
  [104, "Rf", "Rutherfordium", "transition", "—", [2, 8, 18, 32, 32, 10, 2], "The first element after the actinides, named for the scientist who discovered the atomic nucleus.", "It honors Ernest Rutherford. Its chemical behavior resembles that of zirconium and hafnium."],
  [105, "Db", "Dubnium", "transition", "—", [2, 8, 18, 32, 32, 11, 2], "A lab-made element named for the Russian city of Dubna.", "Its name recognizes a research center that helped discover several heavy elements."],
  [106, "Sg", "Seaborgium", "transition", "—", [2, 8, 18, 32, 32, 12, 2], "A synthetic element named for Glenn Seaborg while he was still alive.", "Seaborg helped place the actinides in a separate row under the periodic table."],
  [107, "Bh", "Bohrium", "transition", "—", [2, 8, 18, 32, 32, 13, 2], "A short-lived element named for the scientist who proposed an early electron-shell model.", "It honors Niels Bohr, who described electrons as having certain allowed energies."],
  [108, "Hs", "Hassium", "transition", "—", [2, 8, 18, 32, 32, 14, 2], "A lab-made element named after the German state of Hesse.", "Scientists have studied how its atoms combine with oxygen even though it decays quickly."],
  [109, "Mt", "Meitnerium", "transition", "—", [2, 8, 18, 32, 32, 15, 2], "A synthetic element named after the physicist Lise Meitner.", "Meitner helped explain how the nucleus of a heavy atom can split."],
  [110, "Ds", "Darmstadtium", "transition", "—", [2, 8, 18, 32, 32, 16, 2], "A short-lived element named after the German city of Darmstadt.", "A research team there first identified it in 1994. Only tiny numbers of its atoms have been made."],
  [111, "Rg", "Roentgenium", "transition", "—", [2, 8, 18, 32, 32, 17, 2], "A lab-made element named after the scientist who discovered X-rays.", "It honors Wilhelm Röntgen and sits in the same column as copper, silver and gold."],
  [112, "Cn", "Copernicium", "transition", "—", [2, 8, 18, 32, 32, 18, 2], "A very heavy element named after the astronomer who described planets orbiting the Sun.", "It honors Nicolaus Copernicus. It sits below mercury on the periodic table."],
  [113, "Nh", "Nihonium", "post", "—", [2, 8, 18, 32, 32, 18, 3], "An element whose name comes from Nihon, a Japanese word for Japan.", "The discovery team in Japan earned the right to propose its name."],
  [114, "Fl", "Flerovium", "post", "—", [2, 8, 18, 32, 32, 18, 4], "A superheavy element named after the Flerov Laboratory of Nuclear Reactions.", "It sits below lead. Scientists study its few short-lived atoms to learn how heavy nuclei behave."],
  [115, "Mc", "Moscovium", "post", "—", [2, 8, 18, 32, 32, 18, 5], "A synthetic element named for the Moscow region of Russia.", "It is in the same column as nitrogen and phosphorus, but many of its properties are still unknown."],
  [116, "Lv", "Livermorium", "post", "—", [2, 8, 18, 32, 32, 18, 6], "A lab-made element named after a national laboratory in Livermore, California.", "It sits below polonium. Its name recognizes cooperation between research teams in two countries."],
  [117, "Ts", "Tennessine", "halogen", "—", [2, 8, 18, 32, 32, 18, 7], "A short-lived element named after the US state of Tennessee.", "Its place in group 17 puts it in the halogen family, although its behavior may differ from lighter members."],
  [118, "Og", "Oganesson", "noble", "—", [2, 8, 18, 32, 32, 18, 8], "The heaviest element by atomic number on the current periodic table, named for Yuri Oganessian.", "It ends period 7 in the noble gas column. Scientists have made too few atoms to observe a sample’s everyday properties."],
];

export const families = {
  alkali: 'Alkali metal', earth: 'Alkaline earth metal', transition: 'Transition metal',
  post: 'Post-transition metal', metalloid: 'Metalloid', nonmetal: 'Nonmetal',
  halogen: 'Halogen', noble: 'Noble gas', lanthanide: 'Lanthanide', actinide: 'Actinide',
};

// Keep all 15 members of each offset row together. They belong to periods
// 6 and 7. Their printed columns in this layout are not group numbers.
function position(z) {
  const period = [2, 10, 18, 36, 54, 86, 118].findIndex(end => z <= end) + 1;
  if (z >= 57 && z <= 71) return { period, row: 8, column: z - 54 };
  if (z >= 89 && z <= 103) return { period, row: 9, column: z - 86 };
  const start = [0, 1, 3, 11, 19, 37, 55, 87][period];
  const end = [0, 2, 10, 18, 36, 54, 86, 118][period];
  const column = z === 1 ? 1 : period !== 1 && z - start < 2 ? z - start + 1 : z + 18 - end;
  return { period, row: period, column, group: column };
}

export const elements = rows.map(([number, symbol, name, family, weight, shells, clue, detail]) =>
  ({ number, symbol, name, family, weight, shells, clue, detail, ...position(number) }));
export const byNumber = number => elements[number - 1];
// Preserve the teacher's order on the cards. Numbers are atomic numbers.
export const lists = {
  1: [13, 8, 4, 12, 5, 2, 15, 1, 14, 3, 18, 7, 24, 9, 17, 16, 19, 11, 6, 10],
  2: [56, 47, 28, 53, 79, 80, 50, 30, 29, 26, 54, 25, 20, 82, 42, 33, 27, 35, 36, 38],
  3: elements.map(e => e.number),
};
export const aliases = { 13: 'aluminium', 16: 'sulphur', 55: 'caesium' };

