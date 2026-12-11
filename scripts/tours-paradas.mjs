// Paradas de cada tour del Centro de mando: [país ISO2, nombre en español, ICAO]. Canadá va por provincia.
// Regla: el internacional principal de la capital, salvo que otro sea claramente el más grande del país.
export const REGIONES = [
  { id: "mexico-ca", nombre: "México y Centroamérica", paradas: [
    ["MX", "México", "MMMX"], ["GT", "Guatemala", "MGGT"], ["BZ", "Belice", "MZBZ"], ["SV", "El Salvador", "MSLP"],
    ["HN", "Honduras", "MHPR"], ["NI", "Nicaragua", "MNMG"], ["CR", "Costa Rica", "MROC"], ["PA", "Panamá", "MPTO"]] },
  { id: "caribe", nombre: "Caribe", paradas: [
    ["CU", "Cuba", "MUHA"], ["JM", "Jamaica", "MKJP"], ["HT", "Haití", "MTPP"], ["DO", "República Dominicana", "MDSD"],
    ["BS", "Bahamas", "MYNN"], ["AG", "Antigua y Barbuda", "TAPA"], ["KN", "San Cristóbal y Nieves", "TKPK"], ["DM", "Dominica", "TDPD"],
    ["LC", "Santa Lucía", "TLPL"], ["VC", "San Vicente y las Granadinas", "TVSA"], ["BB", "Barbados", "TBPB"], ["GD", "Granada", "TGPY"],
    ["TT", "Trinidad y Tobago", "TTPP"]] },
  { id: "sudamerica", nombre: "Sudamérica", paradas: [
    ["CO", "Colombia", "SKBO"], ["VE", "Venezuela", "SVMI"], ["GY", "Guyana", "SYCJ"], ["SR", "Surinam", "SMJP"],
    ["EC", "Ecuador", "SEQM"], ["PE", "Perú", "SPJC"], ["BR", "Brasil", "SBGR"], ["BO", "Bolivia", "SLVR"],
    ["PY", "Paraguay", "SGAS"], ["CL", "Chile", "SCEL"], ["AR", "Argentina", "SAEZ"], ["UY", "Uruguay", "SUMU"]] },
  { id: "europa", nombre: "Europa", paradas: [
    ["IS", "Islandia", "BIKF"], ["IE", "Irlanda", "EIDW"], ["GB", "Reino Unido", "EGLL"], ["PT", "Portugal", "LPPT"],
    ["ES", "España", "LEMD"], ["FR", "Francia", "LFPG"], ["BE", "Bélgica", "EBBR"], ["NL", "Países Bajos", "EHAM"],
    ["LU", "Luxemburgo", "ELLX"], ["DE", "Alemania", "EDDF"], ["CH", "Suiza", "LSZH"], ["AT", "Austria", "LOWW"],
    ["IT", "Italia", "LIRF"], ["MT", "Malta", "LMML"], ["SI", "Eslovenia", "LJLJ"], ["HR", "Croacia", "LDZA"],
    ["BA", "Bosnia y Herzegovina", "LQSA"], ["RS", "Serbia", "LYBE"], ["ME", "Montenegro", "LYPG"], ["AL", "Albania", "LATI"],
    ["MK", "Macedonia del Norte", "LWSK"], ["GR", "Grecia", "LGAV"], ["BG", "Bulgaria", "LBSF"], ["RO", "Rumania", "LROP"],
    ["MD", "Moldavia", "LUKK"], ["UA", "Ucrania", "UKBB"], ["BY", "Bielorrusia", "UMMS"], ["PL", "Polonia", "EPWA"],
    ["CZ", "Chequia", "LKPR"], ["SK", "Eslovaquia", "LZIB"], ["HU", "Hungría", "LHBP"], ["LT", "Lituania", "EYVI"],
    ["LV", "Letonia", "EVRA"], ["EE", "Estonia", "EETN"], ["FI", "Finlandia", "EFHK"], ["SE", "Suecia", "ESSA"],
    ["NO", "Noruega", "ENGM"], ["DK", "Dinamarca", "EKCH"], ["CY", "Chipre", "LCLK"], ["RU", "Rusia", "UUEE"]] },
  { id: "medio-oriente", nombre: "Medio Oriente", paradas: [
    ["TR", "Turquía", "LTFM"], ["GE", "Georgia", "UGTB"], ["AM", "Armenia", "UDYZ"], ["AZ", "Azerbaiyán", "UBBB"],
    ["IR", "Irán", "OIIE"], ["IQ", "Irak", "ORBI"], ["SY", "Siria", "OSDI"], ["LB", "Líbano", "OLBA"],
    ["IL", "Israel", "LLBG"], ["JO", "Jordania", "OJAI"], ["SA", "Arabia Saudita", "OERK"], ["KW", "Kuwait", "OKKK"],
    ["BH", "Baréin", "OBBI"], ["QA", "Catar", "OTHH"], ["AE", "Emiratos Árabes Unidos", "OMDB"], ["OM", "Omán", "OOMS"],
    ["YE", "Yemen", "OYSN"]] },
  { id: "africa", nombre: "África", paradas: [
    ["EG", "Egipto", "HECA"], ["LY", "Libia", "HLLM"], ["TN", "Túnez", "DTTA"], ["DZ", "Argelia", "DAAG"],
    ["MA", "Marruecos", "GMMN"], ["MR", "Mauritania", "GQNO"], ["SN", "Senegal", "GOBD"], ["GM", "Gambia", "GBYD"],
    ["GW", "Guinea-Bisáu", "GGOV"], ["GN", "Guinea", "GUCY"], ["SL", "Sierra Leona", "GFLL"], ["LR", "Liberia", "GLRB"],
    ["CI", "Costa de Marfil", "DIAP"], ["GH", "Ghana", "DGAA"], ["TG", "Togo", "DXXX"], ["BJ", "Benín", "DBBB"],
    ["NG", "Nigeria", "DNMM"], ["BF", "Burkina Faso", "DFFD"], ["ML", "Malí", "GABS"], ["NE", "Níger", "DRRN"],
    ["TD", "Chad", "FTTJ"], ["CM", "Camerún", "FKYS"], ["CF", "República Centroafricana", "FEFF"], ["GQ", "Guinea Ecuatorial", "FGSL"],
    ["GA", "Gabón", "FOOL"], ["ST", "Santo Tomé y Príncipe", "FPST"], ["CG", "Congo", "FCBB"], ["CD", "R. D. del Congo", "FZAA"],
    ["AO", "Angola", "FNLU"], ["NA", "Namibia", "FYWH"], ["BW", "Botsuana", "FBSK"], ["ZA", "Sudáfrica", "FAOR"],
    ["LS", "Lesoto", "FXMM"], ["SZ", "Esuatini", "FDSK"], ["MZ", "Mozambique", "FQMA"], ["ZW", "Zimbabue", "FVRG"],
    ["ZM", "Zambia", "FLKK"], ["MW", "Malaui", "FWKI"], ["TZ", "Tanzania", "HTDA"], ["BI", "Burundi", "HBBA"],
    ["RW", "Ruanda", "HRYR"], ["UG", "Uganda", "HUEN"], ["KE", "Kenia", "HKJK"], ["SS", "Sudán del Sur", "HJJJ"],
    ["SD", "Sudán", "HSSK"], ["ER", "Eritrea", "HHAS"], ["ET", "Etiopía", "HAAB"], ["DJ", "Yibuti", "HDAM"],
    ["SO", "Somalia", "HCMM"], ["MG", "Madagascar", "FMMI"], ["KM", "Comoras", "FMCH"], ["SC", "Seychelles", "FSIA"],
    ["MU", "Mauricio", "FIMP"], ["CV", "Cabo Verde", "GVNP"]] },
  { id: "asia", nombre: "Asia", paradas: [
    ["KZ", "Kazajistán", "UAAA"], ["UZ", "Uzbekistán", "UZTT"], ["TM", "Turkmenistán", "UTAA"], ["TJ", "Tayikistán", "UTDD"],
    ["KG", "Kirguistán", "UCFM"], ["AF", "Afganistán", "OAKB"], ["PK", "Pakistán", "OPIS"], ["IN", "India", "VIDP"],
    ["NP", "Nepal", "VNKT"], ["BT", "Bután", "VQPR"], ["BD", "Bangladés", "VGHS"], ["LK", "Sri Lanka", "VCBI"],
    ["MV", "Maldivas", "VRMM"], ["MM", "Myanmar", "VYYY"], ["TH", "Tailandia", "VTBS"], ["LA", "Laos", "VLVT"],
    ["KH", "Camboya", "VDPP"], ["VN", "Vietnam", "VVNB"], ["MY", "Malasia", "WMKK"], ["SG", "Singapur", "WSSS"],
    ["ID", "Indonesia", "WIII"], ["BN", "Brunéi", "WBSB"], ["TL", "Timor Oriental", "WPDL"], ["PH", "Filipinas", "RPLL"],
    ["CN", "China", "ZBAA"], ["MN", "Mongolia", "ZMCK"], ["KP", "Corea del Norte", "ZKPY"], ["KR", "Corea del Sur", "RKSI"],
    ["JP", "Japón", "RJTT"]] },
  { id: "oceania", nombre: "Oceanía", paradas: [
    ["AU", "Australia", "YSSY"], ["NZ", "Nueva Zelanda", "NZAA"], ["PG", "Papúa Nueva Guinea", "AYPY"], ["SB", "Islas Salomón", "AGGH"],
    ["VU", "Vanuatu", "NVVV"], ["FJ", "Fiyi", "NFFN"], ["TO", "Tonga", "NFTF"], ["WS", "Samoa", "NSFA"],
    ["TV", "Tuvalu", "NGFU"], ["KI", "Kiribati", "NGTA"], ["NR", "Nauru", "ANYN"], ["MH", "Islas Marshall", "PKMJ"],
    ["FM", "Micronesia", "PTPN"], ["PW", "Palaos", "PTRO"]] },
];

