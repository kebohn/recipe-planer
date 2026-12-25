// Menge ohne Einheit = Gramm, m = ml, x = Stück, t = TL
const baseRecipes = `
Penne mit Linsenbolognese|25|320 Vollkornpenne,150 Rote Linsen,250 Rüebli,500 Passata,1x Zwiebel,1t Oregano|Zwiebel fein würfeln und Rüebli raffeln. Beides in Öl andünsten. / Linsen abspülen, mit Passata, Oregano und 400 ml Wasser zugeben. 15–20 Minuten weich köcheln, bei Bedarf Wasser ergänzen. / Parallel Penne nach Packung kochen, abgiessen und mit der Sauce mischen.
Poulet mit Broccoli und Reis|25|260 Basmatireis,400 Pouletbrust,500 Broccoli,150 Rüebli,100m Halbrahm|Reis nach Packung garen. Broccoli in kleine Röschen und Rüebli in dünne Scheiben schneiden. / Poulet klein würfeln und in Öl rundum anbraten. Gemüse und 100 ml Wasser zugeben. / Zugedeckt 10 Minuten dünsten, bis das Poulet durchgegart ist. Rahm kurz mitköcheln und mit Reis servieren.
Kartoffel-Spinat-Tortilla|30|700 Kartoffeln,300 Blattspinat,7x Eier,80 Reibkäse,250 Tomaten|Kartoffeln in dünne Scheiben schneiden und 8 Minuten vorkochen. Abgiessen. / Spinat in einer grossen geölten Pfanne zusammenfallen lassen. Kartoffeln untermischen. / Eier mit Käse verquirlen und darübergiessen. Zugedeckt bei kleiner Hitze 12–15 Minuten vollständig stocken lassen. Mit klein geschnittenen Tomaten servieren.
Zitronen-Orzo mit Lachs|25|300 Orzo,400 Lachsfilet,300 Erbsen (TK),200 Zucchetti,1x Zitrone,100 Frischkäse|Orzo nach Packung kochen. Erbsen die letzten 5 Minuten mitgaren. Etwas Kochwasser aufheben. / Zucchetti und entgräteten Lachs würfeln. In Öl 7–9 Minuten braten, bis der Fisch durch ist. / Orzo und Erbsen mit Frischkäse und etwas Kochwasser mischen. Lachs und Gemüse unterheben, mit Zitronensaft abschmecken.
Bohnen-Mais-Quesadillas|20|4x Vollkorntortillas,300 Schwarze Bohnen (gekocht),150 Mais,150 Reibkäse,300 Tomaten,150 Naturjoghurt|Bohnen abspülen, abtropfen und zerdrücken. Mit abgetropftem Mais mischen. / Tortillas zur Hälfte mit Bohnen und Käse belegen, zusammenklappen und in zwei Pfannen pro Seite 2–3 Minuten rösten. / In Dreiecke schneiden. Tomaten fein würfeln und mit Joghurt dazu reichen.
Rüebli-Couscous mit Kichererbsen|20|250 Vollkorncouscous,400 Rüebli,400 Kichererbsen (gekocht),200 Naturjoghurt,1x Zitrone|Couscous nach Packung mit kochendem Wasser übergiessen und quellen lassen. / Rüebli raffeln und 6 Minuten in Öl weich dünsten. Abgespülte Kichererbsen leicht zerdrücken und mitwärmen. / Mit Couscous mischen. Joghurt mit Zitronensaft verrühren und darübergeben.
Gnocchi mit Spinat und Ricotta|15|700 Gnocchi,400 Blattspinat,250 Ricotta,200 Tomaten|Gnocchi nach Packung garen und abgiessen. / Tomaten würfeln und in Öl 3 Minuten dünsten. Spinat zugeben und zusammenfallen lassen. / Ricotta mit einem Schuss Wasser einrühren. Gnocchi darin erwärmen.
Rindsnudeln mit Rüebli|25|300 Eiernudeln,350 Rindshackfleisch,400 Rüebli,200 Erbsen (TK),2t Sojasauce|Nudeln nach Packung garen und abgiessen. / Hackfleisch in Öl krümelig durchbraten. Rüebli raffeln, mit Erbsen und 100 ml Wasser 8 Minuten mitgaren. / Nudeln unterheben und mild mit Sojasauce abschmecken.
Pita-Pizza Margherita|20|4x Vollkornpita,200 Passata,250 Mozzarella,250 Tomaten,250 Zucchetti,1t Oregano|Ofen auf 220 °C Ober- und Unterhitze vorheizen. Zucchetti fein raffeln und ausdrücken. / Pitas mit Passata bestreichen. Mit Zucchetti, dünnen Tomatenscheiben, Mozzarella und Oregano belegen. / Auf einem Blech 10–12 Minuten backen.
Poulet-Spaghetti mit Zucchetti|25|320 Vollkornspaghetti,400 Pouletbrust,500 Zucchetti,150 Frischkäse,1x Zitrone|Spaghetti nach Packung garen. Eine Tasse Kochwasser zurückbehalten. / Poulet in feinen Streifen in Öl durchbraten. Zucchetti raffeln und 4 Minuten mitdünsten. / Frischkäse mit Kochwasser glatt rühren, untermischen und mit Zitronensaft abschmecken. Spaghetti dazugeben.
Süsskartoffel-Linsen-Suppe|30|500 Süsskartoffeln,200 Rüebli,180 Rote Linsen,150m Kokosmilch,200 Vollkornbrot,1t Mildes Curry|Gemüse schälen, klein würfeln und mit Curry in Öl andünsten. / Gewaschene Linsen und 900 ml Wasser zugeben und 20 Minuten weich kochen. / Mit Kokosmilch pürieren und zum Brot servieren.
Kabeljau auf Tomatenreis|30|400 Kabeljaufilet,260 Basmatireis,400 Passata,300 Peperoni,1x Zwiebel|Peperoni und Zwiebel klein würfeln, in Öl andünsten. Reis, Passata und 400 ml Wasser einrühren. / 6 Minuten köcheln, dabei umrühren. Entgräteten Fisch in kleinen Stücken auflegen. / Zugedeckt 10–12 Minuten sanft fertig garen, bis Fisch und Reis gar sind. Bei Bedarf Wasser ergänzen.
Cremiges Erbsenrisotto|30|300 Risottoreis,400 Erbsen (TK),200 Zucchetti,80 Reibkäse,1x Zwiebel,2t Gemüsebouillon|Bouillon in 1 l heissem Wasser auflösen. Zwiebel hacken und mit Reis in Öl glasig dünsten. / Nach und nach Bouillon unter Rühren zugeben. Nach 12 Minuten Erbsen und geraffelte Zucchetti einrühren. / Weitere 8–10 Minuten cremig garen und Käse unterrühren.
Udon mit Tofu und Gemüse|20|600 Udon (vorgegart),350 Tofu,300 Broccoli,200 Rüebli,3t Sojasauce|Tofu trocken tupfen, würfeln und in Öl goldbraun braten. Herausnehmen. / Kleine Broccoliröschen und dünne Rüeblistreifen mit 100 ml Wasser zugedeckt 7 Minuten dünsten. / Udon nach Packung erhitzen, mit Tofu und Sojasauce zum Gemüse geben und durchschwenken.
Kartoffelsalat mit Ei und Gurke|30|800 Kartoffeln,6x Eier,350 Gurke,200 Naturjoghurt,1x Zitrone,15 Schnittlauch|Kartoffeln klein würfeln, in Wasser 12–15 Minuten weich kochen und abgiessen. / Parallel Eier 10 Minuten hart kochen, abschrecken, schälen und klein schneiden. / Gurke fein hobeln. Joghurt mit Zitronensaft und gehacktem Schnittlauch mischen. Alles lauwarm vermengen.
Penne mit Broccoli und weissen Bohnen|20|320 Vollkornpenne,500 Broccoli,300 Weisse Bohnen (gekocht),1x Zitrone,60 Reibkäse|Penne nach Packung kochen, kleine Broccoliröschen die letzten 6 Minuten mitgaren. / Abgespülte Bohnen mit 150 ml Kochwasser, Zitronensaft und Käse pürieren. / Penne und Broccoli abgiessen, mit der Creme erhitzen.
Kürbis-Couscous mit Feta|25|260 Vollkorncouscous,500 Kürbis (gewürfelt),150 Feta,250 Kichererbsen (gekocht),1x Zitrone|Kürbis in kleinen Würfeln mit Öl und etwas Wasser zugedeckt 12 Minuten weich dünsten. / Couscous nach Packung quellen lassen. Abgespülte Kichererbsen mit dem Kürbis erwärmen. / Alles mischen und mit zerbröseltem Feta und Zitronensaft servieren.
Bunte Poulet-Wraps|25|6x Vollkorntortillas,400 Pouletbrust,300 Peperoni,200 Gurke,150 Naturjoghurt,1t Paprika mild|Peperoni und Poulet in schmale Streifen schneiden. / Poulet mit Paprika in Öl anbraten. Peperoni dazugeben und braten, bis das Fleisch durch und die Peperoni weich sind. / Tortillas erwärmen, mit Joghurt bestreichen und mit fein geschnittener Gurke und Pouletgemüse einrollen.
Milde Shakshuka mit Brot|25|6x Eier,600 Passata,300 Peperoni,1x Zwiebel,300 Vollkornbrot,1t Paprika mild|Zwiebel und Peperoni fein würfeln und 5 Minuten in Öl weich dünsten. / Paprika und Passata einrühren, 5 Minuten köcheln. Sechs Mulden formen. / Eier einzeln hineingeben. Zugedeckt 10–12 Minuten vollständig stocken lassen. Brot dazu reichen.
Lachs-Tagliatelle mit Spinat|25|320 Tagliatelle,400 Lachsfilet,400 Blattspinat,150m Halbrahm,1x Zitrone|Tagliatelle nach Packung kochen und abgiessen. / Entgräteten Lachs würfeln und in Öl durchbraten. Herausheben. / Spinat in der Pfanne zusammenfallen lassen. Rahm zugeben und kurz einkochen. Mit Pasta, Lachs und etwas Zitronensaft mischen.
Gemüsetätschli mit Joghurtdip|30|350 Zucchetti,300 Rüebli,3x Eier,150 Haferflocken fein,250 Naturjoghurt,15 Schnittlauch|Zucchetti und Rüebli fein raffeln und gut ausdrücken. / Mit Eiern und Haferflocken vermengen, 5 Minuten quellen lassen. Zwölf flache Tätschli formen. / In zwei geölten Pfannen pro Seite etwa 5 Minuten durchbraten. Joghurt mit gehacktem Schnittlauch mischen und dazu reichen.
Kichererbsen-Curry mit Reis|25|250 Basmatireis,450 Kichererbsen (gekocht),300 Blumenkohl,200 Rüebli,250m Kokosmilch,2t Mildes Curry|Reis nach Packung kochen. Blumenkohl klein teilen und Rüebli fein schneiden. / Gemüse mit Curry in Öl andünsten. Kokosmilch und 150 ml Wasser zugiessen, 12 Minuten köcheln. / Abgespülte Kichererbsen 5 Minuten mitgaren und mit Reis servieren.
Pilzspätzli mit Käse|20|700 Spätzli (frisch),400 Champignons,200 Blattspinat,100 Reibkäse,100m Halbrahm|Champignons in Scheiben schneiden und in Öl kräftig anbraten. / Spätzli dazugeben und nach Packung braten. Spinat unterheben und zusammenfallen lassen. / Rahm unterrühren und den Käse darin schmelzen lassen.
Mildes Chili mit Rind|25|300 Rindshackfleisch,300 Kidneybohnen (gekocht),400 Passata,200 Peperoni,150 Mais,200 Basmatireis,1t Paprika mild|Reis nach Packung kochen. Hackfleisch krümelig durchbraten. / Peperoni fein würfeln und mit Paprika und Passata dazugeben. 10 Minuten köcheln. / Bohnen und Mais abtropfen lassen, 5 Minuten mitköcheln und mit Reis anrichten.
Spinat-Crêpes mit Frischkäse|30|200 Vollkornmehl,400m Milch,4x Eier,400 Blattspinat,150 Frischkäse,250 Tomaten|Mehl, Milch und Eier glatt rühren. Spinat in einer Pfanne dünsten und mit Frischkäse mischen. / In zwei geölten Pfannen acht dünne Crêpes von beiden Seiten ausbacken. / Mit Spinat füllen, aufrollen und mit gewürfelten Tomaten servieren.
Quinoa-Pfanne mit Poulet|25|250 Quinoa,400 Pouletbrust,350 Peperoni,200 Zucchetti,1x Zitrone|Quinoa abspülen und nach Packung garen. Gemüse klein würfeln. / Poulet klein schneiden und in Öl rundum anbraten. Gemüse 8 Minuten mitbraten, bis das Poulet gar ist. / Quinoa untermischen und mit Zitronensaft abrunden.
Blumenkohl-Makkaroni|25|320 Makkaroni,600 Blumenkohl,200m Milch,120 Reibkäse,150 Erbsen (TK)|Blumenkohl in kleinen Röschen 12 Minuten weich kochen und abgiessen. / Parallel Makkaroni garen, Erbsen die letzten 5 Minuten mitkochen und abgiessen. / Blumenkohl mit Milch pürieren, Käse darin schmelzen und mit den Erbsen-Makkaroni mischen.
Fisch-Tacos mit Rotkohl|25|6x Vollkorntortillas,400 Kabeljaufilet,250 Rotkohl,200 Rüebli,200 Naturjoghurt,1x Zitrone|Rotkohl sehr fein hobeln, Rüebli raffeln. Beides in Öl mit etwas Wasser 8 Minuten weich dünsten. / Entgräteten Kabeljau in Streifen in einer zweiten Pfanne vollständig durchbraten. / Joghurt mit Zitronensaft verrühren. Warme Tortillas mit Gemüse, Fisch und Sauce füllen.
Rotes Linsen-Dal mit Reis|25|220 Rote Linsen,220 Basmatireis,250 Rüebli,300 Passata,200m Kokosmilch,2t Mildes Curry|Reis nach Packung kochen. Rüebli raffeln und mit Curry in Öl dünsten. / Linsen abspülen und mit Passata, Kokosmilch und 450 ml Wasser zugeben. / Unter Rühren 18–20 Minuten weich köcheln. Bei Bedarf Wasser ergänzen und mit Reis servieren.
Zucchettisuppe mit Croûtons|25|600 Zucchetti,400 Kartoffeln,300 Weisse Bohnen (gekocht),200 Vollkornbrot,100 Frischkäse,2t Gemüsebouillon|Kartoffeln und Zucchetti klein würfeln. Mit Bouillon in 700 ml Wasser 15 Minuten weich kochen. / Brot klein würfeln und in Öl leicht rösten. / Abgespülte Bohnen in der Suppe erhitzen, mit Frischkäse pürieren und mit Brotwürfeln servieren.
Tomaten-Mozzarella-Gnocchi|15|700 Gnocchi,400 Passata,250 Tomaten,200 Mozzarella,1t Oregano|Gnocchi nach Packung garen. Tomaten klein schneiden. / Tomaten, Oregano und Passata in einer Pfanne 6 Minuten köcheln. / Gnocchi untermischen und gewürfelten Mozzarella zugedeckt anschmelzen lassen.
Gebratener Reis mit Tofu|25|260 Basmatireis,350 Tofu,300 Rüebli,200 Erbsen (TK),3t Sojasauce|Reis nach Packung kochen und ausdampfen lassen. / Tofu würfeln und in Öl rösten. Geraffelte Rüebli und Erbsen mit wenig Wasser 7 Minuten mitgaren. / Reis dazugeben, kurz anbraten und mit Sojasauce abschmecken.
Broccoli-Kartoffel-Pfanne|25|750 Kartoffeln,500 Broccoli,150 Reibkäse,200 Hüttenkäse,15 Schnittlauch|Kartoffeln klein würfeln und 12 Minuten kochen. Kleine Broccoliröschen die letzten 6 Minuten mitgaren. / Abgiessen, in Öl kurz anbraten und Reibkäse unter einem Deckel darauf schmelzen lassen. / Hüttenkäse mit geschnittenem Schnittlauch verrühren und dazu reichen.
Poulet-Orzo mit Erbsen|25|300 Orzo,400 Pouletbrust,300 Erbsen (TK),200 Rüebli,100 Frischkäse|Poulet in kleinen Würfeln in Öl vollständig durchbraten und beiseitestellen. / Rüebli raffeln und mit Orzo und 750 ml Wasser aufkochen. Nach Packungszeit unter Rühren garen, die letzten 5 Minuten Erbsen zugeben. / Bei Bedarf Wasser nachgiessen. Frischkäse und Poulet unterheben und erhitzen.
Minestrone mit weissen Bohnen|25|350 Weisse Bohnen (gekocht),400 Passata,200 Rüebli,250 Zucchetti,200 Orzo,2t Gemüsebouillon|Rüebli und Zucchetti klein würfeln und in Öl andünsten. / Mit Passata, Bouillon und 900 ml Wasser 7 Minuten köcheln. / Orzo nach Packungszeit in der Suppe garen. Abgespülte Bohnen die letzten 5 Minuten mitwärmen.
Lachs mit Gurken-Kartoffel-Salat|30|400 Lachsfilet,800 Kartoffeln,400 Gurke,200 Naturjoghurt,1x Zitrone,15 Dill|Kartoffeln würfeln und 15 Minuten weich kochen. / Entgräteten Lachs in kleinen Stücken in Öl vollständig durchbraten. Gurke dünn hobeln. / Joghurt mit gehacktem Dill und Zitronensaft mischen. Abgegossene Kartoffeln und Gurke darin wenden, Lachs darauf anrichten.
Penne mit Peperoni und Feta|20|320 Vollkornpenne,500 Peperoni,150 Feta,200 Passata,150 Weisse Bohnen (gekocht)|Penne nach Packung kochen und abgiessen. / Peperoni klein würfeln und in Öl 6 Minuten dünsten. Passata und abgespülte Bohnen 5 Minuten mitköcheln. / Mit der Hälfte des Fetas pürieren. Mit Penne mischen und übrigen Feta darüberbröseln.
Gemüsenudeln mit Ei|20|300 Eiernudeln,5x Eier,250 Rüebli,250 Zucchetti,150 Erbsen (TK),2t Sojasauce|Nudeln nach Packung kochen und abgiessen. / Gemüse raffeln und mit Erbsen in Öl 7 Minuten dünsten. / Verquirlte Eier dazugeben und unter Rühren vollständig stocken lassen. Nudeln und Sojasauce untermischen.
Falafel-Pita mit Hummus|20|4x Vollkornpita,320 Falafel (frisch),150 Hummus,250 Gurke,300 Tomaten,100 Naturjoghurt|Falafel nach Packung durchgaren und zerteilen. / Gurke und Tomaten fein würfeln. Pitas erwärmen und aufschneiden. / Innen mit Hummus bestreichen, mit Gemüse und Falafel füllen und mit Joghurt garnieren.
Spaghetti mit Rüebli und Linsen|20|320 Vollkornspaghetti,350 Linsen (gekocht),350 Rüebli,400 Passata,1t Oregano|Spaghetti nach Packung garen. / Rüebli fein raffeln und in Öl 5 Minuten dünsten. Passata, abgespülte Linsen und Oregano zugeben. / 10 Minuten köcheln, die Sauce teilweise pürieren und mit den abgetropften Spaghetti mischen.
Süsskartoffel-Linsensalat mit Halloumi|35|200 Grüne Linsen (trocken),1x Fenchel,1x Zwiebel,2x Kleine Süsskartoffeln,2e Olivenöl,2e Balsamico-Essig,1x Knoblauchzehe,250 Halloumi|Die Linsen in Wasser nach Packungsangabe etwa 30 Minuten weich kochen. Abgiessen und kurz abspülen. Währenddessen die geschälten Süsskartoffeln klein würfeln. Fenchel ohne Strunk und Zwiebel in feine Streifen schneiden. / Das Gemüse in 1 EL Olivenöl anbraten. Mit Pfeffer und bis zu ½ TL Salz würzen. Zugedeckt bei kleiner Hitze in etwa 12–15 Minuten weich dünsten. Bei Bedarf etwas Wasser zugeben. / Halloumi würfeln und in einer zweiten Pfanne rundum goldbraun braten. Den fein gehackten Knoblauch mit Balsamico und dem übrigen Öl verrühren. Linsen und Gemüse darin wenden und lauwarm mit Halloumi anrichten.
Kürbissuppe mit Crème fraîche und Kürbiskernen|30|800 Kürbis (gewürfelt),300 Kartoffeln,200 Rüebli,1x Zwiebel,2t Gemüsebouillon,150 Crème fraîche,30 Kürbiskerne|Zwiebel hacken. Kartoffeln und Rüebli schälen und wie den Kürbis in etwa 1,5 cm kleine Würfel schneiden. Zwiebel in etwas Rapsöl glasig dünsten. Gemüse dazugeben und 2 Minuten mitdünsten. / Bouillon in 900 ml heissem Wasser auflösen und dazugiessen. Zugedeckt 15–20 Minuten weich kochen. Währenddessen die Kürbiskerne in einer trockenen Pfanne kurz rösten. / Suppe fein pürieren, zwei Drittel der Crème fraîche einrühren und nach Bedarf etwas Wasser ergänzen. Mit dem Rest der Crème fraîche und den Kernen servieren. Für kleine Kinder die Kerne fein mahlen oder weglassen.
Spinatquiche mit Käse|50|1x Kuchenteig (rund 32 cm),500 Blattspinat,1x Zwiebel,3x Eier,200m Halbrahm,100 Reibkäse,1p Muskatnuss|Ofen auf 200 °C Ober- und Unterhitze vorheizen. Zwiebel fein hacken und in etwas Öl andünsten. Gewaschenen Spinat nach und nach zugeben und zusammenfallen lassen. Gut abtropfen lassen, ausdrücken und grob hacken. / Ein rundes Blech von 28 cm mit Teig und Backpapier auslegen. Boden mit einer Gabel einstechen. Spinat und Zwiebel darauf verteilen. Eier mit Halbrahm, Reibkäse und einer Prise Muskat verquirlen und darübergiessen. / Auf der unteren Schiene 30–35 Minuten backen, bis der Guss auch in der Mitte fest und der Rand goldbraun ist. Vor dem Anschneiden kurz ruhen lassen.
Älplermagronen mit Apfelmus|30|280 Makkaroni,400 Kartoffeln,2x Zwiebel,120 Reibkäse,150m Halbrahm,300 Apfelmus|Kartoffeln klein würfeln und 5 Minuten vorkochen. Makkaroni zugeben und nach Packung fertig garen. / Zwiebeln in Ringen in Öl 10 Minuten goldbraun braten. / Nudeln und Kartoffeln abgiessen. Rahm und Käse unterrühren, mit Zwiebeln und Apfelmus servieren.
Rösti mit Spiegelei und Rüebli|25|900 Kartoffeln (gekocht),4x Eier,350 Rüebli,150 Naturjoghurt,1x Zitrone|Kartoffeln grob raffeln. In zwei geölten Pfannen flach drücken und auf jeder Seite etwa 8 Minuten braten. / Rüebli fein raffeln, mit Joghurt und Zitronensaft vermischen. / Rösti warm stellen. Eier in der Pfanne zugedeckt durchbraten und mit dem Salat dazugeben.
Lauch-Rüebli-Wähe|50|1x Kuchenteig (rund 32 cm),300 Lauch,250 Rüebli,3x Eier,200m Milch,100 Reibkäse|Ofen auf 200 °C Ober- und Unterhitze vorheizen. Lauchringe und geraffelte Rüebli 6 Minuten dünsten. / Teig in ein 28-cm-Blech legen, einstechen und Gemüse darauf verteilen. / Eier, Milch und Käse verrühren, darübergiessen und 30–35 Minuten backen, bis der Guss fest ist.
Pilzragout auf Polenta|20|250 Schnellkochpolenta,500 Champignons,1x Zwiebel,150m Halbrahm,80 Reibkäse|Zwiebel würfeln und mit geschnittenen Pilzen in Öl 8 Minuten braten. / Polenta nach Packung mit Wasser kochen, Käse unterziehen. / Halbrahm zu den Pilzen giessen, 4 Minuten einkochen und auf der Polenta anrichten.
Birnen-Käse-Toast|20|400 Vollkornbrot,2x Birne,180 Reibkäse,300 Rüebli,150 Naturjoghurt|Ofen auf 210 °C vorheizen. Birnen entkernen und sehr dünn schneiden. / Brotscheiben mit Birnen und Käse belegen und 10 Minuten überbacken. / Rüebli fein raffeln, mit Joghurt mischen und zum Toast reichen.
Zucchetti-Tomaten-Gratin|40|500 Zucchetti,400 Tomaten,500 Kartoffeln (gekocht),200 Mozzarella,1t Oregano|Ofen auf 210 °C vorheizen. Gemüse und Kartoffeln dünn schneiden. / In einer geölten Form abwechselnd schichten und mit Oregano würzen. / Mozzarella darauf verteilen und 25–30 Minuten goldbraun backen.
Randenrisotto mit Frischkäse|30|300 Risottoreis,400 Randen (gekocht),1x Zwiebel,2t Gemüsebouillon,150 Frischkäse|Zwiebel hacken und mit Reis in Öl glasig dünsten. Bouillon in 1 l heissem Wasser auflösen. / Unter Rühren nach und nach angiessen. Nach 15 Minuten fein gewürfelte Randen zugeben. / Noch 6–8 Minuten garen und Frischkäse unterheben.
Spinat-Gnocchi mit Salbei|45|500 Kartoffeln (gekocht),250 Blattspinat,180 Vollkornmehl,1x Eier,10 Salbei,70 Reibkäse|Spinat dünsten, ausdrücken und fein hacken. Kartoffeln zerdrücken und mit Spinat, Ei und Mehl verkneten. / Rollen formen und in kleine Stücke schneiden. Portionsweise in siedendem Wasser garen, nach dem Aufsteigen noch 2 Minuten ziehen lassen. / Salbei in Öl erwärmen und Gnocchi darin schwenken. Mit Käse servieren.
Warmer Kartoffelsalat mit Ei und Lauch|25|800 Kartoffeln,300 Lauch,6x Eier,2e Olivenöl,2e Balsamico-Essig,1t Senf|Kartoffeln würfeln, 15 Minuten kochen. Feine Lauchringe die letzten 6 Minuten mitgaren. / Eier parallel 10 Minuten hart kochen, schälen und vierteln. / Öl, Essig und Senf mischen und mit dem abgetropften Gemüse vermengen. Eier darauflegen.
Rüebli-Hafer-Pancakes|25|300 Rüebli,200 Haferflocken fein,3x Eier,250m Milch,200 Naturjoghurt,200 Apfelmus|Rüebli fein raffeln und mit Haferflocken, Eiern und Milch verrühren. 5 Minuten quellen lassen. / In zwei geölten Pfannen kleine Pancakes pro Seite 3–4 Minuten durchbacken. / Joghurt und Apfelmus als Dip servieren.
Gemüselasagne mit Ricotta|55|250 Lasagneblätter,400 Zucchetti,250 Rüebli,700 Passata,300 Ricotta,100 Reibkäse|Ofen auf 200 °C vorheizen. Gemüse raffeln, kurz dünsten und mit Passata und 150 ml Wasser aufkochen. / Mit Lasagneblättern und Ricotta abwechselnd in eine Form schichten, mit Sauce abschliessen. / Käse darübergeben und 35–40 Minuten backen, bis die Pasta weich ist.
Kartoffel-Lauch-Gratin|45|850 Kartoffeln,400 Lauch,250m Milch,150m Halbrahm,120 Reibkäse|Ofen auf 200 °C vorheizen. Kartoffeln fein hobeln und Lauch in Ringe schneiden. / Mit Milch und Rahm unter Rühren 10 Minuten vorkochen. / In eine Form geben, Käse darüberstreuen und etwa 25 Minuten weich backen.
Farfalle Caprese|20|320 Farfalle,500 Tomaten,250 Mozzarella,15 Basilikum,2e Olivenöl|Farfalle nach Packung kochen und abgiessen. / Tomaten und Mozzarella klein würfeln, Basilikum hacken. / Alles mit Olivenöl und den lauwarmen Farfalle mischen.
Pilzomeletten|30|200 Vollkornmehl,400m Milch,4x Eier,450 Champignons,150 Frischkäse|Mehl, Milch und Eier glatt rühren. / Pilze in Scheiben schneiden und 8 Minuten anbraten. Frischkäse einrühren und warm halten. / In zwei geölten Pfannen dünne Omeletten beidseitig ausbacken und mit Pilzen füllen.
Käseschnitten mit Apfelsalat|20|400 Vollkornbrot,180 Reibkäse,2x Eier,80m Milch,300 Äpfel (Gala),250 Rüebli|Ofen auf 210 °C vorheizen. Käse mit Eiern und Milch vermengen. / Brot damit bestreichen und etwa 12 Minuten backen, bis die Masse gestockt ist. / Äpfel und Rüebli fein raffeln, mischen und dazu reichen.
Blumenkohl-Käsesuppe|25|650 Blumenkohl,300 Kartoffeln,2t Gemüsebouillon,100 Reibkäse,250 Vollkornbrot|Blumenkohl und Kartoffeln klein schneiden. Mit Bouillon und 850 ml Wasser 18 Minuten weich kochen. / Fein pürieren und den Käse bei kleiner Hitze einrühren. / Brot in Würfeln rösten und darüberstreuen.
Kürbis-Gnocchi mit Salbei|20|700 Gnocchi,500 Kürbis (gewürfelt),10 Salbei,100 Ricotta,60 Reibkäse|Kleine Kürbiswürfel mit Öl und 100 ml Wasser zugedeckt 12 Minuten dünsten. / Gnocchi nach Packung garen. Kürbis mit einer Gabel leicht zerdrücken. / Gehackten Salbei und Ricotta zum Kürbis geben, Gnocchi unterheben und mit Käse servieren.
Krautstiel-Wraps mit Hüttenkäse|25|6x Vollkorntortillas,500 Krautstiel,250 Rüebli,300 Hüttenkäse,1x Zitrone|Stiele fein würfeln und mit geraffelten Rüebli 6 Minuten dünsten. / Blätter in Streifen zugeben und weitere 5 Minuten garen. Hüttenkäse mit Zitronensaft mischen. / Tortillas erwärmen, mit beidem füllen und einrollen.
Broccoli-Käse-Muffins|35|300 Broccoli,200 Vollkornmehl,2t Backpulver,3x Eier,200m Milch,120 Reibkäse,150 Naturjoghurt|Ofen auf 190 °C vorheizen. Broccoli fein hacken und 4 Minuten vorgaren. / Mehl und Backpulver mischen, mit Eiern, Milch, Käse und abgetropftem Broccoli verrühren. / In zwölf gefetteten Muffinformen 22–25 Minuten durchbacken. Mit Joghurt servieren.
Auberginen-Pita mit Tomaten|25|4x Vollkornpita,350 Aubergine,300 Tomaten,200 Mozzarella,1t Oregano|Ofen auf 220 °C vorheizen. Aubergine klein würfeln und in Öl 8 Minuten weich braten. / Pitas mit gewürfelten Tomaten, Auberginen und Oregano belegen. / Mozzarella darauf verteilen und 8–10 Minuten backen.
Gefüllte Ofenkartoffeln|30|900 Kartoffeln (gekocht),250 Hüttenkäse,250 Rüebli,100 Reibkäse,15 Schnittlauch|Ofen auf 210 °C vorheizen. Kartoffeln halbieren und leicht aushöhlen. / Inneres mit fein geraffelten Rüebli, Hüttenkäse und Schnittlauch mischen und einfüllen. / Mit Reibkäse bestreuen und 15–20 Minuten überbacken.
Gelberbsensuppe mit Lauch|55|250 Gelbe Schälerbsen,300 Lauch,250 Rüebli,2t Gemüsebouillon,200 Vollkornbrot|Schälerbsen abspülen und in 1,2 l Wasser nach Packung weich kochen. / Klein geschnittenen Lauch und Rüebli die letzten 20 Minuten mitkochen. / Bouillon einrühren, teilweise pürieren und mit Brot servieren.
Rote Linsen-Tätschli|30|200 Rote Linsen,200 Rüebli,80 Haferflocken fein,2x Eier,200 Naturjoghurt|Linsen abspülen, 12 Minuten weich kochen und gut abtropfen lassen. / Mit fein geraffelten Rüebli, Haferflocken und Eiern vermengen. / Zwölf flache Tätschli in zwei Pfannen je Seite 5 Minuten durchbraten. Mit Joghurt servieren.
Kichererbsensalat mit Feta|15|450 Kichererbsen (gekocht),300 Gurke,300 Tomaten,150 Feta,1x Zitrone,200 Vollkornbrot|Kichererbsen abspülen und abtropfen lassen. / Gurke und Tomaten klein würfeln, mit zerbröseltem Feta und Kichererbsen mischen. / Zitronensaft und etwas Öl untermischen. Dazu Brot servieren.
Chili sin Carne mit Mais|25|500 Kidneybohnen (gekocht),200 Mais,450 Passata,250 Peperoni,220 Basmatireis,1t Paprika mild|Reis nach Packung garen. Peperoni würfeln und mit Paprikapulver andünsten. / Passata, abgespülte Bohnen und abgetropften Mais zugeben und 15 Minuten köcheln. / Einen Teil der Bohnen zerdrücken und das Chili mit Reis servieren.
Weisses Bohnenpüree mit Spinat|20|550 Weisse Bohnen (gekocht),400 Blattspinat,1x Knoblauchzehe,1x Zitrone,250 Vollkornbrot|Bohnen abspülen und mit 100 ml Wasser 6 Minuten erhitzen. Mit etwas Öl und Zitronensaft pürieren. / Knoblauch hacken, kurz anbraten und den Spinat darin zusammenfallen lassen. / Auf dem Püree verteilen und mit geröstetem Brot servieren.
Linsen-Apfel-Salat mit Rüebli|15|500 Linsen (gekocht),250 Äpfel (Gala),300 Rüebli,150 Naturjoghurt,1t Senf,200 Vollkornbrot|Linsen abspülen und abtropfen lassen. / Äpfel und Rüebli fein raffeln. Joghurt und Senf verrühren. / Mit den Linsen mischen und mit Brot servieren.
Kichererbsen-Pita mit Joghurtsauce|20|4x Vollkornpita,450 Kichererbsen (gekocht),300 Gurke,200 Rüebli,200 Naturjoghurt,1t Paprika mild|Kichererbsen abspülen, mit Paprika in Öl 8 Minuten braten und leicht zerdrücken. / Gurke und Rüebli fein raffeln und mit Joghurt mischen. / Pitas erwärmen und mit beidem füllen.
Spinat-Dal mit Kokosmilch|25|220 Rote Linsen,350 Blattspinat,250m Kokosmilch,220 Basmatireis,2t Mildes Curry|Reis nach Packung kochen. Linsen abspülen und Curry in Öl anrösten. / Linsen, Kokosmilch und 500 ml Wasser hinzufügen und 16 Minuten köcheln. / Spinat unterheben, weitere 4 Minuten weich garen und mit Reis anrichten.
Zitronenpoulet mit Kartoffeln|30|400 Pouletbrust,750 Kartoffeln,350 Rüebli,1x Zitrone|Kartoffeln und Rüebli klein würfeln, 14 Minuten kochen und abgiessen. / Poulet in Streifen in Öl vollständig durchbraten. / Gemüse zugeben, 4 Minuten anrösten und mit Zitronensaft beträufeln.
Pouletgeschnetzeltes mit Pilzen|25|400 Pouletbrust,350 Champignons,320 Tagliatelle,150m Halbrahm,1x Zwiebel|Tagliatelle kochen. Poulet in Streifen durchbraten und herausnehmen. / Gehackte Zwiebel und Pilzscheiben im Bratensatz 7 Minuten braten. / Mit Rahm ablöschen, Poulet darin erwärmen und mit den Nudeln servieren.
Maisreis mit Poulet|25|400 Pouletbrust,250 Basmatireis,200 Mais,300 Rüebli,1t Paprika mild|Reis nach Packung kochen. Rüebli fein raffeln. / Poulet würfeln und mit Paprika in Öl durchbraten. / Mais und Rüebli mit etwas Wasser 6 Minuten mitdünsten. Reis untermischen.
Pouletspiessli mit Couscous|30|400 Pouletbrust,250 Vollkorncouscous,300 Zucchetti,200 Peperoni,200 Naturjoghurt|Poulet und Gemüse klein schneiden und auf kurze Spiesse stecken. / In Öl unter häufigem Wenden 12–15 Minuten vollständig durchbraten. / Couscous nach Packung quellen lassen. Alles mit Joghurt servieren, für Kinder die Stücke vom Spiess nehmen.
Pouletnudeln mit Rüeblibändern|20|350 Pouletbrust,300 Eiernudeln,400 Rüebli,150 Erbsen (TK),2t Sojasauce|Nudeln kochen, Erbsen die letzten 5 Minuten mitgaren. / Pouletstreifen in Öl vollständig durchbraten. Rüebli mit dem Sparschäler in Bänder schneiden. / Bänder mit 60 ml Wasser 5 Minuten mitdünsten. Nudeln und Erbsen zugeben und mit Sojasauce abschmecken.
Kartoffel-Poulet-Eintopf|30|350 Pouletbrust,650 Kartoffeln,250 Lauch,250 Rüebli,2t Gemüsebouillon|Gemüse und Kartoffeln klein schneiden. Mit Bouillon in 1 l Wasser 10 Minuten köcheln. / Poulet klein würfeln, zugeben und weitere 12 Minuten vollständig durchgaren. / Einige Kartoffeln zerdrücken und zum Binden einrühren.
Pouletspätzli mit Broccoli|20|350 Pouletbrust,600 Spätzli (frisch),450 Broccoli,100m Halbrahm|Broccoliröschen 7 Minuten weich kochen und abgiessen. / Poulet in dünnen Streifen in Öl durchbraten. Spätzli nach Packung mitbraten. / Broccoli und Rahm zugeben und 3 Minuten köcheln.
Kräuterpenne mit Poulet|25|350 Pouletbrust,320 Vollkornpenne,200 Erbsen (TK),200 Zucchetti,25 Basilikum,80 Frischkäse|Penne kochen und Erbsen 5 Minuten mitgaren. Etwas Kochwasser aufheben. / Pouletwürfel in Öl durchbraten, Zucchetti raffeln und 5 Minuten mitgaren. / Basilikum, Frischkäse und Kochwasser pürieren und mit allem vermengen.
Poulet-Tacos mit Paprika|25|400 Pouletbrust,6x Vollkorntortillas,300 Peperoni,150 Mais,200 Naturjoghurt,1t Paprika mild|Pouletstreifen mit Paprikapulver in Öl vollständig durchbraten. / Peperoni fein schneiden, mit Mais zugeben und 7 Minuten weich dünsten. / Tortillas erwärmen, füllen und Joghurt darübergeben.
Poulet vom Blech mit Kürbis|40|450 Pouletbrust,500 Kürbis (gewürfelt),600 Kartoffeln,1t Paprika mild|Ofen auf 210 °C vorheizen. Kartoffeln klein würfeln und mit Kürbis und Öl 12 Minuten vorbacken. / Poulet in mundgerechten Stücken mit Paprika und Öl mischen und auf dem Blech verteilen. / Weitere 20 Minuten backen, bis das Poulet vollständig gar ist.
Forelle mit Petersilienkartoffeln|30|450 Forellenfilet,750 Kartoffeln,350 Rüebli,20 Petersilie,1x Zitrone|Kartoffeln und Rüebli würfeln und 16 Minuten weich kochen. / Forelle entgräten und in Öl auf beiden Seiten durchbraten. / Petersilie hacken und mit etwas Öl unter das abgetropfte Gemüse mischen. Fisch mit Zitronensaft beträufeln.
Ofenkabeljau auf Lauch|30|450 Kabeljaufilet,400 Lauch,250 Basmatireis,150m Halbrahm|Ofen auf 200 °C vorheizen und Reis kochen. / Lauch in feinen Ringen 5 Minuten dünsten und mit Rahm in eine Form geben. / Entgrätete Fischstücke darauflegen und 15–20 Minuten vollständig durchgaren. Reis dazu reichen.
Knusperfisch mit Rüeblisalat|30|450 Kabeljaufilet,1x Eier,80 Paniermehl,400 Rüebli,200 Naturjoghurt,250 Vollkornbrot|Entgräteten Fisch in Streifen schneiden. Erst in verquirltem Ei, dann in Paniermehl wenden. / In Öl je Seite etwa 4 Minuten goldbraun und vollständig durchbraten. / Rüebli fein raffeln, mit Joghurt mischen und zum Fisch mit Brot servieren.
Lachsrisotto mit Erbsen|30|300 Risottoreis,350 Lachsfilet,300 Erbsen (TK),2t Gemüsebouillon,1x Zitrone|Reis in Öl andünsten. Bouillon in 1 l heissem Wasser lösen und nach und nach einrühren. / Nach 12 Minuten Erbsen und entgrätete Lachswürfel zugeben. / Weitere 10 Minuten unter vorsichtigem Rühren garen, bis der Fisch durch ist. Mit Zitrone abrunden.
Farfalle mit Thon und Mais|20|320 Farfalle,250 Thon im Wasser,150 Mais,300 Tomaten,1x Zitrone|Farfalle kochen und abgiessen. / Tomaten klein würfeln. Thon und Mais abtropfen lassen und mit Tomaten vermischen. / Mit Zitronensaft und etwas Öl unter die Pasta heben.
Forellen-Wraps mit Gurke|20|400 Forellenfilet,6x Vollkorntortillas,300 Gurke,150 Frischkäse,15 Dill|Forellenfilets entgräten und in Öl vollständig durchbraten, dann zerpflücken. / Dill hacken, mit Frischkäse mischen und auf warme Tortillas streichen. / Gurke fein hobeln, mit Fisch darauf verteilen und einrollen.
Couscous mit Kabeljau und Broccoli|25|400 Kabeljaufilet,450 Broccoli,250 Vollkorncouscous,1x Zitrone|Kleine Broccoliröschen mit 150 ml Wasser 5 Minuten dünsten. / Entgräteten Fisch in Stücken darauflegen und zugedeckt etwa 10 Minuten vollständig durchgaren. / Couscous nach Packung quellen lassen und mit Gemüse, Fisch und Zitronensaft servieren.
Lachs-Kartoffel-Tätschli|30|350 Lachsfilet,600 Kartoffeln (gekocht),2x Eier,60 Paniermehl,250 Gurke,200 Naturjoghurt|Entgräteten Lachs in kleinen Stücken durchbraten und zerpflücken. Kartoffeln zerdrücken. / Mit Fisch, Eiern und Paniermehl mischen. Flache Tätschli formen und in zwei Pfannen pro Seite 5 Minuten durchbraten. / Gurke fein raffeln und mit Joghurt als Dip dazu reichen.
Polenta mit Spinat und Fisch|20|250 Schnellkochpolenta,400 Kabeljaufilet,400 Blattspinat,100 Frischkäse|Polenta nach Packung mit Wasser garen und Frischkäse einrühren. / Entgräteten Kabeljau würfeln und in Öl vollständig durchbraten. / Spinat zum Fisch geben, zusammenfallen lassen und auf der Polenta anrichten.
Lachsreis mit Rüebli und Ei|25|250 Basmatireis,350 Lachsfilet,300 Rüebli,150 Erbsen (TK),2x Eier|Reis kochen. Erbsen in den letzten 5 Minuten mitgaren. / Entgräteten Lachs würfeln und durchbraten. Rüebli raffeln und 5 Minuten mitdünsten. / Eier verquirlen und in der Pfanne vollständig stocken lassen. Erbsenreis untermischen.
Ghackets mit Hörnli und Apfelmus|25|350 Rindshackfleisch,320 Hörnli,250 Rüebli,1x Zwiebel,200 Passata,250 Apfelmus|Hörnli nach Packung kochen. Zwiebel hacken und Rüebli fein raffeln. / Fleisch mit Zwiebel krümelig durchbraten. Rüebli und Passata einrühren und 12 Minuten köcheln. / Mit Hörnli anrichten und Apfelmus dazu reichen.
Bündner Gerstensuppe mit Rind|55|180 Rollgerste,250 Rindsgeschnetzeltes,250 Lauch,250 Rüebli,250 Kartoffeln,2t Gemüsebouillon,100m Halbrahm|Fleisch klein schneiden, in Öl kräftig anbraten. Gerste und Bouillon mit 1,4 l Wasser zugeben. / 20 Minuten köcheln. Gemüse und Kartoffeln klein würfeln und 25 Minuten mitkochen, bis alles gar ist. / Halbrahm einrühren und bei Bedarf Wasser ergänzen.
Rindsklöpsli mit Tomatenpolenta|30|400 Rindshackfleisch,40 Paniermehl,1x Eier,450 Passata,250 Schnellkochpolenta,200 Rüebli|Hackfleisch mit Ei und Paniermehl verkneten, kleine Klösse formen und rundum anbraten. / Geraffelte Rüebli und Passata zugeben und zugedeckt etwa 15 Minuten vollständig durchgaren. / Polenta nach Packung zubereiten und die Klösschen mit Sauce darauf anrichten.
Mildes Kartoffelgulasch|35|350 Rindsgeschnetzeltes,750 Kartoffeln,300 Peperoni,1x Zwiebel,300 Passata,1t Paprika mild|Rindfleisch kurz anbraten und beiseitestellen. Zwiebel, Kartoffeln und Peperoni würfeln. / Gemüse und Kartoffeln mit Paprika, Passata und 300 ml Wasser 20 Minuten weich köcheln. / Fleisch wieder zugeben und vollständig durchgaren.
Rindfleisch-Reis-Pfanne|25|350 Rindsgeschnetzeltes,250 Basmatireis,300 Peperoni,200 Rüebli,2t Sojasauce|Reis kochen. Fleisch in Öl rundum anbraten und herausnehmen. / Peperoni und Rüebli in feinen Streifen 8 Minuten dünsten. / Fleisch und Reis zugeben, vollständig durchgaren und mit Sojasauce abschmecken.
Hacktätschli mit Kartoffelstock|30|400 Rindshackfleisch,1x Eier,40 Paniermehl,800 Kartoffeln,150m Milch,300 Erbsen (TK)|Kartoffeln klein würfeln und 15 Minuten weich kochen. / Hackfleisch mit Ei und Paniermehl verkneten. Acht flache Tätschli formen und pro Seite 6 Minuten vollständig durchbraten. / Erbsen separat nach Packung garen. Kartoffeln abgiessen, mit warmer Milch zerdrücken und mit Erbsen und Tätschli servieren.
Kabis-Hackfleisch-Gratin|40|350 Rindshackfleisch,500 Spitzkohl,600 Kartoffeln (gekocht),150m Halbrahm,80 Reibkäse|Ofen auf 200 °C vorheizen. Fleisch krümelig durchbraten. / Spitzkohl fein schneiden und 8 Minuten mitdünsten. Mit Kartoffelscheiben und Rahm in eine Form geben. / Käse darüberstreuen und 20 Minuten goldbraun backen.
Rindswraps mit Rüebli und Bohnen|25|300 Rindshackfleisch,6x Vollkorntortillas,200 Kidneybohnen (gekocht),300 Rüebli,200 Naturjoghurt,1t Paprika mild|Hackfleisch mit Paprika krümelig durchbraten. / Rüebli raffeln und mit abgespülten Bohnen 8 Minuten mitdünsten. Bohnen etwas zerdrücken. / Warme Tortillas mit Joghurt bestreichen, füllen und einrollen.
`
  .trim()
  .split("\n")
  .map((line, id) => {
    const [title, min, ingredients, steps] = line.split("|");
    const items = ingredients.split(",").map((s) => {
      const [, q, u, name] = s.match(/^(\d+)([mxtep]?) (.+)$/);
      return {
        name,
        q: +q,
        unit: { m: "ml", t: "TL", x: "Stk.", e: "EL", p: "Prise" }[u] || "g",
      };
    });
    const type = /Poulet|Rind/.test(ingredients)
      ? "Fleisch"
      : /Lachs|Kabeljau|Forelle|Thon/.test(ingredients)
        ? "Fisch"
        : "Vegetarisch";
    return { id, title, min: +min, type, items, steps: steps.split(" / ") };
  });

