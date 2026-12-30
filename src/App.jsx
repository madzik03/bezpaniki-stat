import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen,
  GitBranch,
  Terminal,
  GraduationCap,
  FileSearch,
  Sparkles,
  Calculator,
  BookMarked,
  CheckCircle2,
  FolderKanban,
  Bot,
  Search,
  Menu,
  X,
  Star,
  Copy,
  Check,
  Download,
  AlertTriangle,
  Info,
  ChevronRight,
  Send,
  RotateCcw,
  Award,
  Layers,
  ShieldCheck,
  Upload,
  Plus,
  Trash2,
  SlidersHorizontal,
  Table2
} from 'lucide-react';

// ============================================================================
// KONFIGURACJA AI (GEMINI API)
// ============================================================================
const GEMINI_API_KEY = ""; // Wstrzykiwane w środowisku uruchomieniowym
const GEMINI_MODEL = "gemini-3-flash-preview";

async function callGeminiStatAssistant(prompt, history = [], level = "Początkujący") {
  const systemInstruction = `Jesteś BezPaniki.stat AI — osobistym korepetytorem statystyki, metodologiem badań psychologicznych i przewodnikiem po IBM SPSS Statistics.
Zasady:
1. Tłumacz prostym językiem, dostosowanym do poziomu: ${level}.
2. Podawaj przykłady z psychologii i instrukcje krok po kroku dla SPSS.
3. Nigdy nie wymyślaj fikcyjnych wyników badań, cytowań ani publikacji.
4. Jeśli brakuje danych do wyboru testu (np. skali pomiarowej, rozkładu, niezależności grup), zadaj krótkie pytania uzupełniające.
5. Przypominaj o zasadach APA 7, różnicy między korelacją a przyczynowością oraz o konsultacji z promotorem.
6. Odpowiadaj po polsku.`;

  const contents = [
    ...history.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    })),
    { role: "user", parts: [{ text: prompt }] }
  ];

  const payload = {
    contents,
    systemInstruction: { parts: [{ text: systemInstruction }] }
  };

  let delay = 1000;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }
      );
      if (!response.ok) {
        if (response.status === 429 || response.status >= 500) {
          await new Promise((r) => setTimeout(r, delay));
          delay *= 2;
          continue;
        }
        throw new Error(`Błąd API (${response.status})`);
      }
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
      throw new Error("Brak treści w odpowiedzi modelu.");
    } catch (err) {
      return `Tryb bez połączenia / ograniczony dostęp do usługi (${err.message}). Wskazówka metodologiczna: sprawdź skalę pomiarową zmiennych, normalność rozkładu (Shapiro-Wilk) oraz niezależność obserwacji. W razie wątpliwości skonsultuj dobór testu z promotorem.`;
    }
  }
}

// ============================================================================
// DANE EDUKACYJNE I BAZY WIEDZY
// ============================================================================
const COURSE_LESSONS = [
  {
    id: "basics-intro",
    category: "Podstawy statystyki",
    title: "Czym jest statystyka i po co psychologowi?",
    simple: "Statystyka to lupa, która pozwala odróżnić prawdziwy wzorzec w zachowaniu ludzi od zwykłego przypadku.",
    example: "Jeśli w badaniu nad stresem egzaminacyjnym 40 studentów śpi krócej, statystyka pomaga ocenić, czy to spójny trend, czy zbieg okoliczności.",
    whenToUse: "Na każdym etapie badania — od opisu grupy po testowanie hipotez.",
    spssGuide: "Analiza → Statystyki opisowe → Częstości / Opisowe.",
    readResult: "Zwracaj uwagę na N (liczebność), M (średnią), SD (rozrzut) oraz p (istotność).",
    apaExample: "W badaniu wzięło udział N = 120 studentów psychologii (M = 22,4, SD = 2,1).",
    task: "Wypisz jedną zmienną ilościową i jedną jakościową z własnego pomysłu na pracę magisterską."
  },
  {
    id: "scales",
    category: "Podstawy statystyki",
    title: "Skale pomiarowe: nominalna, porządkowa, przedziałowa, ilorazowa",
    simple: "Rodzaj „linijki”, którą mierzysz cechy psychologiczne. Od niej zależy, jakie testy możesz wykonać.",
    example: "Płeć (nominalna), wykształcenie (porządkowa), wynik kwestionariusza lęku (często traktowany jako przedziałowy), czas reakcji w ms (ilorazowa).",
    whenToUse: "Zawsze przed wyborem testu statystycznego i kodowaniem zmiennych w SPSS.",
    spssGuide: "Widok zmiennych → kolumna Miara (Nominalna, Porządkowa, Skalowa).",
    readResult: "Upewnij się, że SPSS nie traktuje kodu grupy (1, 2) jako wartości ciągłej.",
    apaExample: "Poziom nasilenia objawów mierzono na skali porządkowej oraz przedziałowej.",
    task: "Sprawdź w swoim arkuszu, czy zmienne porządkowe nie mają błędnie ustawionej miary Skalowa."
  },
  {
    id: "p-value-effect",
    category: "Podstawy statystyki",
    title: "Wartość p, istotność, wielkość efektu i moc testu",
    simple: "Wartość p mówi, jak mało prawdopodobny jest wynik przy założeniu braku efektu. Wielkość efektu mówi, jak duży ten efekt jest w praktyce.",
    example: "Przy N = 5000 nawet minimalna różnica w samoocenie może dać p < 0,001, ale efekt może być pomijalny.",
    whenToUse: "Podczas wnioskowania o hipotezach oraz oceny znaczenia praktycznego.",
    spssGuide: "Zawsze raportuj statystykę testu, df, p oraz miarę efektu (d Cohena, η², r).",
    readResult: "p < 0,05 oznacza istotność statystyczną, ale nie zastępuje wielkości efektu ani teorii.",
    apaExample: "Różnica była istotna statystycznie, t(58) = 2,45, p = 0,017, d = 0,63.",
    task: "Wyjaśnij promotorkowi, dlaczego p = 0,001 przy małym efekcie nie oznacza przełomu klinicznego."
  },
  {
    id: "descriptives-dist",
    category: "Statystyki opisowe",
    title: "Średnia, mediana, odchylenie standardowe i rozkład normalny",
    simple: "Średnia to środek ciężkości, mediana to środek kolejki, a SD pokazuje, jak bardzo wyniki rozbiegają się na boki.",
    example: "Czas spędzany w mediach społecznościowych bywa silnie prawoskośny — mediana lepiej oddaje typowego użytkownika.",
    whenToUse: "Przed wyborem testu parametrycznego lub nieparametrycznego.",
    spssGuide: "Analiza → Statystyki opisowe → Eksploracja (zaznacz Wykresy normalności z testami).",
    readResult: "Sprawdź skośność, kurtozę oraz test Shapiro-Wilka (dla N < 50 szczególnie ważny).",
    apaExample: "Rozkład wyników odbiegał od normalnego, W = 0,94, p = 0,012, dlatego zastosowano testy nieparametryczne.",
    task: "Porównaj średnią i medianę dla zmiennej z wartościami odstającymi."
  },
  {
    id: "viz",
    category: "Wizualizacja danych",
    title: "Histogramy, wykresy pudełkowe i rozrzutu",
    simple: "Wykresy pozwalają od razu zauważyć asymetrię, braki i wartości odstające, które potrafią ukryć się w tabelach.",
    example: "Wykres pudełkowy (boxplot) natychmiast pokaże skrajnie wysokie wyniki w skali wypalenia zawodowego.",
    whenToUse: "W fazie EDA (eksploracji danych) oraz w rozdziale wyników pracy dyplomowej.",
    spssGuide: "Wykresy → Kreator wykresów lub starsze okna dialogowe → Wykres pudełkowy / Punktowy.",
    readResult: "Zwracaj uwagę na kropki/gwiazdki poza wąsami wykresu pudełkowego.",
    apaExample: "Wykres rozrzutu sugerował liniowy, ujemny trend pomiędzy wsparciem społecznym a lękiem.",
    task: "Przygotuj jeden wykres podsumowujący główną hipotezę pracy."
  }
];

const STATISTICAL_TESTS = [
  {
    id: "t-ind",
    name: "Test t-Studenta dla prób niezależnych",
    group: "Parametryczne",
    measures: "Porównanie średnich w 2 niezależnych grupach",
    when: "Gdy porównujesz dwie różne grupy (np. terapia vs kontrola) na zmiennej ilościowej.",
    requirements: "Niezależność grup, skala ilościowa, normalność rozkładu w grupach, jednorodność wariancji (Levene).",
    variables: "1 zmienna grupująca (2 kategorie) + 1 zmienna zależna (ilościowa).",
    hypotheses: "H0: μ1 = μ2 | H1: μ1 ≠ μ2 (lub kierunkowa).",
    spss: "Analiza → Porównywanie średnich → Test t dla prób niezależnych.",
    keyCols: "Test Levene'a (Istotność), t, df, Istotność (dwustronna), Różnica średnich, d Cohena.",
    interpret: "Gdy test Levene'a p < 0,05, czytaj wiersz „Nie zakłada się równości wariancji” (Welch).",
    apa: "t(58) = -2,34, p = 0,023, d = 0,60.",
    errors: "Stosowanie przy silnie skośnych rozkładach lub powtarzanych pomiarach u tych samych osób."
  },
  {
    id: "t-pair",
    name: "Test t-Studenta dla prób zależnych",
    group: "Parametryczne",
    measures: "Porównanie średnich w 2 pomiarach powtarzanych",
    when: "Gdy mierzysz tę samą grupę dwukrotnie (pre-test i post-test) lub pary dopasowane.",
    requirements: "Pomiary powiązane, skala ilościowa, normalność różnic (D).",
    variables: "2 powiązane zmienne ilościowe.",
    hypotheses: "H0: μD = 0 | H1: μD ≠ 0.",
    spss: "Analiza → Porównywanie średnich → Test t dla prób zależnych.",
    keyCols: "Różnice parami (Średnia, Odchylenie standardowe), t, df, Istotność (dwustronna).",
    interpret: "Sprawdź kierunek różnicy (pomiar 1 minus pomiar 2), aby nie odwrócić znaku.",
    apa: "t(39) = 3,12, p = 0,003, d = 0,49.",
    errors: "Traktowanie pomiarów powtarzanych jako prób niezależnych."
  },
  {
    id: "anova-1",
    name: "Jednoczynnikowa ANOVA",
    group: "Parametryczne",
    measures: "Porównanie średnich w 3 lub więcej grupach niezależnych",
    when: "Gdy porównujesz np. 3 style przywiązania pod względem satysfakcji ze związku.",
    requirements: "Niezależność grup, normalność w grupach, jednorodność wariancji, testy post-hoc.",
    variables: "1 czynnik (≥3 grupy) + 1 zmienna zależna ilościowa.",
    hypotheses: "H0: μ1 = μ2 = μ3 | H1: co najmniej jedna średnia różni się od pozostałych.",
    spss: "Analiza → Porównywanie średnich → Jednoczynnikowa ANOVA (w Opcjach: Jednorodność, Wielkość efektu; w Post hoc: Tukey/Games-Howell).",
    keyCols: "Między grupami F, df1, df2, Istotność, Eta-kwadrat, tabele post-hoc.",
    interpret: "Istotne F mówi tylko, że *gdzieś* jest różnica — konkretne pary sprawdzasz w post-hoc.",
    apa: "F(2, 117) = 5,41, p = 0,006, η² = 0,08.",
    errors: "Brak korekty post-hoc przy wielokrotnych porównaniach."
  },
  {
    id: "anova-rm",
    name: "ANOVA z powtarzanym pomiarem",
    group: "Parametryczne",
    measures: "Zmiany zmiennej ilościowej w ≥3 punktach czasowych",
    when: "Pomiar poziomu stresu przed, w trakcie i po sesji u tych samych osób.",
    requirements: "Pomiary powtarzane, sferyczność (test Mauchly'ego), normalność.",
    variables: "≥3 zmienne ilościowe (czas) + opcjonalnie czynnik międzygrupowy.",
    hypotheses: "H0: brak różnic między pomiarami w czasie.",
    spss: "Analiza → Ogólny model liniowy → Powtarzany pomiar.",
    keyCols: "Test Mauchly'ego, Greenhouse-Geisser / Huynh-Feldt, Częściowe eta kwadrat.",
    interpret: "Przy naruszeniu sferyczności (p < 0,05) użyj poprawki Greenhouse-Geisser.",
    apa: "F(1,78, 69,42) = 8,12, p < 0,001, η²p = 0,17.",
    errors: "Ignorowanie testu sferyczności Mauchly'ego."
  },
  {
    id: "anova-fac",
    name: "Wieloczynnikowa ANOVA",
    group: "Parametryczne",
    measures: "Wpływ ≥2 czynników i ich interakcji na zmienną ilościową",
    when: "Gdy badasz jednocześnie wpływ płci i typu interwencji (oraz efekt interakcji).",
    requirements: "Niezależność grup, normalność, homogeniczność wariancji.",
    variables: "≥2 zmienne grupujące + 1 zmienna zależna ilościowa.",
    hypotheses: "H0: brak efektów głównych i brak interakcji.",
    spss: "Analiza → Ogólny model liniowy → Jednoczynnikowy.",
    keyCols: "Model skorygowany, efekty główne, interakcja (A*B), Częściowe eta kwadrat.",
    interpret: "Przy istotnej interakcji interpretuj ją ostrożnie razem z wykresami profilowymi.",
    apa: "Interakcja była istotna, F(1, 146) = 4,88, p = 0,029, η²p = 0,03.",
    errors: "Interpretowanie efektów głównych w oderwaniu od silnej interakcji."
  },
  {
    id: "pearson",
    name: "Korelacja r Pearsona",
    group: "Parametryczne",
    measures: "Siła i kierunek liniowego związku dwóch zmiennych ilościowych",
    when: "Badanie związku między samooceną a lękiem społecznym.",
    requirements: "Skale interwałowe/ilorazowe, liniowość, brak skrajnych outlierów, zbliżony do normalnego rozkład.",
    variables: "2 zmienne ilościowe.",
    hypotheses: "H0: ρ = 0 | H1: ρ ≠ 0.",
    spss: "Analiza → Korelacje → Dwuzmienne (zaznacz Pearsona).",
    keyCols: "Korelacja Pearsona (r), Istotność (dwustronna), N.",
    interpret: "Znak określa kierunek, |r| siłę. Korelacja NIE dowodzi przyczynowości.",
    apa: "r(118) = -0,42, p < 0,001.",
    errors: "Wnioskowanie o kierunku przyczyny i skutku na podstawie korelacji."
  },
  {
    id: "reg-lin",
    name: "Regresja liniowa prosta",
    group: "Parametryczne",
    measures: "Przewidywanie 1 zmiennej zależnej na podstawie 1 predyktora",
    when: "Czy poziom prokrastynacji pozwala przewidywać wynik egzaminu?",
    requirements: "Liniowość, niezależność reszt (Durbin-Watson), homoskedastyczność, normalność reszt.",
    variables: "1 predyktor (ilościowy lub dychotomiczny) + 1 zmienna zależna (ilościowa).",
    hypotheses: "H0: β = 0 | H1: β ≠ 0.",
    spss: "Analiza → Regresja → Liniowa.",
    keyCols: "R kwadrat, ANOVA F, Współczynniki (B, Błąd standardowy, Beta, t, Istotność).",
    interpret: "R² mówi, jaki procent wariancji wyjaśnia model; Beta to standaryzowany wpływ.",
    apa: "F(1, 98) = 14,20, p < 0,001, R² = 0,13, β = -0,36.",
    errors: "Mylenie współczynnika B ze standaryzowanym Beta."
  },
  {
    id: "reg-mult",
    name: "Regresja wielokrotna",
    group: "Parametryczne",
    measures: "Przewidywanie zmiennej zależnej na podstawie ≥2 predyktorów",
    when: "Które cechy osobowości najlepiej przewidują wypalenie zawodowe?",
    requirements: "Jak w regresji prostej + brak współliniowości (VIF < 5–10).",
    variables: "≥2 predyktory + 1 zmienna zależna ilościowa.",
    hypotheses: "H0: wszystkie βi = 0.",
    spss: "Analiza → Regresja → Liniowa (w Statystyki: Diagnostyka współliniowości).",
    keyCols: "Skorygowane R kwadrat, F, Beta, t, p, VIF, Tolerancja.",
    interpret: "Porównuj siłę predyktorów za pomocą Beta, kontrolując współliniowość.",
    apa: "Model był istotny, F(3, 146) = 19,40, p < 0,001, skorygowane R² = 0,27.",
    errors: "Włączanie silnie współliniowych predyktorów bez kontroli VIF."
  },
  {
    id: "mann-whitney",
    name: "Test U Manna-Whitneya",
    group: "Nieparametryczne",
    measures: "Porównanie 2 niezależnych grup na rangach",
    when: "Odpowiednik testu t dla prób niezależnych przy naruszeniu założeń lub skali porządkowej.",
    requirements: "Niezależność grup, zmienna porządkowa lub ilościowa bez normalności.",
    variables: "1 zmienna grupująca (2 grupy) + 1 zmienna zależna.",
    hypotheses: "H0: rozkłady/rangi w obu grupach są równe.",
    spss: "Analiza → Testy nieparametryczne → Starsze okna dialogowe → 2 próby niezależne (U Manna-Whitneya).",
    keyCols: "U Manna-Whitneya, W Wilcoxona, Z, Istotność asymptotyczna (dwustronna), r = |Z|/√N.",
    interpret: "Raportuj mediany i zakresy międzykwartylowe (IQR) zamiast samych średnich.",
    apa: "U = 312,00, Z = -2,41, p = 0,016, r = 0,28.",
    errors: "Brak podania median i rangi/efektu."
  },
  {
    id: "wilcoxon",
    name: "Test znaków rangowanych Wilcoxona",
    group: "Nieparametryczne",
    measures: "Porównanie 2 pomiarów zależnych na rangach",
    when: "Nieparametryczny odpowiednik testu t dla prób zależnych.",
    requirements: "Pary obserwacji, zmienna porządkowa lub brak normalności różnic.",
    variables: "2 powiązane zmienne.",
    hypotheses: "H0: mediana różnic = 0.",
    spss: "Analiza → Testy nieparametryczne → Starsze okna dialogowe → 2 próby powiązane (Wilcoxona).",
    keyCols: "Z, Istotność asymptotyczna (dwustronna).",
    interpret: "Sprawdź liczbę ujemnych i dodatnich rang oraz mediany obu pomiarów.",
    apa: "Z = -2,89, p = 0,004, r = 0,46.",
    errors: "Stosowanie przy niezależnych grupach."
  },
  {
    id: "kruskal",
    name: "Test Kruskala-Wallisa",
    group: "Nieparametryczne",
    measures: "Porównanie ≥3 grup niezależnych na rangach",
    when: "Nieparametryczny odpowiednik jednoczynnikowej ANOVA.",
    requirements: "Niezależność grup, ≥3 grupy, zmienna porządkowa lub brak normalności.",
    variables: "1 czynnik (≥3 grupy) + 1 zmienna zależna.",
    hypotheses: "H0: rozkłady rangowe w grupach są jednakowe.",
    spss: "Analiza → Testy nieparametryczne → Próby niezależne.",
    keyCols: "Statystyka testu (H), df, Istotność asymptotyczna, testy post-hoc Dunna.",
    interpret: "Przy istotnym H wykonaj porównania parami z korektą Bonferroniego.",
    apa: "H(2) = 9,74, p = 0,008.",
    errors: "Pomijanie testów post-hoc po istotnym wyniku H."
  },
  {
    id: "friedman",
    name: "Test Friedmana",
    group: "Nieparametryczne",
    measures: "Porównanie ≥3 pomiarów powtarzanych na rangach",
    when: "Nieparametryczny odpowiednik ANOVA z powtarzanym pomiarem.",
    requirements: "Pomiary powtarzane (≥3), brak normalności lub skala porządkowa.",
    variables: "≥3 powiązane zmienne.",
    hypotheses: "H0: rozkłady w punktach czasowych są jednakowe.",
    spss: "Analiza → Testy nieparametryczne → Starsze okna dialogowe → K prób powiązanych (Friedmana).",
    keyCols: "Chi-kwadrat, df, Istotność asymptotyczna, Średnia ranga.",
    interpret: "Porównaj średnie rangi poszczególnych pomiarów.",
    apa: "χ²(2) = 11,20, p = 0,004.",
    errors: "Brak testów post-hoc Wilcoxona z poprawką."
  },
  {
    id: "spearman",
    name: "Korelacja rho Spearmana",
    group: "Nieparametryczne",
    measures: "Siła i kierunek monotonicznego związku dwóch zmiennych",
    when: "Gdy zmienne są porządkowe lub rozkłady odbiegają od normalnego.",
    requirements: "Co najmniej skala porządkowa, monotoniczność.",
    variables: "2 zmienne.",
    hypotheses: "H0: ρs = 0.",
    spss: "Analiza → Korelacje → Dwuzmienne (zaznacz Spearmana).",
    keyCols: "Współczynnik korelacji (rs), Istotność (dwustronna), N.",
    interpret: "Interpretuj kierunek i siłę analogicznie do r Pearsona.",
    apa: "rs(98) = 0,34, p < 0,001.",
    errors: "Używanie dla bardzo wąskich skal z mnóstwem wiązań bez komentarza."
  },
  {
    id: "chi-square",
    name: "Test chi-kwadrat (χ²) niezależności",
    group: "Nieparametryczne",
    measures: "Związek między dwiema zmiennymi jakościowymi",
    when: "Czy wybór kierunku studiów zależy od płci?",
    requirements: "Zmienne nominalne/porządkowe, oczekiwane liczebności ≥5 w min. 80% komórek.",
    variables: "2 zmienne jakościowe (tabela kontyngencji).",
    hypotheses: "H0: zmienne są niezależne.",
    spss: "Analiza → Statystyki opisowe → Tabele krzyżowe (w Statystyki: Chi-kwadrat, Phi oraz V Craméra).",
    keyCols: "Chi-kwadrat Pearsona, df, Istotność asymptotyczna, V Craméra.",
    interpret: "Sprawdź reszty standaryzowane, aby zobaczyć, które komórki odbiegają.",
    apa: "χ²(2) = 7,15, p = 0,028, V = 0,22.",
    errors: "Ignorowanie zbyt małych liczebności oczekiwanych (użyj testu dokładnego Fishera)."
  },
  {
    id: "mcnemar",
    name: "Test McNemara",
    group: "Nieparametryczne",
    measures: "Zmiana proporcji w 2 pomiarach zależnych (zmienna dychotomiczna)",
    when: "Czy odsetek osób deklarujących gotowość do szczepień zmienił się po kampanii?",
    requirements: "2 powiązane zmienne binarne (tak/nie).",
    variables: "2 zmienne dychotomiczne.",
    hypotheses: "H0: proporcje zmian w obie strony są równe.",
    spss: "Analiza → Testy nieparametryczne → Starsze okna dialogowe → 2 próby powiązane (McNemara).",
    keyCols: "Istotność dokładna (dwustronna) / Chi-kwadrat.",
    interpret: "Skup się na parach rozbieżnych (np. nie→tak vs tak→nie).",
    apa: "Test McNemara wykazał istotną zmianę, p = 0,012.",
    errors: "Stosowanie przy zmiennych >2 kategoriach bez odpowiedniej modyfikacji."
  }
];

