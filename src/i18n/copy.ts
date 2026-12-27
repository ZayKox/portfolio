import resume from "../data/resume.json";

export type Locale = "fr" | "en";

export { default as routes } from "../data/routes.json";

export const copy = {
  fr: {
    localeName: "Français",
    alternateLocale: "EN",
    skipLink: "Aller au contenu",
    themeLabel: "Thème",
    themeSystem: "Système",
    languageSwitchLabel: "View this page in English",
    themeLight: "Clair",
    themeDark: "Sombre",
    nav: {
      label: "Navigation principale",
      home: "Accueil",
      projects: "Projets",
      about: "À propos",
      resume: "CV",
      contact: "Contact",
    },
    meta: {
      title: "Ethan Brosselard — Développeur backend",
      description:
        "Mon travail sur les API Python et les données en santé et dans l’immobilier, mon homelab et mes applications Palimia et Ludosaic.",
      socialImageAlt:
        "Carte de partage Violet Field du portfolio d’Ethan Brosselard, avec sa signature ZayKo.",
    },
    home: {
      eyebrow: "Python · API · Données",
      title: ["Développeur", "backend"],
      intro:
        "Chez Studio Beyowi, j’ai développé la majeure partie du backend Python de Thésorimed, qui traite les notices de médicaments. Avec le CTO, j’ai travaillé sur l’estimation immobilière à partir de ventes comparables.",
      allProjectsCta: "Tous les projets",
      experienceCta: "Voir mon expérience",
      resumePdfCta: "Télécharger mon CV (PDF)",
      quickLinksLabel: "Liens directs",
      experienceTitle: "Mon parcours",
      experienceMore: "Voir le CV complet",
      fieldsTitle: "Mes compétences en pratique",
      fields: [
        {
          title: "Backend et API",
          tools: "Python, FastAPI, PostgreSQL",
          linkLabel: "Estimer un bien immobilier",
          example: "property-valuation",
        },
        {
          title: "Données",
          tools: "Flask, Pandas, AWS S3",
          linkLabel: "Traiter les notices de médicaments",
          example: "medicine-data",
        },
        {
          title: "IA appliquée",
          tools: "RAG, OCR, recherche vectorielle",
          linkLabel: "Interroger des documents",
          example: "retrieval-use-cases",
        },
        {
          title: "Automatisation",
          tools: "n8n, API REST, Docker",
          linkLabel: "Synchroniser des outils métier",
          example: "workflow-integration",
        },
      ],
      selectedProjects: "Projets personnels",
      aboutCta: "À propos de moi",
      contactTitle: "Sur quoi travaillez-vous ?",
      contactText:
        "Je cherche un poste backend en équipe francophone, en Python ou dans un autre langage. Parlez-moi de votre projet et du rôle que vous imaginez pour moi.",
      contactCta: "M’écrire",
    },
    jobSearch: {
      title: "Ce que je recherche",
      missionLabel: "Missions",
      mission:
        "Backend Python et API en priorité, puis IA appliquée / RAG, puis données et intégration",
      contractLabel: "Contrat et organisation",
      companyLabel: "Type d’entreprise",
      workingLanguageLabel: "Langue de travail",
      attendanceLabel: "Déplacements",
      locationLabel: "Basé à",
    },
    projects: {
      eyebrow: "Projets",
      title: "Ce que je construis.",
      intro:
        "Le Homelab est le projet personnel auquel je consacre le plus de temps. Je développe aussi Palimia pour suivre mes films, séries et jeux, et Ludosaic pour jouer sans installation.",
      spotlight: "Mon projet principal",
      viewProject: "Lire l’étude de projet",
      teaser: "Aperçu technique",
    },
    about: {
      description:
        "Du C++ au backend Python, mon parcours en alternance, mon master en IA et les raisons qui me poussent à construire un homelab et mes propres applications.",
      eyebrow: "À propos",
      title: "Pourquoi je développe.",
      lead: "Je suis Ethan Brosselard, développeur backend basé à Paris. Mes projets partent souvent d’un besoin que je rencontre moi-même.",
      paragraphs: [
        "Je veux pouvoir partager des fichiers et des films avec mes proches tout en gardant la maîtrise des accès. C’est ce qui me motive à construire mon homelab. J’y consacre aujourd’hui le plus de temps, de la configuration des services aux essais de restauration.",
        "Mes films, mes séries et mes jeux étaient éparpillés entre plusieurs outils. J’ai commencé Palimia pour tout retrouver au même endroit. Ludosaic est né de mon goût pour les parties rapides, sans installation. J’aime pouvoir construire moi-même ces applications, des règles métier à l’interface.",
        "En alternance, j’ai commencé par les algorithmes en C++ chez Intento Design en 2022. Chez Studio Beyowi, je suis passé au backend Python, avec des projets en santé et dans l’immobilier. J’ai obtenu mon master en ingénierie de l’intelligence artificielle en 2026.",
      ],
      nowLabel: "Ma façon de travailler",
      nowText:
        "Je commence par comprendre le besoin avec l’équipe, puis j’avance par étapes que l’on peut tester.",
      resumeCta: "Voir mon CV",
      projectsCta: "Explorer mes projets",
      proofLabel: "Mes projets personnels",
      proofText:
        "J’explique mes choix, les problèmes rencontrés et les tests que j’ai réalisés en local.",
    },
    resume: {
      description: `CV d’Ethan Brosselard, développeur backend Python, API et données. ${resume.fr.objective}.`,
      eyebrow: "Parcours",
      title: "CV et expériences",
      intro:
        "Du C++ au backend Python, mes expériences en alternance, mes projets personnels et ma formation en IA.",
      download: "Télécharger le PDF",
      portfolio: "Portfolio",
      present: "Aujourd’hui",
      contact: "Contact et liens",
      profile: "Profil",
      experience: "Expériences professionnelles",
      education: "Formation",
      skills: "Compétences",
      languages: "Langues",
      projects: "Projets",
      details: "Exemples de réalisations",
    },
    contact: {
      description: `Contacter Ethan Brosselard pour un poste backend en équipe francophone. ${resume.fr.objective}.`,
      eyebrow: "Contact",
      title: "Parlons de votre équipe.",
      intro:
        "Je recherche un poste backend dans une équipe francophone. Mon expérience principale est en Python et je reste ouvert à d’autres langages.",
      searchLabel: "Recherche actuelle",
      emailLabel: "Email",
      copyEmail: "Copier l’adresse",
      copiedEmail: "Adresse copiée",
      copyEmailError:
        "La copie a échoué. Vous pouvez sélectionner l’adresse ou ouvrir votre messagerie.",
      openEmail: "Ouvrir la messagerie",
      socialLabel: "Ailleurs",
      locationLabel: "Localisation",
      note: "Contact direct par email, sans formulaire ni suivi. Ce site ne stocke pas vos coordonnées.",
    },
    legal: {
      eyebrow: "Informations légales",
      title: "Mentions légales",
      intro: "Informations relatives à l’édition, à l’hébergement et aux contenus de ce portfolio.",
      publisherTitle: "Édition",
      publisherText:
        "Ce portfolio est un site personnel édité par Ethan Brosselard. Il présente un parcours, des projets et des réalisations ; il ne propose ni vente, ni service en ligne, ni espace utilisateur.",
      publisherLabel: "Directeur de la publication",
      contactLabel: "Contact",
      hostingTitle: "Hébergement",
      hostingText:
        "L’hébergement de production est assuré par Cloudflare Workers Static Assets. Les fichiers du site sont générés statiquement puis distribués depuis le réseau mondial de Cloudflare. Cloudflare assure également le certificat TLS, la redirection de HTTP vers HTTPS et celle de www vers le domaine canonique ; aucune fonction applicative, base de données ou autre runtime n’est exécuté pour les pages publiques.",
      intellectualPropertyTitle: "Propriété intellectuelle",
      intellectualPropertyText:
        "Le code source original est mis à disposition selon les conditions et le périmètre définis dans le fichier LICENSE du dépôt. Les textes, données biographiques, récits de projets, éléments d’identité visuelle et médias ne sont pas couverts par cette licence et restent protégés par le droit de la propriété intellectuelle. Leur reproduction, représentation ou adaptation, totale ou partielle, nécessite l’accord préalable de leur titulaire. Les éléments de tiers restent soumis à leurs droits respectifs.",
      externalLinksTitle: "Liens externes",
      externalLinksText:
        "Les liens vers des sites tiers sont fournis pour information. Leur contenu, leur disponibilité et leurs pratiques de confidentialité relèvent de la responsabilité de leurs éditeurs respectifs.",
      updatedLabel: "Dernière mise à jour",
      updatedValue: "9 septembre 2026",
    },
    privacy: {
      eyebrow: "Données personnelles",
      title: "Politique de confidentialité",
      intro:
        "Ce site est conçu pour limiter au maximum la collecte et l’utilisation de données personnelles.",
      controllerTitle: "Responsable",
      controllerText:
        "Ethan Brosselard est responsable des traitements qu’il détermine pour ce site. Cloudflare traite certaines données techniques pour fournir l’infrastructure, selon son accord de traitement des données et, lorsqu’elle en détermine elle-même les finalités, sa propre politique de confidentialité. Pour toute question ou demande concernant vos données, vous pouvez écrire à l’adresse ci-dessous.",
      contactLabel: "Contact",
      collectionTitle: "Données traitées",
      collectionText:
        "Le site ne comporte ni formulaire, ni compte, ni newsletter, ni contenu tiers embarqué. Il n’active aucun outil de mesure d’audience côté navigateur et ne dépose aucun cookie publicitaire ou de mesure d’audience ; une navigation ordinaire ne reçoit pas de cookie de réponse du site. Cloudflare peut toutefois déposer un cookie strictement nécessaire lorsqu’un mécanisme de sécurité est déclenché. La préférence de thème, si vous la modifiez, est conservée uniquement dans le stockage local de votre navigateur sous la clé « portfolio-theme » ; elle ne quitte pas votre appareil.",
      emailTitle: "Messages envoyés par email",
      emailText:
        "Si vous choisissez d’écrire à l’adresse affichée, votre adresse email et le contenu de votre message sont utilisés uniquement pour lire votre demande et vous répondre. Le message est transmis directement par votre service de messagerie et celui du destinataire ; il ne transite pas par le site.",
      technicalTitle: "Journaux techniques",
      technicalText:
        "La configuration versionnée du portfolio désactive Workers Logs, les exports de journaux, l’instrumentation des dépendances, la télémétrie Wrangler et tout outil de mesure d’audience côté navigateur. Pour distribuer les fichiers statiques, terminer TLS, mettre les ressources en cache, appliquer les redirections et sécuriser le site, Cloudflare traite toutefois des données techniques de connexion susceptibles d’inclure l’adresse IP, des informations de routage, la configuration du système et des informations sur le trafic. Cloudflare produit également des métriques techniques agrégées.",
      purposeTitle: "Finalités et base juridique",
      purposeText:
        "Les messages reçus sont traités pour répondre à leur expéditeur. L’infrastructure est utilisée pour distribuer le contenu, mettre les ressources en cache, assurer la disponibilité du service et protéger le site. Les traitements déterminés par l’éditeur reposent sur son intérêt légitime à répondre aux sollicitations reçues et à fournir un site fiable et sécurisé. Cloudflare décrit dans sa propre politique les finalités et bases qu’elle applique aux traitements qu’elle détermine elle-même.",
      recipientsTitle: "Destinataires et conservation",
      recipientsText:
        "Seul Ethan Brosselard accède aux messages reçus. Les prestataires de messagerie et Cloudflare peuvent traiter les données strictement nécessaires à leurs services. Les messages sont conservés le temps nécessaire au suivi de l’échange ; la conservation des données techniques par Cloudflare dépend de leur nature, de la configuration du service et de ses obligations applicables.",
      transfersTitle: "Transferts internationaux",
      transfersText:
        "Cloudflare est un fournisseur mondial. Des données techniques peuvent être traitées hors de l’Espace économique européen, notamment aux États-Unis. Cloudflare indique encadrer ces transferts au moyen du cadre de protection des données UE–États-Unis et, selon les cas, des clauses contractuelles types de la Commission européenne.",
      cloudflarePrivacyLabel: "Politique de confidentialité de Cloudflare",
      cloudflareDpaLabel: "Accord de traitement des données de Cloudflare",
      rightsTitle: "Vos droits",
      rightsText:
        "Selon la réglementation applicable, vous pouvez demander l’accès, la rectification, l’effacement, la limitation ou l’opposition au traitement de vos données. Vous pouvez également introduire une réclamation auprès de la CNIL. Pour exercer vos droits concernant ce site, contactez Ethan Brosselard par email.",
      changesTitle: "Évolution de cette politique",
      changesText:
        "Cette politique a été revue après le premier déploiement de production du 8 septembre 2026. Elle sera mise à jour avant tout ajout de formulaire, d’outil de mesure d’audience, de cookie de suivi, de contenu tiers embarqué ou de mécanisme Cloudflare modifiant les traitements décrits.",
      updatedLabel: "Dernière mise à jour",
      updatedValue: "8 septembre 2026",
    },
    visual: {
      infrastructure: {
        heading: "Architecture cible",
        host: "Proxmox VE",
        hostDetail: "Serveur personnel",
        instruction: "Choisir un rôle",
        nodes: [
          {
            name: "Accès",
            detail: "Identités et droits",
            description:
              "Je limite les droits de chacun aux services dont il a besoin et je teste leur révocation.",
          },
          {
            name: "Espace privé",
            detail: "Fichiers et médias",
            description:
              "Mes proches doivent pouvoir regarder un film sans avoir accès à mes documents personnels.",
          },
          {
            name: "Espace public",
            detail: "Projets isolés",
            description:
              "Les applications accessibles depuis Internet doivent rester isolées de mes données privées.",
          },
        ],
      },
      library: {
        profile: "UN SEUL PROFIL",
        library: "BIBLIOTHÈQUE CULTURELLE",
        worlds: "TOUS VOS UNIVERS",
        media: ["FILM", "SÉRIES", "JEU"],
        actions: ["SUIVRE", "NOTER", "ORGANISER"],
      },
    },
    project: {
      next: "Poursuivre la découverte",
      contact: "Échanger sur ce projet",
      back: "Tous les projets",
      stack: "Socle technique",
      evidence: "Validation technique documentée",
      evidenceNote: "Chaque mesure précise sa nature, son contexte et sa source.",
      metricKinds: {
        local: "Validation locale",
        production: "Mesure en production",
        user: "Résultat utilisateur",
      },
      source: "Source",
      decision: "Choix technique",
      contents: "Sur cette page",
      enlargeCapture: "Agrandir la capture",
      captureDetail: "Voir un détail de l’interface",
    },
    footer: {
      navigationLabel: "Liens de navigation",
      note: "Projets, choix d’architecture et validations techniques.",
      noTracking: "Sans mesure d’audience côté navigateur ni cookies de suivi.",
      legal: "Mentions légales",
      privacy: "Confidentialité",
    },
    notFound: {
      title: "Cette page n’existe pas.",
      text: "Vérifiez l’adresse ou choisissez un point de départ.",
      cta: "Retour à l’accueil",
    },
  },
  en: {
    localeName: "English",
    alternateLocale: "FR",
    skipLink: "Skip to content",
    themeLabel: "Theme",
    themeSystem: "System",
    languageSwitchLabel: "Voir cette page en français",
    themeLight: "Light",
    themeDark: "Dark",
    nav: {
      label: "Main navigation",
      home: "Home",
      projects: "Projects",
      about: "About",
      resume: "Resume",
      contact: "Contact",
    },
    meta: {
      title: "Ethan Brosselard — Backend developer",
      description:
        "My work on Python APIs and data in healthcare and real estate, my homelab and my two apps, Palimia and Ludosaic.",
      socialImageAlt:
        "Violet Field sharing card for Ethan Brosselard’s portfolio, featuring his ZayKo signature.",
    },
    home: {
      eyebrow: "Python · APIs · Data",
      title: ["Backend", "developer"],
      intro:
        "At Studio Beyowi, I built most of the Python backend for Thésorimed, which processes medicine leaflets. I also worked with the CTO on estimating property values using comparable sales.",
      allProjectsCta: "All projects",
      experienceCta: "View my experience",
      resumePdfCta: "Download resume (PDF)",
      quickLinksLabel: "Quick links",
      experienceTitle: "My experience",
      experienceMore: "View full resume",
      fieldsTitle: "My skills in practice",
      fields: [
        {
          title: "Backend and APIs",
          tools: "Python, FastAPI, PostgreSQL",
          linkLabel: "Estimating property values",
          example: "property-valuation",
        },
        {
          title: "Data",
          tools: "Flask, Pandas, AWS S3",
          linkLabel: "Processing medicine leaflets",
          example: "medicine-data",
        },
        {
          title: "Applied AI",
          tools: "RAG, OCR, vector search",
          linkLabel: "Asking questions about documents",
          example: "retrieval-use-cases",
        },
        {
          title: "Automation",
          tools: "n8n, REST APIs, Docker",
          linkLabel: "Syncing business tools",
          example: "workflow-integration",
        },
      ],
      selectedProjects: "Personal projects",
      aboutCta: "About me",
      contactTitle: "What are you building?",
      contactText:
        "I’m looking for a backend role on a French-speaking team, in Python or another language. Tell me about your project and where you see me fitting in.",
      contactCta: "Get in touch",
    },
    jobSearch: {
      title: "What I’m looking for",
      missionLabel: "Work",
      mission: "Python backends and APIs first, then applied AI / RAG, then data and integration",
      contractLabel: "Employment and work setup",
      companyLabel: "Company type",
      workingLanguageLabel: "Working language",
      attendanceLabel: "In-person attendance",
      locationLabel: "Based in",
    },
    projects: {
      eyebrow: "Projects",
      title: "What I’m building.",
      intro:
        "My homelab is the personal project I spend the most time on. I’m also building Palimia to track movies, shows and games, and Ludosaic for quick games without installation.",
      spotlight: "My main project",
      viewProject: "Read the case study",
      teaser: "Technical overview",
    },
    about: {
      description:
        "My path from C++ to Python backends, my apprenticeships and AI degree, and why I’m building a homelab and my own applications.",
      eyebrow: "About",
      title: "Why I build things.",
      lead: "I’m Ethan Brosselard, a backend developer based in Paris. My projects often start with a problem I’ve run into myself.",
      paragraphs: [
        "I want to share files and movies with family and friends while keeping control over who can access what. That’s why I’m building my homelab. It takes up most of my personal project time, from configuring services to testing recovery.",
        "I used to track movies, TV shows and games across several tools. I started Palimia to bring them together. Ludosaic grew out of my love of quick games that don’t require an installation. I enjoy building these apps myself, from the business logic to the interface.",
        "My first apprenticeship was at Intento Design in 2022, where I worked on algorithms in C++. At Studio Beyowi, I moved into Python backend development for healthcare and real estate. I completed my master’s in AI engineering in 2026.",
      ],
      nowLabel: "How I work",
      nowText:
        "I start by understanding the problem with the team, then work in small steps we can test.",
      resumeCta: "View my resume",
      projectsCta: "Explore my projects",
      proofLabel: "Personal projects",
      proofText:
        "I explain the decisions I made, the problems I ran into and the tests I ran locally.",
    },
    resume: {
      description: `Ethan Brosselard’s resume for Python backend, API and data roles. ${resume.en.objective}.`,
      eyebrow: "Background",
      title: "Resume and experience",
      intro:
        "My path from C++ to Python backends, including my apprenticeships, personal projects and AI degree.",
      download: "Download PDF",
      portfolio: "Portfolio",
      present: "Present",
      contact: "Contact and links",
      profile: "Profile",
      experience: "Work experience",
      education: "Education",
      skills: "Skills",
      languages: "Languages",
      projects: "Projects",
      details: "Examples of contributions",
    },
    contact: {
      description: `Contact Ethan Brosselard for a backend role with a French-speaking team. ${resume.en.objective}.`,
      eyebrow: "Contact",
      title: "Let’s talk about your team.",
      intro:
        "I’m looking for a backend role with a French-speaking team. My experience is primarily in Python, and I’m open to other languages.",
      searchLabel: "Current job search",
      emailLabel: "Email",
      copyEmail: "Copy address",
      copiedEmail: "Address copied",
      copyEmailError: "The address could not be copied. You can select it or open your email app.",
      openEmail: "Open email app",
      socialLabel: "Elsewhere",
      locationLabel: "Location",
      note: "Email me directly, with no form or tracking. This site does not store your contact details.",
    },
    legal: {
      eyebrow: "Legal information",
      title: "Legal notice",
      intro: "Information about the publication, hosting, and content of this portfolio.",
      publisherTitle: "Publisher",
      publisherText:
        "This portfolio is a personal website published by Ethan Brosselard. It presents a professional background, projects, and work; it does not offer sales, online services, or user accounts.",
      publisherLabel: "Publication director",
      contactLabel: "Contact",
      hostingTitle: "Hosting",
      hostingText:
        "Cloudflare Workers Static Assets provides production hosting. The website’s files are generated statically and delivered through Cloudflare’s global network. Cloudflare also provides the TLS certificate, redirects HTTP to HTTPS, and redirects www to the canonical domain; no application function, database, or other runtime runs for public pages.",
      intellectualPropertyTitle: "Intellectual property",
      intellectualPropertyText:
        "Original source code is made available under the terms and scope defined in the repository’s LICENSE file. Portfolio copy, biographical data, project narratives, visual-identity elements, and media are not covered by that license and remain protected by intellectual-property law. Their full or partial reproduction, representation, or adaptation requires the prior permission of the rightsholder. Third-party material remains subject to its respective rights.",
      externalLinksTitle: "External links",
      externalLinksText:
        "Links to third-party sites are provided for information only. Their content, availability, and privacy practices remain the responsibility of their respective publishers.",
      updatedLabel: "Last updated",
      updatedValue: "9 September 2026",
    },
    privacy: {
      eyebrow: "Personal data",
      title: "Privacy policy",
      intro: "This website is designed to minimize the collection and use of personal data.",
      controllerTitle: "Controller",
      controllerText:
        "Ethan Brosselard is responsible for the processing activities he determines for this website. Cloudflare processes certain technical data to provide the infrastructure under its Data Processing Addendum and, where it determines its own purposes, under its Privacy Policy. For a question or request about your data, you can write to the address below.",
      contactLabel: "Contact",
      collectionTitle: "Data processed",
      collectionText:
        "The site has no form, account, newsletter, or embedded third-party content. It enables no browser-side visitor analytics and sets no advertising or analytics cookies; an ordinary visit receives no response cookie from the site. Cloudflare may nevertheless set a strictly necessary cookie when a security mechanism is triggered. If you change it, your theme preference is kept solely in your browser’s local storage under the key “portfolio-theme”; it never leaves your device.",
      emailTitle: "Messages sent by email",
      emailText:
        "If you choose to write to the displayed email address, your email address and the content of your message are used solely to read and reply to your request. The message is sent directly through your email provider and the recipient’s; it does not pass through the website.",
      technicalTitle: "Technical logs",
      technicalText:
        "The portfolio’s versioned configuration disables Workers Logs, log exports, dependency instrumentation, Wrangler telemetry, and browser-side visitor analytics. To deliver static files, terminate TLS, cache resources, apply redirects, and secure the site, Cloudflare nevertheless processes technical connection data that may include IP addresses, routing information, system configuration, and traffic information. Cloudflare also produces aggregate technical metrics.",
      purposeTitle: "Purposes and legal basis",
      purposeText:
        "Received messages are processed to reply to their sender. The infrastructure is used to deliver content, cache resources, keep the service available, and protect the website. Processing determined by the publisher relies on his legitimate interest in responding to messages and providing a reliable and secure website. Cloudflare’s Privacy Policy describes the purposes and legal bases it applies to processing it determines itself.",
      recipientsTitle: "Recipients and retention",
      recipientsText:
        "Only Ethan Brosselard accesses received messages. Email providers and Cloudflare may process the data strictly necessary to provide their services. Messages are kept for the time needed to follow up an exchange; Cloudflare’s retention of technical data depends on its nature, the service configuration, and applicable obligations.",
      transfersTitle: "International transfers",
      transfersText:
        "Cloudflare is a global provider. Technical data may be processed outside the European Economic Area, including in the United States. Cloudflare states that it safeguards these transfers through the EU–US Data Privacy Framework and, where applicable, the European Commission’s Standard Contractual Clauses.",
      cloudflarePrivacyLabel: "Cloudflare Privacy Policy",
      cloudflareDpaLabel: "Cloudflare Data Processing Addendum",
      rightsTitle: "Your rights",
      rightsText:
        "Depending on applicable law, you may request access to, rectification or erasure of, restriction of, or objection to the processing of your data. You may also lodge a complaint with the CNIL. To exercise your rights in relation to this website, contact Ethan Brosselard by email.",
      changesTitle: "Changes to this policy",
      changesText:
        "This policy was reviewed after the first production deployment on 8 September 2026. It will be updated before adding a form, analytics tool, tracking cookie, embedded third-party content, or Cloudflare mechanism that changes the processing described here.",
      updatedLabel: "Last updated",
      updatedValue: "8 September 2026",
    },
    visual: {
      infrastructure: {
        heading: "Target architecture",
        host: "Proxmox VE",
        hostDetail: "Home server",
        instruction: "Select a role",
        nodes: [
          {
            name: "Access",
            detail: "Identity and roles",
            description:
              "I grant access only to the services each person needs and test that I can revoke it.",
          },
          {
            name: "Private space",
            detail: "Files and media",
            description:
              "Family and friends should be able to watch a movie without access to my personal files.",
          },
          {
            name: "Public space",
            detail: "Isolated projects",
            description: "Internet-facing applications must stay separate from my private data.",
          },
        ],
      },
      library: {
        profile: "ONE PROFILE",
        library: "CULTURAL LIBRARY",
        worlds: "ALL YOUR WORLDS",
        media: ["FILM", "SERIES", "GAME"],
        actions: ["TRACK", "RATE", "ORGANIZE"],
      },
    },
    project: {
      next: "Continue exploring",
      contact: "Discuss this project",
      back: "All projects",
      stack: "Technical foundation",
      evidence: "Documented technical validation",
      evidenceNote: "Each measurement identifies its type, context, and source.",
      metricKinds: {
        local: "Local validation",
        production: "Production measurement",
        user: "User outcome",
      },
      source: "Source",
      decision: "Technical decision",
      contents: "On this page",
      enlargeCapture: "Enlarge screenshot",
      captureDetail: "View an interface detail",
    },
    footer: {
      navigationLabel: "Navigation links",
      note: "Projects, architecture decisions, and technical validation.",
      noTracking: "No browser-side visitor analytics or tracking cookies.",
      legal: "Legal notice",
      privacy: "Privacy",
    },
    notFound: {
      title: "This page does not exist.",
      text: "Check the address or choose a starting point.",
      cta: "Back home",
    },
  },
} as const;

export function getCopy(locale: Locale) {
  return copy[locale];
}