// Keep existing IDs and saved plans stable. Calendar months follow Thursday.
function weekDefaults(mondayNumber, ratings = {}) {
  const cycle =
    ((((mondayNumber - Date.UTC(2026, 11, 21) / 86400000) / 7) % 5) + 5) % 5;
  const month = new Date((mondayNumber + 3) * 86400000).getUTCMonth() + 1;
  const ids = Array.from({ length: 7 }, (_, i) => 8 * cycle + i);
  if (cycle === 1 && available("Fenchel", month)) ids[6] = 40;
  if (cycle === 3 && available("Kürbis (gewürfelt)", month)) ids[5] = 41;
  if (cycle === 2) ids[6] = 42;
  if (ids.some((id) => ratings[id] === 5)) {
    const list = seasonalRecipes(month);
    for (const [i, id] of ids.entries()) {
      if (ratings[id] !== 5) continue;
      const pool = list.filter(
        (r) =>
          r.id >= 43 &&
          ratings[r.id] !== 5 &&
          !ids.includes(r.id) &&
          (i >= 5 || r.min <= 30),
      );
      const score = (r) =>
        Number(r.type === list[id].type) * 10 +
        r.items.filter((x) => available(x.name, month)).length -
        ((r.id + cycle * 11) % 57) / 57;
      const best = pool.sort((a, b) => score(b) - score(a))[0];
      if (best) ids[i] = best.id;
    }
  }
  return ids;
}