const SPSS_STEPS = [
  {
    title: "1. Przygotowanie danych i Widok zmiennych",
    menu: "Dolna zakładka: Widok zmiennych",
    steps: [
      "Wpisz krótkie nazwy zmiennych bez spacji (np. plec, lek_og, wiek).",
      "W kolumnie Etykieta wpisz pełny opis (np. Lęk uogólniony – GAD-7).",
      "W kolumnie Wartości zakoduj kategorie (np. 1 = Kobieta, 2 = Mężczyzna).",
      "Ustaw Braki (np. 999 dla braków) oraz Miarę (Nominalna, Porządkowa, Skalowa)."
    ]
  },
  {
    title: "2. Import danych z Excela i zapis",
    menu: "Plik → Importuj dane → Excel… / Plik → Zapisz jako…",
    steps: [
      "Upewnij się, że pierwszy wiersz w Excelu zawiera nazwy kolumn, a komórki nie mają scalonych nagłówków.",
      "Sprawdź podgląd typów danych przed kliknięciem OK.",
      "Zapisuj bazę jako .sav, a wyniki jako .spv."
    ]
  },
  {
    title: "3. Obliczanie wyników łącznych i rekodowanie",
    menu: "Przekształć → Oblicz zmienną… / Przekoduj na inne zmienne…",
    steps: [
      "Najpierw odwróć pozycje diagnostyczne (Przekoduj na inne zmienne), aby nie nadpisać surowych danych.",
      "Oblicz średnią lub sumę skali: Przekształć → Oblicz zmienną → MEAN(p1,p2,p3).",
      "Sprawdź rzetelność (Analiza → Skala → Analiza rzetelności → Alfa Cronbacha)."
    ]
  },
  {
    title: "4. Filtrowanie i wybór przypadków",
    menu: "Dane → Wybierz przypadki…",
    steps: [
      "Wybierz „Jeśli spełniony jest warunek” (np. wiek >= 18).",
      "Dla bezpieczeństwa użyj opcji „Filtrowane” zamiast trwałego usuwania wierszy."
    ]
  }
];

const TEST_GUIDES_MULTI = [
  {
    id: "guide-t-ind",
    testName: "Test t-Studenta dla prób niezależnych",
    summary: "Porównanie średnich w dwóch niezależnych grupach.",
      tools: {
      spss: {
        menu: "Analiza → Porównywanie średnich → Test t dla prób niezależnych",
        clicks: [
          "Przenieś zmienną zależną do pola „Zmienne testowe”.",
          "Przenieś zmienną grupującą do „Zmienna grupująca” i kliknij „Definiuj grupy” (np. 1 i 2).",
          "W „Opcjach” upewnij się, że przedział ufności wynosi 95%.",
          "Kliknij „OK” i sprawdź test Levene'a przed odczytem t."
        ],
        columns: ["Test Levene'a (Istotność)", "t", "df", "Istotność (dwustronna)", "Różnica średnich"]
      },
      jamovi: {
        menu: "Analizy → Testy t → Test t dla prób niezależnych",
        clicks: [
          "Wskaż zmienną zależną w polu „Zmienne zależne”.",
          "Wskaż zmienną grupującą w polu „Zmienna grupująca”.",
          "Zaznacz „Studenta”, a przy braku równości wariancji „Welcha”.",
          "Zaznacz „Różnica średnich”, „Wielkość efektu” (d Cohena) oraz „Statystyki opisowe”."
        ],
        columns: ["Statystyka", "df", "p", "Różnica średnich", "d Cohena"]
      },
      jasp: {
        menu: "Testy t → Klasyczne → Test t dla prób niezależnych",
        clicks: [
          "Przeciągnij zmienną zależną do „Zmienne zależne”.",
          "Przeciągnij czynnik grupujący do „Zmienna grupująca”.",
          "Rozwiń „Sprawdzenie założeń” i zaznacz „Równość wariancji”.",
          "Rozwiń „Dodatkowe statystyki” → „Wielkość efektu” i „Statystyki opisowe”."
        ],
        columns: ["t", "df", "p", "Różnica średnich", "d Cohena"]
      }
    }
  },
  {
    id: "guide-pearson",
    testName: "Korelacja r Pearsona",
    summary: "Siła i kierunek liniowego związku dwóch zmiennych ilościowych.",
    tools: {
      spss: {
        menu: "Analiza → Korelacje → Dwuzmienne",
        clicks: [
          "Przenieś obie zmienne ilościowe do pola „Zmienne”.",
          "Zaznacz „Pearsona” oraz „Oflaguj istotne korelacje”.",
          "W „Opcjach” możesz zaznaczyć „Średnie i odchylenia standardowe”.",
          "Kliknij „OK” i odczytaj macierz korelacji."
        ],
        columns: ["Korelacja Pearsona", "Istotność (dwustronna)", "N"]
      },
      jamovi: {
        menu: "Analizy → Regresja → Macierz korelacji",
        clicks: [
          "Wybierz zmienne ilościowe do analizy.",
          "Upewnij się, że zaznaczony jest „Pearson”.",
          "Opcjonalnie zaznacz „Oznacz istotne korelacje” oraz „Przedziały ufności”."
        ],
        columns: ["r", "p", "95% PU"]
      },
      jasp: {
        menu: "Regresja → Korelacja",
        clicks: [
          "Przeciągnij zmienne do panelu „Zmienne”.",
          "W sekcji „Współczynniki korelacji” wybierz „Pearson”.",
          "Zaznacz „Raportuj istotność” oraz „Przedziały ufności”."
        ],
        columns: ["r Pearsona", "p", "Dolne 95% PU", "Górne 95% PU"]
      }
    }
  },
  {
    id: "guide-anova-1",
    testName: "Jednoczynnikowa ANOVA",
    summary: "Porównanie średnich w 3 lub więcej grupach niezależnych.",
    tools: {
      spss: {
        menu: "Analiza → Porównywanie średnich → Jednoczynnikowa ANOVA",
        clicks: [
          "Wskaż „Lista zależnych” oraz „Czynnik”.",
          "Kliknij „Post hoc” i wybierz np. „Tukey” (lub „Games-Howell” przy braku równości wariancji).",
          "W „Opcjach” zaznacz „Test jednorodności wariancji” oraz „Wielkość efektu”.",
          "Kliknij „OK” i zweryfikuj tabele ANOVA oraz Porównania wielokrotne."
        ],
        columns: ["F", "df1 / df2", "Istotność (Sig.)", "Oszacowanie wielkości efektu"]
      },
      jamovi: {
        menu: "Analizy → ANOVA → Jednoczynnikowa ANOVA",
        clicks: [
          "Wskaż „Zmienna zależna” oraz „Zmienna grupująca”.",
          "Rozwiń „Test jednorodności” oraz „Test normalności”.",
          "Zaznacz „Testy post-hoc” (np. Tukey) oraz „Wielkość efektu” (η²)."
        ],
        columns: ["F", "df1", "df2", "p", "η²"]
      },
      jasp: {
        menu: "ANOVA → ANOVA",
        clicks: [
          "Przeciągnij zmienną zależną do „Zmienna zależna” i czynnik do „Czynniki stałe”.",
          "Rozwiń „Testy post hoc” i zaznacz „Wielkość efektu”.",
          "Rozwiń „Sprawdzenie założeń” → „Testy jednorodności”."
        ],
        columns: ["F", "df", "p", "η²"]
      }
    }
  }
];

const GLOSSARY_TERMS = [
  {
    term: "Wartość p",
    sci: "Prawdopodobieństwo uzyskania wyniku co najmniej tak skrajnego jak zaobserwowany, przy prawdziwości hipotezy zerowej.",
    simple: "Wskaźnik, jak bardzo wynik „kłóci się” z założeniem, że nic się nie dzieje.",
    example: "p = 0,018 oznacza, że przy braku efektu tak silny wynik zdarzyłby się w ok. 1,8% badań.",
    usage: "Weryfikacja istotności statystycznej (zwykle próg α = 0,05).",
    related: ["Hipoteza zerowa", "Poziom istotności", "Wielkość efektu"]
  },
  {
    term: "Wielkość efektu",
    sci: "Standaryzowana miara siły zjawiska lub różnicy, niezależna od liczebności próby.",
    simple: "Odpowiedź na pytanie: „czy ten efekt ma znaczenie w praktyce, a nie tylko na papierze?”",
    example: "d Cohena = 0,80 wskazuje na duży efekt różnicy między grupami.",
    usage: "Raportowanie w stylu APA 7 obok wartości p.",
    related: ["d Cohena", "Eta-kwadrat", "Moc testu"]
  },
  {
    term: "Współliniowość (VIF)",
    sci: "Stopień, w jakim predyktor w regresji wielorakiej jest liniową kombinacją innych predyktorów.",
    simple: "Sytuacja, w której dwa pytania/zmienne mierzą niemal to samo i „przepychają się” w modelu.",
    example: "Wysoki lęk cechowy i neurotyczność w jednym modelu regresji.",
    usage: "Diagnostyka regresji wielorakiej (VIF < 5–10).",
    related: ["Regresja wielokrotna", "R²"]
  },
  {
    term: "Sferyczność",
    sci: "Założenie w analizie wariancji z powtarzanym pomiarem o równości wariancji różnic między wszystkimi parami warunków.",
    simple: "Warunek, by „skoki” między kolejnymi pomiarami były w miarę równomierne.",
    example: "Pomiary nastroju w 4 dniach tygodnia.",
    usage: "Test Mauchly'ego i poprawka Greenhouse-Geisser.",
    related: ["Analiza wariancji powtarzanych pomiarów", "Greenhouse-Geisser"]
  },
  {
    term: "Operacjonalizacja",
    sci: "Przełożenie pojęcia teoretycznego na mierzalne wskaźniki lub procedury badawcze.",
    simple: "Zamiana abstrakcyjnego słowa (np. „stres”) na konkretny kwestionariusz lub pomiar.",
    example: "Operacjonalizacja stresu jako wynik w skali PSS-10.",
    usage: "Projektowanie badania i rozdział metodologiczny.",
    related: ["Zmienna zależna", "Rzetelność", "Trafność"]
  }
];

const QUIZ_QUESTIONS = [
  {
    type: "single",
    q: "Porównujesz poziom wypalenia zawodowego w 3 grupach (nauczyciele, pielęgniarki, psycholodzy). Rozkład jest zbliżony do normalnego, wariancje jednorodne. Jaki test wybierzesz?",
    options: ["Test t dla prób niezależnych", "Jednoczynnikowa ANOVA", "Test Wilcoxona", "Korelacja r Pearsona"],
    correct: 1,
    explanation: "Masz 3 niezależne grupy i zmienną ilościową przy spełnionych założeniach — właściwa jest jednoczynnikowa ANOVA (następnie post-hoc)."
  },
  {
    type: "tf",
    q: "Prawda czy fałsz: istotna korelacja r = 0,65 między czasem ekranowym a objawami depresyjnymi dowodzi, że czas ekranowy powoduje depresję.",
    options: ["Prawda", "Fałsz"],
    correct: 1,
    explanation: "Fałsz. Korelacja nie dowodzi przyczynowości — możliwy jest kierunek odwrotny lub wpływ trzeciej zmiennej."
  },
  {
    type: "single",
    q: "W teście Levene'a uzyskałeś p = 0,012. Jak należy odczytać wynik testu t dla prób niezależnych w SPSS?",
    options: [
      "Odrzucić badanie z powodu błędu",
      "Odczytać wiersz „Nie zakłada się równości wariancji”",
      "Zmienić test na korelację Spearmana",
      "Zignorować wynik Levene'a"
    ],
    correct: 1,
    explanation: "Istotny test Levene'a (p < 0,05) oznacza brak jednorodności wariancji, więc stosujemy poprawkę Welcha („Nie zakłada się równości wariancji”)."
  },
  {
    type: "single",
    q: "Co oznacza wartość p = 0,14 przy α = 0,05?",
    options: [
      "Hipoteza zerowa jest w 100% prawdziwa",
      "Brak podstaw do odrzucenia hipotezy zerowej",
      "Efekt jest bardzo duży, ale ujemny",
      "Błąd w kodowaniu SPSS"
    ],
    correct: 1,
    explanation: "p ≥ 0,05 oznacza brak wystarczających dowodów na odrzucenie H0 — nie dowodzi jednak, że H0 jest absolutnie prawdziwa."
  }
];

