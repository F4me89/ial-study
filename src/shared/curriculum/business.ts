import type { SubjectDef, UnitDef } from "./types";

// Pearson Edexcel International Advanced Level in Business (YBS11), specification first taught
// September 2018, Issue 1 (September 2017). Topics follow the specification's unit content
// sections; each numbered item is a subtopic and its lettered points are listed under it.

const businessTeaching = [
  "Use correct business terminology and define terms precisely.",
  "Apply every point to the business in the case study: use its name, its figures and its situation.",
  "Build chains of analysis: cause, then consequence, then consequence for the business's objectives.",
  "Evaluate by weighing both sides, saying what the decision depends on, and reaching a supported conclusion.",
  "Command words set the skills required: 'Explain' needs reasoning, 'Analyse' needs developed chains, 'Discuss', 'Assess' and 'Evaluate' need judgement.",
];

// Assessment objectives with each unit's share of the International A Level, from the specification.
const AO_NAMES = [
  "AO1 Knowledge and understanding of terms, concepts, theories, methods and models",
  "AO2 Application to business contexts",
  "AO3 Analysis of business issues: causes, costs and consequences",
  "AO4 Evaluation: informed judgements and evidence-based solutions",
];
const businessAOs = (shares: number[]) => AO_NAMES.map((ao, i) => `${ao} (${shares[i]}% of IAL)`);

