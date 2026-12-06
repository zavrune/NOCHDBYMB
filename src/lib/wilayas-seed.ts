// code|name|home|desk  — "-" means unavailable
const RAW = `01|Adrar|1100|600
02|Chlef|700|400
03|Laghouat|900|500
04|Oum El Bouaghi|650|400
05|Batna|700|500
06|Béjaïa|700|400
07|Biskra|900|500
08|Béchar|1100|600
09|Blida|500|250
10|Bouira|700|400
11|Tamanrasset|1300|600
12|Tébessa|700|400
13|Tlemcen|800|500
14|Tiaret|800|400
15|Tizi Ouzou|700|400
16|Alger|500|250
17|Djelfa|900|500
18|Jijel|600|400
19|Sétif|700|400
20|Saïda|800|400
21|Skikda|600|400
22|Sidi Bel Abbès|700|400
23|Annaba|700|400
24|Guelma|600|400
25|Constantine|500|350
26|Médéa|700|400
27|Mostaganem|700|400
28|M'Sila|800|500
29|Mascara|700|400
30|Ouargla|900|500
31|Oran|800|400
32|El Bayadh|800|500
33|Illizi|1300|600
34|Bordj Bou Arréridj|700|400
35|Boumerdès|700|400
36|El Tarf|700|400
37|Tindouf|1300|600
38|Tissemsilt|800|400
39|El Oued|900|500
40|Khenchela|700|500
41|Souk Ahras|700|500
42|Tipaza|700|400
43|Mila|600|400
44|Aïn Defla|700|400
45|Naâma|800|500
46|Aïn Témouchent|800|400
47|Ghardaïa|1000|500
48|Relizane|700|400
49|Timimoun|1100|600
50|Bordj Badji Mokhtar|-|-
51|Ouled Djellal|900|500
52|Béni Abbès|1100|600
53|In Salah|1300|600
54|In Guezzam|-|-
55|Touggourt|900|500
56|Djanet|-|-
57|El M'Ghair|900|-
58|El Meniaa|1100|500`;

export const WILAYA_SEED = RAW.split("\n").map((line) => {
  const [code, name, home, desk] = line.split("|");
  const homePrice = home === "-" ? null : Number(home);
  const deskPrice = desk === "-" ? null : Number(desk);
  return {
    code: Number(code),
    name,
    homePrice,
    deskPrice,
    homeEnabled: homePrice !== null,
    deskEnabled: deskPrice !== null,
  };
});

export const DEFAULT_CATEGORIES = ["Hoodies", "T-Shirts", "Pants", "Outerwear", "Accessories"];