const SIMULATED_EXAMPLES = [
  {
    area: "Psychologia kliniczna",
    simulatedBadge: "DANE SYMULOWANE (CEL DYDAKTYCZNY)",
    topic: "Nasilenie objawów lękowych a jakość snu u osób po epizodzie depresyjnym",
    rq: "Czy wyższe nasilenie lęku wiąże się z gorszą jakością snu?",
    hyp: "Wyższy wynik lęku koreluje dodatnio z gorszą jakością snu (wyższy wynik PSQI).",
    vars: "Lęk (GAD-7, skala ciągła), jakość snu (PSQI, skala ciągła).",
    sampleData: "n = 48 (symulacja): r = 0,54, p < 0,001.",
    test: "Korelacja r Pearsona (lub rho Spearmana przy braku normalności).",
    interp: "Umiarkowana, dodatnia zależność — im wyższy lęk, tym gorsza jakość snu (bez wnioskowania przyczynowego).",
    apa: "Analiza wykazała istotny, umiarkowany związek między lękiem a jakością snu, r(46) = 0,54, p < 0,001 (dane symulowane)."
  },
  {
    area: "Psychologia społeczna",
    simulatedBadge: "DANE SYMULOWANE (CEL DYDAKTYCZNY)",
    topic: "Postawy wobec sztucznej inteligencji a wiek badanych",
    rq: "Czy młodzi dorośli i seniorzy różnią się postawami wobec AI?",
    hyp: "Młodzi dorośli wykazują bardziej pozytywne postawy wobec AI niż seniorzy.",
    vars: "Grupa wiekowa (2 kategorie), postawy wobec AI (wynik skali).",
    sampleData: "n = 90 (symulacja): M1 = 3,8, SD1 = 0,7; M2 = 2,9, SD2 = 0,8.",
    test: "Test t-Studenta dla prób niezależnych lub U Manna-Whitneya.",
    interp: "Istotna różnica na korzyść młodszej grupy.",
    apa: "t(88) = 5,67, p < 0,001, d = 1,20 (dane symulowane)."
  },
  {
    area: "Psychologia pracy",
    simulatedBadge: "DANE SYMULOWANE (CEL DYDAKTYCZNY)",
    topic: "Autonomia pracy a wypalenie zawodowe wśród psychologów",
    rq: "Czy autonomia pracy jest predyktorem wypalenia zawodowego?",
    hyp: "Wyższa autonomia pracy wiąże się z niższym wypaleniem zawodowym.",
    vars: "Predyktor: autonomia; zmienna zależna: wypalenie.",
    sampleData: "n = 110 (symulacja): R² = 0,19, β = -0,44.",
    test: "Regresja liniowa prosta.",
    interp: "Autonomia wyjaśnia 19% wariancji wypalenia zawodowego.",
    apa: "F(1, 108) = 25,32, p < 0,001, R² = 0,19, β = -0,44 (dane symulowane)."
  },
  {
    area: "Psychologia edukacyjna",
    simulatedBadge: "DANE SYMULOWANE (CEL DYDAKTYCZNY)",
    topic: "Strategia powtarzania materiału a wynik egzaminu",
    rq: "Czy metoda fiszek, streszczeń i ponownego czytania różnicują wyniki?",
    hyp: "Grupy różnią się średnim wynikiem egzaminu.",
    vars: "Metoda nauki (3 grupy), wynik (0–100).",
    sampleData: "n = 120 (symulacja): F(2, 117) = 6,12, p = 0,003.",
    test: "Jednoczynnikowa ANOVA + test Tukeya.",
    interp: "Widoczna różnica między grupami wymaga sprawdzenia konkretnych par.",
    apa: "F(2, 117) = 6,12, p = 0,003, η² = 0,09 (dane symulowane)."
  }
];

const NAV_ITEMS = [
  { id: "dashboard", label: "Panel główny", subtitle: "Co chcesz dziś zrobić?", icon: Layers },
  { id: "basics", label: "Statystyka od podstaw", subtitle: "Kurs i Suwak Zrozumienia", icon: BookOpen },
  { id: "selector", label: "Dobierz test", subtitle: "Drzewo decyzyjne", icon: GitBranch },
  { id: "spss", label: "Przewodnik SPSS/Jamovi/JASP", subtitle: "Krok po kroku", icon: Terminal },
  { id: "reader", label: "Zrozum tabelę", subtitle: "Czytnik + APA 7", icon: Table2 },
  { id: "recoder", label: "Brudne dane i kodowanie", subtitle: "Kodowanie, braki, założenia", icon: RotateCcw },
  { id: "calculators", label: "Kalkulatory", subtitle: "Średnia, r, PU, N", icon: Calculator },
  { id: "glossary", label: "Słownik pojęć", subtitle: "Definicje i przykłady", icon: BookMarked },
  { id: "quizzes", label: "Sprawdziany", subtitle: "Sprawdź wiedzę", icon: Sparkles },
  { id: "examples", label: "Przykłady (symulacje)", subtitle: "Obszary psychologii", icon: Award },
  { id: "project", label: "Moja praca", subtitle: "Mapa postępu i promotor", icon: GraduationCap },
  { id: "ai", label: "Asystent", subtitle: "Metodologia i SPSS", icon: Bot }
];

// Pomocniczy komponent: etykieta odróżniająca regułę od uproszczenia
function MethodBadge({ kind = "rule" }) {
  if (kind === "rule") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
        Reguła / algorytm
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-amber-50/80 text-amber-900 border border-amber-200/80">
      Wyjaśnienie uproszczone – zweryfikuj z promotorem
    </span>
  );
}