export const Business1: UnitDef = {
  id: "WBS11",
  shortCode: "Unit 1",
  name: "Marketing and people",
  subjectId: "business",
  level: "AS",
  kind: "business",
  defaultStatus: "included",
  assessment: {
    paperCode: "WBS11/01",
    durationMinutes: 120,
    marks: 80,
    format:
      "Section A: short- and extended-response questions based on sources (30 marks). Section B: the same format with different sources (30 marks). Section C: one 20-mark essay based on one or more sources. Calculators are allowed.",
    series: ["January", "June", "October"],
    weighting: "50% of IAS, 25% of IAL",
    assessmentObjectives: businessAOs([6.9, 6.3, 6.9, 5]),
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Business specification, Issue 1 (September 2017).",
  teachingNotes: businessTeaching,
  topics: [
    {
      code: "1.1",
      title: "Meeting customer needs",
      subtopics: [
        {
          code: "1.1.1",
          title: "The market",
          points: [
            "Mass markets and niche markets: characteristics; market size and market share; brands.",
            "Dynamic markets: online retailing; how markets change; innovation and market growth; adapting to change.",
            "How competition affects the market.",
            "The difference between risk and uncertainty.",
          ],
        },
        {
          code: "1.1.2",
          title: "Market research",
          points: [
            "Primary and secondary market research data (quantitative and qualitative) used to: identify and anticipate customer needs and wants; quantify likely demand; gain insight into consumer behaviour.",
            "Methods of primary market research: surveys/questionnaires; focus groups/consumer panels; face-to-face/telephone interviews; product trials/test marketing.",
            "Methods of secondary market research: websites/social media; newspapers/magazines/TV/radio; reports; databases.",
            "Sampling methods: random; quota; stratified.",
          ],
        },
        {
          code: "1.1.3",
          title: "Market positioning",
          points: [
            "Product and market orientation.",
            "Market mapping.",
            "Market segmentation.",
            "Competitive advantage of a product or service.",
            "The purpose of product differentiation.",
            "Adding value to products/services.",
          ],
        },
      ],
    },
    {
      code: "1.2",
      title: "The market",
      subtopics: [
        {
          code: "1.2.1",
          title: "Demand",
          points: [
            "Factors leading to a change in demand: changes in the prices of substitutes and complementary goods; changes in consumer incomes; fashions, tastes and preferences; marketing, advertising and branding; demographics; external shocks; seasonality.",
          ],
        },
        {
          code: "1.2.2",
          title: "Supply",
          points: [
            "Factors leading to a change in supply: changes in the costs of production; introduction of new technology; indirect taxes; government subsidies; external shocks.",
          ],
        },
        {
          code: "1.2.3",
          title: "Markets",
          points: [
            "The interaction of demand and supply.",
            "The drawing and interpretation of demand and supply diagrams to show the causes and consequences of changes in demand and supply.",
          ],
        },
        {
          code: "1.2.4",
          title: "Price elasticity of demand (PED)",
          points: [
            "Calculation of price elasticity of demand.",
            "Interpretation of numerical values of price elasticity of demand.",
            "The factors influencing price elasticity of demand.",
            "The significance of price elasticity of demand to businesses in terms of implications for pricing.",
            "Calculation and interpretation of the relationship between price elasticity of demand and total revenue.",
          ],
          formulas: ["\\text{PED} = \\dfrac{\\%\\ \\text{change in quantity demanded}}{\\%\\ \\text{change in price}}"],
        },
        {
          code: "1.2.5",
          title: "Income elasticity of demand (YED)",
          points: [
            "Calculation of income elasticity of demand.",
            "Normal and inferior goods.",
            "Interpretation of numerical values of income elasticity of demand.",
            "The factors influencing income elasticity of demand.",
            "The significance of income elasticity of demand to businesses.",
          ],
          formulas: ["\\text{YED} = \\dfrac{\\%\\ \\text{change in quantity demanded}}{\\%\\ \\text{change in income}}"],
        },
      ],
    },
    {
      code: "1.3",
      title: "Marketing mix and strategy",
      subtopics: [
        {
          code: "1.3.1",
          title: "Marketing objectives and strategy",
          points: [
            "Marketing objectives: increase market share; increase revenue; building a brand.",
            "The product life cycle and extension strategies.",
            "The Boston Matrix and the product portfolio.",
            "The concept of ‘marketing mix’.",
            "Marketing strategies appropriate for different types of market: mass markets; niche markets; business to business (B2B); business to consumer (B2C).",
            "Consumer behaviour – how businesses develop customer loyalty.",
          ],
        },
        {
          code: "1.3.2",
          title: "Product/service design",
          points: [
            "Design mix: function; aesthetics; cost/economic manufacture.",
            "Changes in the elements of the design mix to reflect social trends: concern over resource depletion: designing for waste minimisation, re-use and recycling; ethical sourcing.",
          ],
        },
        {
          code: "1.3.3",
          title: "Promotion and branding",
          points: [
            "Types of promotion.",
            "Types of branding.",
            "The benefits of strong branding: added value; ability to charge premium prices; reduced price elasticity of demand.",
            "Ways to build a brand: unique selling points (USPs)/differentiation; advertising; sponsorship; the use of social media.",
            "Changes in branding and promotion to reflect social trends: viral marketing; social media; emotional branding.",
          ],
        },
        {
          code: "1.3.4",
          title: "Pricing strategies",
          points: [
            "Types of pricing strategy: cost plus (mark-up on unit cost); price skimming; penetration; predatory; competitive; psychological.",
            "Factors that determine the most appropriate pricing strategy for a particular situation: number of USPs/amount of differentiation; price elasticity of demand; level of competition in the business environment; strength of brand; stage in the product life cycle; costs and the need to make a profit.",
            "Changes in pricing to reflect social trends: online sales; price comparison sites.",
          ],
        },
        {
          code: "1.3.5",
          title: "Distribution",
          points: [
            "Distribution channels: four stage: producer to wholesaler to retailer to consumer; three stage: producer to retailer to consumer; two stage: producer to consumer.",
            "Changes in distribution methods.",
          ],
        },
      ],
    },
    {
      code: "1.4",
      title: "Managing people",
      subtopics: [
        {
          code: "1.4.1",
          title: "Approaches to staffing",
          points: [
            "Staff as an asset; staff as a cost.",
            "Flexible workforce: multi-skilling; part-time and temporary; zero-hour contracts; flexible hours and home working; outsourcing.",
            "Distinction between dismissal and redundancy.",
            "Employer/employee relationships: individual approach; collective bargaining.",
          ],
        },
        {
          code: "1.4.2",
          title: "Recruitment, selection and training",
          points: [
            "Recruitment and selection process: internal versus external recruitment.",
            "Costs of recruitment, selection and training.",
            "Types of training: induction; on-the-job; off-the-job.",
          ],
        },
        {
          code: "1.4.3",
          title: "Organisational design",
          points: [
            "Structure: hierarchy; chain of command; span of control; centralised and decentralised.",
            "Types of structure: tall; flat; matrix.",
            "Impact of different organisational structures on business efficiency and employee motivation.",
          ],
        },
        {
          code: "1.4.4",
          title: "Motivation in theory and practice",
          points: [
            "The importance of employee motivation to a business.",
            "Motivation theories: Taylor (scientific management); Mayo (human relations theory); Maslow (hierarchy of needs); Herzberg (two-factor theory).",
            "Financial methods to improve employee performance: piecework; commission; bonus; profit share; performance-related pay.",
            "Non-financial methods to improve employee performance: delegation; consultation; empowerment; team working; flexible working; job enrichment; job rotation; job enlargement.",
          ],
        },
        {
          code: "1.4.5",
          title: "Leadership",
          points: [
            "Leadership: the distinction between management and leadership.",
            "Types of leadership style: autocratic; paternalistic; democratic; laissez-faire.",
            "The difficulty of moving from entrepreneur to leader.",
          ],
        },
      ],
    },
    {
      code: "1.5",
      title: "Entrepreneurs and leaders",
      subtopics: [
        {
          code: "1.5.1",
          title: "Role of an entrepreneur",
          points: [
            "Creating and setting up a business.",
            "Running and expanding/developing a business.",
            "Innovation within a business (intrapreneurship).",
            "Barriers to entrepreneurship.",
            "Anticipating risk and uncertainty in the business environment.",
          ],
        },
        {
          code: "1.5.2",
          title: "Entrepreneurial motives and characteristics",
          points: [
            "Characteristics and skills required.",
            "Reasons why people set up businesses: financial motives: profit maximisation and profit satisficing; non-financial motives: ethical stance, social entrepreneurship, independence and home working.",
          ],
        },
        {
          code: "1.5.3",
          title: "Business objectives",
          points: [
            "Survival.",
            "Profit maximisation.",
            "Other objectives: sales maximisation; market share; cost efficiency; employee welfare; customer satisfaction; social objectives.",
          ],
        },
        {
          code: "1.5.4",
          title: "Business choices",
          points: [
            "Opportunity cost.",
            "Trade-offs.",
          ],
        },
      ],
    },
  ],
};

export const Business2: UnitDef = {
  id: "WBS12",
  shortCode: "Unit 2",
  name: "Managing business activities",
  subjectId: "business",
  level: "AS",
  kind: "business",
  defaultStatus: "included",
  assessment: {
    paperCode: "WBS12/01",
    durationMinutes: 120,
    marks: 80,
    format:
      "Section A: short- and extended-response questions based on sources (30 marks). Section B: the same format with different sources (30 marks). Section C: one 20-mark essay based on one or more sources. Calculators are allowed.",
    series: ["January", "June", "October"],
    weighting: "50% of IAS, 25% of IAL",
    assessmentObjectives: businessAOs([6.9, 6.3, 6.9, 5]),
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Business specification, Issue 1 (September 2017).",
  teachingNotes: [...businessTeaching, "Show the formula and working for every calculation; include units (currency, %, units of output)."],
  topics: [
    {
      code: "2.1",
      title: "Planning a business and raising finance",
      subtopics: [
        {
          code: "2.1.1",
          title: "Planning",
          points: [
            "Content of a business plan.",
            "Relevance and uses of a business plan.",
          ],
        },
        {
          code: "2.1.2",
          title: "Internal finance",
          points: [
            "Owner’s capital: personal savings.",
            "Retained profit.",
            "Sale of assets.",
          ],
        },
        {
          code: "2.1.3",
          title: "External finance",
          points: [
            "Sources of finance and their suitability for different circumstances: family and friends; banks; peer-to-peer funding; business angels; crowd funding; other businesses.",
            "Methods of finance and their suitability for different circumstances: loans; share capital; venture capital; overdrafts; leasing; trade credit; grants.",
          ],
        },
        {
          code: "2.1.4",
          title: "Forms of business",
          points: [
            "Sole trader, partnership and private limited company (Ltd).",
            "Franchising, social enterprise, lifestyle businesses, online businesses.",
            "Growth to public limited companies (plc) and stock market flotation.",
          ],
        },
        {
          code: "2.1.5",
          title: "Liability",
          points: [
            "Implications of limited and unlimited liability, including advantages and disadvantages.",
            "Finance appropriate for limited and unlimited liability businesses.",
          ],
        },
      ],
    },
    {
      code: "2.2",
      title: "Financial planning",
      subtopics: [
        {
          code: "2.2.1",
          title: "Sales, revenue and costs",
          points: [
            "Calculation of sales volume and sales revenue.",
            "Calculation of fixed, variable costs, total costs and average costs.",
            "Ways of improving sales volumes and sales revenues.",
          ],
          formulas: ["\\text{Sales revenue} = \\text{price} \\times \\text{quantity sold}", "\\text{Total costs} = \\text{fixed costs} + \\text{variable costs}", "\\text{Average cost} = \\dfrac{\\text{total costs}}{\\text{output}}"],
        },
        {
          code: "2.2.2",
          title: "Sales forecasting",
          points: [
            "Purpose of sales forecasts.",
            "Factors affecting sales forecasts: consumer trends; economic variables; actions of competitors.",
            "Difficulties of sales forecasting.",
          ],
        },
        {
          code: "2.2.3",
          title: "Break-even",
          points: [
            "Contribution: selling price − variable cost per unit.",
            "Break-even point: total fixed costs + total variable costs = total revenue.",
            "Using contribution to calculate the break-even point.",
            "Margin of safety.",
            "Interpretation of break-even charts.",
            "Limitations of break-even analysis.",
          ],
          formulas: ["\\text{Contribution per unit} = \\text{selling price} - \\text{variable cost per unit}", "\\text{Break-even output} = \\dfrac{\\text{fixed costs}}{\\text{contribution per unit}}", "\\text{Margin of safety} = \\text{actual output} - \\text{break-even output}"],
        },
        {
          code: "2.2.4",
          title: "Cash flow",
          points: [
            "Construction and interpretation of simple cash-flow forecasts.",
            "Use and limitations of cash-flow forecasts.",
          ],
        },
        {
          code: "2.2.5",
          title: "Budgets",
          points: [
            "Purposes of budgets.",
            "Types of budget: based on historical figures; zero based.",
            "Variance analysis.",
            "Difficulties of budgeting.",
          ],
        },
      ],
    },
    {
      code: "2.3",
      title: "Managing finance",
      subtopics: [
        {
          code: "2.3.1",
          title: "Profit",
          points: [
            "Calculation of: gross profit; operating profit; profit for the year (net profit).",
            "Ways to increase profits.",
            "Statement of comprehensive income (profit and loss account): measuring profitability: calculation of gross profit margin, operating profit margin, and profit for the year (net profit) margin; ways to improve profitability.",
          ],
          formulas: ["\\text{Gross profit margin} = \\dfrac{\\text{gross profit}}{\\text{revenue}} \\times 100", "\\text{Operating profit margin} = \\dfrac{\\text{operating profit}}{\\text{revenue}} \\times 100", "\\text{Profit for the year margin} = \\dfrac{\\text{profit for the year}}{\\text{revenue}} \\times 100"],
        },
        {
          code: "2.3.2",
          title: "Liquidity",
          points: [
            "Distinction between profit and cash.",
            "Statement of financial position (balance sheet): measuring liquidity: calculating current ratio and acid test ratio; ways to improve liquidity, including assets, supplier credit terms, factoring, inventory JIT.",
            "Working capital and its management: the importance of cash.",
          ],
          formulas: ["\\text{Current ratio} = \\dfrac{\\text{current assets}}{\\text{current liabilities}}", "\\text{Acid test ratio} = \\dfrac{\\text{current assets} - \\text{inventory}}{\\text{current liabilities}}"],
        },
        {
          code: "2.3.3",
          title: "Business failure",
          points: [
            "Internal causes of business failure: poor management of cash flow; overestimation of sales; overtrading; poor inventory control; poor marketing; poor quality.",
            "External causes of business failure: market conditions; competition; economic; exchange rates; interest rates; government regulations; supplier problems; natural phenomena.",
          ],
        },
      ],
    },
    {
      code: "2.4",
      title: "Resource management",
      subtopics: [
        {
          code: "2.4.1",
          title: "Production, productivity and efficiency",
          points: [
            "Methods of production: job; batch; flow; cell.",
            "Productivity: output per unit of input per time period; factors influencing productivity; link between productivity and competitiveness; ways to improve productivity.",
            "Efficiency: production at minimum average cost; factors influencing efficiency; ways to improve efficiency.",
            "The distinction between labour- and capital-intensive production.",
            "Competitive advantage from short product lead-in times.",
          ],
        },
        {
          code: "2.4.2",
          title: "Capacity utilisation",
          points: [
            "Capacity utilisation: current output (divided by) maximum possible output (× 100).",
            "Implications of under- and over-utilisation of capacity.",
            "Ways of improving capacity utilisation (under and over utilisation).",
          ],
          formulas: ["\\text{Capacity utilisation} = \\dfrac{\\text{current output}}{\\text{maximum possible output}} \\times 100"],
        },
        {
          code: "2.4.3",
          title: "Inventory control",
          points: [
            "Interpretation of inventory control diagram.",
            "Buffer inventory.",
            "Implications of poor inventory control.",
            "Just in time (JIT).",
            "Waste minimisation.",
            "Competitive advantage from lean production.",
          ],
        },
        {
          code: "2.4.4",
          title: "Quality management",
          points: [
            "Quality: control; assurance; circles.",
            "Total Quality Management (TQM).",
            "Continuous improvement (Kaizen).",
            "Competitive advantage from quality management.",
          ],
        },
      ],
    },
    {
      code: "2.5",
      title: "External influences",
      subtopics: [
        {
          code: "2.5.1",
          title: "Economic influences",
          points: [
            "The effect on businesses of, and how they can best respond to, changes in: the rate of inflation; exchange rates (appreciation, depreciation); interest rates; taxation and government spending; the business cycle.",
          ],
        },
        {
          code: "2.5.2",
          title: "Legislation",
          points: [
            "The effects on businesses of: consumer protection; employee protection; environmental protection; competition policy; health and safety; intellectual property rights (copyright, patents and trademarks).",
          ],
        },
        {
          code: "2.5.3",
          title: "The competitive environment",
          points: [
            "The effects on businesses of competition in terms of competitor: numbers; size; behaviour.",
            "Ways for a small business to compete in a competitive market.",
          ],
        },
      ],
    },
  ],
};

export const Business3: UnitDef = {
  id: "WBS13",
  shortCode: "Unit 3",
  name: "Business decisions and strategy",
  subjectId: "business",
  level: "A2",
  kind: "business",
  defaultStatus: "included",
  assessment: {
    paperCode: "WBS13/01",
    durationMinutes: 120,
    marks: 80,
    format:
      "Section A: short- and extended-response questions based on sources (40 marks). Section B: one 20-mark essay based on one or more sources. Section C: one 20-mark essay based on one or more sources. Calculators are allowed. The accounting ratios in the specification are not given in the exam.",
    series: ["January", "June", "October"],
    weighting: "25% of IAL",
    assessmentObjectives: businessAOs([5, 5.6, 7.5, 6.9]),
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Business specification, Issue 1 (September 2017).",
  teachingNotes: businessTeaching,
  topics: [
    {
      code: "3.1",
      title: "Business objectives and strategy",
      subtopics: [
        {
          code: "3.1.1",
          title: "Corporate objectives",
          points: [
            "Development of corporate objectives from mission statement/corporate aims.",
            "Critical appraisal of mission statements.",
          ],
        },
        {
          code: "3.1.2",
          title: "Theories of corporate strategy",
          points: [
            "Development of corporate strategy: Ansoff’s Matrix; Porter’s Strategic Matrix.",
            "Aim of portfolio analysis.",
            "Effect of strategic and tactical decisions on human, physical, and financial resources.",
          ],
        },
        {
          code: "3.1.3",
          title: "SWOT analysis",
          points: [
            "SWOT analysis: internal considerations: strengths and weaknesses; external considerations: opportunities and threats.",
          ],
        },
        {
          code: "3.1.4",
          title: "Impact of external influences",
          points: [
            "PESTLE (political, economic, social, technological, legal and environmental).",
            "The changing competitive environment.",
            "Porter’s five forces.",
          ],
        },
      ],
    },
    {
      code: "3.2",
      title: "Business growth",
      subtopics: [
        {
          code: "3.2.1",
          title: "Growth",
          points: [
            "Objectives of growth: economies of scale (internal and external); increased market power over customers and suppliers; increased market share and brand recognition; increased profitability.",
            "The distinction between inorganic and organic growth.",
          ],
        },
        {
          code: "3.2.2",
          title: "Organic growth",
          points: [
            "Methods of growing organically.",
            "Advantages and disadvantages of organic growth.",
          ],
        },
        {
          code: "3.2.3",
          title: "Inorganic growth",
          points: [
            "Mergers and takeovers: reasons for mergers and takeovers; distinction between mergers and takeovers; horizontal and vertical integration; conglomerates; financial risks and rewards.",
            "Advantages and disadvantages of inorganic growth.",
          ],
        },
        {
          code: "3.2.4",
          title: "Problems arising from growth",
          points: [
            "Diseconomies of scale.",
            "Internal communication.",
            "Overtrading.",
          ],
        },
      ],
    },
    {
      code: "3.3",
      title: "Decision-making techniques",
      subtopics: [
        {
          code: "3.3.1",
          title: "Quantitative sales forecasting",
          points: [
            "Calculation of time-series analysis: moving averages (three period/four quarter).",
            "Interpretation of scatter graphs and line of best fit: extrapolation of past data to future.",
            "Limitations of quantitative sales forecasting techniques.",
          ],
        },
        {
          code: "3.3.2",
          title: "Investment appraisal",
          points: [
            "Simple payback.",
            "Average (accounting) rate of return.",
            "Discounted cash flow (net present value only).",
            "Calculations and interpretations of figures generated by these techniques.",
            "Limitations of these techniques.",
          ],
          formulas: ["\\text{ARR} = \\dfrac{\\text{average annual profit}}{\\text{initial investment}} \\times 100"],
        },
        {
          code: "3.3.3",
          title: "Decision trees",
          points: [
            "Construct and interpret simple decision-tree diagrams.",
            "Calculations and interpretations of figures generated by these techniques.",
            "Limitations of using decision trees.",
          ],
        },
        {
          code: "3.3.4",
          title: "Critical path analysis",
          points: [
            "Nature and purpose of critical path analysis.",
            "Complete and interpret simple networks to identify the critical path.",
            "Calculate: earliest start time; latest finish time; total float.",
            "Limitations of using critical path analysis.",
          ],
        },
        {
          code: "3.3.5",
          title: "Contribution",
          points: [
            "Nature and purpose of contribution.",
            "Calculation and interpretation of contribution.",
            "Use of contribution as a decision-making technique.",
          ],
          formulas: ["\\text{Contribution} = \\text{revenue} - \\text{total variable costs}"],
        },
      ],
    },
    {
      code: "3.4",
      title: "Influences on business decisions",
      subtopics: [
        {
          code: "3.4.1",
          title: "Corporate culture",
          points: [
            "Strong and weak cultures.",
            "Classification of company cultures: power; role; task; person.",
            "How corporate culture is formed.",
            "Difficulties in changing an established culture.",
          ],
        },
        {
          code: "3.4.2",
          title: "Stakeholder model versus shareholder model",
          points: [
            "Internal and external stakeholders.",
            "Stakeholder objectives.",
            "Stakeholder and shareholder influences: stakeholder: that the business considers all of its stakeholders in its business decisions/objectives; shareholder: that the business should focus purely on shareholder returns (increasing share price and dividends) in its business decisions/objectives.",
            "The potential for conflict between profit-based (shareholder) and wider objectives (stakeholder).",
          ],
        },
        {
          code: "3.4.3",
          title: "Business ethics",
          points: [
            "Ethics of strategic decisions: trade-offs between profit and ethics.",
            "Pay and rewards.",
            "Corporate social responsibility (CSR).",
          ],
        },
      ],
    },
    {
      code: "3.5",
      title: "Assessing competitiveness",
      subtopics: [
        {
          code: "3.5.1",
          title: "Interpretation of financial statements",
          points: [
            "Statement of comprehensive income (profit and loss account): key information; stakeholder interest.",
            "Statement of financial position (balance sheet): key information; stakeholder interest.",
          ],
        },
        {
          code: "3.5.2",
          title: "Ratio analysis",
          points: [
            "Calculate: profitability (gross profit margin and profit for the year margin); liquidity (current and acid test ratios); gearing ratio; return on capital employed (ROCE).",
            "Interpret ratios to make business decisions.",
            "The limitations of ratio analysis.",
          ],
          formulas: ["\\text{Capital employed} = \\text{non-current liabilities} + \\text{total equity}", "\\text{ROCE} = \\dfrac{\\text{operating profit}}{\\text{capital employed}} \\times 100", "\\text{Gearing} = \\dfrac{\\text{non-current liabilities}}{\\text{capital employed}} \\times 100"],
        },
        {
          code: "3.5.3",
          title: "Human resources",
          points: [
            "Calculate and interpret the following to help make business decisions: labour productivity; labour turnover and retention; absenteeism.",
            "Limitations of these calculations.",
            "Human resource strategies to increase productivity and retention and to reduce turnover and absenteeism: financial rewards; employee share ownership; consultation strategies; empowerment strategies.",
          ],
          formulas: ["\\text{Labour productivity} = \\dfrac{\\text{output}}{\\text{number of employees}}", "\\text{Labour turnover} = \\dfrac{\\text{number leaving}}{\\text{average number employed}} \\times 100"],
        },
      ],
    },
    {
      code: "3.6",
      title: "Managing change",
      subtopics: [
        {
          code: "3.6.1",
          title: "Key factors in change",
          points: [
            "Organisational culture.",
            "Size of organisation.",
            "Time/speed of change.",
            "Managing resistance to change.",
            "Transformative leadership.",
          ],
        },
        {
          code: "3.6.2",
          title: "Contingency planning",
          points: [
            "Identifying key risks through risk assessment: natural disasters; IT systems failure; loss of key staff.",
            "Planning for risk mitigation: business continuity; succession planning.",
          ],
        },
      ],
    },
  ],
};

export const Business4: UnitDef = {
  id: "WBS14",
  shortCode: "Unit 4",
  name: "Global business",
  subjectId: "business",
  level: "A2",
  kind: "business",
  defaultStatus: "included",
  assumes: ["WBS11", "WBS12", "WBS13"],
  assessment: {
    paperCode: "WBS14/01",
    durationMinutes: 120,
    marks: 80,
    format:
      "Section A: short- and extended-response questions based on sources (40 marks). Section B: one 20-mark essay based on one or more sources. Section C: one 20-mark essay based on one or more sources. Calculators are allowed. Questions may draw on Units 1, 2 and 3.",
    series: ["January", "June", "October"],
    weighting: "25% of IAL",
    assessmentObjectives: businessAOs([5, 5.6, 7.5, 6.9]),
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Business specification, Issue 1 (September 2017).",
  teachingNotes: [...businessTeaching, "Unit 4 questions may draw on Units 1 to 3, so bring in earlier concepts where they help the argument."],
  topics: [
    {
      code: "4.1",
      title: "Globalisation",
      subtopics: [
        {
          code: "4.1.1",
          title: "Growing economies",
          points: [
            "Characteristics of developed, developing and emerging economies.",
            "Growing economic power of countries within Asia, Africa and other parts of the world.",
            "Implications of economic growth for individuals and businesses: trade opportunities for businesses; employment patterns.",
            "Indicators of growth: gross domestic product (GDP) and GDP per capita; human development index (HDI).",
          ],
        },
        {
          code: "4.1.2",
          title: "International trade and business growth",
          points: [
            "Exports and imports.",
            "Implications of increasing specialisation by countries and businesses.",
            "Foreign direct investment (FDI) and link to business growth.",
          ],
        },
        {
          code: "4.1.3",
          title: "Factors contributing to increased globalisation",
          points: [
            "Trade liberalisation, the reduction of trade barriers and the role of the WTO.",
            "Political change.",
            "Reduced cost of transport and communication.",
            "Increased significance of global (multinational) corporations (MNCs).",
            "Increased investment flows (FDI).",
            "Migration within and between economies.",
            "Growth of the global labour force.",
            "Structural change.",
            "Impact on businesses of increased globalisation.",
          ],
        },
        {
          code: "4.1.4",
          title: "Protectionism",
          points: [
            "Reasons for protectionism.",
            "Tariffs.",
            "Import quotas.",
            "Other trade barriers: government legislation; domestic subsidies.",
            "Impact on businesses of protectionism.",
          ],
        },
        {
          code: "4.1.5",
          title: "Trading blocs",
          points: [
            "Expansion of trading blocs: EU and the single market; ASEAN; NAFTA.",
            "The impact on businesses of trading blocs.",
          ],
        },
      ],
    },
    {
      code: "4.2",
      title: "Global markets and business expansion",
      subtopics: [
        {
          code: "4.2.1",
          title: "Conditions that prompt trade",
          points: [
            "Push factors: saturated markets; competition.",
            "Pull factors: increased sales and profitability; risk spreading and economies of scale.",
            "Cost competitiveness by off-shoring and outsourcing.",
            "Extending the product life cycle.",
          ],
        },
        {
          code: "4.2.2",
          title: "Assessment of a country as a market",
          points: [
            "Factors to consider: levels and growth of disposable income; ease of doing business; infrastructure; political stability; exchange rates.",
            "Application of Porter’s five forces in assessing potential markets.",
          ],
        },
        {
          code: "4.2.3",
          title: "Assessment of a country as a production location",
          points: [
            "Factors to consider: costs of production; skills and availability of labour force; infrastructure; location in trade bloc; government incentives; ease of doing business; political stability; natural resources; likely return on investment.",
          ],
        },
        {
          code: "4.2.4",
          title: "Reasons for global mergers, takeovers or joint ventures",
          points: [
            "Spreading risk and economies of scale.",
            "Entering new markets/trade blocs.",
            "Acquiring national/international brand names/patents.",
            "Securing resources/supplies.",
            "Maintaining/increasing global competitiveness.",
            "Reducing competition.",
            "Making use of local knowledge.",
            "Government or legal requirement.",
            "Accessing supply chains/distribution networks.",
            "Sharing costs/risks.",
          ],
        },
        {
          code: "4.2.5",
          title: "Global expansion and uncertainty",
          points: [
            "The impact on businesses of movements in exchange rates.",
            "Skill shortages and their impact on international competitiveness.",
          ],
        },
      ],
    },
    {
      code: "4.3",
      title: "Global marketing",
      subtopics: [
        {
          code: "4.3.1",
          title: "Marketing",
          points: [
            "Global marketing strategy and global localisation (glocalisation).",
            "Different marketing approaches: domestic/ethnocentric; mixed/geocentric; international/polycentric.",
            "Application and adaptation of the marketing mix (4Ps) to global markets.",
            "Application of Ansoff’s matrix and Porter’s matrix to global marketing decisions.",
          ],
        },
        {
          code: "4.3.2",
          title: "Niche markets",
          points: [
            "Cultural diversity: recognition that groups of people across the globe have different interests and values.",
            "Features of global niche markets.",
            "Application and adaptation of the marketing mix (4Ps) to suit global niches.",
          ],
        },
        {
          code: "4.3.3",
          title: "Cultural/social factors",
          points: [
            "Considerations for businesses: cultural differences; different tastes and preferences; language and unintended meanings; inappropriate branding and promotion.",
          ],
        },
      ],
    },
    {
      code: "4.4",
      title: "Global industries and companies (multinational corporations)",
      subtopics: [
        {
          code: "4.4.1",
          title: "The impact of MNCs",
          points: [
            "Impact of MNCs on the local economy: local labour, wages, working conditions and job creation; local businesses; the local community and environment.",
            "Impact of MNCs on the national economy: economic growth; FDI flows; balance of payments; technology and skills transfer; consumers; business culture; tax revenues.",
          ],
        },
        {
          code: "4.4.2",
          title: "International business ethics",
          points: [
            "Stakeholder conflicts.",
            "Environmental considerations: emissions and waste disposal; sustainability.",
            "Supply chain considerations: pay and working conditions; exploitation of labour and child labour.",
            "Marketing considerations: misleading product labelling; inappropriate marketing activities.",
          ],
        },
        {
          code: "4.4.3",
          title: "Controlling MNCs",
          points: [
            "Factors to consider: power of MNC; political influence; legal control; consumer pressure; pressure groups; social media; self-regulation.",
          ],
        },
      ],
    },
  ],
};

export const business: SubjectDef = {
  id: "business",
  name: "Business",
  qualification: "Pearson Edexcel International Advanced Level in Business",
  qualificationCode: "YBS11",
  asCode: "XBS11",
  specification: "International Advanced Level Business (first teaching September 2018)",
  specificationUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/business-2018.html",
  structure: [
    "Four externally examined units. International AS: Units 1 and 2. International A Level: Units 1 to 4.",
    "Each unit is a 2-hour, 80-mark paper based on sources, sat in January, June and October.",
    "Assessment objectives: AO1 knowledge, AO2 application, AO3 analysis, AO4 evaluation.",
  ],
  units: [Business1, Business2, Business3, Business4],
};