export const CANADA = [
  ["British Columbia", "Columbia Británica", "CYVR"], ["Alberta", "Alberta", "CYYC"], ["Saskatchewan", "Saskatchewan", "CYXE"],
  ["Manitoba", "Manitoba", "CYWG"], ["Ontario", "Ontario", "CYYZ"], ["Quebec", "Quebec", "CYUL"], ["New Brunswick", "Nuevo Brunswick", "CYQM"],
  ["Nova Scotia", "Nueva Escocia", "CYHZ"], ["Prince Edward Island", "Isla del Príncipe Eduardo", "CYYG"], ["Newfoundland", "Terranova y Labrador", "CYYT"],
  ["Yukon", "Yukón", "CYXY"], ["Northwest Territories", "Territorios del Noroeste", "CYZF"], ["Nunavut", "Nunavut", "CYFB"],
];

// Países que no vienen en public/data/sim: coordenadas, pista más larga y elevación aproximadas (ft).
export const MANUALES = {
  TKPK: { lat: 17.311, lon: -62.719, pistaFt: 8000, elevFt: 170 },
  TDPD: { lat: 15.547, lon: -61.3, pistaFt: 5761, elevFt: 73 },
  TVSA: { lat: 13.157, lon: -61.15, pistaFt: 9000, elevFt: 136 },
  LYPG: { lat: 42.359, lon: 19.252, pistaFt: 8202, elevFt: 141 },
  HCMM: { lat: 2.014, lon: 45.305, pistaFt: 10335, elevFt: 29 },
  NGFU: { lat: -8.525, lon: 179.196, pistaFt: 5000, elevFt: 9 },
  NGTA: { lat: 1.382, lon: 173.147, pistaFt: 6600, elevFt: 9 },
  PKMJ: { lat: 7.065, lon: 171.272, pistaFt: 7897, elevFt: 6 },
  PTPN: { lat: 6.985, lon: 158.209, pistaFt: 6000, elevFt: 10 },
  PTRO: { lat: 7.367, lon: 134.544, pistaFt: 7200, elevFt: 176 },
};