// Pomocniczy komponent: formatowanie symboli APA 7 z kursywą i przełącznikiem PL / EN
function ApaSentenceBox({ plText, enText, lang, onChangeLang, copyKey, copiedId, onCopy }) {
  const renderFormatted = (text) => {
    const tokens = text.split(/(\b(?:p|t|M|SD|r|rho|F|df|U|Z|H|N|n)\b)/g);
    return tokens.map((part, i) =>
      /^(p|t|M|SD|r|rho|F|df|U|Z|H|N|n)$/.test(part) ? (
        <em key={i} className="italic font-serif">
          {part}
        </em>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );
  };

  const activeText = lang === "pl" ? plText : enText;

  return (
    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg bg-white p-0.5 border border-slate-200 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => onChangeLang("pl")}
            className={`px-2.5 py-1 rounded-md transition ${
              lang === "pl" ? "bg-[#0F172A] text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            PL (przecinek)
          </button>
          <button
            type="button"
            onClick={() => onChangeLang("en")}
            className={`px-2.5 py-1 rounded-md transition ${
              lang === "en" ? "bg-[#0F172A] text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Zagramaniczny APA 7 (kropka)
          </button>
        </div>
        <button
          type="button"
          onClick={() => onCopy(activeText, copyKey)}
          className="px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-medium hover:bg-slate-800 inline-flex items-center gap-1.5"
        >
          {copiedId === copyKey ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedId === copyKey ? "Skopiowano" : "Kopiuj APA 7"}
        </button>
      </div>
      <p className="text-sm text-slate-900 leading-relaxed">{renderFormatted(activeText)}</p>
    </div>
  );
}

// ============================================================================
// DANE DLA TRYBU QUICK FIX (6 NAJCZĘSTSZYCH SYTUACJI KRYZYSOWYCH)
// ============================================================================
const QUICK_FIX_SCENARIOS = [
  {
    id: "non-normal",
    title: "Rozkład nie jest normalny – co robić?",
    tag: "Założenia",
    noPanic:
      "To bardzo częste w psychologii (np. przy lęku, depresji czy czasie reakcji). Nie musisz wyrzucać badania — masz sprawdzone alternatywy.",
    actionNow:
      "Sprawdź skośność i kurtozę (w SPSS: Analiza → Statystyki opisowe → Eksploracja). Jeśli próba jest duża (>30–50/grupę), testy parametryczne bywają odporne; przy silnej asymetrii lub małej próbie wybierz test nieparametryczny (U Manna-Whitneya, Wilcoxona, Kruskala-Wallisa, rho Spearmana).",
    thesisSentence:
      "Ze względu na istotne odchylenie rozkładu od normalnego (oraz/lub liczebność próby) weryfikację hipotez przeprowadzono z użyciem odpowiednich testów nieparametrycznych."
  },
  {
    id: "p-052",
    title: "Wyszło mi p = 0,052 (prawie istotne!) – jak to opisać?",
    tag: "Istotność",
    noPanic:
      "0,052 to nadal powyżej α = 0,05, więc nie wolno pisać, że efekt jest istotny statystycznie. Nie „naciągaj” progu po fakcie.",
    actionNow:
      "Raportuj dokładną wartość p = 0,052, stopnie swobody, wielkość efektu oraz przedział ufności. W dyskusji możesz ostrożnie wspomnieć o tendencji/kierunku wymagającym replikacji na większej próbie — po akceptacji promotora.",
    thesisSentence:
      "Zaobserwowana różnica nie osiągnęła progu istotności statystycznej przy α = 0,05, jednak wskazywała na słabą tendencję wymagającą ostrożnej interpretacji (p = 0,052)."
  },
  {
    id: "levene-sig",
    title: "Test Levene'a jest istotny – którą linijkę w SPSS czytać?",
    tag: "SPSS",
    noPanic:
      "Nic się nie zepsuło! Istotny test Levene'a (p < 0,05) po prostu mówi, że grupy mają różny rozrzut wyników.",
    actionNow:
      "W tabeli Test dla prób niezależnych w SPSS zignoruj górny wiersz i odczytaj dolny: „Nie zakłada się równości wariancji” (poprawka Welcha dla df i p).",
    thesisSentence:
      "Ze względu na istotny wynik testu Levene'a wskazujący na brak jednorodności wariancji, w analizie testem t uwzględniono poprawkę Welcha."
  },
  {
    id: "missing-data",
    title: "Mam braki danych w ankiecie – usunąć czy uzupełnić?",
    tag: "Czyszczenie",
    noPanic:
      "Pojedyncze braki zdarzają się niemal w każdej ankiecie. Kluczowe jest sprawdzenie, czy nie brakuje całych kwestionariuszy.",
    actionNow:
      "Usuń osoby z >10–20% braków w skali lub „prostymi” wzorcami odpowiedzi. Przy drobnych brakach w skali sprawdź w SPSS: Analiza → Statystyki opisowe → Częstości (oraz średnią/korelacje z wykluczeniem parami vs listwise) i opisz decyzję w metodologii.",
    thesisSentence:
      "Przed analizą główną zweryfikowano kompletność danych; przypadki z brakami uniemożliwiającymi obliczenie wyniku skali wyłączono z danej analizy."
  },
  {
    id: "reverse-corr",
    title: "Wyszła mi odwrotna korelacja niż w hipotezie",
    tag: "Interpretacja",
    noPanic:
      "Przeciwny znak korelacji to w nauce cenny wynik, nie porażka. Najpierw upewnij się, że nie zapomniałeś odwrócić pytań!",
    actionNow:
      "1) Sprawdź kodowanie odwrotne (pytania odwrócone) i kierunek skal (czy wyższy wynik = więcej cechy). 2) Jeśli kodowanie jest poprawne, sprawdź wartości odstające na wykresie rozrzutu. 3) Nie zmieniaj hipotezy po fakcie — opisz rozbieżność w dyskusji.",
    thesisSentence:
      "Uzyskany związek miał kierunek przeciwny do założonego w hipotezie, co stanowi przesłankę do weryfikacji przyjętych założeń teoretycznych w dyskusji."
  },
  {
    id: "spss-jamovi-jasp",
    title: "Nie wiem, czy użyć SPSS, Jamovi czy JASP",
    tag: "Narzędzia",
    noPanic:
      "Wszystkie trzy programy liczą te same podstawowe testy — wybierz ten, który najszybciej dowiezie Cię do obrony.",
    actionNow:
      "Wybierz SPSS, jeśli wymaga go uczelnia/promotor lub masz gotowe skrypty. Wybierz Jamovi, gdy potrzebujesz darmowego edytora z wygodnym przekształcaniem danych. Wybierz JASP, gdy zależy Ci na darmowym interfejsie i szybkich analizach bayesowskich.",
    thesisSentence:
      "Analizy statystyczne wykonano w programie [SPSS / Jamovi / JASP] zgodnie z przyjętym planem weryfikacji hipotez."
  }
];

// ============================================================================
// DANE DLA GLOBALNEGO KOMPONENTU: SUWAK ZROZUMIENIA (STAT-ANXIETY SWITCHER)
// ============================================================================
const STAT_ANXIETY_CONTENT = {
  "p-value-effect": {
    title: "Wartość p (istotność statystyczna)",
    kid: "Wyobraź sobie, że rzucasz monetą i 10 razy z rzędu wypada orzeł. Wartość p to taki licznik zdziwienia: mówi, jak bardzo coś pachnie niespodzianką, a nie zwykłym szczęściem. Bez wzorów — po prostu sprawdzamy, czy to nie przypadek.",
    student: "W psychologii wartość p pomaga ocenić, czy zaobserwowana różnica (np. w poziomie lęku po warsztatach) ma sens w praktyce. W SPSS najczęściej sprawdzamy, czy p < 0,05, ale zawsze łączymy ją z wielkością efektu (d Cohena, η²).",
    thesis: "Wartość p określa warunkowe prawdopodobieństwo uzyskania statystyki testowej co najmniej tak skrajnej jak zaobserwowana przy założeniu prawdziwości hipotezy zerowej (H0). W pracy magisterskiej należy raportować dokładną wartość p (z wyjątkiem p < 0,001), stopnie swobody, miarę efektu oraz przedziały ufności (APA 7)."
  },
  "t-ind": {
    title: "Test t-Studenta dla prób niezależnych",
    kid: "Masz dwie różne paczki cukierków — jedną z parku, drugą ze sklepu — i chcesz sprawdzić, czy w jednej jest ich średnio więcej. Nie mieszasz ich ze sobą, tylko porównujesz dwie osobne kupki.",
    student: "Świetny test, gdy porównujesz dwie niezależne grupy na zmiennej ilościowej (np. grupa terapeutyczna vs kontrolna w skali stresu). W SPSS pamiętaj o teście Levene'a — gdy p < 0,05, czytasz wiersz bez założenia równości wariancji.",
    thesis: "Parametryczny test t-Studenta dla prób niezależnych weryfikuje H0: μ1 = μ2 przy założeniu niezależności obserwacji, pomiaru na skali interwałowej/ilorazowej, normalności rozkładów w grupach oraz homogeniczności wariancji (test Levene'a; w razie naruszenia stosuje się poprawkę Welcha). Raportuj: t(df), p, d Cohena."
  }
};

function StatAnxietySwitcher({ topicKey, level, onChangeLevel }) {
  const modes = [
    { id: "kid", label: "Tłumacz jak 10-latkowi", tone: "bg-amber-50/80 border-amber-200 text-amber-950" },
    { id: "student", label: "Poziom studencki", tone: "bg-sky-50/80 border-sky-200 text-sky-950" },
    { id: "thesis", label: "Do pracy magisterskiej", tone: "bg-indigo-50/80 border-indigo-200 text-indigo-950" }
  ];

  const data = STAT_ANXIETY_CONTENT[topicKey];
  const currentMode = modes.find((m) => m.id === level) || modes[1];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-2xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#1E3A8A]" />
          <span className="text-xs font-bold text-[#1E3A8A] uppercase tracking-wide">
            Suwak Zrozumienia
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onChangeLevel(m.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition ${
                level === m.id
                  ? "bg-[#1E3A8A] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {data && (
        <div
          key={`${topicKey}-${level}`}
          className={`p-3.5 rounded-xl border text-sm leading-relaxed transition-all duration-300 ${currentMode.tone}`}
        >
          <p className="text-xs font-bold mb-1">{data.title}</p>
          <p>{data[level] || data.student}</p>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// DANE DLA MODUŁU: INTERAKTYWNY CZYTNIK TABEL SPSS (SYMULACJE)
// ============================================================================
const SPSS_READER_TABLES = [
  {
    id: "t-ind-table",
    title: "Test t dla prób niezależnych — Lęk testowy (grupa A vs B)",
    testName: "Test t-Studenta dla prób niezależnych",
    subtitle: "Tabela wyników SPSS (symulacja) • Levene'a F = 0,84, p = 0,363 (wiersz: Założono równe wariancje)",
    columns: ["Zmienna", "t", "df", "Istotność (dwustronna)", "Różnica średnich", "d Cohena"],
    rows: [
      {
        label: "Wynik GAD-7",
        cells: [
          { key: "var", val: "Wynik GAD-7", highlight: false },
          {
            key: "t",
            val: "-2,45",
            highlight: true,
            title: "Statystyka t (-2,45)",
            levels: {
              simple: "Pokazuje, o ile średnie grup różnią się względem rozrzutu wyników. Minus mówi tylko, że pierwsza grupa miała niższy wynik.",
              student: "Wartość testu t-Studenta dla prób niezależnych. Przy |t| = 2,45 i df = 58 różnica przekracza próg losowości.",
              academic: "Empiryczna wartość statystyki testowej t przy założeniu homogeniczności wariancji (test Levene'a nieistotny, p = 0,363)."
            }
          },
          {
            key: "df",
            val: "58",
            highlight: true,
            title: "Stopnie swobody (df = 58)",
            levels: {
              simple: "Liczba, która mówi, jak duża była próba po odjęciu dwóch grup (60 badanych − 2 = 58).",
              student: "Degrees of freedom (N1 + N2 − 2). Wpływa na kształt rozkładu t i wartość krytyczną.",
              academic: "Parametr rozkładu t-Studenta określający liczbę niezależnych informacji w porównaniu dwugrupowym."
            }
          },
          {
            key: "p",
            val: "0,017",
            highlight: true,
            title: "Istotność dwustronna (p = 0,017)",
            levels: {
              simple: "Jest mniejsze niż 0,05, więc różnica między grupami najpewniej nie jest zwykłym przypadkiem.",
              student: "Wartość p = 0,017 < α (0,05) pozwala odrzucić hipotezę zerową o równości średnich.",
              academic: "Dwustronne prawdopodobieństwo błędu I rodzaju (p = 0,017); wynik istotny statystycznie przy α = 0,05."
            }
          },
          { key: "md", val: "-4,20", highlight: false },
          {
            key: "eff",
            val: "0,63",
            highlight: true,
            title: "Wielkość efektu (d Cohena = 0,63)",
            levels: {
              simple: "Umiarkowanie wyraźna różnica w praktyce — nie tylko „na papierze”.",
              student: "Standaryzowana różnica średnich (d ≈ 0,50 to efekt średni, d ≈ 0,80 to duży).",
              academic: "Standaryzowana miara wielkości efektu d Cohena wskazująca na umiarkowane znaczenie praktyczne różnicy."
            }
          }
        ]
      }
    ],
    apa: {
      pl: "Porównanie grup wykazało istotną statystycznie różnicę w poziomie lęku, t(58) = -2,45, p = 0,017, d = 0,63 (dane symulowane).",
      en: "Group comparison revealed a statistically significant difference in anxiety levels, t(58) = -2.45, p = .017, d = 0.63 (simulated data)."
    }
  },
  {
    id: "pearson-table",
    title: "Korelacje — Samoocena a lęk społeczny",
    testName: "Korelacja r Pearsona",
    subtitle: "Tabela wyników SPSS (symulacja) • N = 120",
    columns: ["Para zmiennych", "r Pearsona", "Istotność (dwustronna)", "N", "R² (wsp. determinacji)"],
    rows: [
      {
        label: "Samoocena ↔ Lęk społeczny",
        cells: [
          { key: "var", val: "Samoocena ↔ Lęk", highlight: false },
          {
            key: "r",
            val: "-0,42",
            highlight: true,
            title: "Współczynnik korelacji (r = -0,42)",
            levels: {
              simple: "Umiarkowany związek ujemny: wyższej samoocenie towarzyszy zwykle niższy lęk (bez dowodu na przyczynę).",
              student: "Liniowy współczynnik korelacji r Pearsona wskazujący na umiarkowaną siłę i odwrotny kierunek zależności.",
              academic: "Dwustronny współczynnik korelacji liniowej Pearsona (r = -0,42); brak wnioskowania przyczynowo-skutkowego."
            }
          },
          {
            key: "p",
            val: "< 0,001",
            highlight: true,
            title: "Istotność (p < 0,001)",
            levels: {
              simple: "Bardzo silny sygnał, że ten związek nie wynika z losowego szumu w próbie.",
              student: "p < 0,001 oznacza istotność statystyczną poniżej standardowego progu α = 0,05.",
              academic: "Prawdopodobieństwo uzyskania tak silnej korelacji pod H0 jest mniejsze niż 0,001."
            }
          },
          {
            key: "n",
            val: "120",
            highlight: true,
            title: "Liczebność próby (N = 120)",
            levels: {
              simple: "W analizie wzięło udział 120 osób (df = N − 2 = 118).",
              student: "Całkowita liczebność próby włączonej do korelacji parami.",
              academic: "Rozmiar próby analitycznej N = 120, determinujący stopnie swobody testu istotności (df = 118)."
            }
          },
          {
            key: "r2",
            val: "0,18",
            highlight: true,
            title: "Współczynnik determinacji (r² = 0,18)",
            levels: {
              simple: "Ok. 18% zmienności jednej cechy pokrywa się ze zmiennością drugiej.",
              student: "Kwadrat korelacji określa udział wspólnej wariancji (17,6%).",
              academic: "Proporcja wariancji wspólnej (coefficient of determination, r² ≈ 0,18)."
            }
          }
        ]
      }
    ],
    apa: {
      pl: "Analiza wykazała istotny, umiarkowany ujemny związek między samooceną a lękiem społecznym, r(118) = -0,42, p < 0,001 (dane symulowane).",
      en: "The analysis revealed a significant, moderate negative correlation between self-esteem and social anxiety, r(118) = -.42, p < .001 (simulated data)."
    }
  },
  {
    id: "anova-table",
    title: "Jednoczynnikowa ANOVA — Satysfakcja ze studiów (3 kierunki)",
    testName: "Jednoczynnikowa ANOVA",
    subtitle: "Tabela wyników SPSS (symulacja) • Między grupami",
    columns: ["Źródło wariancji", "Suma kwadratów", "df", "F", "Istotność", "η² (eta-kwadrat)"],
    rows: [
      {
        label: "Między grupami",
        cells: [
          { key: "var", val: "Między grupami", highlight: false },
          { key: "ss", val: "412,60", highlight: false },
          {
            key: "df",
            val: "2",
            highlight: true,
            title: "Stopnie swobody między grupami (df1 = 2)",
            levels: {
              simple: "Liczba grup minus 1 (3 kierunki − 1 = 2).",
              student: "Pierwszy parametr df dla rozkładu F (df_między = k − 1).",
              academic: "Stopnie swobody efektu międzygrupowego w jednoczynnikowej analizie wariancji."
            }
          },
          {
            key: "f",
            val: "5,41",
            highlight: true,
            title: "Statystyka F (5,41)",
            levels: {
              simple: "Stosunek różnic między kierunkami studiów do różnic wewnątrz każdego kierunku.",
              student: "Iloraz średnich kwadratów MS_między / MS_wewnątrz; wskazuje na zróżnicowanie średnich.",
              academic: "Wartość testowa F(2, 117) = 5,41 weryfikująca hipotezę o równości średnich w k grupach."
            }
          },
          {
            key: "p",
            val: "0,006",
            highlight: true,
            title: "Istotność (p = 0,006)",
            levels: {
              simple: "Przynajmniej dwa kierunki różnią się istotnie — warto sprawdzić które w teście post-hoc.",
              student: "p = 0,006 < 0,05 oznacza istotny efekt główny czynnika.",
              academic: "Istotność statystyczna omnibusowego testu F; wymaga porównań post-hoc dla par grup."
            }
          },
          {
            key: "eta",
            val: "0,08",
            highlight: true,
            title: "Wielkość efektu (η² = 0,08)",
            levels: {
              simple: "Kierunek studiów odpowiada za ok. 8% zmienności satysfakcji (efekt umiarkowany).",
              student: "Eta-kwadrat (η² = 0,08) to udział wariancji wyjaśnionej przez czynnik.",
              academic: "Wskaźnik wielkości efektu η² = SS_między / SS_całkowita (umiarkowany efekt)."
            }
          }
        ]
      }
    ],
    apa: {
      pl: "Jednoczynnikowa ANOVA wykazała istotny efekt kierunku studiów, F(2, 117) = 5,41, p = 0,006, η² = 0,08 (dane symulowane).",
      en: "A one-way ANOVA revealed a significant effect of major, F(2, 117) = 5.41, p = .006, η² = .08 (simulated data)."
    }
  }
];

// ============================================================================
// KOMPONENT GŁÓWNY
// ============================================================================
export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userLevel, setUserLevel] = useState("Początkujący");
  const [anxietyLevel, setAnxietyLevel] = useState("student"); // kid | student | thesis
  const [examMode, setExamMode] = useState(false);
  const [favorites, setFavorites] = useState(["basics-intro", "Wartość p"]);
  const [completedLessons, setCompletedLessons] = useState(["basics-intro"]);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  // Moduł 2: Kreator doboru testu
  const [selectorAnswers, setSelectorAnswers] = useState({
    goal: "compare", // compare | corr | reg | chi
    groups: "2", // 2 | 3plus | none
    paired: "independent", // independent | paired
    parametric: "yes" // yes | no
  });

  // Moduł 4 & 6: Generator hipotez i asystent pracy
  const [thesisTopic, setThesisTopic] = useState("Związek między samooceną a poziomem lęku u młodych dorosłych");
  const [thesisStage, setThesisStage] = useState(1);
  const [thesisView, setThesisView] = useState("stages"); // stages | supervisor
  const [supervisorForm, setSupervisorForm] = useState({
    hypothesis: "Wyższy poziom samooceny wiąże się z niższym poziomem lęku u studentów.",
    test: "Korelacja r Pearsona",
    n: "120",
    result: "r = -0,42, p < 0,001"
  });
  const [reviewerPersona, setReviewerPersona] = useState("methodologist"); // supportive | methodologist | strict
  const [supervisorReport, setSupervisorReport] = useState(null);
  const [addedToChecklist, setAddedToChecklist] = useState(false);
  const [apaTemplateType, setApaTemplateType] = useState("corr");

  // 1. Dziennik decyzji metodologicznych (Reproducibility Log)
  const [auditDrawerOpen, setAuditDrawerOpen] = useState(false);
  const [auditLog, setAuditLog] = useState([
    {
      id: "init-1",
      ts: new Date().toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }),
      area: "Założenia",
      decision: "Próg istotności α = 0,05 (dwustronny) dla testów głównych.",
      source: "Reguła"
    }
  ]);

  // 2. Detektor pułapek badawczych — aktywny opis ograniczeń
  const [openLimitationId, setOpenLimitationId] = useState(null);

  // 3. Interaktywny symulator "Co by było gdyby?" (Live APA Sandbox)
  const [sandboxN, setSandboxN] = useState(64);
  const [sandboxEffect, setSandboxEffect] = useState(0.5); // d Cohena (0.0 - 1.4)
  const [sandboxAlpha, setSandboxAlpha] = useState(0.05); // 0.01 | 0.05 | 0.10

  // 4. Wskaźnik prywatności Local-First (RODO Shield) + podgląd CSV
  const [rodoShieldEnabled, setRodoShieldEnabled] = useState(true);
  const [csvPreview, setCsvPreview] = useState({
    headers: ["ID_uczestnika", "Imie", "Email", "PESEL", "GAD7_suma", "PSQI_suma"],
    rows: [
      ["P01", "Anna", "anna@example.com", "99010112345", "11", "7"],
      ["P02", "Marek", "marek@example.com", "98050567890", "16", "11"],
      ["P03", "Ewa", "ewa@example.com", "00221133445", "8", "5"]
    ],
    fileName: "probka_symulowana.csv"
  });
  const [apaValues, setApaValues] = useState({
    varA: "poziomem samooceny",
    varB: "poziomem lęku",
    stat: "r = -0,42",
    df: "118",
    p: "< 0,001",
    effect: "d = 0,61"
  });

  // Moduł 5: Interpretator wyników SPSS
  const [spssPaste, setSpssPaste] = useState(
    "Independent Samples Test: t = -2.45, df = 58, Sig. (2-tailed) = 0.017, Mean Difference = -4.20, Levene Sig. = 0.31"
  );
  const [simpleExplain, setSimpleExplain] = useState(true);

  // Moduł: Interaktywny Czytnik Tabel SPSS
  const [readerTableId, setReaderTableId] = useState(SPSS_READER_TABLES[0].id);
  const [highlightKeyCells, setHighlightKeyCells] = useState(true);
  const [selectedCell, setSelectedCell] = useState(null);
  const [explainLevel, setExplainLevel] = useState("simple"); // simple | student | academic
  const [apaLang, setApaLang] = useState("pl"); // pl | en

  // Tryb Quick Fix (kryzys / deadline)
  const [activeQuickFix, setActiveQuickFix] = useState(null);

  // Dashboard: stan grywalizacji, tryb Demo i globalny program statystyczny
  const [preferredProgram, setPreferredProgram] = useState("spss"); // spss | jamovi | jasp
  const [xpPoints, setXpPoints] = useState(140);
  // Dashboard: spokojny wskaźnik postępu, tryb Demo i globalny program statystyczny
  const [demoModeActive, setDemoModeActive] = useState(false);
  const [clinicalDemoLoaded, setClinicalDemoLoaded] = useState(false);
  const [thesisMapStep, setThesisMapStep] = useState(2); // 1..5 (np. Etap 2/5)
  const [toastMessage, setToastMessage] = useState(null);

  // Narzędzie: Kreator Kodowania i Odwracania Itemów
  const [scaleName, setScaleName] = useState("SES");
  const [scaleMin, setScaleMin] = useState(1);
  const [scaleMax, setScaleMax] = useState(4);
  const [itemCount, setItemCount] = useState(10);
  const [reversedItems, setReversedItems] = useState([2, 5, 8]);
  const [scoreMode, setScoreMode] = useState("mean"); // srednia | suma
  const [showJamoviGuide, setShowJamoviGuide] = useState(false);

  // Moduł 3: Przewodnik Krok po Kroku (SPSS | Jamovi | JASP)
  const [guideToolByTest, setGuideToolByTest] = useState({});
  const [guideChecks, setGuideChecks] = useState({});
  const [compactCheatSheet, setCompactCheatSheet] = useState(false);

  // Moduł 7: Kalkulatory
  const [calcTab, setCalcTab] = useState("desc");
  const [rawNumbers, setRawNumbers] = useState("12, 15, 14, 18, 16, 13, 19, 15");
  const [corrX, setCorrX] = useState("10, 12, 15, 18, 20");
  const [corrY, setCorrY] = useState("25, 22, 19, 16, 14");
  const [cohenD, setCohenD] = useState("0.65");
  const [ciMean, setCiMean] = useState("24.5");
  const [ciSd, setCiSd] = useState("4.2");
  const [ciN, setCiN] = useState("60");
  const [sampleEffect, setSampleEffect] = useState("0.5");

  // Moduł 9: Quizy
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  // Moduł: Moja praca magisterska (Projekt)
  const [project, setProject] = useState({
    title: "Poczucie własnej skuteczności a prokrastynacja akademicka",
    goal: "Określenie związku między skutecznością własną a odkładaniem zadań.",
    questions: "Czy wyższe poczucie własnej skuteczności wiąże się z niższą prokrastynacją?",
    hypotheses: "H1: Istnieje ujemna korelacja między zmiennymi.",
    variables: "GSES (ilościowa), AIP (ilościowa)",
    tools: "GSES, AIP, ankieta demograficzna",
    participants: "135",
    dataStatus: "W trakcie czyszczenia (brak braków krytycznych)",
    plannedAnalyses: "Test Shapiro-Wilka, korelacja r Pearsona / rho Spearmana",
    doneAnalyses: "Statystyki opisowe",
    notes: "Skonsultować z promotorem dobór progów dla zmiennej wiekowej.",
    checklist: [
      { id: 1, label: "Zgoda komisji etycznej / akceptacja promotora", done: true },
      { id: 2, label: "Operacjonalizacja i dobór narzędzi", done: true },
      { id: 3, label: "Kodowanie odwrotne pozycji w SPSS", done: false },
      { id: 4, label: "Weryfikacja założeń normalności rozkładu", done: false }
    ]
  });

  // Asystent AI
  const [chatHistory, setChatHistory] = useState([
    {
      role: "assistant",
      content:
        "Cześć! Jestem asystentem Psychology Stat Lab. Pomogę Ci dobrać test statystyczny, odczytać tabelę SPSS lub napisać opis w stylu APA 7. Pamiętaj, że nie zastępuję konsultacji z promotorem. Od czego zaczynamy?"
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Wczytanie stanu z localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("psych_stat_lab_project");
      if (saved) {
        setProject(JSON.parse(saved));
      }
    } catch {
      // Ignoruj błędy dostępu do localStorage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("psych_stat_lab_project", JSON.stringify(project));
    } catch {
      // Ignoruj błędy zapisu
    }
  }, [project]);

  const copyText = (text, id) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleLessonDone = (id) => {
    setCompletedLessons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 2800);
  };

  const logAuditDecision = (area, decision, source = "Algorytm") => {
    setAuditLog((prev) => {
      if (prev[0]?.area === area && prev[0]?.decision === decision) return prev;
      const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ts: new Date().toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }),
        area,
        decision,
        source
      };
      return [entry, ...prev].slice(0, 30);
    });
  };

  const exportTransparencyMarkdown = () => {
    const lines = [
      "# Karta Przejrzystości Analizy (BezPaniki.stat)",
      `Projekt: ${project.title}`,
      `Data wygenerowania: ${new Date().toLocaleString("pl-PL")}`,
      `Ochrona prywatności w przeglądarce: ${rodoShieldEnabled ? "AKTYWNA (maskowanie kolumn wrażliwych)" : "WYŁĄCZONA"}`,
      "",
      "## Dziennik decyzji metodologicznych",
      ...auditLog.map((e) => `- [${e.ts}] **${e.area}** (${e.source}): ${e.decision}`),
      "",
      "Uwaga: Karta wspiera transparentność procesu badawczego i nie zastępuje konsultacji z promotorem."
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "karta-przejrzystosci-analizy.md";
    a.click();
    URL.revokeObjectURL(url);
    triggerToast("Wyeksportowano Kartę Przejrzystości.");
  };

  const handleCsvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || "");
      const lines = raw
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (!lines.length) return;
      const sep = lines[0].includes(";") ? ";" : ",";
      const headers = lines[0].split(sep).map((h) => h.replace(/^"|"$/g, "").trim());
      const rows = lines
        .slice(1, 6)
        .map((l) => l.split(sep).map((c) => c.replace(/^"|"$/g, "").trim()));
      setCsvPreview({ headers, rows, fileName: file.name });
      logAuditDecision("Prywatność danych", `Wczytano lokalnie plik ${file.name} (${headers.length} kolumn).`, "Lokalnie");
      triggerToast(`Wczytano lokalnie: ${file.name} (bez wysyłania na serwer).`);
    };
    reader.readAsText(file, "utf-8");
  };

  const isSensitiveColumn = (header) =>
    /(imie|imię|nazwisko|surname|email|e-mail|mail|pesel|telefon|phone|adres|address|ip_addr)/i.test(
      header
    );

  // Rekomendacja testu w Moduł 2
  const recommendedTest = useMemo(() => {
    const { goal, groups, paired, parametric } = selectorAnswers;
    if (goal === "chi") return STATISTICAL_TESTS.find((t) => t.id === "chi-square");
    if (goal === "corr") {
      return parametric === "yes"
        ? STATISTICAL_TESTS.find((t) => t.id === "pearson")
        : STATISTICAL_TESTS.find((t) => t.id === "spearman");
    }
    if (goal === "reg") {
      return groups === "2"
        ? STATISTICAL_TESTS.find((t) => t.id === "reg-lin")
        : STATISTICAL_TESTS.find((t) => t.id === "reg-mult");
    }
    if (groups === "2") {
      if (paired === "paired") {
        return parametric === "yes"
          ? STATISTICAL_TESTS.find((t) => t.id === "t-pair")
          : STATISTICAL_TESTS.find((t) => t.id === "wilcoxon");
      }
      return parametric === "yes"
        ? STATISTICAL_TESTS.find((t) => t.id === "t-ind")
        : STATISTICAL_TESTS.find((t) => t.id === "mann-whitney");
    }
    if (paired === "paired") {
      return parametric === "yes"
        ? STATISTICAL_TESTS.find((t) => t.id === "anova-rm")
        : STATISTICAL_TESTS.find((t) => t.id === "friedman");
    }
    return parametric === "yes"
      ? STATISTICAL_TESTS.find((t) => t.id === "anova-1")
      : STATISTICAL_TESTS.find((t) => t.id === "kruskal");
  }, [selectorAnswers]);

  // Interpretacja wklejonego wyniku SPSS
  const parsedSpss = useMemo(() => {
    const txt = spssPaste.toLowerCase();
    let detected = "Analiza porównawcza / test statystyczny (wymaga doprecyzowania)";
    if (txt.includes("independent") || txt.includes("levene") || txt.includes("niezależn")) detected = "Test t-Studenta dla prób niezależnych";
    else if (txt.includes("paired") || txt.includes("zależn")) detected = "Test t-Studenta dla prób zależnych";
    else if (txt.includes("anova") || txt.includes("between groups") || txt.includes("między grupami")) detected = "Analiza wariancji (ANOVA)";
    else if (txt.includes("pearson")) detected = "Korelacja r Pearsona";
    else if (txt.includes("spearman") || txt.includes("rho")) detected = "Korelacja rho Spearmana";
    else if (txt.includes("mann-whitney") || txt.includes("u =")) detected = "Test U Manna-Whitneya";
    else if (txt.includes("chi-square") || txt.includes("pearson chi") || txt.includes("chi-kwadrat")) detected = "Test chi-kwadrat";

    const pMatch = txt.match(/(?:sig\.?|istotność|p)\s*[=<]?\s*0?[.,](\d+)/);
    let pVal = null;
    if (pMatch) {
      pVal = parseFloat(`0.${pMatch[1]}`);
    }
    const isSignificant = pVal !== null ? pVal < 0.05 : txt.includes("< .001") || txt.includes("< 0,001") || txt.includes("< 0.001");

    return {
      detected,
      pDisplay: txt.includes("001") ? "p < 0,001" : pVal !== null ? `p = ${pVal.toFixed(3).replace(".", ",")}` : "nie wykryto p",
      isSignificant,
      h0Decision: isSignificant ? "Odrzucamy H0 (na rzecz H1 przy α = 0,05)." : "Brak podstaw do odrzucenia H0.",
      apaDraft: `Przeprowadzona analiza (${detected}) wykazała wynik ${
        isSignificant ? "istotny statystycznie" : "nieistotny statystycznie"
      } (${pVal !== null ? `p = ${pVal.toFixed(3).replace(".", ",")}` : "sprawdź p w tabeli"}). Pamiętaj o dopisaniu df, statystyki testu oraz wielkości efektu.`
    };
  }, [spssPaste]);

  // Live APA Sandbox — przybliżona statystyka t, p oraz moc testu (symulacja dydaktyczna)
  const sandboxMetrics = useMemo(() => {
    const nPerGroup = Math.max(10, Math.round(sandboxN / 2));
    const df = Math.max(2, sandboxN - 2);
    const tStat = sandboxEffect * Math.sqrt(nPerGroup / 2);
    // Przybliżenie dwustronnego p dla rozkładu t (funkcja błędu / normalne przybliżenie dla podglądu)
    const z = Math.abs(tStat) * (1 - 0.15 / Math.max(5, df));
    const erfApprox = (x) => {
      const sign = x >= 0 ? 1 : -1;
      const ax = Math.abs(x);
      const t = 1 / (1 + 0.3275911 * ax);
      const y =
        1 -
        ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
          0.254829592) *
          t *
          Math.exp(-ax * ax);
      return sign * y;
    };
    const pApprox = Math.min(1, Math.max(0.0001, 1 - erfApprox(z / Math.SQRT2)));
    const zCrit = sandboxAlpha === 0.01 ? 2.58 : sandboxAlpha === 0.1 ? 1.645 : 1.96;
    const powerApprox = Math.min(
      0.99,
      Math.max(0.05, 0.5 * (1 + erfApprox((Math.abs(tStat) - zCrit) / Math.SQRT2)))
    );
    const sig = pApprox < sandboxAlpha;
    const pFormatted = pApprox < 0.001 ? "< 0,001" : pApprox.toFixed(3).replace(".", ",");
    const pEn = pApprox < 0.001 ? "< .001" : pApprox.toFixed(3);
    const dPl = sandboxEffect.toFixed(2).replace(".", ",");
    const dEn = sandboxEffect.toFixed(2);
    const tPl = tStat.toFixed(2).replace(".", ",");
    const tEn = tStat.toFixed(2);

    return {
      df,
      tStat,
      pApprox,
      pFormatted,
      powerPct: Math.round(powerApprox * 100),
      sig,
      apaPl: `Symulacja: ${sig ? "istotna różnica" : "brak istotnej różnicy"}, t(${df}) = ${tPl}, p ${
        pApprox < 0.001 ? pFormatted : `= ${pFormatted}`
      }, d = ${dPl} (α = ${String(sandboxAlpha).replace(".", ",")}).`,
      apaEn: `Symulacja (format kropkowy): ${sig ? "istotna różnica" : "brak istotnej różnicy"}, t(${df}) = ${tEn}, p ${
        pApprox < 0.001 ? pEn : `= ${pEn}`
      }, d = ${dEn} (α = ${sandboxAlpha}).`
    };
  }, [sandboxN, sandboxEffect, sandboxAlpha]);

  // Detektor pułapek badawczych
  const rigorFlags = useMemo(() => {
    const flags = [];
    const hyp = supervisorForm.hypothesis.toLowerCase();
    const res = `${supervisorForm.result} ${spssPaste}`.toLowerCase();
    const nVal = parseInt(supervisorForm.n, 10);

    if (res.includes("odwrotn") || res.includes("przeciw") || (hyp.includes("ujem") && res.includes("r = 0"))) {
      flags.push({
        id: "harking",
        label: "Zmiana hipotezy po wyniku",
        reviewerWhy: "Recenzent zakwestionuje zmianę hipotezy po poznaniu wyniku jako niespójną z założeniami badania.",
        honestLimitation:
          "Wynik odbiegał od pierwotnego kierunku hipotezy; w pracy zachowano hipotezę wyjściową, a kierunek przeciwny omówiono eksploracyjnie w dyskusji."
      });
    }
    if (res.includes("wielokrotn") || res.includes("post-hoc") || spssPaste.toLowerCase().includes("anova")) {
      flags.push({
        id: "phacking",
        label: "Ryzyko wielokrotnego testowania",
        reviewerWhy: "Wykonywanie wielu porównań bez korekty zwiększa odsetek fałszywych odkryć (błąd I rodzaju).",
        honestLimitation:
          "Część analiz miała charakter eksploracyjny, dlatego wyniki porównań wielokrotnych należy traktować ostrożnie i weryfikować w replikacjach."
      });
    }
    if (
      supervisorForm.test.toLowerCase().includes("pearson") ||
      supervisorForm.test.toLowerCase().includes("spearman") ||
      parsedSpss.detected.toLowerCase().includes("korelacja")
    ) {
      flags.push({
        id: "causality",
        label: "Korelacja ≠ przyczynowość",
        reviewerWhy: "Użycie języka wpływu przy danych korelacyjnych lub przekrojowych to klasyczny błąd w recenzjach.",
        honestLimitation:
          "Ze względu na przekrojowy i korelacyjny schemat badania nie możliwe jest wnioskowanie o kierunku przyczynowo-skutkowym ani wykluczenie zmiennych zakłócających."
      });
    }
    if (!Number.isNaN(nVal) && nVal > 0 && nVal < 30) {
      flags.push({
        id: "low-power",
        label: `Niska moc (N = ${nVal})`,
        reviewerWhy: "Mała próba obniża moc testu i zwiększa ryzyko zarówno wyników fałszywie ujemnych, jak i zawyżonego efektu.",
        honestLimitation:
          `Ograniczeniem badania jest niewielka liczebność próby (N = ${nVal}), co skutkuje niższą mocą statystyczną i szerszymi przedziałami niepewności.`
      });
    }
    if (!flags.length) {
      flags.push({
        id: "causality-default",
        label: "Kontrola rygoru",
        reviewerWhy: "Zawsze weryfikuj zgodność hipotez a priori z raportowanymi testami oraz brak niezgłoszonych selekcji prób.",
        honestLimitation:
          "Wyniki należy interpretować z uwzględnieniem ograniczeń próby, rzetelności narzędzi oraz braku manipulacji eksperymentalnej (jeśli dotyczy)."
      });
    }
    return flags;
  }, [supervisorForm, spssPaste, parsedSpss.detected]);

  const handleLoadClinicalDemo = () => {
    setDemoModeActive(true);
    setClinicalDemoLoaded(true);
    setReaderTableId("pearson-table");
    setHighlightKeyCells(true);
    setProject((prev) => ({
      ...prev,
      title: "[POKAZ] Nasilenie objawów lękowych a jakość snu u osób po epizodzie depresyjnym",
      participants: "48 (dane symulowane)",
      plannedAnalyses: "Korelacja r Pearsona / rho Spearmana, analiza rzetelności GAD-7 i PSQI"
    }));
    triggerToast("Załadowano symulowaną bazę z psychologii klinicznej.");
  };

  // Obliczenia kalkulatorów
  const calcStats = useMemo(() => {
    const nums = rawNumbers
      .split(/[,;\s]+/)
      .map((v) => parseFloat(v.replace(",", ".")))
      .filter((n) => !Number.isNaN(n));
    if (!nums.length) return null;
    const n = nums.length;
    const mean = nums.reduce((a, b) => a + b, 0) / n;
    const variance = n > 1 ? nums.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1) : 0;
    const sd = Math.sqrt(variance);
    const sorted = [...nums].sort((a, b) => a - b);
    const median =
      n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)];
    const min = sorted[0];
    const max = sorted[n - 1];
    return { n, mean, variance, sd, median, min, max, range: max - min };
  }, [rawNumbers]);

  const calcCorr = useMemo(() => {
    const xs = corrX.split(/[,;\s]+/).map((v) => parseFloat(v.replace(",", "."))).filter((n) => !Number.isNaN(n));
    const ys = corrY.split(/[,;\s]+/).map((v) => parseFloat(v.replace(",", "."))).filter((n) => !Number.isNaN(n));
    if (xs.length !== ys.length || xs.length < 2) return null;
    const n = xs.length;
    const mx = xs.reduce((a, b) => a + b, 0) / n;
    const my = ys.reduce((a, b) => a + b, 0) / n;
    let num = 0, dx = 0, dy = 0;
    for (let i = 0; i < n; i++) {
      num += (xs[i] - mx) * (ys[i] - my);
      dx += (xs[i] - mx) ** 2;
      dy += (ys[i] - my) ** 2;
    }
    const den = Math.sqrt(dx * dy);
    return den === 0 ? 0 : num / den;
  }, [corrX, corrY]);

  const ciResult = useMemo(() => {
    const m = parseFloat(ciMean);
    const sd = parseFloat(ciSd);
    const n = parseFloat(ciN);
    if ([m, sd, n].some(Number.isNaN) || n <= 1) return null;
    const se = sd / Math.sqrt(n);
    const margin = 1.96 * se;
    return { lower: m - margin, upper: m + margin, se };
  }, [ciMean, ciSd, ciN]);

  const sampleSizeEstimate = useMemo(() => {
    const d = parseFloat(sampleEffect);
    if (Number.isNaN(d) || d <= 0) return null;
    // Przybliżenie dla dwustronnego testu t (α = 0,05, moc ≈ 0,80) na grupę
    const perGroup = Math.ceil((2 * (1.96 + 0.84) ** 2) / d ** 2);
    return { perGroup, total: perGroup * 2 };
  }, [sampleEffect]);

  const handleSendChat = async (customText) => {
    const text = (customText ?? chatInput).trim();
    if (!text || aiLoading) return;
    const nextHistory = [...chatHistory, { role: "user", content: text }];
    setChatHistory(nextHistory);
    if (!customText) setChatInput("");
    setAiLoading(true);
    const reply = await callGeminiStatAssistant(text, nextHistory, userLevel);
    setChatHistory([...nextHistory, { role: "assistant", content: reply }]);
    setAiLoading(false);
  };

  const exportReport = (format) => {
    const content = [
      `BEZPANIKI.STAT — RAPORT (${format})`,
      `Poziom: ${userLevel}`,
      `Projekt: ${project.title}`,
      `Cel: ${project.goal}`,
      `Hipotezy: ${project.hypotheses}`,
      `Zaplanowane analizy: ${project.plannedAnalyses}`,
      `Szablon APA 7: ${apaTemplateType} | ${apaValues.stat}, p ${apaValues.p}`,
      `Uwaga: Nie zastępuje konsultacji z promotorem. Brak fikcyjnych cytowań.`
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `psychology-stat-lab-${format.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generatedApaSentence = useMemo(() => {
    const toEn = (s) => s.replace(/(\d),(\d)/g, "$1.$2").replace(/p < 0\.001/g, "p < .001");
    if (apaTemplateType === "corr") {
      const pl = `W celu zweryfikowania hipotezy dotyczącej związku pomiędzy ${apaValues.varA} a ${apaValues.varB} przeprowadzono analizę korelacji (${apaValues.stat}, p ${apaValues.p}).`;
      return { pl, en: toEn(pl) };
    }
    if (apaTemplateType === "ttest") {
      const pl = `Porównanie grup ze względu na ${apaValues.varB} wykazało różnicę, ${apaValues.stat} (df = ${apaValues.df}), p ${apaValues.p}, efekt: ${apaValues.effect}.`;
      return { pl, en: toEn(pl) };
    }
    const pl = `Model dla ${apaValues.varB} (predyktor: ${apaValues.varA}) uzyskał parametry: ${apaValues.stat}, p ${apaValues.p}.`;
    return { pl, en: toEn(pl) };
  }, [apaTemplateType, apaValues]);

  // Generowanie składni SPSS Syntax dla odwracania itemów i wyniku skali
  const spssSyntaxResult = useMemo(() => {
    const safePrefix = (scaleName || "SKALA")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_]/g, "_") || "SKALA";
    const minVal = Number.isFinite(Number(scaleMin)) ? Number(scaleMin) : 1;
    const maxVal = Number.isFinite(Number(scaleMax)) ? Number(scaleMax) : 5;
    const count = Math.min(40, Math.max(1, Number(itemCount) || 1));

    const validReversed = reversedItems
      .filter((n) => n >= 1 && n <= count)
      .sort((a, b) => a - b);

    const recodePairs = [];
    for (let v = minVal; v <= maxVal; v++) {
      const revVal = minVal + maxVal - v;
      recodePairs.push(`(${v}=${revVal})`);
    }
    const recodeMapping = recodePairs.join(" ");

    const recodeLines = validReversed.map(
      (idx) =>
        `RECODE ${safePrefix}_Q${idx} ${recodeMapping} INTO ${safePrefix}_Q${idx}_R.`
    );

    const itemVars = Array.from({ length: count }, (_, i) => {
      const qNum = i + 1;
      return validReversed.includes(qNum)
        ? `${safePrefix}_Q${qNum}_R`
        : `${safePrefix}_Q${qNum}`;
    });

    const computeFunc = scoreMode === "sum" ? "SUM" : "MEAN";
    const targetVar = scoreMode === "sum" ? `${safePrefix}_SUMA` : `${safePrefix}_SREDNIA`;
    const computeBlock = `COMPUTE ${targetVar} = ${computeFunc}(${itemVars.join(", ")}).\nEXECUTE.`;

    const code = [
      `* Skala: ${scaleName || "Skala"} (zakres ${minVal}–${maxVal}) — wygenerowano w Psychology Stat Lab.`,
      ...(recodeLines.length
        ? recodeLines
        : [`* Brak zaznaczonych pozycji odwróconych (reverse-coded).`]),
      "",
      computeBlock
    ].join("\n");

    return {
      safePrefix,
      minVal,
      maxVal,
      count,
      validReversed,
      itemVars,
      targetVar,
      computeFunc,
      recodeMapping,
      code
    };
  }, [scaleName, scaleMin, scaleMax, itemCount, reversedItems, scoreMode]);

  const toggleReversedItem = (num) => {
    setReversedItems((prev) =>
      prev.includes(num) ? prev.filter((item) => item !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  // Symulator Promotora: regułowa analiza metodologii (gotowa do podmiany na API)
  const runSupervisorCheck = () => {
    const hyp = supervisorForm.hypothesis.toLowerCase();
    const test = supervisorForm.test.toLowerCase();
    const res = supervisorForm.result.toLowerCase();
    const nVal = parseInt(supervisorForm.n, 10);

    const isDirectional =
      /(wyższ|niższ|większ|mniejsz|dodatni|ujemny|spada|rośnie|silniejsz|słabsz|poprawi|obniż)/.test(hyp);
    const isTwoSidedTest =
      test.includes("t-studenta") ||
      test.includes("pearson") ||
      test.includes("spearman") ||
      test.includes("anova") ||
      test.includes("manna") ||
      test.includes("chi-kwadrat");

    const findings = [];

    if (isDirectional && isTwoSidedTest) {
      findings.push({
        id: "dir-vs-two",
        severity: "warn",
        title: "Hipoteza kierunkowa a test dwustronny",
        question: "Czy w rozdziale metodologicznym jasno wyjaśnisz, dlaczego raportujesz dwustronną istotność z SPSS, skoro hipoteza jest kierunkowa?",
        detail: "SPSS domyślnie podaje istotność dwustronną. W pracy dyplomowej uzasadnij przyjęty sposób testowania i unikaj zmiany hipotez post-hoc."
      });
    }

    if (test.includes("t-studenta") || test.includes("anova") || test.includes("pearson")) {
      findings.push({
        id: "assumptions",
        severity: "info",
        title: "Założenia testów parametrycznych i test Levene'a",
        question: "Czy sprawdziłeś normalność rozkładu (Shapiro-Wilk) oraz jednorodność wariancji (test Levene'a dla grup)?",
        detail: test.includes("t-studenta")
          ? "Przy istotnym teście Levene'a (p < 0,05) należy odczytać wiersz z poprawką Welcha, a przy silnej asymetrii rozważyć test U Manna-Whitneya."
          : "Dołącz informację o diagnostyce założeń oraz ewentualnych wartościach odstających w aneksie lub tabeli."
      });
    }

    if (!Number.isNaN(nVal) && nVal >= 300 && (res.includes("p <") || res.includes("0,0") || res.includes("0.0"))) {
      findings.push({
        id: "large-n",
        severity: "warn",
        title: "Duża próba a istotność praktyczna",
        question: `Przy N = ${nVal} nawet drobny efekt może być istotny statystycznie — co mówi wielkość efektu?`,
        detail: "Nie utożsamiaj p < 0,05 z dużym znaczeniem klinicznym lub społecznym. Raportuj d Cohena, η² lub r²."
      });
    } else if (!Number.isNaN(nVal) && nVal > 0 && nVal < 40) {
      findings.push({
        id: "small-n",
        severity: "warn",
        title: "Mała próba i moc statystyczna",
        question: `Czy przy N = ${nVal} nieistotny wynik może wynikać ze zbyt niskiej mocy testu, a nie z braku zjawiska?`,
        detail: "Omów ograniczenie próby w dyskusji i unikaj kategorycznego odrzucania teorii na podstawie małej grupy."
      });
    }

    if (test.includes("pearson") || test.includes("spearman")) {
      findings.push({
        id: "corr-causality",
        severity: "info",
        title: "Korelacja a wnioskowanie przyczynowe",
        question: "Czy w sformułowaniu hipotezy lub dyskusji nie przemycasz języka przyczynowo-skutkowego?",
        detail: "W badaniu korelacyjnym nie wykazujesz wpływu przyczynowego — używaj określeń „współwystępuje”, „związek”."
      });
    }

    if (!supervisorForm.result.trim()) {
      findings.push({
        id: "missing-result",
        severity: "info",
        title: "Brak wpisanych wyników",
        question: "Jakie wartości (p, wielkość efektu, przedziały ufności) planujesz zestawić z tą hipotezą?",
        detail: "Po przeprowadzeniu analizy w SPSS uzupełnij wynik, aby zweryfikować zgodność kierunku efektu z H1."
      });
    }

    const personaMeta = {
      supportive: {
        label: "Wspierający promotor",
        intro: "Masz solidny punkt wyjścia. Zanim oddasz rozdział, domknijmy kilka drobiazgów, które obronisz na seminarium:"
      },
      methodologist: {
        label: "Dociekliwy metodolog",
        intro: "Sprawdziłem spójność hipotezy, testu i próby. Oto pytania, które najpewniej padną podczas obrony:"
      },
      strict: {
        label: "Surowy recenzent",
        intro: "W recenzji zwrócę uwagę na każdą lukę w założeniach, mocy testu i interpretacji efektu:"
      }
    };

    setSupervisorReport({
      persona: personaMeta[reviewerPersona] || personaMeta.methodologist,
      findings
    });
    setAddedToChecklist(false);
  };

  const addSupervisorFindingsToChecklist = () => {
    if (!supervisorReport?.findings?.length) return;
    const summaryLabel = `Symulator Promotora (${supervisorReport.persona.label}): zweryfikuj ${supervisorReport.findings
      .map((f) => f.title.toLowerCase())
      .join(", ")}`;
    setProject((p) => {
      if (p.checklist.some((c) => c.label === summaryLabel)) return p;
      const nextId = p.checklist.reduce((m, c) => Math.max(m, c.id), 0) + 1;
      return {
        ...p,
        checklist: [...p.checklist, { id: nextId, label: summaryLabel, done: false }]
      };
    });
    setAddedToChecklist(true);
  };

  const progressPct = Math.round((completedLessons.length / COURSE_LESSONS.length) * 100);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col lg:flex-row">
      {/* MOBILE HEADER */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1E3A8A] text-white flex items-center justify-center font-bold">
            Ψ
          </div>
          <div>
            <p className="font-semibold text-sm leading-tight text-[#1E3A8A]">BezPaniki.stat</p>
            <p className="text-[11px] text-slate-500">SPSS • APA 7 • Metodologia</p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="p-2 rounded-lg border border-slate-200 text-slate-700"
          aria-label="Menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* SIDEBAR */}
      <aside
        className={`${
          mobileMenuOpen ? "fixed inset-0 z-40 block" : "hidden"
        } lg:block lg:w-72 lg:shrink-0 bg-white border-r border-slate-200 lg:sticky lg:top-0 lg:h-screen overflow-y-auto`}
      >
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1E3A8A] text-white flex items-center justify-center font-bold text-lg shadow-sm">
              Ψ
            </div>
            <div>
              <h1 className="font-bold text-base text-[#1E3A8A] leading-tight">BezPaniki.stat</h1>
              <p className="text-xs text-slate-500">Twój korepetytor SPSS & APA 7</p>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tryb i poziom */}
        <div className="p-4 border-b border-slate-100 space-y-2.5 bg-slate-50/60">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Poziom trudności</span>
            <span className="text-[#1E3A8A] font-semibold">{userLevel}</span>
          </div>
          <div className="grid grid-cols-3 gap-1 bg-slate-200/70 p-1 rounded-lg">
            {["Początkujący", "Średni", "Ekspert"].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setUserLevel(lvl === "Średni" ? "Średniozaawansowany" : lvl)}
                className={`text-[11px] py-1.5 rounded-md font-medium transition ${
                  (lvl === "Średni" && userLevel === "Średniozaawansowany") || userLevel === lvl
                    ? "bg-white text-[#1E3A8A] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
          <button
            onClick={() => setExamMode((v) => !v)}
            className={`w-full text-xs py-2 px-3 rounded-lg border flex items-center justify-between font-medium transition ${
              examMode
                ? "bg-[#EEF2FF] border-[#A5B4FC] text-[#1E3A8A]"
                : "bg-white border-slate-200 text-slate-600"
            }`}
          >
            <span>Tryb nauki przed egzaminem</span>
            <span className={`w-2 h-2 rounded-full ${examMode ? "bg-emerald-600" : "bg-slate-300"}`} />
          </button>
        </div>

        {/* Nawigacja */}
        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition ${
                  active
                    ? "bg-[#0F172A] text-white font-medium shadow-xs"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? "text-sky-200" : "text-slate-500"}`} />
                  <span className="truncate">{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 m-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
          <div className="flex items-center justify-between font-semibold text-[#0F172A] mb-1.5">
            <span>Etap {thesisMapStep}/5</span>
            <span>Weryfikacja założeń</span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all"
              style={{ width: `${(thesisMapStep / 5) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Zasada naukowa: brak fikcyjnych wyników i cytowań.
          </p>
        </div>
      </aside>

      {/* OBSZAR ROBOCZY */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        {/* Globalny pasek: Poziom + Program + wyszukiwanie i eksport */}
        <div className="bg-white/85 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center bg-[#F8FAFC] p-1 rounded-xl border border-slate-200/80 text-xs">
                <span className="px-2 text-slate-500 font-medium">Poziom:</span>
                {[
                  { id: "simple", label: "Prosty język" },
                  { id: "student", label: "Student" },
                  { id: "academic", label: "Akademicki" }
                ].map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setExplainLevel(lvl.id)}
                    className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                      explainLevel === lvl.id
                        ? "bg-[#0F172A] text-white shadow-2xs"
                        : "text-slate-600 hover:text-[#0F172A]"
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center bg-[#E0F2FE]/60 p-1 rounded-xl border border-sky-200/80 text-xs">
                <span className="px-2 text-sky-900 font-medium">Program:</span>
                {[
                  { id: "spss", label: "SPSS" },
                  { id: "jamovi", label: "Jamovi" },
                  { id: "jasp", label: "JASP" }
                ].map((prog) => (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => {
                      setPreferredProgram(prog.id);
                      setGuideToolByTest((prev) => ({
                        "guide-t-ind": prog.id,
                        "guide-pearson": prog.id,
                        "guide-anova-1": prog.id,
                        ...prev
                      }));
                    }}
                    className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                      preferredProgram === prog.id
                        ? "bg-[#0F172A] text-white shadow-2xs"
                        : "text-sky-900/80 hover:text-[#0F172A]"
                    }`}
                  >
                    {prog.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAuditDrawerOpen((v) => !v)}
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 flex items-center gap-1.5 transition"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                Twój Audyt Badania ({auditLog.length})
              </button>
              <button
                type="button"
                onClick={() => exportReport("PDF")}
                className="px-3 py-2 text-xs font-medium rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" /> Raport PDF
              </button>
              <button
                type="button"
                onClick={() => exportReport("DOCX")}
                className="px-3 py-2 text-xs font-medium rounded-xl bg-[#EDE9FE]/80 text-[#0F172A] border border-purple-200/80 hover:bg-[#EDE9FE] flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" /> Eksport DOCX
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Szukaj testu, pojęcia (np. ANOVA, p-value, SPSS, Jamovi, JASP)..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-[#F8FAFC] border border-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-300/60"
            />
          </div>
        </div>

        {/* 1. Dziennik decyzji metodologicznych (Reproducibility Log) */}
        {auditDrawerOpen && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Dziennik decyzji metodologicznych (Reproducibility Log)
                </h3>
                <p className="text-xs text-slate-500">
                  Automatycznie zapisuje wybrane kryteria, testy i decyzje w bieżącej sesji.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={exportTransparencyMarkdown}
                  className="px-3 py-1.5 rounded-xl bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800 inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Eksportuj Kartę Przejrzystości (Markdown)
                </button>
                <button
                  type="button"
                  onClick={() => setAuditDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                  aria-label="Zamknij dziennik"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {auditLog.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs flex flex-wrap items-start justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <span className="font-mono text-[11px] text-slate-500 mr-2">{entry.ts}</span>
                    <span className="font-bold text-[#0F172A]">{entry.area}:</span>{" "}
                    <span className="text-slate-700">{entry.decision}</span>
                  </div>
                  <MethodBadge kind={entry.source === "Algorytm" ? "rule" : "simplified"} />
                </div>
              ))}
            </div>
          </div>
        )}

        {toastMessage && (
          <div className="bg-[#DCFCE7] border border-emerald-300 text-emerald-950 px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* ================================================================ */}
        {/* DASHBOARD: CO CHCESZ DZIŚ ZROBIĆ? */}
        {/* ================================================================ */}
        {activeTab === "dashboard" && (
          <section className="space-y-6">
            {/* Nagłówek + pasek redukcji lęku + Demo */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E0F2FE]/80 text-[#0F172A] text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-sky-700" />
                    Twoja strefa bez stresu – tłumaczymy bez trudnych wzorów
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
                    W czym mogę Ci dzisiaj pomóc?
                  </h2>
                  <p className="text-sm text-slate-600 max-w-2xl">
                    Wybierz cel na dziś, sprawdź załóżenia badania lub przejdź od razu do tabeli z programu statystycznego.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setDemoModeActive((v) => !v);
                      triggerToast(!demoModeActive ? "Włączono tryb pokazowy (bez logowania)." : "Wyłączono tryb pokazowy.");
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                      demoModeActive
                        ? "bg-[#0F172A] text-white border-[#0F172A]"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    Przetestuj bez logowania (Pokaz)
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadClinicalDemo}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#EDE9FE] text-[#0F172A] border border-purple-200 hover:bg-purple-100 transition"
                  >
                    Załaduj przykładową bazę z psychologii klinicznej
                  </button>
                </div>
              </div>

              {clinicalDemoLoaded && (
                <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong>Aktywna baza symulowana:</strong> Lęk (GAD-7) a jakość snu (PSQI), <em>n</em> = 48, <em>r</em> = 0,54, <em>p</em> &lt; 0,001.
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab("reader")}
                    className="font-semibold underline text-emerald-900"
                  >
                    Otwórz w czytniku tabel →
                  </button>
                </div>
              )}

              {/* 3 duże karty celu */}
              <div className="grid md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("selector");
                    logAuditDecision("Dobór testu", "Przejście do deterministycznego drzewa decyzyjnego.", "Algorytm");
                  }}
                  className="text-left p-5 rounded-2xl border border-slate-200/90 bg-[#F8FAFC] hover:bg-white hover:-translate-y-0.5 hover:shadow-sm transition group space-y-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#E0F2FE] text-[#0F172A] flex items-center justify-center">
                    <GitBranch className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base text-[#0F172A] group-hover:text-sky-900">
                    Nie wiem, jaki test wybrać
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Interaktywne drzewo decyzyjne w 30 sekund — bez zgadywania i bez podpowiedzi asystenta.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("reader")}
                  className="text-left p-5 rounded-2xl border border-slate-200/90 bg-[#F8FAFC] hover:bg-white hover:-translate-y-0.5 hover:shadow-sm transition group space-y-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#0F172A] flex items-center justify-center">
                    <Table2 className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base text-[#0F172A] group-hover:text-emerald-900">
                    Mam tabelę z SPSS i nic nie rozumiem
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Podświetlenie kluczowych komórek, wyjaśnienia na 3 poziomach i gotowy opis APA 7.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("project")}
                  className="text-left p-5 rounded-2xl border border-slate-200/90 bg-[#F8FAFC] hover:bg-white hover:-translate-y-0.5 hover:shadow-sm transition group space-y-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#0F172A] flex items-center justify-center">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base text-[#0F172A] group-hover:text-purple-900">
                    Piszę pracę magisterską i utknąłem/am
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Spokojna mapa postępu pracy, checklisty i szablony raportów APA 7.
                  </p>
                </button>
              </div>
            </div>

            {/* Spokojna Mapa Pracy Magisterskiej + Quick Fix */}
            <div className="grid lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-base text-[#0F172A]">Mapa Twojej pracy</h3>
                    <p className="text-xs text-slate-500">
                      Etap {thesisMapStep}/5: Weryfikacja założeń — kliknij etap, aby zaktualizować status.
                    </p>
                  </div>
                  <MethodBadge kind="rule" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { step: 1, label: "1. Temat i hipotezy", tab: "project" },
                    { step: 2, label: "2. Czyste dane", tab: "recoder" },
                    { step: 3, label: "3. Dobór testu", tab: "selector" },
                    { step: 4, label: "4. Wynik i APA 7", tab: "reader" },
                    { step: 5, label: "5. Obrona", tab: "project" }
                  ].map((item) => {
                    const done = item.step < thesisMapStep;
                    const current = item.step === thesisMapStep;
                    return (
                      <button
                        key={item.step}
                        type="button"
                        onClick={() => {
                          setThesisMapStep(item.step);
                          logAuditDecision("Mapa pracy", `Ustawiono aktywny etap ${item.label}.`, "Reguła");
                        }}
                        className={`p-3 rounded-xl border text-left text-xs font-semibold transition ${
                          done
                            ? "bg-[#DCFCE7]/80 border-emerald-300 text-emerald-950"
                            : current
                            ? "bg-[#EDE9FE]/80 border-purple-300 text-[#0F172A] ring-2 ring-purple-200"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span>Etap {item.step}</span>
                          {done && <Check className="w-3.5 h-3.5 text-emerald-700" />}
                        </div>
                        <p className="leading-snug">{item.label.replace(/^\d\.\s*/, "")}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wyróżniony kafelek pilnej pomocy */}
              <button
                type="button"
                onClick={() => setActiveQuickFix(QUICK_FIX_SCENARIOS[0])}
                className="lg:col-span-4 text-left bg-[#0F172A] text-white rounded-2xl p-5 flex flex-col justify-between gap-4 hover:bg-slate-900 transition shadow-xs"
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/30">
                    <AlertTriangle className="w-3.5 h-3.5" /> Pilna pomoc
                  </span>
                  <h3 className="text-lg font-bold leading-snug">
                    Mam termin oddania jutro!
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    6 najczęstszych sytuacji kryzysowych: brak normalności, p = 0,052, Levene, braki danych i wybór programu.
                  </p>
                </div>
                <span className="text-xs font-semibold text-sky-300 inline-flex items-center gap-1">
                  Otwórz drzewo ratunkowe <ChevronRight className="w-4 h-4" />
                </span>
              </button>
            </div>

            {/* 6 kart pilnej pomocy */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-[#0F172A]">Szybka pomoc kryzysowa</h3>
                <span className="text-[11px] text-slate-500">Kliknij kartę, aby zobaczyć 3 kroki</span>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {QUICK_FIX_SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setActiveQuickFix(sc)}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white text-left transition space-y-1"
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      {sc.tag}
                    </span>
                    <p className="text-xs font-bold text-[#0F172A] leading-snug">{sc.title}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Interaktywny symulator "Co by było gdyby?" */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A]">
                    Symulator „Co by było gdyby?”
                  </h3>
                  <p className="text-xs text-slate-500">
                    Przesuwaj suwaki, aby zobaczyć przybliżoną moc testu, wartość <em>p</em> oraz podgląd APA 7 (symulacja dydaktyczna).
                  </p>
                </div>
                <MethodBadge kind="simplified" />
              </div>

              <div className="grid lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-6 space-y-4 text-xs">
                  <div>
                    <div className="flex justify-between font-semibold text-slate-700 mb-1">
                      <span>Wielkość próby (N)</span>
                      <span className="font-mono text-[#0F172A]">{sandboxN}</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={300}
                      step={2}
                      value={sandboxN}
                      onChange={(e) => setSandboxN(Number(e.target.value))}
                      className="w-full accent-[#0F172A]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between font-semibold text-slate-700 mb-1">
                      <span>Siła efektu (d Cohena)</span>
                      <span className="font-mono text-[#0F172A]">{sandboxEffect.toFixed(2).replace(".", ",")}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1.4}
                      step={0.05}
                      value={sandboxEffect}
                      onChange={(e) => setSandboxEffect(Number(e.target.value))}
                      className="w-full accent-[#0F172A]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between font-semibold text-slate-700 mb-1">
                      <span>Poziom istotności (α)</span>
                      <span className="font-mono text-[#0F172A]">{String(sandboxAlpha).replace(".", ",")}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[0.01, 0.05, 0.1].map((a) => (
                        <button
                          key={a}
                          type="button"
                          onClick={() => setSandboxAlpha(a)}
                          className={`py-1.5 rounded-lg border font-semibold ${
                            sandboxAlpha === a
                              ? "bg-[#0F172A] text-white border-[#0F172A]"
                              : "bg-slate-50 text-slate-700 border-slate-200"
                          }`}
                        >
                          α = {String(a).replace(".", ",")}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-3">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">Przybliżona moc testu</span>
                      <span className="font-mono font-bold text-[#0F172A]">{sandboxMetrics.powerPct}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          sandboxMetrics.powerPct >= 80 ? "bg-emerald-600" : "bg-amber-500"
                        }`}
                        style={{ width: `${sandboxMetrics.powerPct}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                      <span>
                        Szacowane <em>p</em>: <strong>{sandboxMetrics.pFormatted}</strong>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          sandboxMetrics.sig
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {sandboxMetrics.sig ? "Istotne przy α" : "Nieistotne przy α"}
                      </span>
                    </div>
                  </div>

                  <ApaSentenceBox
                    plText={sandboxMetrics.apaPl}
                    enText={sandboxMetrics.apaEn}
                    lang={apaLang}
                    onChangeLang={setApaLang}
                    copyKey="sandbox-apa"
                    copiedId={copiedId}
                    onCopy={copyText}
                  />
                </div>
              </div>
            </div>

            {/* 2. Detektor pułapek badawczych */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-sm text-[#0F172A]">
                  Detektor pułapek badawczych
                </h3>
                <MethodBadge kind="rule" />
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {rigorFlags.map((flag) => {
                  const isOpen = openLimitationId === flag.id;
                  return (
                    <div
                      key={flag.id}
                      className="p-4 rounded-xl border border-amber-200/90 bg-amber-50/50 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-amber-950 inline-flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                          {flag.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => setOpenLimitationId(isOpen ? null : flag.id)}
                          className="text-[11px] font-semibold underline text-amber-900"
                        >
                          {isOpen ? "Ukryj opis" : "Jak to uczciwie opisać w ograniczeniach badania"}
                        </button>
                      </div>
                      <p className="text-slate-700">
                        <strong>Dlaczego recenzent się o to przyczepi:</strong> {flag.reviewerWhy}
                      </p>
                      {isOpen && (
                        <p className="p-2.5 rounded-lg bg-white border border-amber-200 text-slate-800">
                          {flag.honestLimitation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* MODUŁ 1: STATYSTYKA OD PODSTAW */}
        {/* ================================================================ */}
        {activeTab === "basics" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-[#0F172A]">Statystyka od podstaw</h2>
                <p className="text-sm text-slate-600">
                  Krótkie lekcje dla psychologów — ukończono {completedLessons.length} z {COURSE_LESSONS.length} ({progressPct}%).
                </p>
              </div>
              <MethodBadge kind="simplified" />
            </div>

            <StatAnxietySwitcher
              topicKey="p-value-effect"
              level={anxietyLevel}
              onChangeLevel={setAnxietyLevel}
            />

            <div className="grid md:grid-cols-2 gap-4">
              {COURSE_LESSONS.filter(
                (l) =>
                  !searchQuery.trim() ||
                  `${l.title} ${l.category} ${l.simple}`.toLowerCase().includes(searchQuery.toLowerCase())
              ).map((lesson) => {
                const isDone = completedLessons.includes(lesson.id);
                const isFav = favorites.includes(lesson.id);
                return (
                  <article
                    key={lesson.id}
                    className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold text-sky-800 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-md">
                          {lesson.category}
                        </span>
                        <h3 className="font-bold text-base text-[#0F172A] mt-1.5">{lesson.title}</h3>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleFavorite(lesson.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500"
                          aria-label="Ulubione"
                        >
                          <Star className={`w-4 h-4 ${isFav ? "fill-amber-400 text-amber-400" : ""}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleLessonDone(lesson.id)}
                          className={`p-1.5 rounded-lg border text-xs ${
                            isDone
                              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                              : "border-slate-200 text-slate-500 hover:bg-slate-50"
                          }`}
                          aria-label="Oznacz jako ukończoną"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-slate-800 leading-relaxed">{lesson.simple}</p>
                    <div className="text-xs space-y-1.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-slate-700">
                      <p><strong>Przykład z psychologii:</strong> {lesson.example}</p>
                      <p><strong>Kiedy stosować:</strong> {lesson.whenToUse}</p>
                      <p><strong>Ścieżka:</strong> <span className="font-mono">{lesson.spssGuide}</span></p>
                      <p><strong>Jak czytać wynik:</strong> {lesson.readResult}</p>
                    </div>
                    <p className="text-xs text-[#0F172A] italic">
                      Przykładowy opis: {lesson.apaExample}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* MODUŁ 2: DOBIERZ TEST (DETERMINISTYCZNE DRZEWO DECYZYJNE) */}
        {/* ================================================================ */}
        {activeTab === "selector" && (
          <section className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-bold text-[#0F172A]">Dobierz test statystyczny</h2>
                  <p className="text-sm text-slate-600">
                    Deterministyczne drzewo decyzyjne — odpowiedź wynika z reguł, nie z losowego czatu.
                  </p>
                </div>
                <MethodBadge kind="rule" />
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="font-bold text-[#0F172A]">1. Cel analizy</p>
                  {[
                    { id: "compare", label: "Porównanie grup / pomiarów" },
                    { id: "corr", label: "Związek (korelacja)" },
                    { id: "reg", label: "Przewidywanie (regresja)" },
                    { id: "chi", label: "Związek kategorii (χ²)" }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelectorAnswers((s) => ({ ...s, goal: opt.id }));
                        logAuditDecision("Dobór testu", `Cel: ${opt.label}.`, "Algorytm");
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg border font-medium ${
                        selectorAnswers.goal === opt.id
                          ? "bg-[#0F172A] text-white border-[#0F172A]"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="font-bold text-[#0F172A]">2. Liczba grup / predyktorów</p>
                  {[
                    { id: "2", label: "2 grupy / 1 predyktor" },
                    { id: "3plus", label: "3 lub więcej / ≥2 predyktory" }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelectorAnswers((s) => ({ ...s, groups: opt.id }));
                        logAuditDecision("Dobór testu", `Liczba grup/predyktorów: ${opt.label}.`, "Algorytm");
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg border font-medium ${
                        selectorAnswers.groups === opt.id
                          ? "bg-[#0F172A] text-white border-[#0F172A]"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="font-bold text-[#0F172A]">3. Niezależność pomiarów</p>
                  {[
                    { id: "independent", label: "Grupy niezależne" },
                    { id: "paired", label: "Pomiary powtarzane / pary" }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelectorAnswers((s) => ({ ...s, paired: opt.id }));
                        logAuditDecision("Dobór testu", `Układ: ${opt.label}.`, "Algorytm");
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg border font-medium ${
                        selectorAnswers.paired === opt.id
                          ? "bg-[#0F172A] text-white border-[#0F172A]"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="font-bold text-[#0F172A]">4. Założenia parametryczne</p>
                  {[
                    { id: "yes", label: "Spełnione / skala ilościowa" },
                    { id: "no", label: "Naruszona normalność / porządkowa" }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelectorAnswers((s) => ({ ...s, parametric: opt.id }));
                        logAuditDecision("Dobór testu", `Założenia: ${opt.label}.`, "Algorytm");
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg border font-medium ${
                        selectorAnswers.parametric === opt.id
                          ? "bg-[#0F172A] text-white border-[#0F172A]"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {recommendedTest && (
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                        Rekomendacja: {recommendedTest.group}
                      </span>
                      <h3 className="text-xl font-bold text-[#0F172A] mt-1">{recommendedTest.name}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        logAuditDecision("Dobór testu", `Zatwierdzono test: ${recommendedTest.name}.`, "Algorytm");
                        triggerToast(`Zapisano wybór testu: ${recommendedTest.name}`);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800"
                    >
                      Zapisz wybór w dzienniku decyzji
                    </button>
                  </div>

                  {recommendedTest.id === "t-ind" && (
                    <StatAnxietySwitcher
                      topicKey="t-ind"
                      level={anxietyLevel}
                      onChangeLevel={setAnxietyLevel}
                    />
                  )}

                  <div className="grid md:grid-cols-2 gap-3 text-xs text-slate-700">
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1">
                      <p><strong>Co bada:</strong> {recommendedTest.measures}</p>
                      <p><strong>Kiedy stosować:</strong> {recommendedTest.when}</p>
                      <p><strong>Zmienne:</strong> {recommendedTest.variables}</p>
                      <p><strong>Hipotezy:</strong> {recommendedTest.hypotheses}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1">
                      <p><strong>Wymagania:</strong> {recommendedTest.requirements}</p>
                      <p><strong>Ścieżka:</strong> <span className="font-mono">{recommendedTest.spss}</span></p>
                      <p><strong>Kluczowe kolumny:</strong> {recommendedTest.keyCols}</p>
                      <p><strong>Interpretacja:</strong> {recommendedTest.interpret}</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-300 text-xs text-amber-950 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Na czym najłatwiej się wyłożyć</p>
                      <p className="mt-0.5">{recommendedTest.errors}</p>
                    </div>
                  </div>

                  <div className="text-xs text-slate-700 bg-white p-3.5 rounded-xl border border-slate-200">
                    <strong>Przykład zapisu APA 7:</strong> <span className="font-mono">{recommendedTest.apa}</span>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* MODUŁ 3: PRZEWODNIK SPSS / JAMOVI / JASP */}
        {/* ================================================================ */}
        {activeTab === "spss" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-[#0F172A]">Przewodnik krok po kroku</h2>
                <p className="text-sm text-slate-600">
                  Podstawy przygotowania danych oraz instrukcje testów z przełącznikiem SPSS / Jamovi / JASP.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompactCheatSheet((v) => !v)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                  compactCheatSheet
                    ? "bg-[#0F172A] text-white border-[#0F172A]"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {compactCheatSheet ? "Pełny widok przewodnika" : "Otwórz w trybie wąskiej ściągawki"}
              </button>
            </div>

            <div className={compactCheatSheet ? "max-w-md space-y-4" : "space-y-5"}>
              {/* Podstawy pracy z danymi */}
              <div className="grid md:grid-cols-2 gap-4">
                {SPSS_STEPS.map((sec) => (
                  <article
                    key={sec.title}
                    className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2.5 shadow-2xs"
                  >
                    <h3 className="font-bold text-sm text-[#0F172A]">{sec.title}</h3>
                    <p className="text-xs font-mono text-sky-900 bg-sky-50 border border-sky-200/80 px-2.5 py-1.5 rounded-lg">
                      {sec.menu}
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                      {sec.steps.map((st) => (
                        <li key={st}>{st}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>

              {/* Instrukcje testów z przełącznikiem SPSS | Jamovi | JASP */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-[#0F172A]">Instrukcje wykonania testów</h3>
                {TEST_GUIDES_MULTI.map((guide) => {
                  const activeTool = guideToolByTest[guide.id] || preferredProgram || "spss";
                  const toolData = guide.tools[activeTool] || guide.tools.spss;
                  const checkedCount = toolData.clicks.filter(
                    (_, i) => guideChecks[`${guide.id}-${activeTool}-${i}`]
                  ).length;
                  const pct = Math.round((checkedCount / toolData.clicks.length) * 100);

                  return (
                    <article
                      key={guide.id}
                      className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 shadow-2xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h4 className="font-bold text-base text-[#0F172A]">{guide.testName}</h4>
                          <p className="text-xs text-slate-500">{guide.summary}</p>
                        </div>
                        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-semibold shrink-0">
                          {[
                            { id: "spss", label: "SPSS" },
                            { id: "jamovi", label: "Jamovi" },
                            { id: "jasp", label: "JASP" }
                          ].map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() =>
                                setGuideToolByTest((prev) => ({ ...prev, [guide.id]: t.id }))
                              }
                              className={`px-3 py-1.5 rounded-lg transition ${
                                activeTool === t.id
                                  ? "bg-[#0F172A] text-white"
                                  : "text-slate-600 hover:text-slate-900"
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                        <span className="font-semibold text-slate-500 mr-2">Ścieżka w menu:</span>
                        <span className="font-mono font-semibold text-[#0F172A]">{toolData.menu}</span>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <span className="font-semibold">Checklista kliknięć</span>
                          <span>
                            {checkedCount}/{toolData.clicks.length} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="space-y-1.5 pt-1">
                          {toolData.clicks.map((stepText, idx) => {
                            const key = `${guide.id}-${activeTool}-${idx}`;
                            const isChecked = !!guideChecks[key];
                            return (
                              <label
                                key={key}
                                className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 text-xs cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() =>
                                    setGuideChecks((prev) => ({ ...prev, [key]: !prev[key] }))
                                  }
                                  className="mt-0.5 accent-emerald-600 rounded"
                                />
                                <span className={isChecked ? "line-through text-slate-400" : "text-slate-800"}>
                                  {stepText}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-slate-700">
                          Najważniejsze kolumny w tabeli wyników ({activeTool.toUpperCase()}):
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {toolData.columns.map((col) => (
                            <span
                              key={col}
                              className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-950 border border-emerald-200"
                            >
                              {col}
                            </span>
                          ))}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* MODUŁ: INTERAKTYWNY CZYTNIK TABEL SPSS / JAMOVI + INTERPRETATOR */}
        {/* ================================================================ */}
        {activeTab === "reader" && (() => {
          const activeTable =
            SPSS_READER_TABLES.find((t) => t.id === readerTableId) || SPSS_READER_TABLES[0];
          return (
            <section className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5 shadow-2xs">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                        DANE SYMULOWANE (CEL DYDAKTYCZNY)
                      </span>
                      <MethodBadge kind="rule" />
                    </div>
                    <h2 className="text-2xl font-bold text-[#0F172A]">Zrozum tabelę SPSS / Jamovi</h2>
                    <p className="text-sm text-slate-600">
                      Wybierz tabelę, podświetl kluczowe komórki APA 7 i kliknij komórkę, aby zobaczyć wyjaśnienie.
                    </p>
                  </div>

                  <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={highlightKeyCells}
                      onChange={(e) => setHighlightKeyCells(e.target.checked)}
                      className="accent-emerald-600 rounded"
                    />
                    Podświetl kluczowe wartości
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  {SPSS_READER_TABLES.map((tbl) => (
                    <button
                      key={tbl.id}
                      type="button"
                      onClick={() => {
                        setReaderTableId(tbl.id);
                        setSelectedCell(null);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                        activeTable.id === tbl.id
                          ? "bg-[#0F172A] text-white border-[#0F172A]"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-white"
                      }`}
                    >
                      {tbl.testName}
                    </button>
                  ))}
                </div>

                <div className="grid lg:grid-cols-12 gap-5 items-start">
                  <div className="lg:col-span-8 space-y-3">
                    <div className="text-xs text-slate-500">
                      <p className="font-bold text-slate-800">{activeTable.title}</p>
                      <p>{activeTable.subtitle}</p>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-slate-300 bg-white">
                      <table className="w-full text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-300 text-slate-800">
                            {activeTable.columns.map((col) => (
                              <th
                                key={col}
                                className="px-3 py-2.5 text-left font-bold border-r last:border-r-0 border-slate-200 whitespace-nowrap"
                              >
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {activeTable.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="border-b last:border-b-0 border-slate-200">
                              {row.cells.map((cell, cIdx) => {
                                const isKey = cell.highlight;
                                const isSelected = selectedCell?.key === cell.key;
                                const cellClass = highlightKeyCells
                                  ? isKey
                                    ? `bg-[#DCFCE7] text-emerald-950 font-bold cursor-pointer hover:bg-emerald-200/80 ${
                                        isSelected ? "ring-2 ring-inset ring-emerald-700" : ""
                                      }`
                                    : "bg-slate-50/80 text-slate-400"
                                  : isKey
                                  ? "cursor-pointer hover:bg-slate-50 text-slate-900 font-semibold"
                                  : "text-slate-800";

                                return (
                                  <td
                                    key={cIdx}
                                    onClick={() => {
                                      if (isKey) {
                                        setSelectedCell(cell);
                                        logAuditDecision(
                                          "Czytnik tabel",
                                          `Sprawdzono komórkę ${cell.title} (${activeTable.testName}).`,
                                          "Wyjaśnienie"
                                        );
                                      }
                                    }}
                                    className={`px-3 py-3 border-r last:border-r-0 border-slate-200 font-mono whitespace-nowrap transition ${cellClass}`}
                                  >
                                    {cell.val}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <ApaSentenceBox
                      plText={activeTable.apa.pl}
                      enText={activeTable.apa.en}
                      lang={apaLang}
                      onChangeLang={setApaLang}
                      copyKey={`reader-${activeTable.id}`}
                      copiedId={copiedId}
                      onCopy={copyText}
                    />
                  </div>

                  {/* Panel boczny wyjaśnień na 3 poziomach */}
                  <aside className="lg:col-span-4 bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#0F172A]">Wyjaśnienie komórki</h3>
                      <MethodBadge kind="simplified" />
                    </div>
                    <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-xl border border-slate-200 text-[11px] font-semibold">
                      {[
                        { id: "simple", label: "Prosty język" },
                        { id: "student", label: "Student" },
                        { id: "academic", label: "Akademicki" }
                      ].map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setExplainLevel(lvl.id)}
                          className={`py-1.5 rounded-lg transition ${
                            explainLevel === lvl.id
                              ? "bg-[#0F172A] text-white"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>

                    {selectedCell ? (
                      <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2 text-xs">
                        <p className="font-bold text-emerald-900">{selectedCell.title}</p>
                        <p className="text-slate-700 leading-relaxed">
                          {selectedCell.levels?.[explainLevel] || selectedCell.levels?.student}
                        </p>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-xl bg-white border border-dashed border-slate-300 text-xs text-slate-500">
                        Kliknij dowolną podświetloną komórkę w tabeli (np. <em>t</em>, <em>df</em>, <em>p</em> lub wielkość efektu), aby zobaczyć jej wyjaśnienie.
                      </div>
                    )}
                  </aside>
                </div>
              </div>

              {/* Szybki parser wklejonego tekstu SPSS */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-[#0F172A]">Szybki parser wklejonego wyniku</h3>
                    <p className="text-xs text-slate-500">
                      Wklej fragment tabeli lub outputu, aby rozpoznać test i sprawdzić istotność.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={simpleExplain}
                      onChange={(e) => setSimpleExplain(e.target.checked)}
                      className="accent-[#0F172A] rounded"
                    />
                    Wyjaśnij mi ten wynik
                  </label>
                </div>
                <textarea
                  rows={3}
                  value={spssPaste}
                  onChange={(e) => setSpssPaste(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-xs"
                />
                <div className="grid sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-slate-500">Rozpoznana analiza</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">{parsedSpss.detected}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-slate-500">Wartość p</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">{parsedSpss.pDisplay}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-slate-500">Decyzja wobec H0</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">{parsedSpss.h0Decision}</p>
                  </div>
                </div>
                {simpleExplain && (
                  <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    {parsedSpss.apaDraft}
                  </p>
                )}
              </div>
            </section>
          );
        })()}

        {/* ================================================================ */}
        {/* MODUŁ: BRUDNE DANE, RODO SHIELD (LOCAL-FIRST) I KREATOR SYNTAX */}
        {/* ================================================================ */}
        {activeTab === "recoder" && (
          <section className="space-y-6">
            {/* RODO Shield + podgląd CSV */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-2xs">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                    Przetwarzanie lokalne w przeglądarce – dane uczestników nie trafiają na serwer
                  </div>
                  <h2 className="text-2xl font-bold text-[#0F172A]">Brudne dane i ochrona prywatności</h2>
                  <p className="text-sm text-slate-600">
                    Podgląd pliku CSV z automatycznym maskowaniem kolumn osobowych (Imię, Nazwisko, E-mail, PESEL) przed dalszą analizą.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer inline-flex items-center gap-1.5 hover:bg-white">
                    <Upload className="w-3.5 h-3.5" /> Wgraj plik (lokalnie)
                    <input type="file" accept=".csv,.txt" onChange={handleCsvUpload} className="hidden" />
                  </label>
                  <button
                    type="button"
                    onClick={() => setRodoShieldEnabled((v) => !v)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                      rodoShieldEnabled
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    Maskowanie danych: {rodoShieldEnabled ? "WŁĄCZONE" : "WYŁĄCZONE"}
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200">
                      {csvPreview.headers.map((h) => {
                        const sensitive = isSensitiveColumn(h);
                        return (
                          <th
                            key={h}
                            className={`px-3 py-2 text-left font-bold border-r last:border-r-0 border-slate-200 ${
                              rodoShieldEnabled && sensitive ? "bg-amber-100/80 text-amber-950" : "text-slate-800"
                            }`}
                          >
                            {h}
                            {rodoShieldEnabled && sensitive && (
                              <span className="ml-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-200/80">
                                UKRYTO
                              </span>
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {csvPreview.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="border-b last:border-b-0 border-slate-200">
                        {csvPreview.headers.map((h, cIdx) => {
                          const masked = rodoShieldEnabled && isSensitiveColumn(h);
                          return (
                            <td key={cIdx} className="px-3 py-2 font-mono border-r last:border-r-0 border-slate-200">
                              {masked ? "••••••" : row[cIdx] ?? ""}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-slate-500">Plik podglądu: {csvPreview.fileName}</p>
            </div>

            {/* Kreator Kodowania i Odwracania Itemów */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xl font-bold text-[#0F172A]">Kreator Kodowania i Odwracania Pytań</h3>
                  <p className="text-xs text-slate-500">
                    Generuje składnię SPSS (RECODE ... INTO ... oraz COMPUTE) i podpowiada odpowiednik w Jamovi.
                  </p>
                </div>
                <MethodBadge kind="rule" />
              </div>

              <div className="grid sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Nazwa skali</label>
                  <input
                    value={scaleName}
                    onChange={(e) => setScaleName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Min punktów</label>
                  <input
                    type="number"
                    value={scaleMin}
                    onChange={(e) => setScaleMin(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Max punktów</label>
                  <input
                    type="number"
                    value={scaleMax}
                    onChange={(e) => setScaleMax(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Liczba pytań (1–40)</label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={itemCount}
                    onChange={(e) => setItemCount(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-xs font-semibold text-slate-700">Kliknij pytania odwrócone:</span>
                  <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setScoreMode("mean")}
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        scoreMode === "mean" ? "bg-[#0F172A] text-white" : "text-slate-600"
                      }`}
                    >
                      Średnia
                    </button>
                    <button
                      type="button"
                      onClick={() => setScoreMode("sum")}
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        scoreMode === "sum" ? "bg-[#0F172A] text-white" : "text-slate-600"
                      }`}
                    >
                      Suma
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: spssSyntaxResult.count }, (_, i) => i + 1).map((num) => {
                    const active = reversedItems.includes(num);
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => toggleReversedItem(num)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold border transition ${
                          active
                            ? "bg-[#0F172A] text-white border-[#0F172A]"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-white"
                        }`}
                      >
                        Q{num}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">Wygenerowany kod SPSS</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowJamoviGuide((v) => !v)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold hover:bg-white"
                    >
                      {showJamoviGuide ? "Ukryj instrukcję Jamovi" : "Pokaż instrukcję Jamovi"}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(spssSyntaxResult.code, "spss-syntax")}
                      className="px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      {copiedId === "spss-syntax" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === "spss-syntax" ? "Skopiowano" : "Kopiuj kod"}
                    </button>
                  </div>
                </div>
                <pre className="p-4 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                  {spssSyntaxResult.code}
                </pre>
                <p className="text-xs text-slate-600">
                  <strong>Jak wkleić to do SPSS:</strong> Plik → Nowy → Składnia → wklej kod → zaznacz linie → Uruchom (strzałka / Ctrl+R).
                </p>
                {showJamoviGuide && (
                  <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-950">
                    <strong>Jamovi:</strong> Dane → Obliczone zmienne (Computed Variable) dla odwrócenia (np. {scaleMin + scaleMax} - Q2) lub Analizy → Skala / Obliczenia dla wyniku łącznego.
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* MODUŁ 7: KALKULATORY STATYSTYCZNE */}
        {/* ================================================================ */}
        {activeTab === "calculators" && (
          <section className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-2xl font-bold text-[#0F172A]">Kalkulatory statystyczne</h2>
                <p className="text-sm text-slate-600">
                  Szybkie przeliczenia opisowe, korelacja, przedział ufności oraz szacunek liczebności próby.
                </p>
              </div>
              <MethodBadge kind="rule" />
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: "desc", label: "Średnia, SD i wariancja" },
                { id: "corr", label: "Korelacja r" },
                { id: "ci", label: "Przedział ufności 95%" },
                { id: "sample", label: "Liczebność próby (N)" }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCalcTab(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                    calcTab === t.id
                      ? "bg-[#0F172A] text-white border-[#0F172A]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {calcTab === "desc" && (
              <div className="space-y-4">
                <input
                  value={rawNumbers}
                  onChange={(e) => setRawNumbers(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm"
                  placeholder="Wpisz liczby oddzielone przecinkiem"
                />
                {calcStats && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="text-xs text-slate-500">Średnia (M)</p>
                      <p className="font-bold text-lg">{calcStats.mean.toFixed(2).replace(".", ",")}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="text-xs text-slate-500">SD (n−1)</p>
                      <p className="font-bold text-lg">{calcStats.sd.toFixed(2).replace(".", ",")}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="text-xs text-slate-500">Mediana</p>
                      <p className="font-bold text-lg">{calcStats.median.toFixed(2).replace(".", ",")}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="text-xs text-slate-500">Wariancja</p>
                      <p className="font-bold text-lg">{calcStats.variance.toFixed(2).replace(".", ",")}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {calcTab === "corr" && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    value={corrX}
                    onChange={(e) => setCorrX(e.target.value)}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm"
                    placeholder="Zmienna X"
                  />
                  <input
                    value={corrY}
                    onChange={(e) => setCorrY(e.target.value)}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm"
                    placeholder="Zmienna Y"
                  />
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                  {calcCorr !== null ? (
                    <p>
                      Współczynnik korelacji <em>r</em> ={" "}
                      <strong>{calcCorr.toFixed(3).replace(".", ",")}</strong>
                    </p>
                  ) : (
                    <p className="text-slate-500">Podaj równoliczne serie X i Y (min. 2 pary).</p>
                  )}
                </div>
              </div>
            )}

            {calcTab === "ci" && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-3 text-sm">
                  <input value={ciMean} onChange={(e) => setCiMean(e.target.value)} placeholder="Średnia M" className="p-3 rounded-xl border border-slate-200" />
                  <input value={ciSd} onChange={(e) => setCiSd(e.target.value)} placeholder="SD" className="p-3 rounded-xl border border-slate-200" />
                  <input value={ciN} onChange={(e) => setCiN(e.target.value)} placeholder="N" className="p-3 rounded-xl border border-slate-200" />
                </div>
                {ciResult && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                    95% CI: [{ciResult.lower.toFixed(2).replace(".", ",")}; {ciResult.upper.toFixed(2).replace(".", ",")}] (SE = {ciResult.se.toFixed(2).replace(".", ",")})
                  </div>
                )}
              </div>
            )}

            {calcTab === "sample" && (
              <div className="space-y-4 max-w-md">
                <label className="block text-xs font-semibold text-slate-600">
                  Spodziewany efekt d Cohena (dla testu t, α = 0,05, moc ≈ 0,80)
                </label>
                <input
                  value={sampleEffect}
                  onChange={(e) => setSampleEffect(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm"
                />
                {sampleSizeEstimate && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                    Orientacyjnie: <strong>{sampleSizeEstimate.perGroup}</strong> osób / grupę (łącznie ok.{" "}
                    <strong>{sampleSizeEstimate.total}</strong>).
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* ================================================================ */}
        {/* MODUŁ 8: SŁOWNIK POJĘĆ STATYSTYCZNYCH */}
        {/* ================================================================ */}
        {activeTab === "glossary" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-2xl font-bold text-[#0F172A]">Słownik pojęć statystycznych</h2>
                <p className="text-sm text-slate-600">
                  Definicje naukowe, proste wyjaśnienia i przykłady z psychologii.
                </p>
              </div>
              <MethodBadge kind="simplified" />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {GLOSSARY_TERMS.filter(
                (g) =>
                  !searchQuery.trim() ||
                  `${g.term} ${g.simple} ${g.sci}`.toLowerCase().includes(searchQuery.toLowerCase())
              ).map((entry) => {
                const isFav = favorites.includes(entry.term);
                return (
                  <article key={entry.term} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-base text-[#0F172A]">{entry.term}</h3>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(entry.term)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500"
                        aria-label="Zapisz hasło"
                      >
                        <Star className={`w-4 h-4 ${isFav ? "fill-amber-400 text-amber-400" : ""}`} />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500">{entry.sci}</p>
                    <p className="text-sm text-slate-800">{entry.simple}</p>
                    <p className="text-xs bg-slate-50 p-3 rounded-xl border border-slate-200/80 text-slate-700">
                      <strong>Przykład:</strong> {entry.example}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {entry.related.map((rel) => (
                        <span
                          key={rel}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                        >
                          {rel}
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* MODUŁ 9: NAUKA I QUIZY */}
        {/* ================================================================ */}
        {activeTab === "quizzes" && (
          <section className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5 max-w-3xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1E3A8A]">Moduł 9: Nauka i quizy</h2>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
                Wynik: {quizScore} / {answeredCount}
              </span>
            </div>
            {(() => {
              const q = QUIZ_QUESTIONS[quizIndex];
              return (
                <div className="space-y-4">
                  <p className="text-xs text-slate-500">
                    Pytanie {quizIndex + 1} z {QUIZ_QUESTIONS.length}
                  </p>
                  <h3 className="font-semibold text-base text-slate-900">{q.q}</h3>
                  <div className="space-y-2">
                    {q.options.map((opt, idx) => {
                      const isPicked = selectedOption === idx;
                      const isCorrect = q.correct === idx;
                      let style = "border-slate-200 hover:bg-slate-50";
                      if (selectedOption !== null) {
                        if (isCorrect) style = "border-emerald-500 bg-emerald-50 text-emerald-950";
                        else if (isPicked) style = "border-rose-400 bg-rose-50 text-rose-950";
                      }
                      return (
                        <button
                          key={opt}
                          disabled={selectedOption !== null}
                          onClick={() => {
                            setSelectedOption(idx);
                            setAnsweredCount((c) => c + 1);
                            if (idx === q.correct) setQuizScore((s) => s + 1);
                          }}
                          className={`w-full text-left p-3.5 rounded-xl border text-sm font-medium transition ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {selectedOption !== null && (
                    <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-sm text-slate-800 space-y-3">
                      <p><strong>Wyjaśnienie:</strong> {q.explanation}</p>
                      <button
                        onClick={() => {
                          setSelectedOption(null);
                          setQuizIndex((i) => (i + 1) % QUIZ_QUESTIONS.length);
                        }}
                        className="px-4 py-2 rounded-xl bg-[#1E3A8A] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        Następne pytanie <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
          </section>
        )}

        {/* ================================================================ */}
        {/* MODUŁ 10: BAZA PRZYKŁADÓW PSYCHOLOGICZNYCH */}
        {/* ================================================================ */}
        {activeTab === "examples" && (
          <section className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold text-[#1E3A8A]">Moduł 10: Baza przykładów psychologicznych</h2>
              <p className="text-sm text-slate-600">
                Wszystkie poniższe dane i przykładowe wyniki są wyraźnie oznaczone jako symulowane.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {SIMULATED_EXAMPLES.map((ex) => (
                <article key={ex.area} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1E3A8A]">{ex.area}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                      {ex.simulatedBadge}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">{ex.topic}</h3>
                  <p className="text-xs text-slate-600"><strong>Pytanie:</strong> {ex.rq}</p>
                  <p className="text-xs text-slate-600"><strong>Hipoteza:</strong> {ex.hyp}</p>
                  <p className="text-xs text-slate-600"><strong>Zmienne:</strong> {ex.vars}</p>
                  <p className="text-xs text-slate-600"><strong>Test:</strong> {ex.test}</p>
                  <p className="text-xs font-mono bg-slate-50 p-2 rounded-lg text-slate-800">{ex.sampleData}</p>
                  <p className="text-xs text-[#1E3A8A] italic">APA 7: {ex.apa}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* SYSTEM PROWADZENIA: MOJA PRACA MAGISTERSKA */}
        {/* ================================================================ */}
        {activeTab === "project" && (
          <section className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A]">Szybki parser wklejonego wyniku</h3>
                  <p className="text-xs text-slate-500">
                    Wklej fragment tabeli lub wydruku, aby rozpoznać test i sprawdzić istotność.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={simpleExplain}
                    onChange={(e) => setSimpleExplain(e.target.checked)}
                    className="accent-[#0F172A] rounded"
                  />
                  Wyjaśnij mi ten wynik
                </label>
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() =>
                    setProject((p) => ({
                      ...p,
                      checklist: p.checklist.map((c) => ({ ...c, done: false }))
                    }))
                  }
                  className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset checklisty
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Temat pracy</label>
                  <input
                    value={project.title}
                    onChange={(e) => setProject({ ...project, title: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Planowana liczba uczestników</label>
                  <input
                    value={project.participants}
                    onChange={(e) => setProject({ ...project, participants: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Cel badania</label>
                  <textarea
                    rows={2}
                    value={project.goal}
                    onChange={(e) => setProject({ ...project, goal: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Hipotezy</label>
                  <textarea
                    rows={2}
                    value={project.hypotheses}
                    onChange={(e) => setProject({ ...project, hypotheses: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Zaplanowane analizy</label>
                  <input
                    value={project.plannedAnalyses}
                    onChange={(e) => setProject({ ...project, plannedAnalyses: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Notatki dla promotora</label>
                  <input
                    value={project.notes}
                    onChange={(e) => setProject({ ...project, notes: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">Checklista postępu</h3>
                {project.checklist.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() =>
                        setProject((p) => ({
                          ...p,
                          checklist: p.checklist.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c))
                        }))
                      }
                      className="rounded accent-emerald-600"
                    />
                    <span className={item.done ? "line-through text-slate-500" : "text-slate-800"}>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A]">Szablon opisu APA 7</h3>
                  <p className="text-xs text-slate-500">Uzupełnij własnymi wartościami z programu statystycznego.</p>
                </div>
                <MethodBadge kind="rule" />
              </div>
              <div className="grid sm:grid-cols-3 gap-3 text-xs">
                <input value={apaValues.varA} onChange={(e) => setApaValues({ ...apaValues, varA: e.target.value })} placeholder="Zmienna A" className="p-2.5 border rounded-xl" />
                <input value={apaValues.varB} onChange={(e) => setApaValues({ ...apaValues, varB: e.target.value })} placeholder="Zmienna B" className="p-2.5 border rounded-xl" />
                <input value={apaValues.stat} onChange={(e) => setApaValues({ ...apaValues, stat: e.target.value })} placeholder="Statystyka (np. r = -0,42)" className="p-2.5 border rounded-xl" />
              </div>
              <ApaSentenceBox
                plText={generatedApaSentence.pl}
                enText={generatedApaSentence.en}
                lang={apaLang}
                onChangeLang={setApaLang}
                copyKey="project-apa"
                copiedId={copiedId}
                onCopy={copyText}
              />
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* INTELIGENTNY ASYSTENT AI */}
        {/* ================================================================ */}
        {activeTab === "ai" && (
          <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col h-[70vh]">
            <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
              <div>
                <h2 className="font-bold text-[#1E3A8A]">Asystent AI — Metodologia i SPSS</h2>
                <p className="text-xs text-slate-500">Poziom: {userLevel} • Nie zastępuje konsultacji z promotorem</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Mam dwie grupy badawcze. Co zrobić?",
                  "Co oznacza p = 0,032?",
                  "Różnica Pearson vs Spearman"
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => handleSendChat(q)}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-[#1E3A8A]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatHistory.map((m, idx) => (
                <div
                  key={idx}
                  className={`max-w-2xl p-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "ml-auto bg-[#1E3A8A] text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {m.content}
                </div>
              ))}
              {aiLoading && (
                <div className="text-xs text-slate-500 italic px-2">Asystent analizuje pytanie...</div>
              )}
            </div>

            <div className="p-3 border-t border-slate-200 flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
                placeholder="Zadaj pytanie o test, SPSS lub opis APA 7..."
                className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
              />
              <button
                onClick={() => handleSendChat()}
                disabled={aiLoading}
                className="px-4 py-2.5 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-[#1E40AF] disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" /> Wyślij
              </button>
            </div>
          </section>
        )}

        {/* Modal / panel pilnej pomocy */}
        {activeQuickFix && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 space-y-4 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                    Pilna pomoc • {activeQuickFix.tag}
                  </span>
                  <h3 className="text-lg font-bold text-[#0F172A] mt-1.5">{activeQuickFix.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveQuickFix(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                  aria-label="Zamknij"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-3 text-sm">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs font-bold text-[#0F172A] mb-1">1) Bez paniki – co to oznacza</p>
                  <p className="text-slate-700">{activeQuickFix.noPanic}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200">
                  <p className="text-xs font-bold text-[#0F172A] mb-1">2) Co dokładnie kliknąć/zrobić teraz</p>
                  <p className="text-slate-700">{activeQuickFix.actionNow}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <p className="text-xs font-bold text-[#0F172A]">3) Gotowe zdanie do wklejenia do pracy magisterskiej</p>
                  <p className="text-slate-800 italic">{activeQuickFix.thesisSentence}</p>
                  <button
                    type="button"
                    onClick={() => copyText(activeQuickFix.thesisSentence, "qf-sentence")}
                    className="px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    {copiedId === "qf-sentence" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === "qf-sentence" ? "Skopiowano" : "Kopiuj zdanie"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}