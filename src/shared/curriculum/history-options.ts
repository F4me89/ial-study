import type { OptionDef } from "./types";

// Generated from the Pearson Edexcel IAL History specification, Issue 6 (July 2021).
// Key topics follow the specification. Each bullet becomes a subtopic; its content items are
// listed as short points. Regenerate rather than hand-edit (see scripts in the project notes).

const spec = "Checked against the Pearson Edexcel IAL History specification, Issue 6 (July 2021).";

export const HISTORY_OPTIONS: Record<string, OptionDef[]> = {
  WHI01: [
    {
      code: "1A",
      title: "France in Revolution, 1774–99",
      verification: "spec-verified",
      note: spec,
      topics: [
        {
          code: "1A.1",
          title: "The origins and onset of revolution, 1774–89",
          subtopics: [
            {
              code: "1A.1.1",
              title: "The ancien régime and its challenges in 1774",
              points: [
                "Absolutism and court faction.",
                "The parlements.",
                "The three Estates.",
                "Rights of nobles and church privilege.",
                "The impact of the Enlightenment and the spread of new ideas.",
              ],
            },
            {
              code: "1A.1.2",
              title: "Problems facing France in the 1780s",
              points: [
                "Rural poverty and urban food prices.",
                "Taxation and crown debt.",
                "Corruption at court.",
                "Impact of the American Revolution.",
              ],
            },
            {
              code: "1A.1.3",
              title: "The failings of Louis XVI and his ministers",
              points: [
                "Louis’ character.",
                "Financial reforms of Turgot, Necker and Calonne.",
                "Attitudes to Marie Antoinette.",
                "Opposition in the Paris Parlement.",
                "The Assembly of Notables and the revolt of the aristocracy.",
              ],
            },
            {
              code: "1A.1.4",
              title: "The onset of revolution 1789",
              points: [
                "Summoning and breakdown of the Estates-General.",
                "Declaration of the National Assembly.",
                "Significance of the Tennis Court Oath.",
                "Revolt in Paris and the significance of the storming of the Bastille.",
              ],
            },
          ],
        },
        {
          code: "1A.2",
          title: "Revolution and the failure of constitutional monarchy, 1789–93",
          subtopics: [
            {
              code: "1A.2.1",
              title: "Attempts to create a constitution, 1789–91",
              points: [
                "The Great Fear and the abolition of feudalism.",
                "The Declaration of the Rights of Man.",
                "The October Days and the impact of the march on Versailles.",
                "The reforms of the National Assembly.",
              ],
            },
            {
              code: "1A.2.2",
              title: "The political environment, 1789–93",
              points: [
                "Key political groups.",
                "The role of individuals, including Mirabeau, Brissot, Robespierre and Danton.",
                "Popular protest and the sans-culottes.",
                "Royalist support.",
                "Revolutionary culture.",
              ],
            },
            {
              code: "1A.2.3",
              title: "Breakdown of relations with the king, 1791–92",
              points: [
                "Flight to Varennes and counter-revolutionary activity.",
                "Divisions in the Legislative Assembly.",
                "The emergence of Republicanism.",
                "The impact of war with Austria and Prussia.",
              ],
            },
            {
              code: "1A.2.4",
              title: "The revolution radicalised, 1792–93",
              points: [
                "The invasion of the Tuileries.",
                "The impact of the state of national emergency.",
                "The journée of 10 August.",
                "Revolutionary government and the September massacres.",
                "The creation of the National Convention.",
                "The trial and execution of the king.",
              ],
            },
          ],
        },
        {
          code: "1A.3",
          title: "The National Convention, the Jacobins and The Terror, 1793–94",
          subtopics: [
            {
              code: "1A.3.1",
              title: "Preconditions for ‘terror’",
              points: [
                "The significance of external threat.",
                "The impact of the Vendée revolt.",
                "Economic pressures.",
                "Political pressures, including the Girondin purge, Federalist revolt and Marat’s death.",
                "The power of the sans-culottes and the Paris Commune.",
              ],
            },
            {
              code: "1A.3.2",
              title: "Organising The Terror",
              points: [
                "The Committee of General Security.",
                "The Revolutionary Tribunal.",
                "The Committee of Public Safety.",
                "Representatives on mission.",
                "Watch Committees.",
                "The Laws of 19 March, Suspects and Frimaire.",
              ],
            },
            {
              code: "1A.3.3",
              title: "The Great Terror 1794",
              points: [
                "The purge of the Hébertists and Indulgents.",
                "Religious radicalism.",
                "The legislation of terror and centralisation.",
                "The extent and nature of the Terror in Paris and the regions.",
                "The role of Robespierre and St-Just.",
              ],
            },
            {
              code: "1A.3.4",
              title: "The coup of Thermidor",
              points: [
                "Growing economic and political fear.",
                "Robespierre under pressure.",
                "The arrest and execution of Robespierre and his supporters.",
                "Thermidorean government.",
              ],
            },
          ],
        },
        {
          code: "1A.4",
          title: "From the Directory to Brumaire, 1795–99",
          subtopics: [
            {
              code: "1A.4.1",
              title: "Problems facing the Directory",
              points: [
                "Political violence, including the White Terror.",
                "Political divisions.",
                "Economic and financial pressures.",
                "Popular protest.",
              ],
            },
            {
              code: "1A.4.2",
              title: "The work of the Directory",
              points: [
                "The 1795 constitution.",
                "Economic and financial reforms.",
                "Martial law.",
                "Attempts to control factionalism.",
                "Directorial terror.",
                "The extent of popularity and success.",
              ],
            },
            {
              code: "1A.4.3",
              title: "Dealing with internal and external threats",
              points: [
                "The Verona Declaration and the émigrés.",
                "Parisian unrest.",
                "Revolt in the provinces and reaction to conscription.",
                "The significance of war for the domestic situation, 1795–99.",
              ],
            },
            {
              code: "1A.4.4",
              title: "The coup de Brumaire 1799",
              points: [
                "The Directory under threat.",
                "The role of Sieyès.",
                "The significance of the return of Bonaparte.",
                "The coup of November and establishment of the Consulship.",
              ],
            },
          ],
        },
      ],
    },
    {
      code: "1B",
      title: "Russia in Revolution, 1881–1917",
      verification: "spec-verified",
      note: spec,
      topics: [
        {
          code: "1B.1",
          title: "Political reaction and economic change – Alexander III and Nicholas II, 1881–1903",
          subtopics: [
            {
              code: "1B.1.1",
              title: "The nature of autocratic rule",
              points: [
                "The Tsarist principles of autocracy, nationality and orthodoxy.",
                "The differing personalities of Alexander and Nicholas and the influence of Pobedonostev on both.",
              ],
            },
            {
              code: "1B.1.2",
              title: "Reaction",
              points: [
                "The reasons for the reversal of the ‘liberal’ trends under Alexander II, including the institution of Land Captains and their effect and press censorship.",
                "The oppression of nationalities.",
                "Anti-Semitism.",
                "The role of the Okhrana.",
              ],
            },
            {
              code: "1B.1.3",
              title: "Economic change",
              points: [
                "The significance of Sergei Witte in promoting economic development 1891–1903.",
                "The growth of railways and their impact.",
                "The significance of foreign investment.",
                "The weakness of a commercial middle class.",
                "Urbanisation and its impact.",
              ],
            },
            {
              code: "1B.1.4",
              title: "Opposition to Tsarism",
              points: [
                "Unrest among peasants and workers.",
                "The nature of the middle class and its opposition, including the founding of Social Democrats 1898.",
                "The Socialist Revolutionaries 1901 and the ‘Liberation’ 1902.",
                "Reasons for the lack of success of opposition groups.",
              ],
            },
          ],
        },
        {
          code: "1B.2",
          title: "The First Revolution and its impact, 1903–14",
          subtopics: [
            {
              code: "1B.2.1",
              title: "The causes and impact of the 1905 Revolution",
              points: [
                "The impact of the Russo-Japanese war.",
                "Bloody Sunday.",
                "The spread of revolutionary activity among peasants, workers and national minorities.",
                "The St. Petersburg Soviet.",
              ],
            },
            {
              code: "1B.2.2",
              title: "Nicholas II’s response",
              points: [
                "The failure of the August Manifesto.",
                "The October Manifesto and the response of opposition groups.",
                "The crushing of the Moscow Uprising.",
                "The extent of the recovery of Tsarist power.",
              ],
            },
            {
              code: "1B.2.3",
              title: "Change and continuity in government",
              points: [
                "The Fundamental Law.",
                "The radicalism of the first two Dumas.",
                "Nicholas II’s relations with the dumas, 1906–14.",
                "The nature of Tsarist government and royal power in 1914.",
              ],
            },
            {
              code: "1B.2.4",
              title: "Repression and reform, 1906–14",
              points: [
                "The importance of Stolypin’s repression and the restoration of stability.",
                "Actions against revolutionary parties.",
                "Reform of agricultural landholdings and emigration to Siberia.",
                "The significance of the Lena goldfields massacre 1912.",
              ],
            },
          ],
        },
        {
          code: "1B.3",
          title: "The end of Romanov rule, 1914–17",
          subtopics: [
            {
              code: "1B.3.1",
              title: "The economic impact of the First World War",
              points: [
                "The significance of inflation and supplies for the cities.",
                "The consequences for the civilian population of the priority given to the army.",
              ],
            },
            {
              code: "1B.3.2",
              title: "The political impact of the First World War",
              points: [
                "The political impact of the First World War, including the prestige of the Tsar and the morale of the army.",
                "The role of the Empress and significance of Rasputin.",
                "Growing frustration and opposition in the Duma, including the formation of the Progressive Bloc.",
                "The significance of Zemgor.",
              ],
            },
            {
              code: "1B.3.3",
              title: "The February Revolution",
              points: [
                "Growth of unrest in towns and countryside.",
                "International Women’s Day and the Petrograd general strike.",
                "The creation of the Provisional Committee and the Petrograd Soviet.",
                "The abdication of Nicholas II.",
              ],
            },
            {
              code: "1B.3.4",
              title: "The nature of dual power",
              points: [
                "The political complexion of the Provisional government.",
                "The extent of its power and support.",
                "The aims and membership of the Petrograd Soviet.",
                "Early political reforms.",
              ],
            },
          ],
        },
        {
          code: "1B.4",
          title: "The Bolshevik seizure of power October 1917",
          subtopics: [
            {
              code: "1B.4.1",
              title: "Opposition to the Provisional government",
              points: [
                "The significance of conflicting attitudes on the continuation of the war.",
                "The importance of Lenin’s return to Russia and the April Theses.",
                "The Milyukov crisis and its impact.",
                "The significance of the June Offensive and the July Days.",
              ],
            },
            {
              code: "1B.4.2",
              title: "The second Provisional government, July–October",
              points: [
                "The role of Kerensky as Prime Minister.",
                "The membership of the new government.",
                "Problems in industry and agriculture.",
                "The Kornilov affair and its impact on the government and the Bolsheviks.",
              ],
            },
            {
              code: "1B.4.3",
              title: "The October Revolution",
              points: [
                "Lenin’s influence on the Central Committee.",
                "The significance of Trotsky and the Military Revolutionary Committee.",
                "The significance of the seizure of power in Petrograd and Moscow and the formation of the Bolshevik government.",
              ],
            },
            {
              code: "1B.4.4",
              title: "Holding power by a thread",
              points: [
                "The implications of Constituent Assembly elections.",
                "The significance of the Decrees on Land, Peace and Workers Control.",
                "The importance of the Armistice December 1917.",
                "The significance of the setting up of the Cheka, 1917.",
              ],
            },
          ],
        },
      ],
    },
    {
      code: "1C",
      title: "Germany, 1918–45",
      verification: "spec-verified",
      note: spec,
      topics: [
        {
          code: "1C.1",
          title: "The democratic experiment 1918–29",
          subtopics: [
            {
              code: "1C.1.1",
              title: "The collapse of the Second Reich and the creation of the Weimar Republic 1918–19",
              points: [
                "The reasons for and the impact of the transformation of Germany brought about by the revolutions from above and below in 1918.",
                "The significance of the Weimar constitution 1919.",
                "The nature and roles of the various political parties that contested for power under the Weimar constitution.",
              ],
            },
            {
              code: "1C.1.2",
              title: "Crises and Survival 1919–24",
              points: [
                "The nature and impact of the treaty of Versailles.",
                "The reasons for, and the impact of, the challenges from the extreme left and the extreme right in Germany in these years.",
                "The reasons for, and the impact of, hyper-inflation in 1922–23.",
                "The reasons for the survival of the new constitutional arrangements.",
              ],
            },
            {
              code: "1C.1.3",
              title: "The ‘Golden Years’ 1924–29",
              points: [
                "The significance of Gustav Stresemann and Paul von Hindenburg.",
                "The reasons for the prosperity of this period.",
                "The significant social developments, including those affecting women and education.",
                "The extent of underlying political and social tensions and the economic weaknesses threatening Weimar prosperity, including the depression in agriculture.",
              ],
            },
            {
              code: "1C.1.4",
              title: "Weimar culture",
              points: [
                "The significance of expressionism in art and the innovative achievements in film and theatre.",
                "The significance of the Bauhaus.",
              ],
            },
          ],
        },
        {
          code: "1C.2",
          title: "The rise of the Nazis, 1919–33",
          subtopics: [
            {
              code: "1C.2.1",
              title: "The origins of the NSDAP to 1923",
              points: [
                "Reasons for the origins and growth to 1921, including the 25-point programme.",
                "The role and ideas of Adolf Hitler.",
                "The significance of Ernst Röhm and the foundation of the SA.",
                "The significance of the Munich Putsch.",
              ],
            },
            {
              code: "1C.2.2",
              title: "Failure and survival 1924–28",
              points: [
                "The significance of Hitler’s trial and imprisonment and the writing of Mein Kampf.",
                "The significance of the conference in Bamberg in 1926 and the roles of Gregor Strasser and Joseph Goebbels.",
                "The development of national party organisation, including the SA, and the Reichstag election of 1928.",
              ],
            },
            {
              code: "1C.2.3",
              title: "Nazi breakthrough and Weimar collapse 1929–32",
              points: [
                "The significance of economic developments, including the withdrawal of US funds, growing unemployment and resulting social dislocation.",
                "The importance of the campaign against the Young Plan 1929 and the growing party membership, including the role of propaganda and intimidation.",
                "The reasons for, and impact of, Nazi success in elections 1930–32, including the significance of growing support for the Communists.",
              ],
            },
            {
              code: "1C.2.4",
              title: "Coming to power November 1932–March 1933",
              points: [
                "The significance of Schleicher, von Papen, von Hindenburg and Hugenberg.",
                "The reasons for Hitler’s appointment as Chancellor in January 1933.",
                "The importance of the deals with the army and big business in February.",
                "The significance of the Reichstag Fire, the Emergency Decrees and the election of March 1933.",
              ],
            },
          ],
        },
        {
          code: "1C.3",
          title: "Nazi Germany, 1933–39",
          subtopics: [
            {
              code: "1C.3.1",
              title: "The Nazi dictatorship",
              points: [
                "The ways in which a dictatorship was established, 1933–34, including the Enabling Act, the abolition of other parties and trade unions and control of the federal states.",
                "The significance of the Night of the Long Knives and the death of Hindenburg.",
                "The nature of Nazi government, 1934–39, including the role of Hitler and his style in conducting government.",
                "The significance of the concept of the dual state.",
              ],
            },
            {
              code: "1C.3.2",
              title: "Repression and control",
              points: [
                "The extent of opposition and dissent in Nazi Germany, 1933–39.",
                "The importance of Goebbels and his use of propaganda.",
                "The significance of Himmler and the terror apparatus, including the camps, the SD and the Gestapo.",
              ],
            },
            {
              code: "1C.3.3",
              title: "Shaping society and the creation of the Volksgemeinschaft",
              points: [
                "The impact of welfare and the Kinder, Küche, Kirche policies on women.",
                "The importance of Robert Ley and DAF and its subordinate organisations.",
                "The significance of education and youth policies.",
                "The impact of racial theories and racial policies.",
                "The impact of the regime on the Christian churches and religion.",
              ],
            },
            {
              code: "1C.3.4",
              title: "Economic policies",
              points: [
                "The significance of Schacht and Goering.",
                "The impact of policies on unemployment, trade and living standards.",
                "The impact of Nazi initiatives on agriculture.",
                "The significance of rearmament.",
              ],
            },
          ],
        },
        {
          code: "1C.4",
          title: "Germany at war, 1939–45",
          subtopics: [
            {
              code: "1C.4.1",
              title: "Managing the war economy",
              points: [
                "The impact of shortages in manpower, raw materials and motor transport.",
                "The significance of German technological ingenuity.",
                "The roles of Goering, Todt and Speer.",
              ],
            },
            {
              code: "1C.4.2",
              title: "Controlling the civilian population",
              points: [
                "The impact of living standards and bombing.",
                "The significance of Goebbels in maintaining morale and of Himmler in repressing dissent.",
                "The nature and extent of opposition.",
              ],
            },
            {
              code: "1C.4.3",
              title: "The evolution of genocide",
              points: [
                "The role of Himmler in the Holocaust and his organisations.",
                "The impact of the conquest of Poland, the Baltic States and western Russia.",
                "The significance of the idea of the war as a racial war.",
              ],
            },
            {
              code: "1C.4.4",
              title: "Losing the war",
              points: [
                "The significance of the balance of resources.",
                "The impact of sea power.",
                "The impact of bombing on the Third Reich.",
                "The significance of strategic mistakes by Hitler and his high command.",
              ],
            },
          ],
        },
      ],
    },
    {
      code: "1D",
      title: "Britain, 1964–90",
      verification: "spec-verified",
      note: spec,
      topics: [
        {
          code: "1D.1",
          title: "Labour in power 1964–70: ’white hot heat’?",
          subtopics: [
            {
              code: "1D.1.1",
              title: "The leadership of Harold Wilson",
              points: [
                "Reasons for his electoral victories in 1964 and 1966.",
                "His skills in managing his cabinet colleagues.",
                "Relations with the media.",
                "Reasons for electoral defeat in 1970.",
              ],
            },
            {
              code: "1D.1.2",
              title: "The economy under a Labour government",
              points: [
                "The roles and significance of George Brown and the DEA.",
                "The problems of sterling and devaluation.",
                "The significance of Barbara Castle and ‘In Place of Strife’.",
                "The significance of Roy Jenkins at the Exchequer.",
              ],
            },
            {
              code: "1D.1.3",
              title: "The birth of the permissive society",
              points: [
                "Pressures for change.",
                "Roy Jenkins as Home Secretary and the significance of changes to the law on censorship, homosexuality, divorce and abortion.",
              ],
            },
            {
              code: "1D.1.4",
              title: "Britain and the world",
              points: [
                "The significance of the retreat from Empire and east of Suez.",
                "Defence cuts and the bid to join Europe.",
              ],
            },
          ],
        },
        {
          code: "1D.2",
          title: "States of emergency, 1970–79",
          subtopics: [
            {
              code: "1D.2.1",
              title: "The roles and significance of the party leaders, Heath, Wilson and Callaghan",
              points: [
                "The roles and significance of the party leaders, Heath, Wilson and Callaghan.",
                "The reasons for the election results of 1974.",
                "The significance of the Lib-Lab Pact.",
              ],
            },
            {
              code: "1D.2.2",
              title: "The problems of inflation and industrial relations for the British economy",
              points: [
                "The origins and impact of the Industrial Relations Act 1971.",
                "The significance of the miners’ strikes of 1972 and 1974.",
                "The role of the Social Contract.",
                "The origin and impact of the Winter of Discontent 1979.",
              ],
            },
            {
              code: "1D.2.3",
              title: "The crisis in Northern Ireland",
              points: [
                "The origins of the crisis and the difficulties in finding a solution.",
                "The impact on mainland Britain.",
              ],
            },
            {
              code: "1D.2.4",
              title: "Britain and the world in the 1970s",
              points: [
                "The significance of Heath’s successful bid to join the EEC.",
                "The origins and outcome of the 1975 referendum.",
                "The impact of the sterling crisis of 1976 and resort to the IMF.",
                "The extent of the belief in Britain as a country in terminal decline.",
              ],
            },
          ],
        },
        {
          code: "1D.3",
          title: "‘There is no alternative’: the Thatcher response, 1979–90",
          subtopics: [
            {
              code: "1D.3.1",
              title: "Margaret Thatcher as party leader and Prime Minister",
              points: [
                "Her political ideas and their appeal.",
                "The reasons for her electoral success in 1979, 1983 and 1987.",
                "The reasons why she fell from power in 1990.",
              ],
            },
            {
              code: "1D.3.2",
              title: "The economic and financial policies of 1979–90",
              points: [
                "The impact of cuts in government spending and changes in taxation, including riots, unemployment and economic growth 1984–88.",
                "The significance of privatisations.",
              ],
            },
            {
              code: "1D.3.3",
              title: "Relations with the unions",
              points: [
                "Relations with the unions.",
                "The significance of changes in trade union law.",
                "The origins and impact of the conflict with Arthur Scargill and the miners 1984–85.",
              ],
            },
            {
              code: "1D.3.4",
              title: "Thatcher and the wider world",
              points: [
                "The significance of the Falklands conflict 1982.",
                "Thatcher’s relations with Reagan and her role in the last stages of the Cold War.",
                "Relations with Europe, agreements over Zimbabwe 1979 and Hong Kong 1984.",
              ],
            },
          ],
        },
        {
          code: "1D.4",
          title: "A changing society, 1964–90",
          subtopics: [
            {
              code: "1D.4.1",
              title: "The feminist revolution",
              points: [
                "The feminist revolution.",
                "The impact of the pill and the origins and consequences of the sexual revolution.",
                "The impact of changes in the law relating to equal pay (1975) and divorce and expanding educational and employment opportunities for women in the 1970s and 1980s.",
              ],
            },
            {
              code: "1D.4.2",
              title: "The transformation of education under Conservative and Labour administrations",
              points: [
                "Reasons for and significance of the growth in comprehensive education, including the importance of Anthony Crosland as Education Secretary 1965–67.",
                "The significance of the expansion of higher education in the 1960s, including the Open University and participation rates, and changes in higher education during the 1970s and 1980s.",
              ],
            },
            {
              code: "1D.4.3",
              title: "Crime and punishment",
              points: [
                "Causes and significance of the rising rates of crime.",
                "Explanations and impacts of the changing patterns of punishment in the 1960s, including the impact of Roy Jenkins as Home Secretary 1965–67.",
                "The continuing debate over crime and punishment in the 1970s and 1980s.",
              ],
            },
            {
              code: "1D.4.4",
              title: "Culture and entertainment in the 1960s, 70s and 80s",
              points: [
                "The significance of the British popular music scene, including the Beatles and punk.",
                "The role of the BBC and commercial television.",
                "The role of satire.",
                "The grip of sport.",
                "The growing 'permissiveness' in culture and entertainment and the significance of the backlash against it, including the role of Mary Whitehouse to 1990.",
              ],
            },
          ],
        },
      ],
    },
  ],
  WHI02: [
    {
      code: "1A",
      title: "India, 1857–1948: The Raj to Partition",
      verification: "spec-verified",
      note: spec,
      topics: [
        {
          code: "1A.1",
          title: "The British Raj: the government of India, 1857–1948",
          subtopics: [
            {
              code: "1A.1.1",
              title: "India in 1857",
              points: [
                "The extent and nature of British control, including the role of the East India Company, the Indian Civil Service (ICS) and the role of Indian functionaries as junior civil servants and administrators.",
                "Indirect rule and the princely states.",
                "Indian society and religion.",
              ],
            },
            {
              code: "1A.1.2",
              title: "The changes brought about by the Indian Mutiny",
              points: [
                "The significance of the Royal Proclamation and the Government of India Act 1858, the Indian Councils Act 1861 and the Royal Titles Act 1876.",
              ],
            },
            {
              code: "1A.1.3",
              title: "Later significant changes",
              points: [
                "The reforms associated with Ripon and Ilbert 1880–84.",
                "The significance of Lord Curzon as Viceroy 1898–1905.",
                "The Morley-Minto reforms 1905–10.",
                "The Montagu Declaration (1917) and the Government of India Act 1919.",
                "The Irwin Declaration 1929 and the Government of India Act 1935.",
                "The coming of independence and partition.",
              ],
            },
          ],
        },
        {
          code: "1A.2",
          title: "The economics of empire, 1857–1948",
          subtopics: [
            {
              code: "1A.2.1",
              title: "The changing pattern of British trade with India",
              points: [
                "The changing pattern of British trade with India, including exports to and imports from.",
                "India as a trading hub within the wider British Empire.",
                "The significance of changing tariffs and the decline and growth of Indian industry.",
              ],
            },
            {
              code: "1A.2.2",
              title: "Investment and development",
              points: [
                "Extent of British investment, including growth of railways and their impact 1857–1914.",
                "Irrigation and drainage.",
                "Port facilities and inland waterways.",
              ],
            },
            {
              code: "1A.2.3",
              title: "Changes in living standards in urban and rural communities",
              points: [
                "Population growth.",
                "Famines 1876–78, 1899, 1943.",
                "Impact of taxation.",
              ],
            },
          ],
        },
        {
          code: "1A.3",
          title: "Resistance to British rule, 1857–1948",
          subtopics: [
            {
              code: "1A.3.1",
              title: "The significance of the challenge to British rule in 1857",
              points: [
                "Geographical and social extent of resistance.",
                "The importance of loyalists within both the Army and the Indian elite.",
              ],
            },
            {
              code: "1A.3.2",
              title: "The Growth of Nationalism to 1920",
              points: [
                "Reasons for and impact to 1914 of the formation of the National Congress 1885.",
                "The significance of the division of Bengal 1905.",
                "The impact of the First World War on nationalism.",
                "The relations between Congress and the Muslim League.",
                "The growing significance of Gandhi and Jinnah.",
              ],
            },
            {
              code: "1A.3.3",
              title: "The campaigns against British Rule 1920–47",
              points: [
                "Gandhi’s aims, beliefs and role.",
                "The importance of Nehru and the significance of Jinnah’s beliefs and aims.",
                "The British response of control and concession.",
                "The varying reactions to the outbreak of the Second World War, including that of Bose.",
                "The failure of the Simla Conference 1945.",
                "The impact of Indian elections and the setting up of an interim government under Nehru in 1946.",
              ],
            },
          ],
        },
        {
          code: "1A.4",
          title: "Military power and its limits, 1857–1948",
          subtopics: [
            {
              code: "1A.4.1",
              title: "The Mutiny and its impact",
              points: [
                "Suppression and punishment.",
                "Reorganisation of the Indian Army and its subsequent importance to Britain, including its use in Imperial defence and the First World War.",
                "Loyalty and role during the Second World War.",
              ],
            },
            {
              code: "1A.4.2",
              title: "Repression in the later days of the Raj",
              points: [
                "Reasons for and the impact of the Rowlatt Acts 1919.",
                "The use of the army 1919–48, including the significance of General Dyer and the Amritsar Massacre 1919.",
                "Reliance on the police and avoidance of martial law in responding to later expressions of discontent in the 1920s and 30s.",
                "The response to the Quit India Campaign in 1942.",
              ],
            },
            {
              code: "1A.4.3",
              title: "Wavell as Viceroy and attempts at a political settlement, 1943–46",
              points: [
                "Failure of the Cabinet Mission.",
                "The fears of disorder and the loss of control. Mountbatten and the reasons for withdrawal, partition and independence 1947–48.",
                "The failure to prevent extensive communal violence.",
              ],
            },
          ],
        },
      ],
    },
    {
      code: "1B",
      title: "China, 1900–76",
      verification: "spec-verified",
      note: spec,
      topics: [
        {
          code: "1B.1",
          title: "Order and disorder, 1900–76",
          subtopics: [
            {
              code: "1B.1.1",
              title: "The downfall of the Qing and resulting chaos 1900–27",
              points: [
                "The impact of reformers and revolutionaries.",
                "The revolution of 1911–12.",
                "The failure of Yuan Shikai.",
                "The origins and impact of warlords.",
                "The significance of the May 4th Movement.",
                "The significance of Sun Yat-sen and the Guomindang in the 1920s.",
              ],
            },
            {
              code: "1B.1.2",
              title: "Chiang Kai-shek and the attempt to restore order 1927–49",
              points: [
                "The emergence of Chiang Kai-shek and the break with the Communists.",
                "The significance of the Long March.",
                "The failure to crush the Communists and the emergence of Mao Zedong.",
                "The civil war and the reasons for its outcome 1946–49.",
              ],
            },
            {
              code: "1B.1.3",
              title: "Mao and the new dynasty 1949–76",
              points: [
                "Establishing communist control 1949–57.",
                "The origins and consequences of the Hundred Flowers Campaign.",
                "The Chairman and his critics and supporters 1962–76.",
                "The significance of Peng Dehuai, Liu Shaoqi, Zhou En-lai, Deng Xiaoping, Lin Biao and Jiang Qing.",
              ],
            },
          ],
        },
        {
          code: "1B.2",
          title: "The impact of the world on China, 1900–76",
          subtopics: [
            {
              code: "1B.2.1",
              title: "Weakness and humiliation 1900–19",
              points: [
                "The Boxer Rising, its origins and impact.",
                "British power and influence in Shanghai and the Yangtse Valley.",
                "The significance of Japan and the 21 Demands 1915 and the Treaty of Versailles.",
              ],
            },
            {
              code: "1B.2.2",
              title: "Japan’s impact 1931–45",
              points: [
                "The origins and impact on China of the Manchurian crisis 1931–33.",
                "The origins and significance of the outbreak of full-scale conflict 1937.",
                "The reasons for the initial Japanese success and later stalemate.",
                "The role of the USA.",
              ],
            },
            {
              code: "1B.2.3",
              title: "The impact on China of the Cold War",
              points: [
                "The impact in China of the Korean War.",
                "The Soviet alliance and the importance of Soviet economic aid to China.",
                "The origins of the Sino-Soviet split and its impact on China, including the beginnings of detente with the West as illustrated by the visits of Western statesmen to China.",
              ],
            },
          ],
        },
        {
          code: "1B.3",
          title: "Economic changes, 1900–76",
          subtopics: [
            {
              code: "1B.3.1",
              title: "Growth and development 1900–27",
              points: [
                "The significance of improving communications – railways, telegraphy and river traffic.",
                "The growth of a native textile industry and the development of Shanghai as an industrial centre.",
              ],
            },
            {
              code: "1B.3.2",
              title: "Economic performance 1927–49",
              points: [
                "Economic performance 1927–49.",
                "The growth of industry in Japanese controlled Manchuria.",
                "The work of TV Soong and the China Development Finance Corporation.",
                "The negative impacts of war and civil strife.",
              ],
            },
            {
              code: "1B.3.3",
              title: "Forcing the pace 1949–76",
              points: [
                "Collectivisation and the Five Year Plans in the 1950s.",
                "The Great Leap Forward and its consequences.",
                "Recovery and chaos 1962–76.",
              ],
            },
          ],
        },
        {
          code: "1B.4",
          title: "Social and cultural changes, 1900–76",
          subtopics: [
            {
              code: "1B.4.1",
              title: "The changing status of women",
              points: [
                "The changing status of women, including the impact of Western ideas and education in the early 20th century – growing resistance to foot binding and arranged marriages.",
                "The promotion of change by the new Communist regime 1949–66, including the Marriage Law of 1950.",
                "The pattern of change and the differences between urban and rural lifestyles 1950–76.",
              ],
            },
            {
              code: "1B.4.2",
              title: "The changing pattern of education and health provision",
              points: [
                "The impact of missionaries and the spread of Western medicine and educational ideas in the early 20th century.",
                "The growth of literacy particularly after 1949.",
                "The impact of barefoot doctors and the successes and failures of healthcare reform under the Communist regime.",
              ],
            },
            {
              code: "1B.4.3",
              title: "The pattern of cultural and religious change",
              points: [
                "The significance of the spread of Christianity and Marxism in the first half of the 20th century.",
                "The rejection by the May the 4th generation of Confucian thought.",
                "The influence of American culture in the 1930s and 40s.",
                "The attacks of the Communist regime on all religions.",
                "The Cultural Revolution 1966–76 and its significance.",
              ],
            },
          ],
        },
      ],
    },
    {
      code: "1C",
      title: "Russia, 1917–91: From Lenin to Yeltsin",
      verification: "spec-verified",
      note: spec,
      topics: [
        {
          code: "1C.1",
          title: "Communist government in the USSR, 1917–91",
          subtopics: [
            {
              code: "1C.1.1",
              title: "Establishing Communist Party control 1917–24",
              points: [
                "The creation of a one-party state and the party congress of 1921.",
                "The nature of government under Lenin.",
                "The growing centralisation of power.",
              ],
            },
            {
              code: "1C.1.2",
              title: "Stalin in power 1928–53",
              points: [
                "The elimination of opponents in government and party.",
                "The purges of the 1930s.",
                "Stalin’s power over party and state.",
              ],
            },
            {
              code: "1C.1.3",
              title: "Reform, stability, stagnation and collapse 1953–91",
              points: [
                "Khrushchev’s attempts to reform government, including de-Stalinisation.",
                "Government under Brezhnev 1964–82.",
                "Growing political stagnation.",
                "The impact of Gorbachev and the policies of perestroika and glasnost.",
                "The significance of Yeltsin’s election in June 1991 and the failed coup of August.",
              ],
            },
          ],
        },
        {
          code: "1C.2",
          title: "Industrial and agricultural change, 1917–91",
          subtopics: [
            {
              code: "1C.2.1",
              title: "Towards a command economy 1917–28",
              points: [
                "The nationalisation of industry.",
                "War Communism and the New Economic Policy.",
                "State control of industry and agriculture.",
              ],
            },
            {
              code: "1C.2.2",
              title: "Industry and agriculture in the Stalin era",
              points: [
                "The Five-Year Plans and industrial change 1928–41.",
                "Preparing for war.",
                "Agricultural collectivisation and its impact, including the destruction of the ‘kulaks’.",
                "Recovery from war after 1945.",
              ],
            },
            {
              code: "1C.2.3",
              title: "Changing priorities for industry and agriculture 1953–91",
              points: [
                "Changing priorities for industry and agriculture 1953–91.",
                "The promotion of light industry, chemicals and consumer goods.",
                "Investment in agriculture and the Virgin Lands Scheme.",
                "The attempts at reform 1964-91.",
                "The economy under Brezhnev.",
                "The impact of Gorbachev’s attempts at economic reform 1985–91.",
              ],
            },
          ],
        },
        {
          code: "1C.3",
          title: "Control of the people, 1917–91",
          subtopics: [
            {
              code: "1C.3.1",
              title: "Media, propaganda and religion",
              points: [
                "State control of mass media and propaganda.",
                "The personality cult of Stalin.",
                "The treatment of religion under Stalin, Khrushchev and Brezhnev.",
                "Brezhnev’s tightening of controls.",
              ],
            },
            {
              code: "1C.3.2",
              title: "The secret police",
              points: [
                "The secret police.",
                "Attacks on opponents of the government.",
                "The roles of Yagoda, Yezhov and Beria.",
                "Liberalisation under Khrushchev 1953–64.",
                "Suppression of dissidents 1965–82, including the significance of Andropov.",
                "The continued monitoring of popular discontent 1982–91.",
              ],
            },
            {
              code: "1C.3.3",
              title: "The state and cultural change",
              points: [
                "Proletkult, avant-garde and Socialist Realism, 1917–53.",
                "Nonconformity from the 1950s.",
                "Clashes between artists and the government to 1985. The impact of the breakdown of traditional controls 1985–91.",
              ],
            },
          ],
        },
        {
          code: "1C.4",
          title: "Social developments, 1917–91",
          subtopics: [
            {
              code: "1C.4.1",
              title: "Social security",
              points: [
                "Full employment, housing and social benefits 1917–53.",
                "Khrushchev, Brezhnev and the promotion of a stable society 1953–85.",
                "The impact of social reform 1985–91.",
              ],
            },
            {
              code: "1C.4.2",
              title: "Women and the family",
              points: [
                "The changing status of women under Lenin and Stalin.",
                "Contrasting lifestyles of women in town and country.",
                "The impact of the Second World War.",
                "Changing government attitudes and policies towards the family as a social unit since 1953.",
              ],
            },
            {
              code: "1C.4.3",
              title: "Education and young people",
              points: [
                "The changing approaches to education in the 1920s and 30s.",
                "The reduction of illiteracy to 1941.",
                "State control of the curriculum and the role of Marxist ideology in shaping educational changes post-1945.",
                "The growth and achievements of Soviet higher education to 1991.",
              ],
            },
          ],
        },
      ],
    },
    {
      code: "1D",
      title: "South Africa, 1948–2014",
      verification: "spec-verified",
      note: spec,
      topics: [
        {
          code: "1D.1",
          title: "Governing South Africa, c1948–2014",
          subtopics: [
            {
              code: "1D.1.1",
              title: "South Africa 1948–61",
              points: [
                "The nature of the political system and the franchise.",
                "The significance of race, segregation and discrimination and the influence of competing traditions in the Afrikaner and British communities.",
                "Reasons for, and impact of, the National Party victory in 1948, including the implementation of apartheid 1948–59 and the Afrikanerisation of state institutions.",
                "The significance of Verwoerd and the creation of a republic.",
              ],
            },
            {
              code: "1D.1.2",
              title: "The rule of the National Party 1961–94",
              points: [
                "The rule of the National Party 1961–94, including the roles of John Vorster, PW Botha and FW de Klerk.",
                "The impact and extent of repressive laws from the suppression of Communism Act 1950 to the Internal Security Act 1976 and the working of the Pass Laws.",
                "The significance of the police and defence forces and the courts.",
                "The significance of the process of concession and negotiation 1985–94.",
              ],
            },
            {
              code: "1D.1.3",
              title: "The new republic",
              points: [
                "The significance of the elections of April 1994 and Nelson Mandela’s ascent to the presidency in May.",
                "The nature of the new constitution, including the provincial governments.",
                "The significance of the domination of the ANC.",
                "The importance of the courts.",
                "The significance of the Truth and Reconciliation Commission, including the role of Desmond Tutu.",
                "The roles of Thabo Mbeki and Jacob Zuma.",
                "The reasons for, and impact of, the problems of corruption.",
              ],
            },
          ],
        },
        {
          code: "1D.2",
          title: "Opposing the government of South Africa, c1948–2014",
          subtopics: [
            {
              code: "1D.2.1",
              title: "The development of resistance to apartheid 1948–64",
              points: [
                "The revival and significance of the ANC, including the election of Mandela and other young activists to the National Executive in 1949.",
                "The importance of trade unions, including COSATU.",
                "The significance of the Freedom Charter and the Pan African Congress (PAC).",
                "The role of white opponents, including Helen Suzman.",
                "The impact of the government response to resistance, including the Sharpeville massacre of 1960.",
              ],
            },
            {
              code: "1D.2.2",
              title: "Violent struggle 1960–94",
              points: [
                "The significance of black consciousness, including the Soweto uprising, the South African Students Organisation (SASO) and Steve Biko.",
                "The increasing effectiveness of protest and resistance in the late 1970s and 1980s, including the founding of the United Democratic Front (UDF) in 1983 and the impact of strikes.",
                "The importance of Mandela, including his role in dealing with violent backlash in the early 1990s.",
              ],
            },
            {
              code: "1D.2.3",
              title: "Opposition since 1994",
              points: [
                "The role of opposition parties, including the setting up of the Democratic Alliance in 2000.",
                "The impact of Eugene Terreblanche and the AWB.",
                "The significance of Julius Malema and the setting up of the Economic Freedom Fighters (EFF).",
                "The significance of violence and assassinations in political life.",
              ],
            },
          ],
        },
        {
          code: "1D.3",
          title: "Economy and society, c1948–2014",
          subtopics: [
            {
              code: "1D.3.1",
              title: "Demographic changes",
              points: [
                "The impact of the growth in population and the differential growth between blacks and whites.",
                "The impact of urbanisation. The establishment, development and significance of the ‘homelands’/’Bantustans’ 1959–1994.",
              ],
            },
            {
              code: "1D.3.2",
              title: "Changes in the economy",
              points: [
                "The importance of the mining and extractive industries and the dependence on foreign investment and the import of oil and manufactured goods.",
                "Changes in living standards for both whites (English speaking and Afrikaners) and non-whites, 1948–73, 1973–94 and 1994–2014.",
              ],
            },
            {
              code: "1D.3.3",
              title: "Health and crime",
              points: [
                "The significance of differential healthcare under apartheid, including child mortality.",
                "The impact of attempts to improve healthcare in the 1990s.",
                "The significance of AIDS c1990–2014.",
                "The pattern of crime under the apartheid regime and since 1994.",
              ],
            },
          ],
        },
        {
          code: "1D.4",
          title: "Relations with the outside world, c1948–2014",
          subtopics: [
            {
              code: "1D.4.1",
              title: "Relations with Britain",
              points: [
                "The importance of links with the United Kingdom, including immigration, trade, investment and defence links.",
                "The reason for decline in importance in the 1960s and 1970s, including leaving the Commonwealth and the rise of the United States as an economic partner for South Africa.",
              ],
            },
            {
              code: "1D.4.2",
              title: "External pressures and problems for the National Party",
              points: [
                "The significance of UN opposition to apartheid.",
                "The impact of the collapse of the Portuguese Empire in the 1970s and increasing South African involvement in Angola.",
                "The impact of economic sanctions, including those by the USA 1985–86, and cultural and sporting boycotts.",
              ],
            },
            {
              code: "1D.4.3",
              title: "South Africa and the world since 1994",
              points: [
                "The significance of Mandela as a world icon and his defence of human rights and liberal values, including the world's response to his death in 2013.",
                "The role of Mbeki and his importance in continental African affairs, including his relations with Zimbabwe.",
                "The significance of China’s growing influence in South Africa.",
                "The impact of Zuma on South Africa’s standing in the world.",
              ],
            },
          ],
        },
      ],
    },
  ],
  WHI03: [
    {
      code: "1A",
      title: "The USA, Independence to Civil War, 1763–1865",
      verification: "spec-verified",
      note: spec,
      themes: [
        "The relationship of the separate states to the whole",
        "The issue of slavery",
        "The problems posed by governing a democracy",
        "The role of political leadership and the presidency",
        "The significance of financial and economic problems",
      ],
      topics: [
        {
          code: "1A.1",
          title: "‘A New Nation’, 1763–83",
          subtopics: [
            {
              code: "1A.1.1",
              title: "The reasons for the breach with Britain",
              points: [
                "The 13 colonies and their differing identities and their response to the removal of the French threat and its cost 1763.",
                "The colonies’ response to the British attempts to tax them, including the Stamp Act (1765), Declaratory Act (1766), Townshend Acts (1767) and the Tea Act (1773).",
                "The significance of the Boston Massacre (1770), Gaspee incident (1772) and Boston Tea Party (1773).",
                "The reasons for, and impact of, the Coercive Acts of 1774.",
                "The significance of the meeting of a Continental Congress 1774.",
                "The outbreak of war 1775.",
              ],
            },
            {
              code: "1A.1.2",
              title: "Organising a new nation",
              points: [
                "Organising a new nation, including the relationship of the states to the whole.",
                "The roles of George Washington, Thomas Jefferson, Benjamin Franklin, Samuel and John Adams and Thomas Paine.",
                "The significance of the Articles of Confederation 1777 and their defects.",
                "The importance of the contradictions between the rhetoric of freedom and the presence of slavery.",
              ],
            },
            {
              code: "1A.1.3",
              title: "The reasons for British defeat",
              points: [
                "The reasons for British defeat, including the extent of difficulties facing the British.",
                "The impact of military errors by Generals Gage, Burgoyne and Cornwallis.",
                "The significance of French and Spanish intervention.",
              ],
            },
          ],
        },
        {
          code: "1A.2",
          title: "‘A More Perfect Union’, 1786–91",
          subtopics: [
            {
              code: "1A.2.1",
              title: "Unity and disunity",
              points: [
                "Problems with debts, funding and trade.",
                "The impact of Shays’ rebellion.",
                "The significance of Madison and Hamilton in urging and facilitating change.",
              ],
            },
            {
              code: "1A.2.2",
              title: "The Constitutional Convention May to September 1787",
              points: [
                "The significance of the theory of ‘separation of the powers’.",
                "The clash between the ‘big states’ model and the ‘little states’ model and the significance of the compromise of 16th July.",
                "The clash over slavery and its resolution through compromise.",
              ],
            },
            {
              code: "1A.2.3",
              title: "Ratification and the Federalist debate",
              points: [
                "The roles of Washington, Madison and Hamilton in securing New York and Virginia’s approval.",
                "The importance of the Bill of Rights.",
                "The significance of Washington’s election in 1789 and final approval by all 13 states by 1791.",
              ],
            },
          ],
        },
        {
          code: "1A.3",
          title: "‘Jacksonian Democracy’, 1828–37",
          subtopics: [
            {
              code: "1A.3.1",
              title: "The reasons for and significance of the election of Andrew Jackson 1828",
              points: [
                "The importance of the enlarged franchise.",
                "The personality and ideas of Andrew Jackson.",
                "The significance of political organisation and populist policies.",
              ],
            },
            {
              code: "1A.3.2",
              title: "Jackson’s opponents and problems faced throughout his presidency",
              points: [
                "The significance of John C Calhoun’s states’ rights and nullification, Henry Clay and Whiggery and Nicholas Biddle and the Bank of the United States.",
                "The problem of slavery, including the rise of abolitionism and Nat Turner’s Rising.",
              ],
            },
            {
              code: "1A.3.3",
              title: "Jackson’s legacy in American politics",
              points: [
                "Jackson’s legacy in American politics, including the emergence of the Democratic Party.",
                "The enhanced power and prestige of the presidency and Jackson’s relationship with Congress and the Supreme Court.",
              ],
            },
          ],
        },
        {
          code: "1A.4",
          title: "‘A House Divided’, 1850–61",
          subtopics: [
            {
              code: "1A.4.1",
              title: "North–south economic conflict and the Compromise of 1850",
              points: [
                "The operation of the Fugitive Slave Act and its impact in the north and south.",
                "The significance of the formation of the Republican Party 1854.",
              ],
            },
            {
              code: "1A.4.2",
              title: "Growing tensions between the states 1854–58",
              points: [
                "The lack of effective and unifying national leadership.",
                "The importance of ‘bleeding Sumner’ and ‘bleeding Kansas’.",
                "The impact of the Dred Scott decision 1857.",
                "The significance of the Lincoln-Douglas debates 1858.",
              ],
            },
            {
              code: "1A.4.3",
              title: "The drift to war",
              points: [
                "The significance of John Brown and Harpers Ferry 1859.",
                "The significance of the presidential election of 1860 and Lincoln’s victory.",
                "The secessions of the southern states and their impact 1861.",
              ],
            },
          ],
        },
        {
          code: "1A.5",
          title: "War and the end of slavery, 1863–65",
          subtopics: [
            {
              code: "1A.5.1",
              title: "The North’s road to victory",
              points: [
                "The significance of Northern victories at Gettysburg and Vicksburg.",
                "The importance of the political leadership of Lincoln, including the Gettysburg Address.",
                "The significance of the New York City draft riot July 1863.",
                "The significance of the military leadership of Grant.",
              ],
            },
            {
              code: "1A.5.2",
              title: "The crumbling South",
              points: [
                "The significance of the inferiority of the Confederation in terms of economic power and development.",
                "The political leadership of Jefferson Davis and the problems he faced in co-ordinating the different southern states to the war effort of the South.",
                "The reasons for Lee’s surrender.",
              ],
            },
            {
              code: "1A.5.3",
              title: "The end of slavery and the restoration of the union",
              points: [
                "The end of slavery and the restoration of the union, including the significance of the Emancipation Proclamation of January 1863.",
                "The significance of Lincoln’s Proclamation of Amnesty and Reconstruction December 1863.",
                "The reasons for and significance of the passage of the 13th Amendment in 1865.",
              ],
            },
          ],
        },
      ],
    },
    {
      code: "1B",
      title: "The British Experience of Warfare, 1803–1945",
      verification: "spec-verified",
      note: spec,
      themes: [
        "The political leadership and the mobilisation of support",
        "The military leadership and the conduct of battle",
        "The problems and importance of financing war",
        "The changing technology of war and its impact",
        "The public attitudes and opposition to war and its impact",
      ],
      topics: [
        {
          code: "1B.1",
          title: "Britain and the Napoleonic Wars, 1803–15",
          subtopics: [
            {
              code: "1B.1.1",
              title: "Fighting the French",
              points: [
                "The significance of Nelson and the Royal Navy, including the Battle of Trafalgar.",
                "The impact of technology on sea power, including carronades and copper bottoms.",
                "The significance of Wellington as a general in both the Peninsular War and the Waterloo campaign.",
                "The nature and impact of the growing skills of the British Army in Spain and Portugal.",
              ],
            },
            {
              code: "1B.1.2",
              title: "Organising the nation for victory",
              points: [
                "The roles of Pitt and Castlereagh.",
                "The significance of the ability to raise money for war, including the subsidising of allies.",
                "The role of the government machine in organising and supplying the fleet and army.",
              ],
            },
            {
              code: "1B.1.3",
              title: "Opposition to war",
              points: [
                "The impact of economic strains of war.",
                "The significance of French sympathisers and radical critics of war.",
              ],
            },
          ],
        },
        {
          code: "1B.2",
          title: "The Crimean War, 1854–56",
          subtopics: [
            {
              code: "1B.2.1",
              title: "Fighting the Russians",
              points: [
                "The limited size and importance of the British force.",
                "The military leadership of Lord Raglan during the Battles of the Alma, Balaclava and the siege of Sevastopol.",
                "The role of new technologies, including the railway for supply.",
                "Attempts to solve the problems of the health and welfare and morale of the troops in the Crimea.",
              ],
            },
            {
              code: "1B.2.2",
              title: "Aberdeen, Palmerston and organising the war effort",
              points: [
                "The political roles of Aberdeen and Palmerston and the role of the government machine in organising and supplying the fleet and army.",
                "The methods adopted of financing the war.",
              ],
            },
            {
              code: "1B.2.3",
              title: "Changing attitudes of the public in Britain to the war and the conduct of the war",
              points: [
                "Changing attitudes of the public in Britain to the war and the conduct of the war, including the impact of the photography of Roger Fenton and the reportage of William Russell.",
                "The significance of the opposition of John Bright.",
              ],
            },
          ],
        },
        {
          code: "1B.3",
          title: "The second Boer War, 1899–1902",
          subtopics: [
            {
              code: "1B.3.1",
              title: "Fighting the Boers",
              points: [
                "The quality of British military leadership as illustrated by Field Marshalls Roberts and Kitchener, and General Sir Redvers Buller.",
                "The significance of new technologies and the need to adjust, including smokeless powder and improved artillery.",
                "The significance of Black Week and initial defeats, the victorious drive to Pretoria and the long campaign against Boer guerrillas.",
                "The problems of the health and welfare of the troops.",
              ],
            },
            {
              code: "1B.3.2",
              title: "Joseph Chamberlain and supplying an army at a distance",
              points: [
                "The role of Joseph Chamberlain in orchestrating support for the war and the role of the government machine in organising, transporting and supplying an army at such distance.",
                "The methods adopted of financing the war.",
              ],
            },
            {
              code: "1B.3.3",
              title: "Attitudes of the public in Britain to the conflict",
              points: [
                "Attitudes of the public in Britain to the conflict, including the impact of the reportage and the work of Emily Hobhouse.",
                "The roles of Lloyd George and Campbell Bannerman as critics of government policy.",
              ],
            },
          ],
        },
        {
          code: "1B.4",
          title: "Trench warfare on the Western Front, 1914–18",
          subtopics: [
            {
              code: "1B.4.1",
              title: "Fighting the Germans",
              points: [
                "The quality of British military leadership as illustrated by Field Marshals Kitchener, French and Haig.",
                "The significance of creating a mass army and its conduct in the Battles of the Somme and the Last Hundred Days Campaign.",
                "The impact of the application of new technologies.",
                "The significance of the attempts to solve the problems of health, welfare and morale of the troops.",
              ],
            },
            {
              code: "1B.4.2",
              title: "Asquith, Lloyd George and raising a mass army",
              points: [
                "The roles, as political leaders, of Asquith and Lloyd George and the development of the government machine in raising, organising and supplying an army of such size.",
                "The significance of the female contribution to the war effort.",
                "The significance and impact of the methods adopted to finance the war.",
              ],
            },
            {
              code: "1B.4.3",
              title: "British public perception of, and attitudes to, the war on the Western Front",
              points: [
                "British public perception of, and attitudes to, the war on the Western Front.",
                "Government attempts to restrict and direct reportage by journalists from the Western Front.",
                "The extent of opposition to the war.",
              ],
            },
          ],
        },
        {
          code: "1B.5",
          title: "Britain and the struggle with Nazi Germany, 1939–45",
          subtopics: [
            {
              code: "1B.5.1",
              title: "Fighting the Germans",
              points: [
                "The quality of British military leadership as illustrated by Field Marshal Montgomery and Air Chief Marshall-Harris.",
                "The significance of the application of science and technology to war on land, sea and air, and intelligence gathering.",
              ],
            },
            {
              code: "1B.5.2",
              title: "The significance of Churchill as a political leader",
              points: [
                "The significance of Churchill as a political leader, including his relationship with Alanbrooke. The role of the government in creating and maintaining a vast war machine for fighting on land, sea and in the air across the world.",
                "The significance of the female contribution to the war effort.",
                "The economic impact of the war, including increased taxation, damage and the benefits of innovation.",
              ],
            },
            {
              code: "1B.5.3",
              title: "British public perception of, and attitudes to the war",
              points: [
                "British public perception of, and attitudes to the war.",
                "The significance of civilian morale and government attempts to maintain it and the threats posed to it by enemy bombing.",
                "The extent of opposition to the war.",
              ],
            },
          ],
        },
      ],
    },
    {
      code: "1C",
      title: "Germany: United, Divided and Reunited, 1870–1990",
      verification: "spec-verified",
      note: spec,
      themes: [
        "Relations with and influence of Germany’s neighbours",
        "Economic pressures and influences",
        "Authority and leadership",
        "Protest, dissent and workers’ organisations",
        "Ideologies and political parties",
      ],
      topics: [
        {
          code: "1C.1",
          title: "The birth and early years of the Second Reich, 1870–79",
          subtopics: [
            {
              code: "1C.1.1",
              title: "War and the birth of the Second Reich",
              points: [
                "The significance of Bismarck and the impact of war with France.",
                "The importance of the Zollverein.",
                "The importance of negotiations between Prussia and the South German States.",
                "The proclamation of the new Reich.",
              ],
            },
            {
              code: "1C.1.2",
              title: "Impact of the new Germany’s constitution",
              points: [
                "Trying to reconcile unity and division.",
                "The federal government, including the role of the Chancellor, the Kaiser, and the Länder.",
                "The importance of the Reichstag and the parties: the impact of regional and social divisions.",
              ],
            },
            {
              code: "1C.1.3",
              title: "Attempts to consolidate the new Germany",
              points: [
                "Bismarck’s cooperation, and eventual break with, the National Liberals.",
                "The Kulturkampf.",
                "The appeal to nationalism to achieve unity.",
                "The War in Sight crisis.",
                "The reason for and the impact of the Anti-Socialist Law 1878.",
              ],
            },
          ],
        },
        {
          code: "1C.2",
          title: "The birth and early years of democratic Germany, 1917–24",
          subtopics: [
            {
              code: "1C.2.1",
              title: "Strains of war and its impact 1917–18",
              points: [
                "The significance of the military dictatorship of Hindenburg and Ludendorff.",
                "The importance of strikes and workers’ protests.",
                "The significance of Erzberger’s Peace Resolution and the emergence of the Independent Socialist Party.",
                "Constitutional reforms from above 1918 and the role of Prince Max of Baden.",
              ],
            },
            {
              code: "1C.2.2",
              title: "The end of the Second Reich and the new republic",
              points: [
                "The impact of defeat and revolution 1918–19, including the roles of the Kaiser, Ebert, Scheidemann and Rosa Luxemburg.",
                "The importance of the Weimar Constitution, including its salient features and its strengths and potential weaknesses for achieving freedom and stability.",
              ],
            },
            {
              code: "1C.2.3",
              title: "The Weimar Republic challenged but surviving 1919–24",
              points: [
                "The impact of the peace treaties, including reparations and the French occupation of the Ruhr.",
                "The significance of violent political challenges from left and right.",
                "The impact of inflation and hyper-inflation.",
                "The reasons for the survival of the Weimar Republic in this period.",
              ],
            },
          ],
        },
        {
          code: "1C.3",
          title: "The birth and development of the Third Reich, 1930–39",
          subtopics: [
            {
              code: "1C.3.1",
              title: "The rise of the Nazis 1930–33",
              points: [
                "The impact of the economic crisis and the reasons for their growing electoral popularity.",
                "The roles of Brüning, von Papen, von Schleicher and von Hindenberg.",
                "The impact of growing communist support.",
                "The significance of Hitler’s appointment as Chancellor.",
              ],
            },
            {
              code: "1C.3.2",
              title: "Gleichschaltung 1933–34 and the creating of a totalitarian state",
              points: [
                "The Reichstag Fire and the emergency decrees.",
                "The significance of the Enabling Act.",
                "The abolition of political parties and trade unions.",
                "The establishment of DAF.",
                "The ‘co-ordination’ of regional and local government.",
                "The impact of the Night of the Long Knives.",
              ],
            },
            {
              code: "1C.3.3",
              title: "The nature and policies of the new Nazi state 1934–39",
              points: [
                "Hitler’s role as Führer, including his approach to government and aims for the economy.",
                "Racial policy and attempts to create a Volksgemeinschaft.",
                "The attempts to overthrow Versailles, including rearmament, the reoccupation of the Rhineland and the Anschluss.",
                "Himmler and the suppression of dissent.",
                "Goebbels’ attempts to shape thought and attitudes.",
              ],
            },
          ],
        },
        {
          code: "1C.4",
          title: "Establishing and ruling the new Federal Republic, 1949–60",
          subtopics: [
            {
              code: "1C.4.1",
              title: "The creation of the FRG and the GDR",
              points: [
                "The importance of Adenauer and the CDU.",
                "The roles of the Western allies and the USSR.",
                "The importance of economic factors. The nature of the East German state.",
              ],
            },
            {
              code: "1C.4.2",
              title: "The shaping of the FRG",
              points: [
                "The impact of the new Constitution.",
                "Changes in the nature of the SPD and their significance for the shaping of the Federal Republic.",
                "The significance of Erhard and economic success, including the role of trades unions in the FRG.",
              ],
            },
            {
              code: "1C.4.3",
              title: "Dealing with the past",
              points: [
                "The process and significance of de-Nazification.",
                "The importance of reconciliation with neighbours, including the setting up of the Coal and Steel Community and accession to the Treaty of Rome.",
                "The importance of a European identity.",
              ],
            },
          ],
        },
        {
          code: "1C.5",
          title: "The last years of the German Democratic Republic and reunification, 1985–90",
          subtopics: [
            {
              code: "1C.5.1",
              title: "The role of Erich Honecker",
              points: [
                "The role of Erich Honecker.",
                "The significance of different levels of prosperity in GDR and FRG.",
                "The significance of the Stasi and the political monopoly of the Communist Party.",
                "The role and importance of the churches.",
                "Dissent and repression.",
              ],
            },
            {
              code: "1C.5.2",
              title: "The revolution in the GDR 1989 and its impact on the FRG",
              points: [
                "The influence of events in Russia and the role of Gorbachev.",
                "Reasons for the flood of refugees from the GDR in 1989.",
                "The significance of Kohl’s Ten Point Plan.",
              ],
            },
            {
              code: "1C.5.3",
              title: "The reasons for reunification",
              points: [
                "The reasons for reunification, including the impact of continued migration from GDR and the crumbling of the GDR state. The process and problems of reunification and reasons for its acceptance by the Four Powers.",
              ],
            },
          ],
        },
      ],
    },
    {
      code: "1D",
      title: "Civil Rights and Race Relations in the USA, 1865–2009",
      verification: "spec-verified",
      note: spec,
      themes: [
        "The role of Congress, the presidency and the Supreme Court, in changing race relations",
        "The pressure groups and individuals campaigning for enhanced civil rights",
        "The forces resisting enhanced civil rights",
        "The changing economic and educational opportunities for black Americans",
        "The changing pattern of settlement and housing for black Americans",
      ],
      topics: [
        {
          code: "1D.1",
          title: "‘Free at last’, 1865–77",
          subtopics: [
            {
              code: "1D.1.1",
              title: "Reasons for, and impact of, the Thirteenth Amendment 1865–77",
              points: [
                "The significance of the changed economic position of ex-slaves and the development of sharecropping.",
                "Freedom of movement.",
                "The significance of the social and educational opportunities of freedom and increased social tensions.",
                "The need for a political settlement and President Andrew Johnson’s response.",
              ],
            },
            {
              code: "1D.1.2",
              title: "Northern radicals and ‘Radical Reconstruction’ 1867–77",
              points: [
                "The impact of military rule in the south.",
                "The significance of the Fourteenth and Fifteenth Amendments and the Civil Rights Act 1875.",
                "Significance of the presence of black representatives in federal and state legislatures.",
              ],
            },
            {
              code: "1D.1.3",
              title: "The backlash",
              points: [
                "The impact of the Ku Klux Klan and White League, including the incidence of lynching.",
                "The impact of the restoration of Democrat control in the south and the end of Reconstruction 1877.",
              ],
            },
          ],
        },
        {
          code: "1D.2",
          title: "The triumph of ‘Jim Crow’, 1883–c1900",
          subtopics: [
            {
              code: "1D.2.1",
              title: "The role of the Supreme Court",
              points: [
                "Impact of the civil rights cases 1883.",
                "The impact of Plessy v Ferguson 1896, Williams v Mississippi 1898 and Cumming v Richmond County Board of Education 1899.",
              ],
            },
            {
              code: "1D.2.2",
              title: "The spread of Jim Crow Laws and the impact of pressure groups in the south",
              points: [
                "Changes to rail travel in Florida 1887.",
                "Extension of segregation to other social areas and other states.",
                "The impact of new laws on educational and economic opportunities for black Americans, including the drift to the north and west. Booker T Washington and the black response to segregation.",
              ],
            },
            {
              code: "1D.2.3",
              title: "Excluding black voters",
              points: [
                "The impact of discrimination in Mississippi from 1890.",
                "The impact of Louisiana’s Grandfather Clause 1898.",
                "The general impact on voting opportunities in the south of similar discriminations by the early 20th century.",
              ],
            },
          ],
        },
        {
          code: "1D.3",
          title: "Roosevelt and race relations, 1933–45",
          subtopics: [
            {
              code: "1D.3.1",
              title: "The pattern of black settlement",
              points: [
                "The changed pattern of black settlement in the USA by 1933 and the reasons for further changes 1933–45 and their social impact.",
                "The significance of changes in black voting patterns.",
                "The impact of pressure groups, including the NAACP.",
              ],
            },
            {
              code: "1D.3.2",
              title: "Southern Democrats and Congress's failure to address black grievances",
              points: [
                "The significance of the influence of southern whites in the Democrat Party and the failure of congress to address black grievances, including the continuation of Jim Crow Laws, exclusion of black voters and the defeat of federal attempts at introducing anti-lynching legislation.",
                "The effects of the AAA on black farmers.",
                "The impact of segregation in the CCC and differential wages in the NRA.",
                "The position of black combatants during the war.",
              ],
            },
            {
              code: "1D.3.3",
              title: "The positive impact of the New Deal",
              points: [
                "The importance of increased welfare benefits to black workers and their families.",
                "The significance of the work of Eleanor Roosevelt and the increase in jobs in the federal bureaucracy for black Americans.",
                "The significance of federal government policies on race during the war years.",
              ],
            },
          ],
        },
        {
          code: "1D.4",
          title: "‘I have a dream’, 1954–68",
          subtopics: [
            {
              code: "1D.4.1",
              title: "Pressure for change in civil rights 1954–65",
              points: [
                "The significance of the NAACP and the case of Brown v the Board of Education, including the role of Earl Warren.",
                "The impact of victory in Montgomery.",
                "The work and impact of Martin Luther King, SCLC, SNCC and CORE 1957–65.",
                "The impact of the media.",
                "The significance of the improving economic and educational opportunities for black Americans.",
                "The continuation of ghettos.",
                "The white backlash.",
              ],
            },
            {
              code: "1D.4.2",
              title: "Landmark legislation",
              points: [
                "The significance of the Civil Rights Acts 1964 and 1968 and the Voting Rights Act 1965.",
                "The role of Lyndon Johnson.",
              ],
            },
            {
              code: "1D.4.3",
              title: "Increasing divisions in the civil rights movement",
              points: [
                "Increasing divisions in the civil rights movement, including the rise of black power.",
                "The significance of the expulsion of whites from SNCC and CORE and the growth of the Black Panthers.",
                "The role of Malcolm X.",
                "The significance of King’s stance on the Vietnam War and his assassination.",
              ],
            },
          ],
        },
        {
          code: "1D.5",
          title: "Race relations and Obama’s campaign for the presidency, c2000–09",
          subtopics: [
            {
              code: "1D.5.1",
              title: "Black voters and black politicians at the turn of the century",
              points: [
                "The significance of the numbers and geographical distribution of black voters.",
                "The significance of the increase in black Americans holding political offices and the growth of a black middle class. Continuing areas of racial tension, including policing.",
              ],
            },
            {
              code: "1D.5.2",
              title: "The political career of Barack Obama",
              points: [
                "The importance of his career to 2006, including his election as Senator for Illinois in 2004.",
                "The reasons for his success in gaining the Democratic nomination for the presidency, including his personality, rhetorical abilities, the nature of the opposition, new election strategies and policies.",
              ],
            },
            {
              code: "1D.5.3",
              title: "The reasons for victory in November 2008",
              points: [
                "The reasons for victory in November 2008.",
                "The significance of his victory and the response to it from black and white Americans.",
              ],
            },
          ],
        },
      ],
    },
  ],
  WHI04: [
    {
      code: "1A",
      title: "The Making of Modern Europe, 1805–71",
      verification: "spec-verified",
      note: spec,
      topics: [
        {
          code: "1A.1",
          title: "Historical interpretations: What explains the downfall of the Napoleonic Empire, c1805–14?",
          subtopics: [
            {
              code: "1A.1.1",
              title: "The importance of Britain’s role",
              points: [
                "The importance of Britain’s role, including sea power and its economic and financial strength.",
                "The role of Castlereagh.",
              ],
            },
            {
              code: "1A.1.2",
              title: "The Peninsular War, the invasion of Russia and the campaigns of 1813–14",
              points: [
                "The significance of the Peninsular War 1808–14, the invasion of Russia in 1812, the conflict in Germany and France 1813–14.",
              ],
            },
            {
              code: "1A.1.3",
              title: "The significance of military reform in Austria and Prussia",
              points: [
                "The significance of military reform in Austria and Prussia.",
              ],
            },
            {
              code: "1A.1.4",
              title: "The significance of Napoleon’s role as a political and military leader",
              points: [
                "The significance of Napoleon’s role as a political and military leader, including the implementation of the Continental System.",
              ],
            },
          ],
        },
        {
          code: "1A.2",
          title: "‘Trying to put Humpty-Dumpty together again’: the Treaty of Vienna and its aftermath, 1815–48",
          subtopics: [
            {
              code: "1A.2.1",
              title: "The peace settlement of 1815 and the search for security",
              points: [
                "The significance of the perceived threats of French and Russian power and revolutionary ideas.",
                "Strengthening Prussia and turning it westwards.",
                "Strengthening Austria and turning it east and south.",
                "The significance of the new German bund and the distribution of power in Italy.",
              ],
            },
            {
              code: "1A.2.2",
              title: "The roots and growth of nationalism in Italy",
              points: [
                "The significance of economic divisions and social problems.",
                "Secret societies and failed revolutions.",
                "The significance of Austrian military power, including intervention in Naples and Piedmont 1821 and repression in Central Italy 1831.",
                "The influence of Mazzini and Young Italy from 1831 and the rule of Charles Albert in Piedmont.",
                "The role of art and culture in the Risorgimento.",
                "The significance of the reforms of Pope Pius IX.",
              ],
            },
            {
              code: "1A.2.3",
              title: "The roots and growth of German nationalism",
              points: [
                "The influence and importance of Metternich, including the Karlsbad decrees 1819.",
                "The significance of the Hambach Festival 1832.",
                "The growing importance of Prussia, including the Zollverein of 1833, the mobilisation and confrontation with France in 1840 and the issue of railways and the meeting of the United Diet in 1847.",
                "The significance of the Schleswig-Holstein issue.",
              ],
            },
            {
              code: "1A.2.4",
              title: "European diplomacy, ideology and power politics",
              points: [
                "The significance of the Greek revolt and independence and the Belgian revolt and independence.",
                "The significance of the Münchengrätz Agreement of 1833 and the Quadruple Alliance 1834.",
                "The impact of the Near Eastern crisis of 1839–40 on the relations between the great powers of Europe.",
              ],
            },
          ],
        },
        {
          code: "1A.3",
          title: "The rise of Piedmont and the unification of Italy, 1848–70",
          subtopics: [
            {
              code: "1A.3.1",
              title: "The revolutions of 1848–49",
              points: [
                "Reasons for, and their geographical range and impact, including the Roman Republic, 1848–49.",
                "Piedmont’s role in the First Italian War of Independence.",
                "Reasons for the failure of revolutions, including the Austrian and French intervention.",
              ],
            },
            {
              code: "1A.3.2",
              title: "Significant developments in Piedmont 1849–59",
              points: [
                "The rule of Victor Emmanuel II and the appointment of Cavour (1852) and the impact, including anticlericalism and economic developments in Piedmont.",
                "Developments in diplomacy, including the significance of the Crimean War and subsequent relations with Britain and France.",
              ],
            },
            {
              code: "1A.3.3",
              title: "The Second Italian War of Independence",
              points: [
                "Reasons for and impact in north and central Italy. Garibaldi’s takeover of the south in 1860 and the subsequent unification of north and south 1860–61.",
                "Garibaldi and Rome and its impact.",
                "Conflict and repression in the south.",
              ],
            },
            {
              code: "1A.3.4",
              title: "The completion of unification",
              points: [
                "The war of 1866 and the takeover of Venice.",
                "The question of Rome and its resolution 1870.",
                "The influence of developments outside Italy in achieving unification and the legacy of this for Italian nationalism.",
              ],
            },
          ],
        },
        {
          code: "1A.4",
          title: "Prussia and the creation of the Second Reich, 1848–71",
          subtopics: [
            {
              code: "1A.4.1",
              title: "The revolutions of 1848–49 in Germany and the Austrian Empire",
              points: [
                "The revolutions of 1848–49 in Germany and the Austrian Empire.",
                "Reasons for and their immediate impact.",
                "The role of Russia and the suppression of revolt in the Austrian Empire.",
                "The Frankfurt Parliament and its importance and the reasons for its failure.",
                "The role of the Prussian Army in restoring order throughout Germany.",
              ],
            },
            {
              code: "1A.4.2",
              title: "Germany in the 1850s and the seeds of unification",
              points: [
                "The Erfurt Union and the Austrian triumph at Olmütz 1850.",
                "Economic developments in Austria and Prussia and the importance of the Zollverein.",
                "The diplomatic results of the Crimean War for Austria and Prussia.",
              ],
            },
            {
              code: "1A.4.3",
              title: "The new rulers of Prussia, Wilhelm I, Bismarck and Von Moltke 1861–64",
              points: [
                "The character of the new king and the attempts to reform the army.",
                "The significance of Bismarck’s appointment in 1862 and improving relations with Russia. The significance of the war with Denmark 1864.",
              ],
            },
            {
              code: "1A.4.4",
              title: "Unification without Austria",
              points: [
                "The reasons for, and impact, of the war with Austria in 1866, including the reasons for the rapid Prussian triumph.",
                "The reasons for the growing tensions with France 1867–70 and France’s diplomatic isolation.",
                "The immediate reasons for the Franco-Prussian War, including the Hohenzollern candidature and the Ems Telegram.",
                "Reasons for victory and the significance of the establishment of the Second Reich.",
              ],
            },
          ],
        },
      ],
    },
    {
      code: "1B",
      title: "The World in Crisis, 1879–1945",
      verification: "spec-verified",
      note: spec,
      topics: [
        {
          code: "1B.1",
          title: "Historical interpretations: what explains the outbreak of war in Europe between the great powers in August 1914?",
          subtopics: [
            {
              code: "1B.1.1",
              title: "Great power rivalries and alliances, 1879–1914",
              points: [
                "Great power rivalries and the significance of the making of alliances 1879–1914.",
              ],
            },
            {
              code: "1B.1.2",
              title: "Military planning and the arms race, c1900–14",
              points: [
                "Military planning and the arms race, and their effects on international relations c1900–14.",
              ],
            },
            {
              code: "1B.1.3",
              title: "The significance of diplomatic crises and confrontations 1905–13",
              points: [
                "The significance of diplomatic crises and confrontations 1905–13.",
              ],
            },
            {
              code: "1B.1.4",
              title: "Decision making in the July Crisis and the outbreak of war, 1914",
              points: [
                "Decision making in 1914 and in particular during the final crisis of June/July and the outbreak of a general war in August.",
              ],
            },
          ],
        },
        {
          code: "1B.2",
          title: "Trying to achieve victory and making peace and trying to keep it, 1914–c33",
          subtopics: [
            {
              code: "1B.2.1",
              title: "Diplomacy during the First World War",
              points: [
                "The significance of the Sykes-Picot Pact and the Balfour Declaration for the Middle East.",
                "The significance of Britain’s and France’s successes in gaining the support of Italy, Romania and the USA. The significance of Germany’s success in defeating Russia in 1917 and imposing the Treaty of Brest Litovsk in 1918.",
              ],
            },
            {
              code: "1B.2.2",
              title: "Making peace 1919–23 and its aftermath",
              points: [
                "The significance of the Treaties of Versailles, St Germain, Trianon, Neuilly and Lausanne.",
                "The significance of subsequent treaties and agreements, including the modifications to reparations in 1924 and 1929 under the Dawes and Young Plans, the Locarno Treaties 1925 and the Kellogg-Briand Pact of 1928.",
              ],
            },
            {
              code: "1B.2.3",
              title: "The League of Nations",
              points: [
                "The significance of its constitution, machinery and changing membership.",
                "The significance of the special commissions and associated organisations, including the ILO.",
                "Its impact on international disputes in the years 1920–33.",
              ],
            },
            {
              code: "1B.2.4",
              title: "Disarmament",
              points: [
                "The significance of the Washington Naval Conferences of 1921–22 and 1930.",
                "The significance of the Geneva Disarmament Conference of 1932–34.",
              ],
            },
          ],
        },
        {
          code: "1B.3",
          title: "The drift to renewed conflict, 1933–41",
          subtopics: [
            {
              code: "1B.3.1",
              title: "Mussolini and Italy",
              points: [
                "The role of Mussolini and the ideas shaping his conduct of Italian foreign policy 1933–41.",
                "The impact of increased defence spending.",
                "The significance of the attack on Abyssinia 1935–36.",
                "The significance of Italy’s intervention in the Spanish Civil War 1936–39.",
                "The significance of the Anti-Comintern Pact 1937 and the Pact of Steel 1939.",
              ],
            },
            {
              code: "1B.3.2",
              title: "Hitler and Germany",
              points: [
                "The role of Hitler and the ideas shaping his conduct of German foreign policy.",
                "The significance of rearmament and the reoccupation of the Rhineland 1934–36.",
                "The significance of intervention in the Spanish Civil War: the significance of the crises over Austria and Czechoslovakia 1938.",
                "The significance of Hitler’s decisions to attack Poland in 1939, invade France in 1940 and Russia in 1941.",
              ],
            },
            {
              code: "1B.3.3",
              title: "Japan and aggression in the Far East",
              points: [
                "The significance of the successful establishment of Manchukuo and the Treaty of Tanggu 1933.",
                "The reasons for, and impact to 1940 of, the outbreak of war between Japan and China in July/August 1937.",
                "The significance of Japanese clashes with the Soviet Army 1939 and the occupation of French Indo-China (1940).",
                "The significance of growing tensions with the USA and the decision to attack Pearl Harbour 1941.",
              ],
            },
            {
              code: "1B.3.4",
              title: "Reluctant warriors, Britain, France and the USA",
              points: [
                "The significance of appeasement of Germany and Italy by Britain and France 1936–38.",
                "The significance of the pace of rearmament by Britain and France.",
                "The reasons for the decision to confront Germany over Poland in 1939 and its impact to 1941.",
                "The role of the USA in the European war in 1939–41 and the reasons for the policies adopted.",
              ],
            },
          ],
        },
        {
          code: "1B.4",
          title: "The world in flames, 1941–45",
          subtopics: [
            {
              code: "1B.4.1",
              title: "The war in Eastern Europe",
              points: [
                "The reasons for initial German success and failure before Moscow 1941.",
                "The significance of the advance to Stalingrad and German defeat there.",
                "The reasons for Russian victory 1943–45, including war production, US help, German tactical mistakes and diversion of resources to the west.",
              ],
            },
            {
              code: "1B.4.2",
              title: "The war in the Mediterranean",
              points: [
                "The reasons for Italian defeats 1940.",
                "The significance of the struggle in North Africa 1941–43.",
                "The impact of the invasion of Italy and the reasons why the campaign lasted so long.",
              ],
            },
            {
              code: "1B.4.3",
              title: "The British and American assault on Nazi Germany",
              points: [
                "The impact of the bombing offensive 1942–45.",
                "The significance of victory in the Atlantic 1943.",
                "The significance of the D-Day landings and the liberation of France 1944. The reasons for the final collapse of Germany.",
              ],
            },
            {
              code: "1B.4.4",
              title: "The war in the Pacific",
              points: [
                "The significance of Pearl Harbour and the rapid Japanese conquests of 1942.",
                "The significance of the Battle of Midway.",
                "The reasons for the overcoming of Japan 1943–45.",
                "The significance of bombing, including the use of nuclear weapons.",
              ],
            },
          ],
        },
      ],
    },
    {
      code: "1C",
      title: "The World Divided: Superpower Relations, 1943–90",
      verification: "spec-verified",
      note: spec,
      topics: [
        {
          code: "1C.1",
          title: "Historical interpretations: What explains the outbreak and development of the Cold War in the years 1943–53?",
          subtopics: [
            {
              code: "1C.1.1",
              title: "The significance of the clash and role of personalities",
              points: [
                "The significance of the clash and role of personalities, including Stalin, Molotov, Roosevelt, Truman, Churchill, Bevin and Mao.",
              ],
            },
            {
              code: "1C.1.2",
              title: "The significance of rival ideologies throughout the world",
              points: [
                "The significance of rival ideologies throughout the world.",
                "Policy and propaganda – the battle for hearts and minds.",
              ],
            },
            {
              code: "1C.1.3",
              title: "The significance of superpower economic issues and interests",
              points: [
                "The significance of superpower economic issues and interests.",
              ],
            },
            {
              code: "1C.1.4",
              title: "The significance of the pursuit of hegemony and national security",
              points: [
                "The significance of the pursuit of hegemony and national security, including military and geopolitical considerations.",
              ],
            },
          ],
        },
        {
          code: "1C.2",
          title: "Conciliation and confrontation, 1953–64",
          subtopics: [
            {
              code: "1C.2.1",
              title: "The role of personalities in shaping relations",
              points: [
                "The role of personalities in shaping relations, including Eisenhower, Dulles, Kennedy, Khrushchev, Mao and Macmillan.",
                "The impact of summits and official visits.",
                "The significance of the doctrine of peaceful co-existence.",
              ],
            },
            {
              code: "1C.2.2",
              title: "Developments along the European Iron Curtain",
              points: [
                "The reasons for, and impact of, the Soviet withdrawal from Austria.",
                "The significance of the Hungarian Rising of 1956.",
                "The significance of the crisis in Berlin and the building of the Berlin Wall 1958–61.",
              ],
            },
            {
              code: "1C.2.3",
              title: "The shadow of the bomb",
              points: [
                "The significance of developments in nuclear weapons and their delivery systems.",
                "The significance of the Cuban Missile Crisis 1962.",
                "The significance of the Test Ban Treaty, the Washington-Moscow ‘hot-line’ and China’s first nuclear test.",
              ],
            },
            {
              code: "1C.2.4",
              title: "The beginnings of the Sino-Soviet split",
              points: [
                "Reasons for the split and its impact on East-West relations.",
              ],
            },
          ],
        },
        {
          code: "1C.3",
          title: "Stalemate and Détente, 1964–79",
          subtopics: [
            {
              code: "1C.3.1",
              title: "The role of personalities in shaping superpower relations",
              points: [
                "The impact of summits and official visits.",
              ],
            },
            {
              code: "1C.3.2",
              title: "The balance of terror",
              points: [
                "The significance of the expansion of the Soviet navy and nuclear warheads and the growing sophistication of US technology.",
                "The impact of MAD (Mutually Assured Destruction) and the ‘hot-line’.",
              ],
            },
            {
              code: "1C.3.3",
              title: "War by proxy",
              points: [
                "The significance of conflicts in Africa and the Middle East.",
                "The US fear of Marxist influence in South and Central America.",
              ],
            },
            {
              code: "1C.3.4",
              title: "Détente and greater stability",
              points: [
                "Reasons for, including the Vietnam conflict, the Sino-Soviet conflict, discontent in Eastern Europe and the need for Soviet food imports.",
                "Its impact during the 1970s, including SALT I and II.",
              ],
            },
          ],
        },
        {
          code: "1C.4",
          title: "Renewed confrontation and resolution, 1979–90",
          subtopics: [
            {
              code: "1C.4.1",
              title: "The role of personalities in shaping superpower relations",
              points: [
                "The role of personalities in shaping superpower relations, including Andropov, Gromyko, Gorbachev, Deng Xiaoping, Reagan, Thatcher and Pope John Paul II.",
                "The impact of summits and official visits.",
              ],
            },
            {
              code: "1C.4.2",
              title: "Heightened tensions in the early 1980s",
              points: [
                "The significance of the Soviet invasion of Afghanistan and the deployment of new missile systems in Europe.",
                "The significance of Solidarity and the challenge to communist rule in Poland.",
                "The impact of Reagan and SDI.",
              ],
            },
            {
              code: "1C.4.3",
              title: "The economics of the Cold War in the 1980s",
              points: [
                "The significance of technological developments in the USA and the growing economic problems within the USSR.",
              ],
            },
            {
              code: "1C.4.4",
              title: "The breakdown of the USSR and Soviet control of Eastern Europe",
              points: [
                "Growing nationalism in the USSR, including Georgia and the Baltic states.",
                "Loss of communist control in Hungary, Czechoslovakia and East Germany. The reunification of Germany.",
              ],
            },
          ],
        },
      ],
    },
    {
      code: "1D",
      title: "The Cold War and Hot War in Asia, 1945–90",
      verification: "spec-verified",
      note: spec,
      topics: [
        {
          code: "1D.1",
          title: "Historical interpretations: what explains the outbreak, course and impact of the Korean War in the period 1950–53?",
          subtopics: [
            {
              code: "1D.1.1",
              title: "Why North Korea invaded and why the USA and UN intervened",
              points: [
                "The reasons why North Korea invaded South Korea in June 1950 and why the USA went to the aid of South Korea with the support of its allies and the United Nations.",
              ],
            },
            {
              code: "1D.1.2",
              title: "General MacArthur and his dismissal",
              points: [
                "The significance of General MacArthur and the reasons why he was such a controversial figure during the war and the reasons why he was dismissed by President Truman in April 1951.",
              ],
            },
            {
              code: "1D.1.3",
              title: "Chinese intervention and its results",
              points: [
                "The reasons why China openly intervened in the conflict and the results for the course of the war and China’s standing in the world.",
              ],
            },
            {
              code: "1D.1.4",
              title: "The course of the war and its impact on Korea, the USA and Japan",
              points: [
                "The course of the war and its impact on Korea, the USA and Japan.",
              ],
            },
          ],
        },
        {
          code: "1D.2",
          title: "The emergence of the Cold War in South East Asia, 1945–60",
          subtopics: [
            {
              code: "1D.2.1",
              title: "The origins of the conflict",
              points: [
                "Japanese occupation and the destruction of French colonial rule.",
                "The significance of Ho Chi Minh and the Viet Minh, including the proclamation of Vietnam’s independence in 1945.",
                "Reasons for the outbreak of fighting between the French and Viet Minh in 1946.",
              ],
            },
            {
              code: "1D.2.2",
              title: "The struggle becomes part of the Cold War",
              points: [
                "The struggle becomes part of the Cold War.",
                "The significance of Communist victory in China and the beginning of Chinese aid to the Viet Minh.",
                "The significance of the French appointment of Bao Dai as Emperor and the concession of partial independence.",
                "Reasons for, and impact of, increasing US aid to France.",
                "The impact of Viet Minh’s guerrilla tactics on the French and the significance of General Giap.",
                "The significance of the Battle of Dien Bien Phu.",
              ],
            },
            {
              code: "1D.2.3",
              title: "US policy under Dulles and Eisenhower 1954–60",
              points: [
                "The ending of the First Vietnam War 1954, including the Geneva Conference and the terms of the Geneva Accords, the roles played by the USA, Britain, Russia and China.",
                "The significance of the setting up of S.E.A.T.O. and the impact of the ‘domino theory’.",
                "The significance of M.A.A.G. and increasing US support for the government of South Vietnam under Diem.",
                "The reasons for, and impact of, the failure of the 1956 elections.",
              ],
            },
            {
              code: "1D.2.4",
              title: "The British and the ‘Emergency’ in Malaysia 1948–60",
              points: [
                "The significance of the two communities, Chinese and Malay, and the reasons for the outbreak of a Communist guerrilla movement in 1948.",
                "The economic and ideological reasons for the British response.",
                "The significance of General Sir Gerald Templer.",
                "Reasons for the defeat of the Communist guerrillas.",
                "The significance of the granting of independence to Malaya and Singapore.",
              ],
            },
          ],
        },
        {
          code: "1D.3",
          title: "War in Indo-China, 1960–73",
          subtopics: [
            {
              code: "1D.3.1",
              title: "Kennedy and Johnson and the drift to war 1961–65",
              points: [
                "The significance of the situation in Laos and the setting up of the NLF in South Vietnam 1960–61.",
                "The role and ideas of President Kennedy regarding Vietnam.",
                "The reasons for, and impact of, the growing support for South Vietnam 1961–63.",
                "The significance of the downfall of Diem in 1963.",
                "The significance of growing North Vietnamese support for the NLF in the South.",
                "The role of Johnson and the reasons for his acceptance of greater involvement.",
                "The significance of the Tonkin incident and the Tonkin Gulf Resolution 1964.",
              ],
            },
            {
              code: "1D.3.2",
              title: "Fighting the Vietcong under Johnson 1965–68",
              points: [
                "Reasons for, and impact of, the steady escalation of boots on the ground.",
                "The role and impact of air power.",
                "The impact of Soviet and Chinese support for North Vietnam and North Vietnam’s support for the Vietcong.",
                "The balance of US success and failure by December 1967.",
                "The significance of the Tet Offensive 1968. The changing pattern of public support for the conflict and its impact on US policies.",
              ],
            },
            {
              code: "1D.3.3",
              title: "The war under President Nixon 1969–72",
              points: [
                "The significance of changes in tactics, including the Phoenix Programme and incursions into Cambodia.",
                "The impact of Vietnamisation.",
                "The use and impact of air power.",
              ],
            },
            {
              code: "1D.3.4",
              title: "Making peace 1971–73",
              points: [
                "The roles and ideas of Henry Kissinger and Nixon, including Détente with the USSR and exploitation of the Sino-Soviet split.",
                "The significance of the Paris negotiations with North Vietnam, including sticking points.",
                "The role of force and concessions in achieving a ceasefire.",
              ],
            },
          ],
        },
        {
          code: "1D.4",
          title: "South-East Asia without the West: the fading of the Cold War, 1973–90",
          subtopics: [
            {
              code: "1D.4.1",
              title: "The triumph of North Vietnam 1973–76",
              points: [
                "The impact of the scaling down of US support and involvement.",
                "The reasons for the growing economic crisis in South Vietnam.",
                "The reasons for, and the significance of, the sudden fall of the Thieu regime in 1975.",
              ],
            },
            {
              code: "1D.4.2",
              title: "The origins of the tragedy of Cambodia",
              points: [
                "The social and political nature of Cambodia in the 1950s and 60s, including the role of Prince Sihanouk.",
                "Impact of US intervention in 1970. The reasons for the growth and triumph of the Khmer Rouge to 1975, including the importance of Chinese support. The impact of the Khmer Rouge on Cambodia, including the significance of Pol Pot (Saloth Sar).",
                "The reasons for, and consequences of, the Vietnamese invasion of 1979.",
              ],
            },
            {
              code: "1D.4.3",
              title: "Traditional tensions reappear",
              points: [
                "The historical relationship between China and Vietnam.",
                "The reasons for the conflict in February–March 1979 and the results.",
                "The significance of relations between the two countries in the 1980s.",
              ],
            },
            {
              code: "1D.4.4",
              title: "The economic development of South-East Asia in the 1980s",
              points: [
                "The reasons for and extent of growth in Singapore, Malaysia and Thailand.",
                "The reasons for the failure of economic development in Vietnam.",
              ],
            },
          ],
        },
      ],
    },
  ],
};
