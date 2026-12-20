/* Starter content + storage helper. Edit via admin.html or change defaults here. */
window.PORTFOLIO_CONFIG = {
  storageKey: "vk_portfolio_v3",
  apiBase: "" // e.g. "https://your-api.example.com" once a backend exists
};

window.PORTFOLIO_DEFAULT = {
  skills: [
    { id: "s1", name: "Frontend", icon: "◧", items: ["HTML5", "CSS3", "JavaScript", "Responsive Design", "UI Animation"] },
    { id: "s2", name: "Programming", icon: "{ }", items: ["Python", "Java", "C / C++", "Data Structures", "OOP"] },
    { id: "s3", name: "AI & ML", icon: "◎", items: ["Machine Learning", "Computer Vision", "Activity Recognition", "NumPy", "scikit-learn"] },
    { id: "s4", name: "Data & Tools", icon: "▤", items: ["SQL", "MySQL", "Git & GitHub", "VS Code", "Jupyter"] }
  ],
  projects: [
      {
          "id": "p1",
          "title": "Samvidhan Aur Hum",
          "category": "Web",
          "status": "Completed",
          "description": "An interactive legal-awareness platform that simplifies the Indian Constitution, laws, rights and responsibilities through quizzes and real-life scenarios.",
          "details": "Samvidhan Aur Hum is an interactive legal awareness platform that simplifies the Indian Constitution, laws, rights, and responsibilities through quizzes, real-life scenarios, educational resources, and gamified learning experiences.",
          "features": [
              "Interactive legal awareness quizzes",
              "Real-world legal scenario-based games",
              "Simplified explanations of Indian laws",
              "Gamified learning activities",
              "AI-powered legal assistance concept (NyayaX 2.0)"
          ],
          "tags": [
              "Education",
              "Quizzes",
              "Gamification",
              "Legal Awareness"
          ],
          "github": "https://github.com/onlyvanshk/Samvidhan_Aur_Hum",
          "live": ""
      },
      {
          "id": "p2",
          "title": "FLEXORA-AI",
          "category": "Web",
          "status": "Completed",
          "description": "A freelancer and job-opportunity platform that connects skilled professionals with clients and employers.",
          "details": "FLEXORA-AI is a freelancer and job opportunity platform that connects skilled professionals with clients and employers. It enables freelancers to showcase their expertise, manage profiles, discover relevant opportunities, and collaborate through an integrated digital platform.",
          "features": [
              "Freelancer profile creation and management",
              "Job posting and management",
              "Skill-based freelancer discovery",
              "User authentication and registration",
              "Interactive dashboards and collaboration tools",
              "API-driven job and freelancer management"
          ],
          "tags": [
              "Marketplace",
              "Authentication",
              "Dashboard",
              "REST API"
          ],
          "github": "https://github.com/onlyvanshk/FLEXORA-ai",
          "live": "https://flexora-ai.vercel.app"
      },
      {
          "id": "p3",
          "title": "MediAlert",
          "category": "Web",
          "status": "Prototype",
          "description": "A medicine-management prototype for organising and tracking medicine information, health insights and a personal journal.",
          "details": "MediAlert is a medicine management application prototype designed to simplify the organization and tracking of medicine-related information through dedicated medicine management, health insights, personal journals, and user account features.",
          "features": [
              "Medicine entry and management",
              "Health insights dashboard",
              "Personal health journal",
              "User login and registration interface",
              "Account and profile settings",
              "Centralized medicine information management"
          ],
          "tags": [
              "Healthcare",
              "Dashboard",
              "Prototype"
          ],
          "github": "https://github.com/onlyvanshk/MediAlert_ABAKC",
          "live": ""
      },
      {
          "id": "p4",
          "title": "Smart Nutrition & Meal Planner",
          "category": "AI / ML",
          "status": "Concept",
          "description": "An AI-powered web app that generates personalised diet plans from a user's health profile, preferences, activity level and fitness goals.",
          "details": "Smart Nutrition & Personalized Meal Planner is an AI-powered web application that generates personalized diet plans based on users' health profiles, dietary preferences, activity levels, and fitness goals. It provides intelligent meal recommendations, nutritional insights, and recipe suggestions to promote healthier eating habits. The platform also simplifies grocery planning and enables users to monitor their nutrition and fitness progress through an interactive dashboard. Future scope: fitness tracking integration, mobile application support, smart grocery integration, and advanced AI-based recommendations.",
          "features": [
              "AI-powered personalised diet and meal recommendations",
              "Nutrition plans for weight management and muscle development",
              "Vegetarian, vegan and other dietary preference support",
              "Recipe recommendations with detailed nutritional information",
              "Automated grocery list generation",
              "Calorie intake, BMI and weight tracking",
              "Interactive dashboard with progress visualisation",
              "User authentication and administrative management"
          ],
          "tags": [
              "React.js",
              "Tailwind CSS",
              "Node.js",
              "Express.js",
              "MongoDB",
              "AI"
          ],
          "github": "",
          "live": ""
      },
      {
          "id": "p5",
          "title": "Rock Paper Scissors Game",
          "category": "Mini Projects",
          "status": "Completed",
          "description": "An interactive game to play against the computer, with random moves, live results and score tracking.",
          "details": "An interactive Rock Paper Scissors game that allows users to play against the computer with randomly generated moves. The application features a simple interface, real-time result updates, and score tracking to provide an engaging gaming experience.",
          "features": [
              "Interactive user-versus-computer gameplay",
              "Random computer move generation",
              "Real-time winner and result detection",
              "Score tracking system",
              "Responsive and user-friendly interface"
          ],
          "tags": [
              "Game",
              "Frontend",
              "Logic"
          ],
          "github": "",
          "live": ""
      },
      {
          "id": "p6",
          "title": "Currency Converter",
          "category": "Mini Projects",
          "status": "Completed",
          "description": "A web-based converter for amounts between international currencies, using live exchange rates from an API.",
          "details": "A web-based Currency Converter that enables users to convert amounts between different international currencies using exchange rates. It provides a simple and intuitive interface for quick currency conversion and supports multiple currency selections.",
          "features": [
              "Conversion between multiple currencies",
              "Exchange rate integration through an API",
              "Real-time currency conversion",
              "Dynamic currency selection",
              "Simple and responsive user interface"
          ],
          "tags": [
              "API",
              "Frontend",
              "Utility"
          ],
          "github": "",
          "live": ""
      },
      {
          "id": "p7",
          "title": "Amazon Clone",
          "category": "Web",
          "status": "Completed",
          "description": "An Amazon-inspired e-commerce front end for exploring products, browsing categories and navigating a familiar shopping experience.",
          "details": "An e-commerce website inspired by Amazon, designed to replicate essential online shopping functionalities through an interactive and user-friendly interface. It allows users to explore products, browse categories, and navigate a familiar online shopping experience.",
          "features": [
              "Amazon-inspired homepage and UI",
              "Product listings and category sections",
              "Product search and navigation",
              "Interactive shopping interface",
              "Responsive website layout"
          ],
          "tags": [
              "E-commerce",
              "UI Clone",
              "Responsive"
          ],
          "github": "",
          "live": ""
      }
  ]
};

window.PortfolioStore = {
  clone(o) { return JSON.parse(JSON.stringify(o)); },
  load() {
    try {
      const raw = localStorage.getItem(window.PORTFOLIO_CONFIG.storageKey);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && Array.isArray(d.projects) && Array.isArray(d.skills)) return d;
      }
    } catch (e) { /* ignore */ }
    return this.clone(window.PORTFOLIO_DEFAULT);
  },
  save(data) {
    try { localStorage.setItem(window.PORTFOLIO_CONFIG.storageKey, JSON.stringify(data)); return true; }
    catch (e) { return false; }
  },
  reset() {
    try { localStorage.removeItem(window.PORTFOLIO_CONFIG.storageKey); } catch (e) { /* ignore */ }
  },
  uid(prefix) { return prefix + Math.random().toString(36).slice(2, 8); }
};
