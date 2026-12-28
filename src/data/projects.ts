export interface Project {
  slug: string;
  title: string;
  year: string;
  /** One or two sentences: what it is and who it is for. */
  summary: string;
  role?: string;
  award?: string;
  stack: string[];
  /** Source code. */
  link?: string;
  /** Something visitors can open and use. */
  liveLink?: string;
  /** Shown large on the home page. */
  featured?: boolean;
  /** Projects with content get their own page. */
  content?: {
    overview: string;
    parts: { title: string; text: string }[];
    result?: string;
    /** Independent confirmation of the result. */
    source?: { label: string; href: string };
  };
}

export const projectsData: Project[] = [
  {
    slug: "crater-rover",
    title: "CRATER, ETH's autonomous rover",
    year: "2025 to now",
    featured: true,
    summary:
      "More than 70 students built ETH's first autonomous rover for the European Rover Challenge. I lead the team's AI and software: planning a route, following it, and recognising objects on the way.",
    role: "Team lead, AI and software architecture",
    award: "Best autonomous navigation, European Rover Challenge 2026",
    stack: ["ROS 2 Jazzy", "Gazebo Harmonic", "Python", "C++", "NumPy", "Computer vision"],
    link: "https://github.com/MrxYacinex/navigation_and_controls",
    content: {
      overview:
        "CRATER is ETH Zürich's student team for the European Rover Challenge, where a rover crosses a simulated Mars landscape on its own. I lead the team and am responsible for the AI and software architecture. The navigation code is public, and the map on this page runs the same planning method on the same terrain data.",
      parts: [
        {
          title: "From a terrain scan to a map the rover can use",
          text: "The Mars Yard arrives as 1.8 million measured points. I sort them into 10 cm cells, compute slope and roughness for each cell, and block everything steeper than 20°. Blocked cells are then widened by one cell, so the rover keeps a distance from edges.",
        },
        {
          title: "Finding the shortest round trip",
          text: "A* finds the shortest path between every pair of waypoints. The planner then compares the possible visiting orders and returns the shortest tour that starts and ends at the base.",
        },
        {
          title: "Driving the route",
          text: "A ROS 2 node reads the planned path, aims at a point 0.7 m ahead and turns the difference into speed commands for the four wheels, 20 times per second.",
        },
        {
          title: "Testing before there is hardware",
          text: "The rover also exists as a four-wheel skid-steer model with lidar in Gazebo, 72 by 52 by 30 cm. Every change to the navigation code can be driven there first.",
        },
      ],
      result: "At its first European Rover Challenge, in September 2026, CRATER scored highest of all 25 teams in autonomous navigation and finished 12th overall. Object detection reaches more than 85% accuracy.",
      source: {
        label: "ETH Zürich on the result (in German)",
        href: "https://ee.ethz.ch/de/news-und-veranstaltungen/d-itet-news-channel/2026/09/starkes-debut-von-crater-an-der-european-rover-challenge.html",
      },
    },
  },
  {
    slug: "numcs-quest",
    title: "NumCS Quest",
    year: "2026",
    featured: true,
    summary:
      "A study game for ETH's course Numerical Methods for Computer Science. You write real Python in the browser, and every solution is tested as you play.",
    role: "Design and development",
    stack: ["Python", "Pyodide", "WebAssembly", "NumPy", "SciPy", "SymPy", "Cloudflare D1"],
    liveLink: "/numcs-quest/index.html",
    content: {
      overview:
        "NumCS Quest turns the Numerical Methods course at ETH Zürich into a pixel-art game. Eleven worlds follow the lecture script, from rounding errors and interpolation to splines and quadrature. Quiz rooms train for the Moodle part of the exam. Code rooms work like CodeExpert: write Python, run it, and hidden tests grade the solution.",
      parts: [
        {
          title: "Scientific Python without a server",
          text: "Pyodide, a version of Python compiled to WebAssembly, runs in a background worker. SciPy and SymPy load only when a task needs them, and endless loops are stopped by a timeout.",
        },
        {
          title: "Feedback that helps beginners",
          text: "Each task has hidden tests. Common Python errors are explained in plain words, and plots appear next to the code as they do in CodeExpert.",
        },
        {
          title: "Keeping 439 questions and tasks correct",
          text: "The build runs every quiz output and every reference solution in the same in-browser Python that players use. Empty templates must fail and solutions must pass.",
        },
        {
          title: "A game, not a worksheet",
          text: "In boss fights every passing test is a hit. There are badges, streaks, a timed mock exam, and music generated in the browser.",
        },
      ],
      result: "11 worlds, 366 quiz questions, 73 graded coding tasks, 11 boss fights and a mock exam, in German and English.",
    },
  },
  {
    slug: "bubbe-ai",
    title: "Bubbe.Ai",
    year: "2025",
    featured: true,
    summary:
      "A system of cooperating AI agents that reads world news, estimates geopolitical risk and proposes how a company could respond. We built it at a hackathon and won against more than 50 teams.",
    award: "1st place, JiVS Hackathon 2025",
    stack: ["Python", "Multi-agent AI", "NLP", "Time-series forecasting"],
    content: {
      overview:
        "Companies feel political events in their supply chains long before they show up in a report. Bubbe.Ai watches news, reports and social media, estimates which events are becoming a risk, and suggests what to do about them. We built it at the JiVS Hackathon 2025.",
      parts: [
        {
          title: "One agent per kind of risk",
          text: "Specialised agents each cover one area of risk. Their findings are combined into a single assessment.",
        },
        {
          title: "From text to a forecast",
          text: "Language models extract events from unstructured sources. Time-series models trained on past events estimate how a situation will develop.",
        },
        {
          title: "An answer you can act on",
          text: "For each predicted risk the system drafts mitigation strategies, so the output is a recommendation and not only a score.",
        },
      ],
      result: "More than 70% prediction accuracy, above the SAP baseline used for comparison, and 1st place among more than 50 teams.",
    },
  },
  {
    slug: "triple-pendulum",
    title: "Balancing a triple pendulum",
    year: "2026",
    featured: true,
    summary:
      "Three rods, one cart, and a neural network that has to keep them upright. The controller is trained by reinforcement learning and checked against classical control theory.",
    stack: ["Python", "PyTorch", "Stable-Baselines3", "Gymnasium", "SciPy"],
    link: "https://github.com/MrxYacinex/pendulum",
    content: {
      overview:
        "A triple pendulum on a cart falls over in a fraction of a second unless something keeps correcting it. This project simulates the full nonlinear system and trains a controller to push the cart so the three rods stay upright.",
      parts: [
        {
          title: "A simulation that is not too kind",
          text: "The motor reacts with a delay and has limited force. Joints have friction, and the sensor values arrive late and noisy. A controller that only works in a perfect world fails here.",
        },
        {
          title: "Learning to balance",
          text: "The controller is trained with PPO, a reinforcement learning method, in several simulations at once. The task starts easy and gets harder as training progresses.",
        },
        {
          title: "Checking against known theory",
          text: "A linear-quadratic regulator serves as a reference. It shows which starting positions can be saved at all with the given motor, before any training time is spent on them.",
        },
      ],
    },
  },
  {
    slug: "eth-algorithms",
    title: "Algorithms and data structures",
    year: "2026",
    summary: "The algorithms from ETH's first-year course in short, readable Java, with an explanation and running time for each.",
    stack: ["Java"],
    link: "https://github.com/MrxYacinex/ETH_Algorithms_DataStructures",
    content: {
      overview:
        "A study collection of the algorithms and data structures taught in the first year at ETH Zürich. Each one is a small Java file that runs on its own and is written to be read before an exam.",
      parts: [],
    },
  },
  {
    slug: "system-programming",
    title: "Process scheduler in C",
    year: "2025",
    summary: "Six CPU scheduling strategies written in C for the systems programming course at TU Berlin.",
    stack: ["C", "Operating systems"],
    link: "https://github.com/MrxYacinex/SysProg-3",
    content: {
      overview:
        "An operating system constantly decides which process may use the processor next. For the systems programming course at TU Berlin I implemented six strategies for that decision in C, on top of the scheduler framework provided by the course: Round Robin, shortest remaining time, highest response ratio, priority, multilevel feedback, and last come first served with preemption.",
      parts: [],
    },
  },
  {
    slug: "crater-simulation",
    title: "Rover simulation",
    year: "2026",
    summary: "The CRATER rover as a drivable four-wheel model with lidar in Gazebo.",
    stack: ["ROS 2", "Gazebo", "Python"],
    link: "https://github.com/MrxYacinex/crater_sim_gazebo",
  },
  {
    slug: "emol-learning",
    title: "EMOL",
    year: "2025",
    summary: "A learning platform that reads facial expressions and adapts the lesson. Built together with Marc Prante.",
    stack: ["Next.js", "TypeScript", "Gemini"],
    link: "https://github.com/MrxYacinex/emol_marc",
  },
  {
    slug: "ai-game-bot",
    title: "AI game bot",
    year: "2025",
    summary: "Recognises the units on screen in a mobile strategy game with a self-trained YOLO model and plays cards by itself.",
    stack: ["Python", "YOLOv8", "OpenCV"],
  },
  {
    slug: "voter-app",
    title: "Voter",
    year: "2025",
    summary: "App prototype that asks for your opinions and shows which party or candidate fits best, inspired by Wahl-O-Mat.",
    stack: ["React Native", "Expo", "TypeScript"],
    link: "https://github.com/MrxYacinex/Voter",
  },
  {
    slug: "real-estate",
    title: "RealEstate",
    year: "2025",
    summary: "Mobile app for browsing, filtering and saving properties, with sign-in.",
    stack: ["React Native", "Expo", "Appwrite"],
    link: "https://github.com/MrxYacinex/RealEstate",
  },
];

export const projectHref = (p: Project) => (p.content ? `/projects/${p.slug}` : p.link);