// Fifteen bases and ten fillings. The order also fixes IDs and image coordinates.
const bases = [
  [
    "Penne",
    320,
    "Vollkornpenne",
    15,
    5,
    "Penne nach Packungsangabe bissfest kochen und etwas Kochwasser auffangen.",
    "Penne und zwei Löffel Kochwasser in der Pfanne mit der Sauce schwenken.",
  ],
  [
    "Couscous",
    270,
    "Vollkorncouscous",
    10,
    4,
    "Couscous mit der gleichen Menge kochendem Wasser nach Gewicht übergiessen und zugedeckt quellen lassen.",
    "Mit der Gabel auflockern und das Gemüse unterheben.",
  ],
  [
    "Kartoffelrösti",
    850,
    "Kartoffeln (gekocht)",
    25,
    15,
    "Gekochte Kartoffeln grob reiben. In wenig Öl flach drücken und von beiden Seiten je 8 Minuten knusprig braten.",
    "Rösti vierteln und die Gemüsepfanne darauf verteilen.",
  ],
  [
    "Reis",
    270,
    "Basmatireis",
    20,
    4,
    "Reis spülen und nach Packungsangabe zugedeckt ausquellen lassen.",
    "Reis auf Schalen verteilen und die Pfannenmischung darübergeben.",
  ],
  [
    "Gnocchi",
    650,
    "Gnocchi",
    12,
    7,
    "Gnocchi nach Packungsangabe garen, abtropfen lassen und in wenig Öl anrösten.",
    "Die Gnocchi vorsichtig unter die fertige Mischung heben.",
  ],
  [
    "Polenta",
    240,
    "Schnellkochpolenta",
    12,
    7,
    "Polenta nach Packungsangabe in siedendes Wasser einrieseln lassen und unter Rühren cremig garen.",
    "Bei Bedarf mit Wasser geschmeidig rühren und die Mischung auf der Polenta servieren.",
  ],
  [
    "Bulgur",
    280,
    "Bulgur",
    20,
    4,
    "Bulgur mit der doppelten Menge Wasser aufkochen und zugedeckt weich quellen lassen.",
    "Bulgur auflockern und mit dem Pfanneninhalt mischen.",
  ],
  [
    "Wraps",
    6,
    "Vollkorntortillas",
    10,
    7,
    "Tortillas kurz in einer trockenen Pfanne erwärmen und unter einem Tuch weich halten.",
    "Füllung etwas ausdampfen lassen, mittig verteilen, Ränder einschlagen und aufrollen.",
  ],
  [
    "Spätzli",
    650,
    "Spätzli (frisch)",
    12,
    7,
    "Spätzli in einer grossen Pfanne in wenig Öl goldbraun braten.",
    "Die Spätzli unterheben und nochmals kurz erhitzen.",
  ],
  [
    "Süsskartoffelstampf",
    900,
    "Süsskartoffeln",
    25,
    12,
    "Süsskartoffeln schälen, klein würfeln und in Wasser etwa 15 Minuten weich kochen.",
    "Abgiessen, mit etwas Kochwasser stampfen und mit dem Gemüse anrichten.",
  ],
  [
    "Pita",
    6,
    "Vollkornpita",
    10,
    5,
    "Pitabrote leicht befeuchten und nach Packungsangabe erwärmen.",
    "Brote aufschneiden und mit der leicht abgekühlten Mischung füllen.",
  ],
  [
    "Orzo",
    320,
    "Orzo",
    15,
    5,
    "Orzo in reichlich Wasser garen, abgiessen und etwas Kochwasser zurückbehalten.",
    "Orzo mit der Pfannenmischung und etwas Kochwasser cremig rühren.",
  ],
  [
    "Hirse",
    270,
    "Hirse",
    25,
    5,
    "Hirse heiss abspülen und nach Packungsangabe in Wasser weich garen.",
    "Die Hirse mit der Gabel lockern und mit der Gemüsepfanne anrichten.",
  ],
  [
    "Buchweizen",
    270,
    "Buchweizen",
    25,
    5,
    "Buchweizen kurz trocken anrösten, mit doppelter Menge Wasser ablöschen und weich garen.",
    "Körner auflockern und die Mischung darauf anrichten.",
  ],
  [
    "Hörnli",
    320,
    "Vollkornhörnli",
    15,
    5,
    "Hörnli bissfest kochen und abgiessen.",
    "Hörnli direkt in die Pfanne geben und alles kurz durchschwenken.",
  ],
];
const fillings = [
  [
    "Broccoli und Feta",
    15,
    10,
    [
      [450, "Broccoli"],
      [150, "Feta"],
      [120, "Naturejoghurt"],
    ],
    "Broccoli in kleine Röschen teilen, weich dämpfen und grob zerdrücken. Vom Herd nehmen und mit Joghurt und zerbröseltem Feta mischen.",
  ],
  [
    "Linsen und Rüebli",
    20,
    11,
    [
      [380, "Linsen (gekocht)"],
      [400, "Rüebli"],
      [1, "Zwiebel", "Stk."],
      [2, "Tomatenpüree", "EL"],
    ],
    "Zwiebel fein würfeln, Rüebli raspeln und beides andünsten. Tomatenpüree, Linsen und einen Schuss Wasser dazugeben und weich schmoren.",
  ],
  [
    "Poulet und Erbsen",
    20,
    14,
    [
      [400, "Pouletbrust"],
      [350, "Erbsen (TK)"],
      [120, "Halbrahm", "ml"],
    ],
    "Poulet klein schneiden und separat rundum anbraten. Erbsen und Halbrahm dazugeben und köcheln lassen, bis das Poulet vollständig durchgegart ist.",
  ],
  [
    "Lachs und Spinat",
    20,
    12,
    [
      [400, "Lachsfilet"],
      [400, "Blattspinat"],
      [100, "Frischkäse"],
    ],
    "Spinat waschen und zusammenfallen lassen. Lachs auf Gräten prüfen, würfeln und zugedeckt vollständig durchgaren. Mit Frischkäse verrühren.",
  ],
  [
    "Kürbis und Kichererbsen",
    20,
    12,
    [
      [500, "Kürbis (gewürfelt)"],
      [360, "Kichererbsen (gekocht)"],
      [1, "Mildes Currypulver", "TL"],
    ],
    "Kürbis klein würfeln, mit mildem Curry andünsten und mit etwas Wasser weich schmoren. Kichererbsen zugeben, erhitzen und leicht zerdrücken.",
  ],
  [
    "Tomaten und Mozzarella",
    12,
    9,
    [
      [480, "Tomaten"],
      [220, "Mozzarella"],
      [10, "Basilikum"],
    ],
    "Tomaten klein würfeln und in der Pfanne einkochen. Vom Herd ziehen und mit gewürfeltem Mozzarella und fein geschnittenem Basilikum mischen.",
  ],
  [
    "Rind und Zucchetti",
    20,
    14,
    [
      [360, "Rindshackfleisch"],
      [450, "Zucchetti"],
      [200, "Passata"],
    ],
    "Hackfleisch krümelig durchbraten. Zucchetti klein würfeln und mitbraten. Passata angiessen und die Sauce sämig einkochen.",
  ],
  [
    "Champignons und Ei",
    15,
    12,
    [
      [400, "Champignons"],
      [6, "Eier", "Stk."],
      [10, "Schnittlauch"],
    ],
    "Champignons putzen, fein schneiden und gut durchbraten. Eier verquirlen und unter Rühren vollständig stocken lassen. Schnittlauch fein schneiden und darüberstreuen.",
  ],
  [
    "Apfel, Lauch und Bohnen",
    20,
    12,
    [
      [300, "Lauch"],
      [200, "Äpfel"],
      [380, "Weisse Bohnen (gekocht)"],
      [100, "Crème fraîche"],
    ],
    "Lauch gründlich waschen und fein schneiden. Mit geriebenem Apfel weich dünsten. Bohnen abspülen, erhitzen und mit Crème fraîche leicht zerdrücken.",
  ],
  [
    "Forelle und Randen",
    20,
    12,
    [
      [380, "Forellenfilet"],
      [400, "Randen (gekocht)"],
      [120, "Naturejoghurt"],
      [8, "Dill"],
    ],
    "Forelle sorgfältig entgräten und vollständig durchbraten. Randen klein würfeln und erwärmen. Fisch zerpflücken und mit Randen, Joghurt und gehacktem Dill mischen.",
  ],
];
for (const [
  b,
  [base, q, name, duration, work, first, last],
] of bases.entries()) {
  for (const [
    f,
    [flavour, time, prep, ingredients, middle],
  ] of fillings.entries()) {
    const type = [2, 6].includes(f)
      ? "Fleisch"
      : [3, 9].includes(f)
        ? "Fisch"
        : "Vegetarisch";
    const active = work + prep;
    baseRecipes.push({
      id: baseRecipes.length,
      title: base + " mit " + flavour,
      active,
      min: Math.max(duration + 5, time + 5, active + 3),
      type,
      items: [
        { q, name, unit: [7, 10].includes(b) ? "Stk." : "g" },
        ...ingredients.map(([q, name, unit = "g"]) => ({ q, name, unit })),
      ],
      steps: [first, middle, last],
      variation: true,
    });
  }
}
